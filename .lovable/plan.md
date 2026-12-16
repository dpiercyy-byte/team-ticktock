# Automatic duplicate receipt alert (Option 5)

## What you will see

- On the Receipts tab, nothing new appears while everything is clean.
- When two or more receipts from the last 30 days look like the same purchase, an amber alert appears under the totals row:
  "2 possible duplicates", the vendor, amount and date of the first match, and a Review button.
- Review opens a pop-up that shows each group of look-alike receipts side by side: photo, vendor, total, date, who added it and the job site.
- Each receipt in a group has two choices:
  - Delete duplicate: removes it using the existing delete, which also checks Google Sheets and reports the result.
  - Not a duplicate: keeps both and hides that pair from the alert for good.
- When the last group is cleared, the alert disappears.

```text
[ search ........................ ] [filter]
48 receipts · Total: $6,214.70     [+ Add] [v]
+--------------------------------------------+
| (icon) 2 possible duplicates      [Review] |
|        The Home Depot · $142.50 · Dec 4    |
+--------------------------------------------+
receipt cards...
```

## What counts as a duplicate

- Same vendor (ignoring capitals, spacing and punctuation, so "THE HOME DEPOT" matches "The Home Depot").
- Same total, to the cent.
- Receipt dates the same day or one day apart. When a receipt has no scanned date, its upload day is used.
- Only receipts dated or uploaded within the last 30 days.
- Receipts not yet scanned (no vendor or total) are skipped.

## Icon

"Pages with X" as shown in the mock-up, unless a different one is picked from the list.

## Technical details

- New `src/lib/receipt-duplicates.ts`: pure `findDuplicateGroups(items, now, days = 30)` returning groups of receipt ids, plus a vendor-normalising helper. No server call and no AI use; it runs on the list `listAllReceipts` already returns (`parsedVendor`, `parsedTotal`, `parsedDate`, `createdAt`).
- New `tests/unit/receipt-duplicates.test.ts`: exact match, one-day-apart match, different total not matched, older than 30 days ignored, unscanned ignored, dismissed pair ignored.
- `src/components/admin/AdminApp.tsx` (`ReceiptsTab`): `useMemo` over the full unfiltered `items`; amber alert block between the summary row and the list; review dialog reusing `setConfirmDel` so deletion goes through the existing confirm + Sheets verification path.
- "Not a duplicate" persistence: new table `receipt_duplicate_dismissals` (pair of receipt ids, unique, cascade on receipt delete) with deny-all RLS, and two admin-token server functions in `src/lib/reimbursements.functions.ts` to list and add dismissals, so the choice follows you across phone and desktop.
- Styling: alert uses the warning colour mix already in `styles.css` with `rounded-xl`; Review uses the default light-blue button.
- Add a rule to `AGENTS.md` for where duplicate matching lives.

## Optional ideas

- Warn at upload time when a new receipt matches an existing one.
- A small count on the Receipts tab in the bottom bar.
