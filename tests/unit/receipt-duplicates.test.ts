import { describe, expect, it } from "vitest";
import {
  canonicalReceiptPair,
  findDuplicateGroups,
  normalizeReceiptVendor,
} from "@/lib/receipt-duplicates";

const NOW = new Date("2026-12-16T12:00:00.000Z");

function receipt(
  id: string,
  overrides: Partial<Parameters<typeof findDuplicateGroups>[0][number]> = {},
) {
  return {
    id,
    parsedVendor: "THE HOME DEPOT",
    parsedTotal: 142.5,
    parsedDate: "2026-12-04",
    createdAt: "2026-12-04T15:00:00.000Z",
    ...overrides,
  };
}

describe("receipt duplicate matching", () => {
  it("matches the same vendor and total on the same receipt date", () => {
    expect(findDuplicateGroups([receipt("a"), receipt("b")], NOW)).toEqual([
      { key: "a:b", receiptIds: ["a", "b"] },
    ]);
  });

  it("ignores vendor capitals, spacing and punctuation", () => {
    expect(normalizeReceiptVendor(" The Home-Depot, Inc. ")).toBe("thehomedepotinc");
    expect(findDuplicateGroups([
      receipt("a", { parsedVendor: "THE HOME DEPOT" }),
      receipt("b", { parsedVendor: "the home-depot" }),
    ], NOW)).toHaveLength(1);
  });

  it("matches receipt dates one day apart but not two days apart", () => {
    expect(findDuplicateGroups([
      receipt("a"),
      receipt("b", { parsedDate: "2026-12-05" }),
    ], NOW)).toHaveLength(1);
    expect(findDuplicateGroups([
      receipt("a"),
      receipt("b", { parsedDate: "2026-12-06" }),
    ], NOW)).toEqual([]);
  });

  it("does not match totals that differ by one cent", () => {
    expect(findDuplicateGroups([
      receipt("a"),
      receipt("b", { parsedTotal: 142.51 }),
    ], NOW)).toEqual([]);
  });

  it("ignores receipts neither dated nor uploaded in the last 30 days", () => {
    expect(findDuplicateGroups([
      receipt("a", { parsedDate: "2026-11-15", createdAt: "2026-11-15T12:00:00.000Z" }),
      receipt("b", { parsedDate: "2026-11-15", createdAt: "2026-11-15T12:00:00.000Z" }),
    ], NOW)).toEqual([]);
  });

  it("uses upload day when the scanned receipt date is missing", () => {
    expect(findDuplicateGroups([
      receipt("a", { parsedDate: null, createdAt: "2026-12-14T09:00:00.000Z" }),
      receipt("b", { parsedDate: null, createdAt: "2026-12-15T18:00:00.000Z" }),
    ], NOW)).toHaveLength(1);
  });

  it("skips receipts without a scanned vendor or total", () => {
    expect(findDuplicateGroups([
      receipt("a", { parsedVendor: null }),
      receipt("b"),
      receipt("c", { parsedTotal: null }),
    ], NOW)).toEqual([]);
  });

  it("keeps a dismissed pair out of later alerts in either ID order", () => {
    const pair = canonicalReceiptPair("b", "a");
    expect(pair).toBe("a:b");
    expect(findDuplicateGroups([receipt("a"), receipt("b")], NOW, 30, [pair])).toEqual([]);
  });
});
