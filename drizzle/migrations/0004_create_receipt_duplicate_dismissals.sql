CREATE TABLE public.receipt_duplicate_dismissals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_a_id UUID NOT NULL REFERENCES public.reimbursements(id) ON DELETE CASCADE,
  receipt_b_id UUID NOT NULL REFERENCES public.reimbursements(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT receipt_duplicate_dismissals_distinct_receipts CHECK (receipt_a_id <> receipt_b_id),
  CONSTRAINT receipt_duplicate_dismissals_ordered_pair CHECK (receipt_a_id < receipt_b_id),
  CONSTRAINT receipt_duplicate_dismissals_unique_pair UNIQUE (receipt_a_id, receipt_b_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.receipt_duplicate_dismissals TO authenticated;
GRANT ALL ON public.receipt_duplicate_dismissals TO service_role;

ALTER TABLE public.receipt_duplicate_dismissals ENABLE ROW LEVEL SECURITY;

CREATE INDEX receipt_duplicate_dismissals_receipt_b_id_idx
  ON public.receipt_duplicate_dismissals (receipt_b_id);