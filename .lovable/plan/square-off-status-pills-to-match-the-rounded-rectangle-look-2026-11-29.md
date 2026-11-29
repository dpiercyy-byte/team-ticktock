# Square off status pills to match the rounded-rectangle look

## What changes
The Paid / Unpaid / Overdue status tags (and the tip/short tags next to them) currently use fully round "capsule" ends. They will switch to the same soft rounded-rectangle corners used by the day cards, tabs and buttons, with a thin matching outline, so they read as part of the same family. Colors stay the same (green paid, yellow unpaid, red overdue). Avatar circles, little status dots and the round icon buttons stay round.

Where it applies:
- Payout → Weekly list (status tag + tip/short tag)
- Payout → Pending list (Paid / Unpaid / Overdue tag + tip/short tag)
- Entries week status tag at the top of a worker's timesheet
- Small tags on Receipts cards (status labels)

## Technical details
- In `src/components/admin/AdminApp.tsx`, replace `rounded-full` with `rounded-lg` on the status pill spans at ~lines 794, 2394, 2403, 2416, 3306, 4437, 4465, and add `border border-current/20` for a faint outline matching `.cw-day-card`.
- Leave `rounded-full` on avatars (752, 1675, 2387, 4734), dots (3273–3283, 4467), icon buttons (671–700), count bubbles (3102) and progress bars (4121).
- No logic or data changes.
