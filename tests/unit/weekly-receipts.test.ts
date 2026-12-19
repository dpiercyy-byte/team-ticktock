import { describe, expect, it } from "vitest";
import { belongsToReimbursementWeek } from "@/lib/weekly-receipts";

describe("weekly reimbursement receipts", () => {
  const receipt = { workerId: "worker-a", weekStart: "2026-12-13", isAdminReceipt: false };
  it("shows the selected worker's receipts assigned to the selected week", () => {
    expect(belongsToReimbursementWeek(receipt, "worker-a", "2026-12-13")).toBe(true);
  });
  it("excludes another worker's receipts", () => {
    expect(belongsToReimbursementWeek(receipt, "worker-b", "2026-12-13")).toBe(false);
  });
  it("excludes receipts assigned to another week", () => {
    expect(belongsToReimbursementWeek(receipt, "worker-a", "2026-12-20")).toBe(false);
  });
  it("excludes company receipts from worker reimbursements", () => {
    expect(belongsToReimbursementWeek({ ...receipt, isAdminReceipt: true }, "worker-a", "2026-12-13")).toBe(false);
  });
});