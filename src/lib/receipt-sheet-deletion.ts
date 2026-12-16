export type ReceiptSheetDeletion = {
  status: "deleted" | "already_absent" | "disabled" | "not_configured" | "tab_missing" | "failed";
};

type SheetRequest = (url: string, init?: RequestInit) => Promise<Response>;

/** Delete only exact receipt-ID matches, then read back before confirming. */
export async function verifyReceiptSheetDeletion(
  receiptId: string,
  settings: { enabled: boolean; sheetId: string | null; tab: string },
  request: SheetRequest,
): Promise<ReceiptSheetDeletion> {
  if (!settings.enabled) return { status: "disabled" };
  if (!settings.sheetId) return { status: "not_configured" };
  const base = `https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${settings.sheetId}`;
  const json = async (url: string, init?: RequestInit) => {
    const response = await request(url, init);
    if (!response.ok) throw new Error(`Google Sheets ${response.status}: ${await response.text()}`);
    return response.json();
  };
  const meta = await json(`${base}?fields=sheets.properties`);
  const tab = meta.sheets?.find((s: { properties?: { title?: string } }) => s.properties?.title === settings.tab);
  if (!tab) return { status: "tab_missing" };
  if (!Number.isInteger(tab.properties.sheetId)) throw new Error("Missing numeric sheet ID");
  const range = `'${settings.tab.replace(/'/g, "''")}'!A:A`;
  const readIds = async (): Promise<string[][]> => {
    const body = await json(`${base}/values/${range}`);
    if (body.values !== undefined && !Array.isArray(body.values)) throw new Error("Invalid Sheets values");
    return body.values ?? [];
  };
  const ids = await readIds();
  const matches = ids.flatMap((row, index) => index > 0 && row[0] === receiptId ? [index] : []);
  if (!matches.length) return { status: "already_absent" };
  await json(`${base}:batchUpdate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ requests: matches.reverse().map(index => ({
      deleteDimension: { range: {
        sheetId: tab.properties.sheetId, dimension: "ROWS", startIndex: index, endIndex: index + 1,
      } },
    })) }),
  });
  const remaining = await readIds();
  return { status: remaining.some(row => row[0] === receiptId) ? "failed" : "deleted" };
}

export function receiptDeletionFeedback(result: ReceiptSheetDeletion): { confirmed: boolean; message: string } {
  switch (result.status) {
    case "deleted": return { confirmed: true, message: "Receipt deleted — Google Sheets line removed and verified." };
    case "already_absent": return { confirmed: true, message: "Receipt deleted — verified no matching line remains in Google Sheets." };
    case "disabled": return { confirmed: false, message: "Receipt deleted from app. Google Sheets sync is off, so its line was not checked or removed." };
    case "not_configured": return { confirmed: false, message: "Receipt deleted from app. No receipts sheet is configured, so Google Sheets cleanup could not be checked." };
    case "tab_missing": return { confirmed: false, message: "Receipt deleted from app. The configured receipts tab was not found in Google Sheets; check the sheet manually." };
    case "failed": return { confirmed: false, message: "Receipt deleted from app, but Google Sheets removal could not be confirmed. Check the sheet and remove any remaining duplicate manually." };
  }
}