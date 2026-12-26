# 54. The seasonal frames, the profile effects and their tiles: begun, not finished

**Stopped on 2026-12-26 for a later chat. There is no design to judge yet.** The reading and the choices are done; no piece has been drawn and seen, and none of the app's own code is changed. Lines below are at `3920e2e2`.

His word: "revamped seasonal and profile effects designs" (`docs/plans/his-notes.md`, row 54; his picture is `docs/plans/his-notes/54-seasonal-and-effects.jpg`).

| File | What it is |
|---|---|
| `held.patch` | One new page, `app/draft/pieces/page.tsx`: hands the real editor and card a made-up reader. Nothing else |
| `frames.mjs` | A first draft of the four frames in code. **Written, never run**: it parses, and nobody has seen what it draws |
| `prim.mjs`, `sheet.mjs` | The strokes it draws with, and a contact sheet at four sizes on dark and light. Never run either |
| `cut.mjs`, `face.jpg` | Cuts the reader's picture square, and the cut |
| `today-card.jpg` | Today's card with the Nativity star and Gold dust: the star's three small rays, the dust as a few dots |

## What is weak today

All in `components/community/profile/` unless named.

- **Three widths of tile**, 76, 84 and 96px (`ProfileEditor.tsx:1209`), in rows that wrap (877, 896, 934): that leaves the strip at the right.
- **"Candlelight" is cut** by a two-line clamp on one long word (1215). "Returns May 2" breaks because its line may wrap at 96px.
- **Out of season is dimmed and cannot be tapped** (`disabled`, 905 and 920; `opacity-55`, 1211), so nobody can try what is coming.
- **The effect tiles are cropped cards, not small ones.** The stage is 64 by 40px (924, 946), while a flake or speck still travels the 344px of a whole card and fades in over the first 52 (`app/globals.css:12246`), so about one of ten is in the tile at a time, and faint. This is why Snowfall looks like None. Reckoned from the code, not measured.
- **Rays.** The star and the dove each carry three small beams (`AvatarFrame.tsx:393`, `414`), which his rule forbids.
- **Not held still off screen:** the shared page (`SharedProfile.tsx:30`) and the Plus try window (`components/billing/plusTry/TryProfile.tsx:101`, `142`). Only the editor does it.

## What was decided: the tile

- **One grid for every set**, three across on a phone (about 97px each at 390 wide) and beside the card on a computer, six across on a tablet: one width, no strip.
- **The plate is the reader's own card, small**: its own colour and picture. A frame shows on a picture of about 60px (36 today); an effect is drawn at its own size for the plate, never cropped from the large one.
- **The name** in DM Sans under it, on two lines when it needs them, never clamped. Try "Nagyboldogasszony liliomai" (Hungarian) and "Περιστέρι των Θεοφανείων" (Greek).
- **The day alone** under that ("January 6"), unbroken, or "In season"; a screen reader hears "Returns January 6". No new words.
- **Out of season at full strength.** A tap shows it on the card with today's "Preview" mark; `save()` must leave it out, since the server refuses it, and the save bar says its day.
- **Chosen** is a fine ring round the plate.
- Open: five effects and seven frames leave empty places at the end of the last row.

## What was decided: the four frames

All stand on one thin gold ring, so they are a family, and each has one figure and its own outline, so they are told apart at 40px. Fine lines from 56px up, fewer and bolder below (`FINE_FROM`, `AvatarFrame.tsx:442`). The sources here and under the effects are from memory: the clergy check reads them before anything ships.

| Frame | Drawn as | Why | Source |
|---|---|---|---|
| Paschal eggs | Three real eggs at the foot, the front one upright with a pale etched three-bar cross | Few and large, so never red dots; the Cross in front | The red eggs blessed at Pascha; the etching is Slavic folk craft |
| Nativity star | A ring of night, thick at the brow and thin at the foot, in three blues between gold lines; one star of eight equal points, cut in facets | Equal points cannot read as a sparkle; no ray | The half circle of heaven and the star in the Nativity icon |
| Theophany dove | A white dove coming down head first, wings along the ring; engraved water at the foot | Wings above and water below make one outline | The Theophany icon; Matthew 3:16 |
| Dormition lilies | Two stems from the foot, open white lilies, a bud, few leaves | White at both sides, unlike the laurel's full crown | The weakest source: lilies kept at the feast in Greece are from memory, so ask the clergy check |

## What was decided: the six effects

| Effect | Drawn as | How it moves, and still | Source |
|---|---|---|---|
| Paschal light | A row of thin candles at the foot, near ones sharp, far ones soft | Lit one after another once, then breathing. Still: all lit | The one flame passed at midnight |
| Jordan waters | Engraved wave lines over deep blue at the foot | Rows drift at different speeds. Still: whole | The river in the Theophany icon |
| Incense | Two or three threads of smoke, made once as small pictures | Rise slowly and cross-fade. Still: a curl | Vespers: "Let my prayer be set forth before thee as incense" |
| Gold dust | Few torn flakes of leaf, each with a light and a dark side | Drift and turn. Still: scattered | The gold leaf of icons and manuscripts |
| Candlelight | One warm pool from a small hanging lamp at the top | The pool breathes. Still: lit | The lamp before the icons |
| Snowfall | Three depths of flake, and some settled at the foot | Falls at three speeds. Still: snow lying | None: it is the winter |

- Candles, water and snow need **room of their own under the words**. In the viewer the words scroll over the effect (`ProfileViewer.tsx:573`), so they must fade out above it.
- The lamp hangs at the **start** side: the viewer's close button has the other corner (`ProfileViewer.tsx:590`).
- In these parts gold may stand only in `AvatarFrame.tsx` and in `.pfx-` rules (`lib/ui/__tests__/noGold.test.ts`); a made picture is a webp.

## The reader's picture

A made-up Philip wears his own saint's icon: the Apostle Philip, fresco by Michael and Eutychios, the Peribleptos church, Ohrid, 14th century, public domain (`lib/saints/iconRights.ts:1184`), cut from `public/covers/authors/apostle-philip.v1.jpg`. His face is clear in a small circle.

## Dropped, on paper, before any drawing

- St Nicholas as the picture: rights are fine, but his face is too dark for a small circle. St Mary Magdalene's halo is rays.
- Two tiles across: larger, but Seasonal alone would fill the phone.
- "Returns January 6" written out under each name: it wraps.
- Smoke in engraved lines: too near the water.
- Green leaves with the eggs: they read as Christmas.

## The next step, exactly

1. In a copy: `git apply held.patch`, start its server, open `/draft/pieces?s=editor`. Only `?s=card` has been opened so far. Before touching any component, take `before-phone.jpg` and today's ten pieces.
2. Set the paths at the top of `cut.mjs` and `sheet.mjs` (they point at this chat's machine), then `node sheet.mjs out.png`: the first sight of the four frames. Judge them, redraw, and move them into `AvatarFrame.tsx` (339, 377, 400, 422).
3. The tile in `ProfileEditor.tsx` (`OptionTile`, 1182), then the six effects.
4. The checks and pictures the notes' `README.md` asks for.

One thing to settle first: the card's name and status are in Lora, his own pick (`ProfileCard.tsx:46`), while every design is asked for in DM Sans.

**Not checked:** everything. No checkMock, no tests, no frame rate, no Light, no Arabic, no other width.
