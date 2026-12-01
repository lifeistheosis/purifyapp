# Promo edit 5, "August": the record

Made 2026-12-01 in session_01VuYTwcFn3njx1g1smBg3yj. His words, the brief and how the two edits came about are in edit 4's record (`../edit-4/RECORD.md`): "I actually wanted 2 different edits one each with the audio provided".

## What it is

Reference D, copied in full with Purify in it. kiddie!'s edit (tiktok.com/@bykiddie/video/7712530565769088287, 124.6K likes, saves at 17% of likes) is "August" by Intelligency with its words translated, one line at a time, beside a turning record, then the whole frame flipping black and white on the beat. Ours keeps the sound, the words, their timing, the flips and the marquee, and turns a real gold chandelier where the song's cover turned.

## The reference, measured from its own frames

- 34.67 s, 1906x1080, 30 fps, black and white with one colour (the cover's teal).
- 0 to 2.1 s blank white. From 2.1 s the line builds word by word, sometimes by syllable ("learn", "learned"; "a", "about"), each step at the frame it first shows (the times are in `edit.py`, `STEPS`): "From the plastic cliffs", "I learned about life", "(Ooh-ooh-ooh)", "I poured the sea into a bathtub", "And I learned about love". The last line greys at 16.47 s and leaves at 16.60 s.
- 32 flips, white to black and back, one on each beat from 16.93 to 31.77 s (about 0.47 s apart, 2.1 a second, under WCAG's limit of 3 flashes a second).
- "made by kiddie" in a script runs along the top and, upside down, along the bottom. The record carries "@BYKIDDIE"; a round crop of the song's cover overlaps it; both turn. From 32.9 s the page is blank.

## Ours

- 34.67 s, 1080x1920, 30 fps, H.264 (CRF 16) with the reference's own sound (AAC 320k). `edit.py` renders it.
- The words, at the reference's moments, in DM Sans (medium, 66 px), each step fading in over four frames; nothing moves but at one steady speed.
- The record carries "@PURIFY.APP". The cover's place is taken by the gold chandelier of the Solovetsky Monastery, filmed from directly below in the monastery's own clip (tiktok.com/@solovki_mon/video/7065228974607109378, the frame at 12.80 s). Its beige ceiling is turned to a neutral grey, so nothing reads as sepia (his no-parchment rule); the gold keeps its own colour and is the edit's one colour, as the teal is the reference's. Nothing in it is redrawn.
- "made by purify" runs top and bottom, the bottom row upside down.
- The 32 flips land on the reference's own, each within one frame (measured on the master).
- The end: the app's cross mark and purifyapp.net, where the reference leaves a blank page.

## Where ours is not the reference's

- Vertical, 1080x1920, so the disc stands above the words instead of beside them (his phone-first rule). The words still build from the left as the reference's do.
- DM Sans throughout, in place of the reference's script and condensed faces (his rule: designs are in the app's sans).
- The stage shows from the first frame (the reference opens on two seconds of white), and the last seconds carry the address.

## The words

They are the reference's own English, as it shows them. The speech model could not hear the Russian vocal under the mix (it invented a subtitle credit, then "Thanks for watching!"), and the published lyrics could not be read from here, so no other translation was laid over the singing. Accepted risk, as for every edit: the song, its recording and this translation are other people's work, and a post can be taken down or muted at a holder's request.

## The rules, checked

- Every beat carries an event: a word lands on each sung beat, and every beat from the drop is a flip. No bounce (`lib/marketing/__tests__/noBounce.test.ts` reads `edit.py`). No rays, no sparkle, no em dash (none in any word on screen). No parchment: white and black, a neutral grey disc, gold.

## Caption, if he wants one (the reference's own grammar)

august - intelligency // translated ☦️ #lyrics #august #intelligency #orthodox #purifyapp

## Files and cost

- Master: `.promo/edit-5/out/edit-5-august.mp4` (outside git). Its font is the repo's DM Sans (`public/invest/fonts/`), made a TrueType file in `.promo/edit-5/assets/`.
- No credits: no generated picture or film. One local render.
