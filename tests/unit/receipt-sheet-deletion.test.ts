import { describe, expect, it, vi } from "vitest";
import { receiptDeletionFeedback, verifyReceiptSheetDeletion } from "@/lib/receipt-sheet-deletion";

const settings = { enabled: true, sheetId: "test-sheet", tab: "Receipts" };
const meta = { sheets: [{ properties: { title: "Receipts", sheetId: 7 } }] };
const response = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
const requests = (...bodies: unknown[]) => vi.fn(async () => response(bodies.shift()));

describe("receipt sheet deletion verification", () => {
  it("confirms deletion only after reading back and preserves the original's different ID", async () => {
    const request = requests(meta, { values: [["ID"], ["original"], ["duplicate"]] }, {}, { values: [["ID"], ["original"]] });
    expect(await verifyReceiptSheetDeletion("duplicate", settings, request)).toEqual({ status: "deleted" });
    expect(request).toHaveBeenCalledTimes(4);
    const init = (request.mock.calls as unknown as [string, RequestInit?][])[2]?.[1];
    expect(JSON.parse(String(init?.body)).requests).toEqual([
      { deleteDimension: { range: { sheetId: 7, dimension: "ROWS", startIndex: 2, endIndex: 3 } } },
    ]);
  });

  it("does not confirm when the receipt ID remains after deletion", async () => {
    const request = requests(meta, { values: [["ID"], ["duplicate"]] }, {}, { values: [["ID"], ["duplicate"]] });
    const result = await verifyReceiptSheetDeletion("duplicate", settings, request);
    expect(result.status).toBe("failed");
    expect(receiptDeletionFeedback(result).confirmed).toBe(false);
  });

  it("checks and confirms an already absent line without deleting another row", async () => {
    const request = requests(meta, { values: [["ID"], ["original"]] });
    expect(await verifyReceiptSheetDeletion("duplicate", settings, request)).toEqual({ status: "already_absent" });
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("reports disabled sync without making sheet requests or confirming removal", async () => {
    const request = requests();
    const result = await verifyReceiptSheetDeletion("duplicate", { ...settings, enabled: false }, request);
    expect(result.status).toBe("disabled");
    expect(receiptDeletionFeedback(result).confirmed).toBe(false);
    expect(request).not.toHaveBeenCalled();
  });

  it("does not confirm a missing tab or unconfigured sheet", async () => {
    expect(await verifyReceiptSheetDeletion("duplicate", settings, requests({ sheets: [] }))).toEqual({ status: "tab_missing" });
    expect(await verifyReceiptSheetDeletion("duplicate", { ...settings, sheetId: null }, requests())).toEqual({ status: "not_configured" });
  });

  it("rejects a failed read-back instead of claiming successful cleanup", async () => {
    const request = requests(meta, { values: [["ID"], ["duplicate"]] }, {});
    request.mockImplementationOnce(async () => response(meta))
      .mockImplementationOnce(async () => response({ values: [["ID"], ["duplicate"]] }))
      .mockImplementationOnce(async () => response({}))
      .mockImplementationOnce(async () => new Response("Unavailable", { status: 503 }));
    await expect(verifyReceiptSheetDeletion("duplicate", settings, request)).rejects.toThrow("Google Sheets 503");
  });

  it("deletes repeated exact IDs bottom-up and safely quotes a tab with spaces", async () => {
    const custom = { ...settings, tab: "Dylan's Receipts" };
    const request = requests({ sheets: [{ properties: { title: custom.tab, sheetId: 7 } }] },
      { values: [["ID"], ["duplicate"], ["original"], ["duplicate"]] }, {}, { values: [["ID"], ["original"]] });
    expect((await verifyReceiptSheetDeletion("duplicate", custom, request)).status).toBe("deleted");
    const calls = request.mock.calls as unknown as [string, RequestInit?][];
    expect(calls[1]?.[0]).toContain("'Dylan''s Receipts'!A:A");
    expect(JSON.parse(String(calls[2]?.[1]?.body)).requests.map((r: { deleteDimension: { range: { startIndex: number } } }) => r.deleteDimension.range.startIndex)).toEqual([3, 1]);
  });
});