# History: the Step by step as a journey (plan, for his yes)

His word, 2026-12-02, with a picture of the Fall of Constantinople's Step by step (the small dark map over the dated steps):

> also what can we do to make the step by step more immersive? maybe we can fully mix in the map with the details (i.e shows the map and premium users get a actuall better map design realistic rather than black and white, and also for both free and premium while they scroll the user is taken through the different aread and the art pops up and shows the user thats dedicated to that specific time in history for the context and a better visual (and maybe you can add the 3d map depth effect for plus users and maybe evben add effects for example like visual flames effects or maybe even rain or shadow etc smoke)

His answer to the plan's three questions, 2026-12-02 about 19:25 UTC: "rec yes to all and just continue", so yes to what was recommended (the travelling map for every reader, the real map, the depth and the air for Plus, the air only where a step says it). Then, about 23:50 UTC: "now do the history journey pilot and everything rest". The pilot (below, "The pilot") went to the website with the branch's push at his word on 2026-12-03. On 2026-12-04 he asked to see it ("show me the map update you did"): a recording of a phone reading its eleven steps and pictures at 2x, taken from the live site, went to him that day. He then asked for it "being utilized and high quality": a film of the same reading at a phone's 3x (1170 by 2532) and 60 frames a second, rendered frame by frame from the live site by `scripts/journey-film.mjs`, so the map's travel and the pictures' arrival are filmed as smoothly as the page draws them and each flick slows to a stop as a phone's does, went to him the same day (46 seconds, all eleven steps). The Plus look and each event the journey reaches are filmed with it.

## What there is today

- Every reader gets the steps as a dated list, with each step's picture under it (`components/history/EventThread.tsx`, `PlainSteps`).
- A Plus reader gets the **Thread**: the same steps on a line, with a small dark map pinned above them that moves to each step's place as the reader reaches it, and a click in the hand at each step (`useStepClicks.ts`). The map is the history map's own outline (`app/history-land.json`), one flat dark land on a dark sea.
- Only 67 of the 183 steps name a place (`data/maps/history-step-places.json`); a step that names none sends the map back to the event's own city.

## What it becomes

### The stage (every reader)
The map stops being a box over the list and becomes the stage the steps are read on.
- **Phone:** the map fills the top of the screen and stays there while the steps scroll up under it, one at a time.
- **Computer:** the steps on the left, and the map on the right, the height of the screen, standing still while the steps scroll past it.
- As each step reaches the reading place, the map travels to its place: a short glide between places nearby, and between places far apart it lifts away and comes down again (the councils' atlas already does this, `components/councils/atlasEngine.ts`).
- **The art arrives with its step.** Where a step has a picture (the gallery's `step`), it is set on the stage beside the place, framed like a plate, while the map dims behind it. It leaves when the step does. It arrives in the house's motion: a fade and a steady drift on the house curve, never a pop that settles (his rule on bounce). With motion off it is simply there.
- The click in the hand at each step stays, on phones and in the apps.

This is the move he asked for "for both free and premium". It moves the travelling map from Plus to every reader. The Plus row and the patch notes have to say so truly when it ships (the pre-build gate, item 4).

### What Plus adds
1. **A real map.** The land in its own colours: green plains, brown mountains, blue sea with its depth. It comes from Natural Earth's shaded relief, which is public domain, cut to the history map's region, with no modern borders and no modern names (only the places the account names, in the app's sans). The free map stays the dark outline it is now.
2. **Depth.** The map tilts back like a table seen from a chair, its mountains shaded, the place mark standing up off it. Each step's picture moves as a scene, near parts faster than far ones, from a depth map made once per picture, locally (Depth Anything V2 small, Apache-2.0, as the edits already do). Still pictures only move while the reader scrolls, at the reader's own pace.
3. **The air of the moment, only where the step says it.** Smoke drifting over the walls where the step is a bombardment or an assault. Rain and fog where the account names a storm. Candlelight as a soft pool, never rays, where the step is a service. Nothing is added that the account does not say. On 1453 that means smoke on 12 April and 29 May, and candlelight on 28 May, and nothing else. A step that names no weather and no fire stays clear. No flames drawn as cartoon fire: embers and a glow at most.

### What holds it to the house's rules
- **Motion off:** no travel (the map cuts to each place), no drift, no air, pictures still.
- **No light rays, no sparkle, no bounce, no side stripe.** checkMock fails a still with rays, sparkle or a stripe. A test reads the renderer for overshoot curves.
- **Words stay readable.** Every step's words sit on their own ground, never straight on the map or a picture. They are held to 4.5:1 on all five palettes.
- **Phones stay smooth.** The air is drawn on one canvas, only while it is on screen, and is paused when the battery saver is on.
- **The apps stay small.** The real map and the depth maps are fetched from the website the first time a Plus reader opens a journey, then kept. With no signal, the free map is shown. Nothing new goes into the store builds' bundle, and nothing changes what the live apps already stream (the push guard).

## The work, in order

1. **Pilot: the Fall of Constantinople, phone and computer.** The stage, the travel, the art on the stage, the free map. Pictures and a short screen recording to him before anything else. *Size: major. Difficulty: hard. Risk: some (scroll and map motion on older phones).*
2. **The Plus look on the pilot:** the real map, the tilt, the depth on its pictures, the smoke and the candlelight. A screen recording to him. *Size: major. Difficulty: hard. Risk: some (it can look like a game if overdone; it is kept quiet on purpose).*
3. **Places for the steps.** Read every step of the twenty full events, and give a place to each one whose words name one. Done by hand from the account, never guessed. *Size: medium. Difficulty: easy. Risk: safe.*
4. **Roll out to every full event,** each one's air read from its own steps. The Plus row and patch notes made true.

## What he decides

1. Is the travelling map for every reader, as he wrote, with the real map, the depth and the air for Plus?
2. Is the air held to what each step says (on 1453: smoke on two steps, candlelight on one), or wider?
3. Does the pilot start now, before the swipe on the event's own pictures, or after it?

## The pilot: the Fall of Constantinople (built 2026-12-03, on the website since that day)

Work item 1, on the website only: the apps keep the Thread until 2.1 (`docs/plans/v2.0/SCOPE.md`). Nothing of the Plus look is in it (work item 2).

### What was built
- **The city's own ground,** `data/maps/constantinople.json`, made by `scripts/maps/build_constantinople.py`. The shore is NASA's Shuttle Radar Topography Mission at one second of arc (SRTM GL1), a work of the United States government and in the public domain, read from OpenTopography's public copy. The land walls are the 97 numbered towers of the Theodosian walls in Wikidata (CC0), from the Marble Tower on the Sea of Marmara past Eğrikapı and the Prison of Anemas to the Golden Horn (`data/maps/constantinople-walls.json`). The ground is in the history map's own units, so the city stands where the history map puts it. The website serves its shore from `app/history-grounds.json`, set aside from the apps' export.
- **The journey's places,** `data/history/journeys/fall-of-constantinople.json`: for each of the eleven steps, the places its own words name, each with those words. A test refuses a place whose words are not in its step.
- **The camera,** `lib/history/journeyCamera.ts` (pure, tested): where the stage looks for each step and how it travels between two.
- **The stage,** `components/history/EventJourney.tsx`, which `components/history/EventArticle.tsx` shows on the website in place of the list and the Thread when an event has a journey, and only on the website (`IS_STATIC_EXPORT`).

### Each choice, and why
1. **The city's own map, not the history map's outline.** Every place the steps of 1453 name is inside the city or on its waters, and the history map draws the whole city in less than two of its units: a travel from the walls to Hagia Sophia would have been a move of a few pixels. On its own ground the reader sees where each thing happened: the walls the guns struck, the harbour the ships were dragged into, the church of the last liturgy. The look is the house's map: pale land on the night ground, no modern name and no modern border. The shore is the survey's of February 2000, which is the shore of 1453 less a few strips of land filled since (the shore road along the Sea of Marmara); the build script says so.
2. **The stage pinned, the words beside it.** On a phone the stage is pinned under the top bar, a little under half the screen (between 320 and 480 px), and the steps pass up under it; on a computer the steps stand on the left in a column of 26rem and the stage on the right, the height of the screen, out to 3rem from the window's edge. His word was "while they scroll the user is taken through the different areas": the reader reads a step and sees its place at the same moment, without looking away. The words are never on the map or on a picture, always on the page's own ground, so they stay at 4.5:1 on every palette.
3. **The travel.** As a step comes to the reading place, the stage moves to the places its words name in one smooth move: a glide to a place nearby, and to a place far off it widens out and comes back in (van Wijk and Nuij's smooth zoom; the councils' atlas lifts the same way with sums of its own). It takes 0.7 to 1.6 seconds by the distance, on the house's curve, which has no overshoot: a test holds both. A cut from place to place loses the reader's bearings; a bounce is against his rule of 2026-11-25.
4. **Places only where the words name them.** Each step lights and names only its own places; a step that names none (Mehmed's accession, Gennadios) shows the whole city, titled "Constantinople" in its corner as a map is titled. A place's point is shown only with its name, while its step is read: the first pictures showed the other places as faint dots, and a mark with no name beside it says nothing. Two readings are mine and are put to him: "the walls" (12 April, the bombardment, and 28 May, the processions) is shown as the land walls, and "the harbour" (20 April, the four ships) as the Golden Horn. The step of 1452 shows the Bosporus without a mark for the fortress, because its words do not say where on the Bosporus it stood. The last two steps of 1453 (28 and 29 May) show the whole city with their places lit, because their words are the whole city's.
5. **The art arrives on the stage.** Where a step has a picture in the event's gallery, it comes onto the stage above its place, framed as a plate (the gallery's own frame) with who made it and its standing under it, on the plate's own ground ("Fausto Zonaro · Public domain"), while the map dims behind it. The first pictures printed the whole credit and cut it short after two lines; the painter and the licence are printed whole now, on a plate at least 248 px wide, so a tall picture stands in the middle of its plate as a print in its mount, and the whole credit with the work's name stays on the gallery's plate below. A test holds the short credit to every picture's own painter and licence. It comes once the travel is under way (at 45% of it), with a fade and a short steady rise on the house's curve, and leaves with its step. His words were "the art pops up and shows the user thats dedicated to that specific time in history": it arrives with its moment, and never pops and settles. The place stands under the picture, so both are seen at once.
6. **Motion off.** The stage is simply at each place and the picture simply there: no travel, no fade, no rise.
7. **The click in the hand stays,** at each step, at the journey's own reading place (`components/history/useStepClicks.ts`).

### Checks, 2026-12-03
- `lib/history/__tests__/journey.test.ts`, 14 tests: each place held to its step's words; the walls' line and its sources; the ground's source; the camera keeps the frame inside its part of the stage and never shows past the ground; the travel ends exactly where it should and never overshoots; the house's curve stays between its ends; motion off is still; the words are never on the stage; a point only with its name; the short credit, whole, held to every picture's painter and licence, on a plate wide enough for it; the click at the reading place; the website-only gate and the export's set-aside.
- The unit suite: 1,352 files and 16,228 tests passed (7 skipped). Typecheck 0. Lint clean.
- checkMock on the website's production build (as Render builds it), at 390 px and at 1440 px, on all eleven steps, after the two mends: contrast on every palette (the places' names measured by the pixels of the map under them, with the stage held at its step while the checker scrolls), 44 px targets, glyphs, palette tokens, gold, stripes, mirroring, em dashes, rays, sparkle, placeholders. All 22 pass. No sideways scroll at either width.
- Pictures at a phone's 2x (steps 2, 4, 7 and 8, and step 7 on a computer) and a 34-second recording of a phone reading the eleven steps, at the phone's own 2x pixels, sent to him for his yes.

### What it changes for readers
On the website, 1453 shows the journey to every reader, in place of the list for a free reader and the Thread for a Plus reader. The 2.0 patch note ("With Purify Plus, the Thread walks 35 events step by step on their maps") is about the apps, where nothing changes; when the journey rolls out (work item 4), that line and the Plus row are made true before the build (the pre-build gate, item 4).
