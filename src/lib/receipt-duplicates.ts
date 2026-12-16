export type DuplicateReceiptInput = {
  id: string;
  parsedVendor: string | null;
  parsedTotal: number | null;
  parsedDate: string | null;
  createdAt: string;
};

export type ReceiptDuplicateGroup = {
  key: string;
  receiptIds: string[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function normalizeReceiptVendor(vendor: string | null): string {
  return (vendor ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function canonicalReceiptPair(a: string, b: string): string {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

function dayNumber(value: string): number | null {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const time = Date.parse(dateOnly ? `${value}T00:00:00.000Z` : value);
  return Number.isFinite(time) ? Math.floor(time / DAY_MS) : null;
}

/** Find likely duplicate purchases without AI or receipt-image requests. */
export function findDuplicateGroups(
  items: DuplicateReceiptInput[],
  now: Date,
  days = 30,
  dismissedPairs: string[] = [],
): ReceiptDuplicateGroup[] {
  const cutoff = Math.floor(now.getTime() / DAY_MS) - days;
  const dismissed = new Set(dismissedPairs);
  const candidates = items.flatMap((item) => {
    const vendor = normalizeReceiptVendor(item.parsedVendor);
    const totalCents =
      item.parsedTotal == null || !Number.isFinite(item.parsedTotal)
        ? null
        : Math.round(item.parsedTotal * 100);
    const uploadedDay = dayNumber(item.createdAt);
    const receiptDay = item.parsedDate ? dayNumber(item.parsedDate) : null;
    const comparisonDay = receiptDay ?? uploadedDay;
    const withinWindow =
      (comparisonDay != null && comparisonDay >= cutoff) ||
      (uploadedDay != null && uploadedDay >= cutoff);
    if (!vendor || totalCents == null || comparisonDay == null || !withinWindow) return [];
    return [{ ...item, vendor, totalCents, comparisonDay }];
  });

  const parents = new Map(candidates.map((item) => [item.id, item.id]));
  const root = (id: string): string => {
    const parent = parents.get(id);
    if (parent == null || parent === id) return id;
    const ancestor = root(parent);
    parents.set(id, ancestor);
    return ancestor;
  };
  const join = (a: string, b: string) => {
    const aRoot = root(a);
    const bRoot = root(b);
    if (aRoot !== bRoot) parents.set(bRoot, aRoot);
  };

  for (let a = 0; a < candidates.length; a += 1) {
    const left = candidates[a]!;
    for (let b = a + 1; b < candidates.length; b += 1) {
      const right = candidates[b]!;
      if (left.vendor !== right.vendor || left.totalCents !== right.totalCents) continue;
      if (Math.abs(left.comparisonDay - right.comparisonDay) > 1) continue;
      if (dismissed.has(canonicalReceiptPair(left.id, right.id))) continue;
      join(left.id, right.id);
    }
  }

  const grouped = new Map<string, DuplicateReceiptInput[]>();
  for (const item of candidates) {
    const key = root(item.id);
    const group = grouped.get(key) ?? [];
    group.push(item);
    grouped.set(key, group);
  }

  return Array.from(grouped.values())
    .filter((group) => group.length > 1)
    .map((group) => {
      const receiptIds = group.map((item) => item.id).sort();
      return { key: receiptIds.join(":"), receiptIds };
    })
    .sort((a, b) => a.key.localeCompare(b.key));
}
