# ChatGPT-inspired bottom navigation

## What to mimic

The recording shows a borderless bottom bar with muted inactive icons and a soft, rounded illuminated capsule behind the selected icon. During a tab change, the capsule briefly stretches as it travels, then settles around the new selection. There are no hard outlines or separate boxed buttons.

## Changes

- Remove the bottom bar's top border and each tab's visible border/background.
- Keep the existing Entries, Payout, Receipts, and More tabs, their labels, icons, and ordering.
- Replace the current faint circular icon fill with a wider borderless capsule and a subtle blue radial illumination using the existing theme colors.
- Use dark selected icon and label text for readability; keep inactive items muted.
- Animate one shared capsule between tabs with a short, smooth stretch-and-settle movement similar to the recording.
- Give More the same treatment when Schedule or another secondary section is active.
- Keep Schedule inside More and leave the More menu, tab behavior, content screens, and desktop placement unchanged.
- Preserve comfortable touch targets, the phone safe-area spacing, keyboard focus, and reduced-motion support.

## Technical details

Update `src/components/admin/AdminBottomNav.tsx` and the scoped navigation styles in `src/styles.css`. Use semantic color tokens only; no new packages, backend changes, or stored-data changes. Measure the tab positions for the shared indicator and recalculate them after resize or layout changes. Disable indicator movement when reduced motion is requested.

## Verification

- Check the preview build for errors.
- On phone and desktop, switch among all three main tabs and More; confirm the glow follows the selection and labels remain legible.
- Open More, choose Schedule, and confirm More remains illuminated.
- Check that the bar has no visible dividing border, no clipped glow, and no horizontal overflow.
- Confirm reduced-motion mode selects tabs instantly without the traveling animation.
