# Payout tabs: switch to Option C (Underline)

Change the Pending / Weekly / Lifetime tabs on the Payout page to the Underline style from the options picture.

## What you'll see
- One flat light bar holding the three tabs, no separate outlined boxes.
- The selected tab gets a faint blue fill, black text, and a blue line underneath.
- No grow/puff effect on the selected tab, so nothing overlaps.
- On a computer, pointing at another tab gives it a light blue tint.
- Schedule's week arrows and the sign-in Worker/Admin switch stay as they are.

## Technical details
- `src/components/admin/AdminApp.tsx` ~2280-2283: TabsList keeps `c-subnav grid grid-cols-3`, gap reduced to `gap-1 p-1`; triggers switch from `c-subtab rounded-xl border border-border/50` to a new `c-underline-tab rounded-lg px-4 py-2`.
- `src/styles.css`: add `.c-underline-tab` (transparent, no border, no transform, foreground text), hover tint `primary 6%` under `@media (hover:hover)`, and `[data-state="active"]` with `primary 10%` fill plus `box-shadow: inset 0 -3px 0 var(--primary)` for the underline. Existing `.c-subtab` rules untouched since Schedule still uses them.
