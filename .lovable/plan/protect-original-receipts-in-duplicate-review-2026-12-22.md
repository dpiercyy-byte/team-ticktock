# Protect original receipts in duplicate review

## Goal
Keep automatic duplicate alerts available after an upload, but show only newer possible duplicate copies. Do not display the earlier original as a receipt card or offer to delete it from duplicate review, protecting the copy Micheal may already be using in Google Sheets and job tracking.

## Changes
1. Identify earlier and newer copies using upload timestamps, not receipt purchase dates or receipt IDs. The current matching helper sorts IDs, which does not establish upload order.
2. Keep the existing vendor, total and matching/adjacent purchase-date rules and 30-day scope. Only suggest a newer receipt when it directly matches an earlier receipt; do not treat an indirect chain of matches as proof.
3. Count only the newer possible duplicate copies in the automatic alert and use a newer copy for its preview text. Keep the pages-with-X icon and existing alert placement.
4. In Review, show only newer copies, labelled **Newer upload — possible duplicate**, with their upload date/time and existing receipt details. Add a short explanation: **The earlier receipt is kept out of this review to prevent accidental deletion.** Do not claim its Google Sheets row has been highlighted or processed; the app cannot infer Micheal's work from upload order.
5. Offer **Delete newer copy** and **Not a duplicate — keep both** for each newer copy. Keep dismissals tied to the actual matching receipt pair. Deleting a copy must refresh the review and preserve the earliest original if more copies remain.
6. Make the deletion confirmation explicitly identify the newer upload. Continue the existing exact-ID Google Sheets deletion check and success/warning feedback. Leave ordinary receipt deletion elsewhere unchanged.
7. If upload timestamps are missing, invalid or tied so an earlier copy cannot be established safely, do not offer deletion through duplicate review for those ambiguous copies.

## Technical details
- Update the duplicate matching helper in `src/lib/receipt-duplicates.ts` to expose earlier-reference and newer-copy relationships with stable ordering and direct-match safeguards.
- Update duplicate alert, review and confirmation handling in `src/components/admin/AdminApp.tsx` to use newer-copy targets only and recheck target eligibility before submitting a duplicate-review deletion.
- Reuse the existing dismissal storage and verified Google Sheets deletion service. No new table, AI call, Google Sheets format change or automatic deletion is needed.
- Preserve the current 30-day matching scope and available receipt list; expanding historical matching is outside this change.

## Verification
- Extend unit tests for newer-copy selection regardless of ID or input order, three-copy groups, direct versus indirect matches, dismissals, ambiguous timestamps and preservation of the original after deleting a newer copy.
- Check the running app on phone and desktop using isolated sample data: only newer cards appear, the alert count excludes originals, confirmation targets the newer ID, keep-both works, and deleting a newer copy leaves the original untouched.
- Verify Google Sheets success and warning feedback with simulated responses; do not delete real receipts or change Micheal's sheet to test this.
- Read the final build checks and run the relevant tests before reporting completion.
