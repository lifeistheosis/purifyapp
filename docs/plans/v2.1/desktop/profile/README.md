# The profile, built for the website

**State: finished by its builder, December 27, 2026. Waiting for a fresh checker.** Round 1 of `../README.md`: note 31 (`../../suggestions/notes/31-profile-computer/`) with the tiles, the Nativity star and the Dormition lilies of note 54 (`../../suggestions/notes/54-profile-pieces/`). Built in a copy outside the repository; no app code of it is on the branch.

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/profile/profile.patch`. Tried on `3a8fbb37`: it goes on whole, with no type error.

**Then, until a priest has read the lilies' source:** `git apply --3way docs/plans/v2.1/desktop/profile/lilies-wait.patch`. The round goes up with it unless the Overseer says otherwise.

| Picture | What it shows |
|---|---|
| `before-after.jpg` | The first screen, today and new, on a computer and on a phone |
| `pack.jpg` | The whole pack once more, as he asked: every tile, the star, the lilies, and where Plus is tried |
| `readers.jpg` | A member of Plus, a reader's first day, Arabic |
| `name-before-after.jpg` | Where the page says its name |

The reader is made up, and so is every number.

## The lilies: one line takes them out

`components/community/profile/art/frames.ts`, line 230:

```
  "dormition-lilies": lilies,
```

`lilies-wait.patch` takes that line out, and a reader who wears the lilies sees them as they are in the app today. Nothing else changes. Tried both ways, and by eye with the line out: the tile and an open profile wear the old lilies, where `pack.jpg` shows the new ones. Types 0 errors, every unit test passes, every frame drawn (`lib/profile/__tests__/framesDraw.test.ts`); lint then gives one warning, for the drawing nobody calls. The old drawing stays in `AvatarFrame.tsx` for this, and goes once a priest has said yes.

## Where the page says its name

"Your account" stands in one quiet line over the four sections, in the left column. It names the rows it stands over, it stays in sight on every section, and nothing the reader came for moves down. It is the app's own line, in every language already. On a phone nothing changes: the bar names each screen.

## Built as the two notes ask

- The card is flat, with 8 px more over its picture. Names are in DM Sans wherever the card stands, an open profile and the window of Plus included.
- One Edit. The name is the editor's first field.
- The second patron saint chooser is out of Data.
- **The seven pieces he refused and the Paschal light are not in it.** They are drawn as today; the eggs, the dove and the older frames only lose the light behind them, as note 54 says.
- Note 32, "My saint is not here", is not in it.
- The handle in Arabic and "Try again" at 44 px were mended on the branch before this.

## No light on the page

His rule "No spotlight, no glow" (`.claude/rules/design.md`) came after his yes to the drawing, so what was lit in it is flat, on every palette:

| Piece | Now | Where it is made | Also seen on |
|---|---|---|---|
| "5 days" | Plain white | `components/today/StreakRow.tsx` | You, and the app's Today |
| Today's bead on the rope | Told by its size alone | `components/streak/PrayerRope.tsx` | You, and the app's Today |
| Where you left off | One ground and a hairline. Its arrow and its line are plain white too | `components/you/PickUpCard.tsx`, `.you-pickup` | You |
| The two places beside it | One ground on Light, where they had a paler top | the same file, `.you-flat` | Profile on a computer only |
| The verse kept | The light behind the cross is out, and the cross is plain | `components/you/KeptVerse.tsx` | You |

Each is changed in the one shared component, so no piece wears two looks. The apps' walk (`scripts/export-walk.mjs`) asked for the lit card and the lit cross, and asks for the flat ones now.

**Light that is still in the app, on pieces this page does not draw. Not touched:** Today's verse of the day, Remember the verse and the speaker's band; the evening card's bead, which breathes; the red flame in the window the rope opens; Follow, the name day card and the favorite verse on an open profile; the Plus button in the top bar.

## Found while building, and mended

1. **The reader could not change their name.** Note 31 took away the Edit that did it, and the editor had no field. It has one now, saved to both places the name is read from. A refusal is said, and what was typed stays.
2. **The card was drawn twice, one of them hidden.** It asked the website twice, and the picture that travels from You landed on the hidden one. One is drawn at a time (`components/account/useColumn.ts`), and the apps never draw the column.
3. **Things moved while the page loaded:** the column on a first visit, the kept verse when its words came, and Security's cards, which went down 179 px (that one is on the live site today).
4. **A gilded name lost the foot of its g** in DM Sans.
5. **Two tap areas in the editor were small,** both today's own: the handle at 43 px, the colour pickers at 27.
6. The editor's section titles are in DM Sans with the rest of the account.

## Checked, on the built website

- **Types** 0 errors. **Lint** 0 errors. **Unit tests:** 18,858 pass, none fails. **The website builds.**
- **`checkMock` with pixels, on the seven palettes:** Profile, Security, Data, Sessions and the editor, at 390, 800, 1032 and 1440, in English and in Arabic: all pass. Profile also for a member and for a first day.
- **Every control tapped** on the four sections and the editor, on a computer and on a phone, each on a fresh page. In the danger zone, both warnings open and close again, and Sign out leads home.
- **What moves while it loads,** with every answer 1.2 seconds late, on a known device and on a first visit: nothing on the four sections, at the four widths.
- **Each address opened straight,** gone back from and forward to. The column stays where it is from section to section, and its foot shows on a screen 720 high.
- **The name:** saved, refused, put back, and on the card behind at once.
- **The picture carried** from You lands on the card.

The suite, types, lint and the build are of the final code, with the light out. So are, on Profile: `checkMock` (12 runs, all pass), every control on a computer and a phone, and what moves. You was measured too, on a phone, in English and in Arabic: the rope, where you left off and the verse all pass. The light is not on Security, Data, Sessions or the editor, so their runs are from the build just before.

## Not checked

- The app's own Today with the flat rope: the website does not draw the rope there. A unit test holds it.
- A real phone, and Safari or Firefox: all of it is Chromium.
- The apps' export and its walk (`scripts/export-walk.mjs`, near line 2931): they build after December 29.
- A real account: the reader is made up, and no save reached a real server.
- `checkMock` on the open profile in Community and in the window of Plus. They were looked at, not measured.
- Languages other than English and Arabic.

## Still there, for a later hand

- **The top bar settles by a hair** as a page loads, on every page of the site. It is today's own.
- **The editor moves as it opens:** its outline is taller than its heading, and the verse on its card comes late. Today's own too.
- **With less motion asked for, the Paschal light's tile is empty:** its sparks rest under the edge. It is today's drawing, and his answer on that piece is awaited.
- On an open profile the badges' names and two short notices are in the serif, as today.
- **On Light, a faint dark box stands behind the badges on You's picture.** Seen in passing, on a page this job does not touch but for the pieces above. Its cause was not looked for.
- **No longer drawn, left in place:** `components/profile/CommunityCardPreview.tsx` and `components/profile/ProfileStats.tsx`.

## For the checker

Your own eyes first. Two tools in `kept/`, if they help: `tap.mjs` taps every control of a page, `shift.mjs` says what moves as it loads. Both run in a copy that holds the patch, beside `reader.mjs` (`../../suggestions/notes/`). Start the website with `NEXT_PUBLIC_SHOP_ENABLED=true`, or the top bar loses the Shop.

**The risk:** middling. All four sections of the account stand in the new frame, and changing the name goes through a new path. **The way back** is the patch in reverse; no data changes shape.
