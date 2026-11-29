# What we have done since 1.9

One entry per change readers can see, under its category, with the commit and whether it is live, gated, or waits for the store builds.

Kept from 2026-11-28 on, at his word that day ("when v2.0 comes out incorporate it into the patch notes"). What 2.0 carries from before then is in `SCOPE.md` (A to C); the note is written from both. Each entry's first line is the reader's line, as the note will say it.

## Fixes

- **"Listen on the Verse of the Day plays only the words the card shows."** A long verse shown in part played whole (his word, 2026-11-28). `9ccf5a90`, `55031420`. Waits for the store builds.

## Saints

## Library

- **"On a computer the Bible's words stand in the middle, and a click on a verse opens the same tools as on a phone."** The hover circles beside every verse are gone (his word, 2026-11-29). Website: at his yes on the screens.

- **"Discover on a computer shows every place in the library with its picture, as the app does."** The pills and icon cards gave way to the phone's doors, side by side (his word, 2026-11-28: "push out the discover redesign update"). `66b50939`. Website only: on the main web from `c3ae34f2` (2026-11-28, his word: "make the ui desk top changes public"; the way back is `1aea88f7`), cut from main with Silver Night's tiles left out, since main has none.
- **"On the website's front page, the verse stands on white."** Nahum 1:7 on the palette's own white, where it stood on black (his word, 2026-11-28: "make this places background white rather than black"). `1c3ed590`. Website only: on the main web from `23d85812`, in the same push.

## Shop

## Perks

## Stats

## Community and plain lines

- **"Your account's list is simpler: What's new, Purify Plus, Settings, Privacy, About, Support, Sign out."** Your rule and Prayer campaigns left the list, on a computer and on You (his word, 2026-11-29: "Remove Your Rule button and incorporate the names into the prayer section (And Schedule this buttons removal in the settings for v2.0)", the same for Prayer campaigns). **"The names you carry are counted on Prayers' Your rule."** Website: live at his "yes silent push these changes live". The apps: with 2.0's batch, as he asked.
- **"On a computer, the Reader's panel scrolls, and every window opens smoothly."** (his words the same day: "make the reader scrollable", and "everytime something like this window pops up its laggy": a centred window no longer blurs the whole page behind it; measured 60 frames a second and a worst frame of 17ms, from about 40 and 67ms). Website: live with the above.

- **"Edit your campaign whenever you open it: change its icon and what you ask prayers for. Its name stays as it was started."** Also on a computer, where the campaign's ••• menu was missing. Edits after a moderator's read stay up, and the moderators are told (his word, 2026-11-28). Website: on the main web from `5abe8e6a` (2026-11-29, his "yes", with "ensure it doesnt interfere with already existing mobile builds (crucial rule)"; the way back is `a43e26d4`). Read against the store builds' own code first: they read campaign answers without strict checks, so `banner` and `editable` are ignored there, and their change sheet still saves its words (a renamed title is refused). The apps: with their next batch. Photos: after his P1 to P3.

## Silent: admin and plumbing

## The website on 2.0

- From `a43e26d4` (2026-11-28) the main web runs 2.0, in silence, at his word: "keep the website public on v2.0 and drop mobile in announcement update batches. (so silently drop v2.0 updates)". The way back is `c3ae34f2`. Every entry above that the website draws is live there from that push; what the apps draw waits for their batch. The store builds are still 1.9 (`data/release/live-apps.json`), held by `scripts/apps-compat.mjs` on every push to main. The gift of Plus went live with it: its table run by hand by the owner, Stripe Tax off, as the shop's checkout has it.

## For the 2.0 merge

- Done in `fc83f475`: main merged into 2.0, and 2.0 pushed to main as `a43e26d4`. Main and the branch are one line again; a mobile batch is cut from the branch as before.

