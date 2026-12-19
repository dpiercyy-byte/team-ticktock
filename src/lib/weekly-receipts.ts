export function belongsToReimbursementWeek(
  receipt: { workerId: string | null; weekStart: string; isAdminReceipt: boolean },
  workerId: string,
  weekStart: string,
) {
  return !receipt.isAdminReceipt && receipt.workerId === workerId && receipt.weekStart === weekStart;
}