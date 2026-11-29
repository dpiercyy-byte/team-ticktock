# Worker / Admin tabs above the sign-in card

## What changes
- The worker sign-in screen and the admin sign-in screen each get a two-tab switch at the top: **Worker** | **Admin**.
- The tab for the screen you're on is selected (black text). A short blue bar sits under it.
- On a computer, when you move the mouse over the other tab, the blue bar slides under it to show where you'd go. Move the mouse away and it slides back.
- On a phone, tapping the other tab slides the bar across first, then opens that sign-in screen.
- The old "Admin sign in ›" link (worker screen) and "‹ Back to worker app" link (admin screen) are removed, since the tabs replace them.
- The blue Continue and Sign In buttons, the password box and the PIN pad stay as they are.

```text
 ┌───────────────────────────┐
 │   Worker        Admin     │
 │   ▔▔▔▔▔▔                  │  ← blue bar follows mouse / tap
 ├───────────────────────────┤
 │   (existing sign-in form) │
 └───────────────────────────┘
```

## Technical details
- New shared `src/components/SignInSwitch.tsx`: props `active: "worker" | "admin"`. Two links (`/` and `/admin`) in a `c-subnav`-style container, plus an absolutely positioned indicator (`h-[3px] rounded-full bg-primary`) whose `transform: translateX` follows a `hovered ?? active` index, with a 200ms ease transition and a reduced-motion guard.
- Phone tap: on click of the inactive tab, set the indicator, wait ~180ms, then navigate.
- Render it at the top of the worker sign-in screen (WorkerApp.tsx, above the PIN form) and the admin login (AdminApp.tsx, above the logo); remove the two text links.
- Verify with Playwright at desktop (hover moves the bar) and 390px (tap slides, then navigates).
