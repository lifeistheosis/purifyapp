# Test build 116, the last of 2.1

His word, 2026-12-24, typed in the overseer's chat: "Finalize version 2.1, but before we launch version 2.1 on the website,
not the app, I want you to ensure that the prayer rope section for the actual animation is optimized ... Mind you, this is
the last version 2.1 we're sending out, just so we could test, right? We're not putting this on the App Store. Remember,
we're putting version 2.5 on the App Store. So don't worry about making iOS builds." Then "let's do it", and "send me the
build when it's ready". It reached him **after the pre-build gate**, Gate 2.1-5
(`docs/handoffs/gate-2.1-5-walks/FINDINGS.md`).

## What it is

**2.1, build 116**, Android. GitHub Actions "Android build" run 51675700011 (run 116), local-first, the main web, publish
on, from branch `build/116` at `c56864996`: the walked tree `4ddaaeeee` with the gate's mends (`b5dea510e`, `bd32bfa64`,
`c56864996`), the invitation's message on a computer (`f68be8e47`), and tests and records. Started 22:08 UTC on 2026-12-24.
The store build numbers in `lib/appUpdate/release.ts` stay 0: no installed app is prompted to fetch it.

What it carries that build 115 did not:

- **The prayer rope**: the page is exactly the screen, with nothing to scroll, on every phone, in every language and under
  every theme; the knots glide on every frame; the light stands in its place from the first frame.
- **"Come with me on Sunday"** on Find a parish (`docs/plans/v2.1/come-with-me.md`), for his yes or no.
- The search that finds a saint however the name is typed, and by the other names each is known by.
- Listen on the day's own verses from their first word, and across chapters.
- A priest's welcome when he is accepted. Whatever opens on a page is seen (About, on a computer).
- January's verses of the day. The 2.1 note as 2.1 now stands: thirty saints, two History stories, the rope.
