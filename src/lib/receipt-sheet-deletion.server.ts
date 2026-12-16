import { supabaseAdmin } from "./db.server";
import { verifyReceiptSheetDeletion, type ReceiptSheetDeletion } from "./receipt-sheet-deletion";

export async function deleteReceiptSheetRow(receiptId: string): Promise<ReceiptSheetDeletion> {
  try {
    const { data: settings, error } = await supabaseAdmin.from("app_settings")
      .select("google_sheet_id, google_sheet_tab, sheet_sync_enabled").eq("id", 1).single();
    if (error || !settings) throw error ?? new Error("Receipt sheet settings unavailable");
    return await verifyReceiptSheetDeletion(receiptId, {
      enabled: !!settings.sheet_sync_enabled,
      sheetId: settings.google_sheet_id,
      tab: settings.google_sheet_tab || "Receipts",
    }, async (url, init) => {
      const lovKey = process.env.LOVABLE_API_KEY;
      const connKey = process.env.GOOGLE_SHEETS_API_KEY;
      if (!lovKey || !connKey) throw new Error("Google Sheets connection unavailable");
      return fetch(url, { ...init, headers: {
        ...init?.headers, Authorization: `Bearer ${lovKey}`, "X-Connection-Api-Key": connKey,
      } });
    });
  } catch (error) {
    console.error("Receipt sheet deletion verification failed", error);
    return { status: "failed" };
  }
}