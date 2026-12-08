# Match pending payout labels to receipt labels

## Change
- In Payout → Pending, replace the status pill beside each worker’s name with a small vertical coloured line followed by plain text.
- Remove the pill background, rounded outline, and dot.
- Make the words and line use exactly the same status colour: amber for Unpaid, red for Overdue, and green for Paid when shown.
- Keep the worker card layout, week grouping, amounts, card colours, and Mark paid action unchanged. Leave Weekly and Lifetime unchanged.

## Technical details
- Update the status label in `PendingPayoutsView` in `src/components/admin/AdminApp.tsx`.
- Use semantic status tokens for text and a `border-current` left line, matching the receipt label approach.

## Check
- Check the updated labels at mobile and desktop sizes for wrapping and alignment, and confirm the app compiles without errors.
