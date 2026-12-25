# Test build 116

Replaced by build 117 (`build-117.md`) at his word on it: "the app feels clunky".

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
- **"Come with me on Sunday"** on Find a parish (`docs/plans/v2.1/come-with-me.md`): his yes.
- The search that finds a saint however the name is typed, and by the other names each is known by.
- Listen on the day's own verses from their first word, and across chapters.
- A priest's welcome when he is accepted. Whatever opens on a page is seen (About, on a computer).
- January's verses of the day. The 2.1 note as 2.1 now stands: thirty saints, two History stories, the rope.

## Read before he was told

Finished 22:21 UTC on 2026-12-24 and published to the android-release download at 22:20. The APK is whole (unzip finds no
errors): net.purifyapp.purify, **version 2.1, build 116** (versionCode 116), 91.8 MB (build 115's was 91.7 MB). It talks to
the main web's database alone. In its files: the hand's line written onto the page (`--rope-hand`), the rule that outweighs
the themes' foot room, the invitation, and "Thirty new saints" on What's new. Its own files were then walked: coming to the
rope from Prayers moves nothing (the walk that had failed on the build before), and the page holds still.

## His steps

Uninstall the Purify on the phone first, then install `app-release.apk` from the android-release download, and start it as
a new reader. What was kept on the phone alone, without an account, goes with the old one.

## His yes, the same evening ("yes to all three")

- "Come with me on Sunday" on Find a parish.
- Discover's Arrange list with each section's name alone (A, from build 115).
- **Save** and **Saved** on the prayer pages, where they said Bookmark (from build 115).

## Still open, named

- **The Pentecost picture is a little soft** on its prayer page, as are the Crucifixion, the Entombment, the Vladimir icon
  and the Resurrection. Larger copies of the same icons are needed before the stores.
- **The update minimum**: 30 new saints and 2 History stories are in; 0 of 2 chants and 0 of 2 prayers. It holds for the
  stores, which take 2.5, and not for the website.
- **iOS**: not built, at his word.

## Next

At his "put it live": 2.1 whole on the website (the live site's code is inside this branch), its note dated that day, then
the repository private (`docs/plans/his-notes.md`, 45).
