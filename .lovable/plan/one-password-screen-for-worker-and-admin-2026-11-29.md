# One password screen for Worker and Admin

## What changes
- **Same screen for both.** The Worker and Admin tabs sit on the same page layout: logo, one password box, one blue **Sign In** button. Switching tabs only changes the subtitle and what the password does, so the screen barely moves.
- **Worker tab:** no name list. The worker types their PIN in a box that says "Enter password" and taps Sign In. Their own PIN finds them and signs them straight in, then they land on their clock-in screen like today. A wrong PIN shows "Invalid password".
- **Admin tab:** works the same as now, with the "Enter password" placeholder.
- **Sign In button:** white text on the blue gradient on both tabs (replaces the black "Continue"). It grows slightly when you hover on a computer, and grows the same way while you press it on a phone.
- **Password box:** label, placeholder and typed text use the app's normal font. An eye button on the right shows or hides what you typed.
- **PINs must be unique.** When you add a worker or change their PIN in Workers, the app blocks a PIN another worker already uses, with a clear message. If two current workers already share a PIN, the one typing it gets "That PIN matches more than one worker, ask your admin to change it" instead of being signed in as the wrong person.

## Technical details
- New shared `src/components/PasswordSignIn.tsx` (logo, `SignInSwitch`, password input with an eye toggle, submit button) used by `PinLogin` in WorkerApp.tsx and the admin login in AdminApp.tsx. Each passes its own subtitle, mutation and pending state.
- Server `workerLoginByPin` in `src/lib/auth.functions.ts`: validates the PIN (4–12 characters), loads all active workers' `pin_hash`, and runs `verifyHash` against each. Exactly 1 match signs the token as today. 0 matches returns "Invalid password". More than 1 returns the duplicate message. The old `workerLogin` stays in place but goes unused. Stored worker sessions are untouched, so nobody gets signed out.
- `createWorker` and the PIN reset in `src/lib/workers.functions.ts`: before hashing, check the new PIN against the other workers' hashes and reject a match.
- Button class: `transition-transform duration-150 hover:scale-[1.03] active:scale-[1.03] motion-reduce:transform-none`, and `color: var(--primary-foreground)` inline.
- Input: `font-sans`, `type` toggles between `password` and `text`, and an eye/eye-off button with aria-label "Show password" / "Hide password".
- Verify in Playwright: tab switch keeps the layout, the eye toggle works, a wrong worker PIN shows the error, and the hover-scale is applied.
