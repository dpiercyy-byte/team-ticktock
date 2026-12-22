export type DuplicateReceiptInput = {
  id: string;
  parsedVendor: string | null;
  parsedTotal: number | null;
  parsedDate: string | null;
  createdAt: string;
};

export type ReceiptDuplicateGroup = {
  key: string;
  /** Earlier direct-match reference; never a deletion target in duplicate review. */
  originalReceiptId: string;
  /** Newer uploads only. */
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

  const uploaded = candidates.flatMap((item) => {
    const uploadedAt = Date.parse(item.createdAt);
    return Number.isFinite(uploadedAt) ? [{ ...item, uploadedAt }] : [];
  }).sort((a, b) => a.uploadedAt - b.uploadedAt || a.id.localeCompare(b.id));
  type Candidate = (typeof uploaded)[number];
  const matches = (a: Candidate, b: Candidate) =>
    a.vendor === b.vendor && a.totalCents === b.totalCents &&
    Math.abs(a.comparisonDay - b.comparisonDay) <= 1;
  const grouped = new Map<string, string[]>();
  for (const newer of uploaded) {
    // Equal upload times cannot safely establish which copy to remove.
    if (uploaded.some((other) => other.id !== newer.id &&
      other.uploadedAt === newer.uploadedAt && matches(other, newer))) continue;
    const original = uploaded.find((earlier) =>
      earlier.uploadedAt < newer.uploadedAt && matches(earlier, newer) &&
      !dismissed.has(canonicalReceiptPair(earlier.id, newer.id)));
    if (!original) continue;
    const copies = grouped.get(original.id) ?? [];
    copies.push(newer.id);
    grouped.set(original.id, copies);
  }
  return Array.from(grouped, ([originalReceiptId, receiptIds]) => ({
    key: [originalReceiptId, ...receiptIds].sort().join(":"),
    originalReceiptId,
    receiptIds,
  }));
}
