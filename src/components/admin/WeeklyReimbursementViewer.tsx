import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { FileText, MapPin } from "lucide-react";
import { listAllReceipts } from "@/lib/reimbursements.functions";
import { belongsToReimbursementWeek } from "@/lib/weekly-receipts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export type ReimbursementView = "popup" | "tab" | "inline";

export function WeeklyReimbursementViewer({ token, updateToken, workerId, weekStart, onOpenReceipts }: {
  token: string;
  updateToken: (token: string) => void;
  workerId: string;
  weekStart: string;
  onOpenReceipts: () => void;
}) {
  const list = useServerFn(listAllReceipts);
  const [viewing, setViewing] = useState<{ url: string; mime: string | null } | null>(null);
  const q = useQuery({
    queryKey: ["weekly-reimbursement-receipts", workerId, weekStart],
    queryFn: async () => {
      const result = await list({ data: { token, workerId, weekStart, kind: "worker", withReceiptOnly: false } });
      updateToken(result.token);
      return result.items.filter((r) => belongsToReimbursementWeek(r, workerId, weekStart));
    },
  });
  const money = (amount: number) => amount.toLocaleString("en-CA", { style: "currency", currency: "CAD" });
  return <div className="space-y-3">
    {q.isPending ? <p role="status" className="text-sm text-muted-foreground">Loading this week’s reimbursements…</p>
      : q.isError ? <div role="alert" className="space-y-2"><p className="text-sm">Could not load this week’s receipts.</p><Button onClick={() => q.refetch()}>Try again</Button></div>
      : <>
        <p className="text-sm text-muted-foreground">{q.data.length} {q.data.length === 1 ? "reimbursement" : "reimbursements"} · {money(q.data.reduce((sum, r) => sum + r.amount, 0))}</p>
        {q.data.length === 0 && <p className="rounded-xl bg-muted/40 p-4 text-sm">No reimbursements for this worker and week.</p>}
        {q.data.map((r) => <article key={r.id} className="flex gap-3 rounded-2xl border border-border bg-card p-3">
          {r.receiptUrl ? <button type="button" aria-label={`View receipt: ${r.parsedVendor || r.description}`} className="h-28 w-20 shrink-0 overflow-hidden rounded-lg bg-muted/40" onClick={() => setViewing({ url: r.receiptUrl!, mime: r.receiptMime })}>
            {r.receiptMime === "application/pdf" ? <FileText className="mx-auto h-8 w-8 text-primary" /> : <img src={r.receiptUrl} alt={r.parsedVendor || r.description} width={80} height={112} className="h-full w-full object-contain" />}
          </button> : <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-lg bg-muted/40 p-2 text-center text-xs text-muted-foreground">No photo attached</div>}
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-semibold break-words">{r.parsedVendor || r.description || "Reimbursement"}</p>
            {r.parsedVendor && <p className="text-xs text-muted-foreground break-words">{r.description}</p>}
            {r.parsedDate && <p className="text-xs text-muted-foreground">{r.parsedDate}</p>}
            <p className="border-l-2 border-primary pl-2 text-xs text-primary break-words"><MapPin className="mr-1 inline h-3 w-3" />{r.parsedJobSiteLabel || r.billableJobSiteLabel || "No job site"}</p>
            <p className="font-semibold tabular-nums">{money(r.amount)}</p>
          </div>
        </article>)}
      </>}
    <Button className="w-full" onClick={onOpenReceipts}>Open in Receipts tab</Button>
    <Dialog open={!!viewing} onOpenChange={(open) => { if (!open) setViewing(null); }}>
      <DialogContent className="max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl">
        <DialogHeader><DialogTitle>Receipt photo</DialogTitle><DialogDescription>Full receipt for this reimbursement.</DialogDescription></DialogHeader>
        {viewing && (viewing.mime === "application/pdf" ? <iframe title="Receipt PDF" src={viewing.url} className="h-[65dvh] w-full" /> : <img src={viewing.url} alt="Full receipt" width={800} height={1200} className="max-h-[70dvh] w-full object-contain" />)}
      </DialogContent>
    </Dialog>
  </div>;
}