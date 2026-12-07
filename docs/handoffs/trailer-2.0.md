# Baton: the 2.0 drop trailer, an edit and then an explanation

From the arbiter (session_01VuYTwc1qekL8Gg5GoJmqaf), 2026-12-07. A chat at his word, for this one job.

## His word

2026-12-07: "we need to work on a v2.0 update video. one thats a edit then a explanation. we need high quality and premium editing. make a new chat solely dedicated on making this new drop trailer video".

## What it is

The trailer for the 2.0 drop: Google Play serves 2.0 since 2026-12-07 and the App Store has it in review. Two parts in one video:

1. **The edit:** Purify's own style of edit, cinematic and premium, cut to its song.
2. **The explanation:** what 2.0 brings, in plain words, on the app's real screens.

## What it is made from

- What 2.0 is: the drop's points (`docs/plans/v2.0/drop.json`, `points`), its What's New (the `appstore-whats-new` piece) and the 2.0 note (`data/changelog/entries.json`). Say nothing the note does not say, and never promise Plus to every reader.
- Its banner: `docs/plans/v2.0/update-images/`.
- The app's screens: real ones only, never drawn by hand. The website runs 2.0 (purifyapp.net); `scripts/release-pictures.mjs` takes a release's screens from it, at a phone's size.
- The edits before it: `docs/plans/promo-edits/` (edit 6 is the newest: its `RECORD.md` and `edit.py`, with the depth from a local depth map, `view3d`).

## The rules that bind it (CLAUDE.md, his words)

- Every beat carries a cut. A reference he names is copied in its full style.
- The master carries its audio. Pictures, clips and sound need not be public domain for an edit (a post can be muted or taken down at a holder's request: the risk he accepted).
- No bounce, no ghost trail, no light rays, no sparkle; nothing in an icon is redrawn. Depth makes an edit. No flash limit in edits.
- Designs in the app's sans (DM Sans), no parchment, no galaxy band; phone first.
- `lib/marketing/__tests__/noBounce.test.ts` and `promoLooks.test.ts` read every edit's renderer from edit 3 on: put yours where they read it (`docs/plans/promo-edits/edit-7/`).

## How

- The Fable designer's card (`docs/roles/fable-designer.md`). Super simplified mode with him: short, plain, explained, with pictures.
- **First, with him:** the song (or a reference edit to copy), voice or words on screen for the explanation, its length, and its shapes (9:16 for TikTok, Reels and Shorts first). Then a storyboard of stills, one per beat of the edit and one per point of the explanation, with a short reason for each choice. Nothing is rendered before his yes, and one version unless he asks for more.
- Ask the arbiter before anything that costs: a full render, a set of variants, a paid generation tool.
- Branch `ccr-07896cf2-bo0afd`, your own folder alone (`docs/plans/promo-edits/edit-7/`); `git pull --rebase` before every push. Masters and large files stay out of git, and are sent to him with SendUserFile.

## Report

To the arbiter (send_message to session_01VuYTwc1qekL8Gg5GoJmqaf) at the plan, at the storyboard, and at the master: what it is, the hashes, the files, what waits on him.
