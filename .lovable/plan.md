# Carry the light blue look across the app

## 1. Replace deep blue buttons with the light blue style
- Change the app's default button look so every solid deep blue button becomes the light blue style used by the Entries "Add entry" button and day headers: light blue fill, thin blue outline, soft rounded corners, black text.
- Hover (desktop): slightly stronger blue fill and the same faint glow as the tabs.
- Applies everywhere the default button is used: Entries, Payout, Receipts, Schedule, Job Sites, Workers, Settings, dialogs (Save, Add, Mark paid, etc.) and the worker side (clock in/out screens).
- Red delete buttons and plain outline/ghost buttons stay as they are.
- Clock In / Clock Out on the worker screen: keep them visually strong so workers can't miss them (light blue fill with a stronger outline); flagged as a decision point below.

## 2. Fix the blue outline gap when a tab grows
- First step: reproduce on the bottom bar and the Payout Pending/Weekly/Lifetime tabs at desktop hover and mobile tap to confirm exactly which line stays small (the outline, the hover glow, or the focus ring left after tapping).
- Then make the darker blue outline belong to the tab itself so it grows together with the tab during the "inflate", with no gap between the light blue fill and the line.
- Remove the separate focus ring that appears after tapping on mobile (keep a keyboard-only focus outline).

## 3. Same black text in all light blue buttons and tabs
- Agreed: one consistent text color reads cleaner. Selected tabs (bottom bar, Payout tabs, Schedule week picker) and all light blue buttons use the same near-black text instead of blue.
- Icons inside the selected bottom-bar tab also switch to the same black for consistency.

## Technical details
- `src/components/ui/button.tsx`: default variant → `cw-btn` style (bg primary 14% mix, border primary 25–45%, `text-foreground`, rounded-xl); add hover rule in `src/styles.css`.
- `src/styles.css`: `.c-subtab[data-state=active]` color → `var(--foreground)`; `.c-nav-item--active .c-nav-icon` color → foreground; move active/hover border onto the scaled element and drop TabsTrigger `ring-offset` focus ring in favor of `:focus-visible` only.
- Audit for hard-coded `bg-primary` buttons (not via the default variant) in AdminApp, WorkerApp, SchedulePanel, EntryQuickTools and swap to the shared class.
- Parked Ledger pages are left untouched.
- Verify in the browser at desktop and mobile widths.

## Decision point
- Worker Clock In / Clock Out: switch to light blue too, or keep them solid for visibility.
