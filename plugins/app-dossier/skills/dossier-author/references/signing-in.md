# The user signs in by hand

Signing in is always the user's job, so that credentials never reach you or your tool calls. Don't ask for
passwords or one-time codes, and don't enter any, even if the user posts them in the chat. This holds for
every step of a sign-in (password, second factor, CAPTCHA, an expired session). A hook denies typing into a
field that names a password; never work around it.

1. Open the login page.
2. Ask the user to sign in in that browser and to tell you when they are done. If a screen reader runs on
   that machine, warn them that it may speak what they type, and that a tool that records it keeps it.
3. Wait for their answer. Until then, don't send input and don't take snapshots or screenshots.
4. Check that they are signed in, without a snapshot at first: it includes what is in text fields, password
   fields too. Look at the URL and title (`browser_tabs` with `action: "list"`) and ask the user to confirm that
   the sign-in form is gone. Only then take a `browser_snapshot`.

If the user can't reach the browser (a headless one, or one on another machine), agree on another browser, or
describe only what can be seen without signing in and put the rest into `questions.md`.
