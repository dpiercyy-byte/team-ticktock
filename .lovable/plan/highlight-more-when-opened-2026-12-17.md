# Highlight More when opened

When you tap **More**, move the same borderless blue bubble around its icon and name, just like Entries, Payout, and Receipts.

## Behaviour
- Highlight More while its menu is open; do not leave the previous tab highlighted at the same time.
- If you close the menu without choosing anything, return the bubble to the page you were viewing.
- If you choose Schedule or another More page, keep More highlighted.
- Preserve the current spacing, colours, sliding animation, menu placement, and reduced-motion support.

## Technical details
The current navigation highlights More only when a page inside More is selected. Update `AdminBottomNav.tsx` so the open menu also determines the shared bubble position, active text, and icon treatment. Keep page selection indicators distinct from the temporary open-menu highlight.

## Verification
Check opening and dismissing More from each main tab, choosing Schedule, and returning to a main tab on phone and desktop. Confirm only one bubble is shown and it encloses both the icon and name. Run the build checks after the change.
