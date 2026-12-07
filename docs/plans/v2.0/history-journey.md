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

## The Plus look on the pilot (built 2026-12-04, for his yes)

Work item 2, at his word of 2026-12-04 ("yes start"), on the website only, like the pilot. A reader with Plus sees it; a reader without sees the pilot's map as it was, and never sees the Plus look come and go (it waits for the answer, `usePlusFeatures() === true`). Nothing of it is in the apps: the reliefs' route and the depth maps are set aside from the export (`scripts/native-build.mjs`), and the journey itself is the website's until 2.1.

### What was built
- **The land in its own colours,** two pictures on the city's ground: the land (`data/maps/constantinople-relief-land.webp`), green on the plains and brown on the hills, shaded from the north west, and the sea (`-sea.webp`), blue and deeper where the water is deeper. Made by `scripts/maps/build_constantinople_relief.py` from NASA's SRTM (the land's height, the same survey as the shore) and NOAA's ETOPO 2022 (the sea floor), both works of the United States government and in the public domain. The website serves them from `app/history-relief/`; the land is laid inside the pilot's own shore, so the coast is the drawn line's.
- **The tilt.** As the stage comes near, the ground leans back like a table seen from a chair, up to 32 degrees, never past the room the ground has past the stage's edges, so its edge never shows; the far part darkens a little as dusk would. Each place's mark stands up off it on a short stem with a soft shadow at its foot (`lib/history/journeyCamera.ts`: `tiltFor`, `tiltRoom`, `leaned`, `standOf`).
- **The pictures as scenes.** Six of the eight pictures on the stage have a depth map (`public/history/media/*.v1.depth.webp`, made once by `scripts/history/depth_maps.py` with Depth Anything V2 small, Apache-2.0, on the CPU). While a picture is on the stage, scrolling through its step moves the camera a little across it, the near parts more than the far ones (`components/history/depthScene.ts`, one WebGL canvas). It moves only as the reader scrolls, never on its own, and never more than 3 per cent of the picture's width. The Buondelmonti map and the Moldovița fresco have none: a map and a wall painting are flat, and moving them as a scene would be untrue to them.
- **The air of the moment,** only where the step says it (`air` in the journey's file, `components/history/journeyAir.ts`): smoke rising off the land walls and drifting into the city on 12 April (the bombardment) and 29 May (the final assault), and on 28 May (the last service in Hagia Sophia) a soft warm pool of candlelight on the ground at the church, breathing slowly. Nothing on the other eight steps. No fire drawn, no beams.

### Each choice, and why
1. **SRTM and ETOPO, not Natural Earth.** The plan named Natural Earth's shaded relief. At the city's scale its pixel is about a kilometre and a half, a blur of four pixels across the old city; SRTM's is thirty metres, and ETOPO gives the sea floor that Natural Earth leaves flat. Both are public domain, as Natural Earth is.
2. **Soft hills, no streets.** The survey sees today's buildings as bumps; the script takes them off and softens what is left, so the ground reads as land, not as a modern city. No modern road, border or name is drawn.
3. **Colours held dark enough for the names.** The places' names stand on the map in white. The relief's lightest pixel is kept at a tenth of white's light, so every name reads at 4.5:1 or more on all five palettes, measured on the pixels under it.
4. **On the Light palette the stage stays the night's.** The Plus map is a picture of the land at dusk, and a picture keeps its own colours: the stage is a dark island there (the house's way for a set piece, `app/globals.css`), so its names stay white on it. The free map follows the palette as before.
5. **The tilt only where it helps.** On the whole city the ground lies flat, where the reader needs the plan of it; it leans as the stage comes near a place, where the reader wants to stand in it. It moves with the stage's own travel, on the house's curve, with no overshoot.
6. **The depth moves only with the reader.** A picture that moves on its own pulls the eye from the words; one that moves as the reader scrolls feels like walking past it. The most it moves is small, and the middle of the step shows the picture exactly as painted.
7. **The air is a map's picture of smoke, not the smoke's true size.** Drawn to the ground's scale, the smoke of the guns would be a speck on a phone; it is drawn to the stage's size instead, as a map draws a symbol. It rises and drifts at one steady speed, comes in over a second and goes over a little more when the step changes. The smoke is lighter than the land, as smoke is, so it is cleared from under every word on the stage; the candlelight is no lighter than the land, so it can lie under the church's name.
8. **One canvas, and only while it is seen.** The air runs only on the three steps that have it, only while the stage is on the screen and the page is in front, about thirty times a second. It stops when the device saves: with Data Saver on, or the battery at a fifth or less and not charging, where the browser says so (Chrome does; Safari tells a page nothing about the battery, so an iPhone in Low Power Mode still shows it, slowed by Safari itself).
9. **Motion off means none of it moves.** With the app's motion off the reader with Plus keeps the land's colours, a still picture, and loses the tilt, the scenes and the air.

### Checks, 2026-12-04
- `lib/history/__tests__/journeyPlus.test.ts`, 20 tests: the Plus look only once the answer is yes, and none of its motion with the app's motion off; the reliefs and depth maps set aside from the apps; the reliefs served whole and only as themselves, on the ground's own box, from the surveys named; their lightest pixel, decoded, dark enough for 4.5:1 on every palette; the ground flat on the city and leaning as the stage comes near, never past its most and never past the ground's edge, covered to the stage's corners; the marks standing only as it leans; each depth map beside its picture in its shape, and none in the apps' gallery; the scene moved by the scroll alone; the air only on 12 April, 28 May and 29 May, rising off the walls and lying at the church; the candlelight no lighter than the land and the smoke cleared from under every word; a steady rise and drift with nothing past its full; a slow breath that never beats; the air running only while seen, in front and not saving; no beams, sparkle or fire.
- The unit suite: 1,363 files and 16,367 tests passed (7 skipped). Typecheck 0. Lint clean on the history code.
- checkMock with the Plus look on (land, tilt and air present), at 390 px and 1440 px, on steps 0, 5, 8, 9 and 10, the names measured on the pixels under them on every palette: all ten pass every check. No sideways scroll.
- `npm run build:android` exports cleanly (214.7 MB on disk, 78.5 MB packed, under its ceiling). The export holds no relief route, no depth map and no grounds file. The journey's code is in one of its chunks (34 KB packed), as it has been since the pilot, and never runs there: the article shows the journey only on the website.
- Filmed for him by `scripts/journey-film.mjs` from a local server (the Plus look is not on the website before his yes), which now draws the pictures' WebGL in software and keeps a dev server's live reload and overlay out of the film.
- Sent to him on 2026-12-04: the stills of the five steps, the film of the whole journey at phone size (46 s, 60 frames a second), and a 6 s close-up of one step scrolled slowly (the Rumeli Hisarı photograph), since the pictures move only with the reader's scroll and the film's steady pace shows little of it. Nothing of the Plus look is on the website until his yes.

### What he decides
1. Is the Plus look right as built: the land's colours, the tilt, the pictures as scenes, the smoke and the candlelight?
2. Does a reader without Plus get a line on the journey that says what Plus adds to it (one sentence with the Plus mark, under the map, in the 21 languages after his yes)? Proposed: "With Purify Plus, the map shows the land and moves with the moment."

## His word on the Plus look, and the board (plan, for his yes)

His word, 2026-12-04, on the film of the Plus look:

> I don't like the bottom design the whole thing must be a full impressive not just a small screen above that moves. it should feel like on of those board games that feel alive

Read against what he saw: "the bottom design" is the steps' words on the page's own ground under the map, and "a small screen above that moves" is the stage pinned over them, a little under half of a phone. He asks for the whole journey to be the board, and for the board to be alive, as a board game's is. Nothing below is built; it waits for his yes.

### The board (every reader)
1. **The board is the whole screen:** on a phone from under the top bar to the bottom edge, on a computer the window's width and height. The page's own ground under the map goes.
2. **Each step's words are a small card on the board:** the date and the sentence, on the card's own ground, so they read at 4.5:1 on every palette as the plan's rule asks. On a phone it lies at the foot of the screen, a fifth of its height at most; on a computer, in the lower corner. As the step changes the card turns to the next one, and the board frames the step's places in the room the card leaves.
3. **The step's picture stands on the board by its place,** framed and credited as now, like a card stood up on the table.
4. **Pieces stand on the board where the words put them, and only what the words say:** the walls and their towers, Hagia Sophia, the fortress on the Bosporus (1452), the chain (2 April), the Sultan's army before the walls (5 to 7 April), four ships (20 April, because the words say four), the Sultan's fleet and his ships in the Golden Horn (22 April). Carved pieces in two tones, as a fine set is carved: the city's in ivory, the Sultan's in ivory stained red, as the red and white ivory chess sets of the eighteenth and nineteenth centuries were. (Dark bronze was the first thought; drawn, it measured as amber on 73 to 91 percent of its pixels by the house's own measure, lib/ui/goldTone.ts, and his rule since 2026-10-28 is no gold, yellow or amber. The red measures at a hue of 28, none of it gold.) No saint, no face, nothing taken from an icon.

### The board alive (Plus)
5. **The pieces make their moves with the reader's scroll,** and go back when the reader scrolls back: the fortress rises; the chain is drawn across the harbour's mouth; the army marches to the walls; four ships push through the fleet into the harbour; the Sultan's ships are hauled over the hill behind Galata into the Golden Horn; on 28 May a procession walks along the walls and the church holds its candlelight; on 29 May the army passes the walls and stands in the city. Each move at one steady speed, never a pop or a settle.
6. **The board breathes:** the land and sea in their own colours, the tilt, the pictures' depth, the smoke and the candlelight only where the step says (all built on 2026-12-04), with the water moving softly and the banners stirring. No light of an hour the words do not give.
7. **A finish:** after the last step the camera rises over the whole city and the board comes to rest (his word of 2026-11-22, a finish is a moment of its own).

A reader without Plus has the same board, pieces and cards, standing still: at each step the pieces are there, arriving with a fade. The line for them, in place of the one proposed above: "With Purify Plus, the board comes alive."

### What holds it
- **Dignity.** The fall of the city is not a game's win: no blood, and no piece knocked over for the emperor's death. Fire is small and real (his word below): at the guns and on the walls they strike, never on a person, never a cartoon's flame. The union of Florence (12 December 1452) moves nothing; the church is shown.
- **Motion off:** a still board, the pieces in place, the card simply there.
- **Phones:** one canvas, run only while seen and in front, stopped on battery saver; a phone too slow for it gets the still board.
- **Website only,** as the pilot, and nothing in the apps. The pilot's stage stays on the website until his yes on the board's film; the Plus look as filmed on 2026-12-04 then goes to the Vault on the SSM board.

### The work
1. One still of the board on a phone (12 April, the bombardment, which carries all four of his effects at once), drawn from the component itself and passed by checkMock, for his yes. *Size: medium. Difficulty: hard (the pieces are new). Risk: some.*
2. The build, then a film for his yes. *Size: major. Difficulty: hard. Risk: some: a phone's speed (one canvas, the still board for slow phones) and a toy's look (held to carved pieces in two tones, steady moves, and fire small and real).*
3. The website, at his yes.

### What he decides
1. The board as above: the whole screen, the words in a small card on it, the pieces, and the moves for Plus?
2. The pieces carved in two tones, ivory for the city and ivory stained red for the Sultan?
3. The line for a reader without Plus: "With Purify Plus, the board comes alive."?

### His word on the effects, 2026-12-04

> at the bare minimum for plus add small effects (fire, smoke, horses running, and arrows guiding the users experience)

Taken as his yes to the board, with these four as the least the Plus board carries. Each is set where the step's moment has it, never everywhere:

| Effect | Where | How |
|---|---|---|
| Fire | 12 April (the guns open on the walls), 29 May (the assault) | small and real: a flash at each gun's mouth now and then, and low fires on the walls where they are struck, each with its embers and its smoke. Never a cartoon's flame, never on a person. |
| Smoke | 12 April and 29 May (built), and from every gun and fire | as built: rising and drifting at a steady speed, cleared from under every word. |
| Horses running | 5 to 7 April (the army comes up to the walls), 12 April (behind the guns), 29 May (the assault) | the Sultan's horsemen at the gallop, small, in the red of his pieces. Their gait is Eadweard Muybridge's Horse in Motion of 1878, the first photographs of a horse running (Library of Congress, no known restrictions on publication), cut out frame by frame, so the horses run as a horse truly runs. |
| Arrows | wherever something moves: the army's march (5 to 7 April), the guns' aim (12 April), the four ships' way in (20 April), the ships over the hill (22 April), the procession (28 May), the assault (29 May) | a broad arrow drawn on the board with the reader's scroll, ahead of what moves, so the eye knows where to look; in the tone of the side that moves (ivory for the city, red for the Sultan). It fades when its step is past. |

Motion off: none of the four move; the board shows each step's end, still. The flashes are small and seldom, far under the three a second the website is held to.

### The still, 2026-12-04 (for his yes)

One phone still of the board at 12 April, the bombardment: drawn from the component itself on the website at a phone's size (390 by 844, at 2x), Plus on, the reader at 0.62 of the step's scroll, where the pieces stand at their places and the guns are firing. Of twenty-four frames taken a breath apart, the one sent (docs/plans/v2.0/history-journey/board-12-april-phone.jpg) has all four of his effects at once: a gun's blast at its mouth toward the walls, two horsemen at the gallop behind the lines, low fires on four towers with their smoke, and the three red arrows of the guns' aim. With the app's motion off the same board stands still: the pieces at their places, the arrows whole, no fire, smoke or horses, and no tilt.

What making it changed:
1. **The camera, for the leaning ground.** The tilt turns the ground about the board's foot, so a step's places, framed on the flat board, sat low under a third of bare hills. The camera now frames each step on the ground as it leans (`leanedViewFor`, lib/history/journeyCamera.ts): as wide as the board at the frame's foot, where the lean shows it widest, with as much room above it as below. A reader without Plus has the flat board and the flat framing, as before. When Plus's answer comes after the first drawing, the step is framed again where it stands, without a journey.
2. **12 April nearer.** The frame is the middle of the walls, where the Sultan's guns stood thickest, with the camp at the board's edge behind them: the walls run the board's height and the pieces read larger.
3. **The guns' fire and aim.** A gun's flash is a short blast out of its mouth, the way it points, at the walls; the three arrows of the aim run between the guns, each with its head on the walls.
4. **Names beside their marks.** A place's name that would run off the board stands on the mark's other side, never pushed back over the mark (checkMock found "Hagia Sophia" over its own mark on 29 May, at 2.9 to 1).
5. **Arabic.** On a computer the card stands in the start corner, so it moves to the right in Arabic; the pieces keep the map's direction in every language, as its names already did (the map's left is the west).
6. **No amber in the candlelight.** The candles' pool of 28 May was amber by the house's measure (a hue of 72); it is now a deeper ember (a hue of 46, and no lighter than a tenth). The house's test (noGold.test.ts) reads colours written as hex or rgb(), not as arrays of numbers, which is how this canvas writes them, so the journey's own test (journeyBoard.test.ts) measures its colours and the pieces' pixels with lib/ui/goldTone.ts.

Checks: checkMock on the board at a phone (12 April, the first step, 29 May) and a computer (12 April), all fifteen rules passed on every palette; `npm run typecheck` clean; eslint clean on the journey's files; the history tests, 338 of 338; the whole unit suite, 16,383 passed and 7 skipped, in 1,364 files.

### His word on the board's truth, 2026-12-04

> also try and make it a 1:1 with its actual history and area

Taken as: every piece stands where the sources and the ground put it, and where a board game's size cannot be life size, the order from the walls and the places along them stay true. The pieces are in data/history/journeys/fall-of-constantinople.json; each place carries what it is and its source (`where`), for the file and its tests, never for the page.

| Piece | Where it stands now | Source |
|---|---|---|
| The city's nine towers | each at its own gate: the Marble Tower, the Golden Gate, Xylokerkos, the Third Military Gate (the Triton), Rhegium, Top Capou, the Pempton, the Adrianople Gate and the Palace of the Porphyrogenitus, stood on the walls' line where it is nearest | Wikidata (CC0), read 2026-12-04; the walls' line is the walls' own towers in Wikidata (data/maps/constantinople-walls.json) |
| The three batteries | where Critobulus has the Sultan say he opened three ways into the city, which Pears calls a safe guide: near the Third Military Gate; at the Pempton, in the valley of the Lycus, with the largest gun; between Tekfour Serai and the Adrianople Gate. Each gun stands due west of the wall it strikes, with its arrow and its fire on that line | Pears, chapter XI, and page 308 (where the breaches were) |
| The Sultan's tent | on its knoll opposite the Adrianople Gate and the Pempton, which Pears takes to be the Gate of St Romanus of the siege | Pears, chapter XI and Appendix I |
| The Janissaries' tents | about the Sultan's, in the same valley | Pears, chapter XI |
| The army | Isaac Pasha's Asiatic division from Top Capou to the Sea of Marmara (three ranks); the Sultan's guard and the Janissaries before the Mesoteichion; Caraja Pasha's European division before Blachernae, from the Adrianople Gate to the Golden Horn | Pears, chapter XI |
| The camps | each behind its own division | Pears, chapter XI |

What stays approximate, and why:
1. **Distance from the walls.** The pieces are larger than life (a tower stands taller than a tower), so each stands further out than it truly stood, in the true order: the guns (on the very edge of the foss in Pears) and the ranks (behind their palisade near it) about 200 to 400 metres out on the board; the Sultan's tent about 510 (a quarter of a mile in Pears, about 400); the camps 700 to 1,070.
2. **Which gate was St Romanus.** Pears reads the Gate of St Romanus of the siege as the Pempton, in the valley of the Lycus; others read it as Top Capou. The board follows Pears, its source, and a tower stands at each gate.
3. **The shore** is the shore of NASA's survey of 2000, not of 1453.
4. **Left for their own steps:** Zagan Pasha's army at Pera and Baltoglu's fleet come with the board of 20 and 22 April.

What making it changed:
1. **A piece can stand at a point on a line** (lib/history/journey.ts): a group gives each place with `at` and the line with `along`, and each is stood on the line where it is nearest. The towers no longer stand at even steps.
2. **12 April nearer still:** the frame is the north half of the walls, from the Pege to Blachernae, where the three batteries are.
3. **The European division moved south,** before the walls of Blachernae: it had stood north of where the walls reach the Golden Horn, which the board's own test caught.
4. **Pieces on a laptop:** on a 1280 by 720 window (a stage 614 tall) the pieces were drawn too large, and the palace battery's gun stood on the Adrianople Gate's tower. A piece is now never taller than 6 in 100 of the stage's height, as well as its share of the width (lib/history/board.ts). Phones are unchanged.
5. **The walls' name moved** from Top Capou, where the Top Capou tower and the white line of the walls now stand behind it (3.7 to 1, under the 4.5 the house holds), to the straight stretch between the Pege and the Rhegium, where the walls run due north and nothing stands behind it.

Known, for the board of 28 and 29 May: the whole city with the tilt (Plus) is the far zoom, where each piece is drawn at its full board size, and there the palace battery's gun stood into the Adrianople Gate's tower (4 px on a phone, 9 on a large computer). The flat whole city, which every reader sees, was clear. (The marks of the next section, smaller than the carved pieces, are clear in both, and the test now holds the tilted whole city too.)

The stills, on the website at a phone's size (390 by 844, at 2x), Plus on: docs/plans/v2.0/history-journey/board-12-april-real.jpg (12 April, the guns firing, each arrow reaching its wall) and board-5-april-real.jpg (5 to 7 April, the army taking its places).

Checks: journeyBoard.test.ts now holds each tower to its gate's point, the guns to Critobulus' three places, the tent and each division and camp to its stretch, and no piece on another and no arrow under one on 5 to 7 April and 12 April, at three phones and two computers, tilted and flat; that last test fails on the old piece size (four faults at 1280 by 614). checkMock, all fifteen rules on every palette, at a phone (12 April, the first step, 5 to 7 April, 28 and 29 May) and a computer (12 April, 5 to 7 April, 28 May). `npm run typecheck` clean; eslint clean on the journey's files; the history tests, 344 of 344; the whole unit suite, 16,389 passed and 7 skipped.

### His word on the board's look, 2026-12-04

> even though it is like a visual on what actually happened, I still want it to be minimalist and clean. Like, I don't want you to draw like figures like that. I still want it to be black and white. There can be fire. The fire looks vibe coded, and so does the smoke. Both of them don't look that good. Find a new alternative. New variant design. Thank you.

Taken as: one new variant of the board, with every piece where the 1:1 pass put it, drawn as a printed campaign map is drawn. Pieces become marks, the board is black and white with its fire the one colour, and the smoke and the fire are redrawn as flat shapes and fine lines. Built on the branch for his yes or no; nothing goes to the website without it.

| Part | Before | Now | Why |
|---|---|---|---|
| Pieces | carved figures: towers, cannons, tents, soldiers | marks lying on the ground: the city's towers solid white squares on the walls; the Sultan's a white line round the night: a ring with a dot for a gun, a bar along its front for a division, a triangle for a camp, a larger one with a dot for his tent | no figures; a map's own signs, read at a glance; one side solid and the other outlined is how black-and-white campaign maps tell two sides apart |
| Arrows | ivory for the city, red for the Sultan | the city's solid white, the Sultan's outlined | black and white; the same language as the marks |
| Ground (Plus) | green land, blue sea | greys: the land lighter, its hills shaded, the sea darker | black and white; the shore still reads without a colour |
| Horsemen | Muybridge's horses at the gallop | none | they are figures; the arrows tell the moves |
| Fire | soft orange tongues of flame, rising embers, a flash at each gun's mouth | the struck stretch of wall in orange, in a band of its own light, flickering gently; each shot a short dash of fire from the gun to the wall at one pace; the stretch flaring white as the shot strikes | the wall itself burns; flat and sharp, no soft spots; still never more than three flares in a second |
| Smoke | soft grey puffs | two flat veils lying on the wind from each burning stretch into the city, a faint one where it thins and a stronger one where it is thick, their edges rippling along at one pace; as it comes it grows out of the fire, and as it goes it draws back into it | flat as print; reads as smoke carried east on the wind |

Two more changes came with it. The effects now lie under the marks, so every mark stays whole and sharp over the smoke and the fire. And on 12 April the smoke rises where the guns strike, not all along the walls: where the board burns, the step's smoke gives way to its fire's own.

To the Vault, 2026-12-04, at his word (no figures, black and white): the carved pieces and the horsemen (public/history/media/board/, data/history/board/pieces.json and scripts/history/board_pieces.py, kept where they are, read by nothing); the relief in colour, and the soft fire and smoke (data/maps/constantinople-relief-land.webp and -sea.webp, and components/history/journeyAir.ts, as they were at commit e5f1c344).

The still, on the website at a phone's size (390 by 844, at 2x), Plus on: docs/plans/v2.0/history-journey/board-12-april-mono.jpg (12 April: a shot in flight from the Pempton's battery, the three stretches burning, their smoke lying east).

Checks: checkMock, all fifteen rules on every palette, at a phone (12 April, the first step, 5 to 7 April, 28 and 29 May) and a computer (12 April, 5 to 7 April, 28 May). journeyBoard.test.ts holds the marks (never a figure, the city's solid, the Sultan's outlined, laid back with the ground), black and white (every ink a grey, the ground's ramps greys, the fire alone with a hue), each burning stretch on the walls' own line, every shot's flight the same so the strikes keep the shots' gaps, and no mark on another at three phones and two computers, now with the tilted whole city as well. journeyPlus.test.ts holds the relief to greys with the sea darker than the land, and the smoke to the wind, to its place, to a steady ripple and to flat veils, with the candles' pool the one soft light left.

What he decides: yes or no on this variant.

#### His word on the marks, the same day

> I don't like the triangle and the rectangle

Taken as: the Sultan's triangles (his camps and his pavilion) and his bars (the divisions of his army) go, and nothing else changes. His pieces become black stones with a white rim, as in Go, the board game that is only black and white: a division a stone, a camp a smaller one, his pavilion the largest, with a ring in it, and a gun the stone it already was, with its mouth in it. The city's towers stay white squares on the walls. So the two sides are told apart twice over, square from round and white from black, and his pieces from each other by size: a division is well over half again a camp's width. A grey stone was tried in a still and set aside: it read as a button, and the gun on its black arrow lost its edge.

The arrows keep their shape, a shaft and a point, since he named the pieces. If he meant the arrows, they are the next thing to redraw.

To the Vault: the triangles and bars, in the code at commit 44a9e608, and its still, board-12-april-mono.jpg, kept beside the new one.

The still, the same moment as the last one, so the two can be laid side by side: docs/plans/v2.0/history-journey/board-12-april-stones.jpg (12 April: a shot in flight from the Pempton's battery, the three stretches burning, their smoke lying east).

Checks: journeyBoard.test.ts holds the round pieces (every one of his marks as wide as it is deep, no path in a piece's drawing and one square, the tower's, and the sizes in their order), and fails on the triangles and bars; checkMock as before.

What he decides: yes or no on the stones.

#### His word on the line and the film, the same day

> With Purify Plus, the board comes alive. Yes. I'm not sure what you mean by the stones, but yeah, show an animation on how this is gonna look like.

- **The line for a reader without Plus: yes.** "With Purify Plus, the board comes alive." It is not built yet; it goes in with the board's build, in place of the line the pilot's Plus look proposed.
- **The stones: not yet a yes.** "Stones" meant the Sultan's round pieces, the black pieces of Go; the word was the chat's, not the reader's, and is said plainly to him with the film.
- **A film, for his look:** the journey on a phone with Plus, from the page above it to 12 April (the first six steps, the ones the board has moves for so far), rendered frame by frame by scripts/journey-film.mjs, which now reads the board: in a step with a picture it stops on the picture, then drags slowly through the step's moves to the board and stops there; a step without one, the drag alone; the last stop the longest, for the fire and the smoke. `--to 5` ends it on 12 April. The film is sent to him, not kept in the repository.

## His word on the guided session, 2026-12-04 (plan, for his yes)

> So the way I envision it is not simply just an image of the place and then a photo and like one sentence. I actually want a full guided session, right? And this actually could be for Plus users. So Plus users get a full guided session, right? Or actually, I'm not sure. Let's just stick with all users get this, so it's easier. So yeah, the Plus users, they get a full guided experience with colors, but ensure the color is just the area. Let me give an example. Instead of coloring the whole entire map, just color the individual part where the historical event is happening. It's kind of like those games where on their map, it's only colored on where they can go, and the gray areas, blocks them, right? The places where you can't go. So kind of like that. Also make the color seamless, right? So it fades in rather than a hardcore line block. Keep the detail of the mountains, right? That detail looks nice with the shadows. But yeah, also I want the text to speech to actually have a play button, right? So you could play and resume the history, whatever. And it explains what is going on, what happened. So it's like a quick summary, or if not a quick summary, right? Like it's like a full explanation, but ensure it's guided to each part, each section. Obviously, there's going to be a distinction with the free users and the Plus users, right? The Plus users maybe get sound effects, while they also get chants, music in the back. But free users will just read it, right? They get the static read. They get the grayscale, right? They don't get anything colored. They don't get the sound effects. And they don't get the text-to-speech, the in-depth text-to-speech.

Read as: every reader gets the full guided session, each step explained part by part; Plus adds the colour where it happens, the voice, the sound and the music. Nothing below is built; it waits for his yes.

### Who gets what

| | Every reader | Plus |
|---|---|---|
| The guided explanation: each step in full, part by part | Read on the board | Read, or heard |
| The map | Grey, its hills shaded | Grey, and in colour only where the step happens, fading in |
| The board | Still: the pieces stand where each step leaves them | Alive: the moves, the arrows, the fire and the smoke (his yes of 2026-12-04) |
| The voice, with play, pause and resume | No | Yes |
| The sound of the moment (the guns, the sea, a bell) | No | Yes, only where the step says it |
| The ambience or a chant behind | No | Yes |

### How it works

1. **Each step explained in full.** Today a step is the chronology's one sentence. The guided session gives each step a few short paragraphs: what happened, where, and why it mattered, each paragraph about one part of the board (the walls, the harbour, the camp), and the board shows that part while it is read. The words lead; the pieces, the colour and the voice follow them.
2. **The words are history's, and cited.** Written from public-domain histories (Pears, *The Destruction of the Greek Empire*, 1903, first; then Gibbon's chapter 68 and Mijatović, *Constantine, the Last Emperor of the Greeks*, 1892), each paragraph with its source and page. Nobody is given words: a quotation only where the source prints it. Any line about the Church (the union of Florence, the last Liturgy in Hagia Sophia) goes to the clergy queue before it ships (`docs/editorial-standards.md`). He reads the first event's words before any voice is made.
3. **Colour only where it happens (Plus).** The board stays black and white, as his word of 2026-12-04 has it, and the colour relief (green plains, brown heights, blue sea; in the Vault at `e5f1c344`) shows only inside the step's area, fading out over about half a kilometre, with the hills' shading kept under it. Each step's area is written by hand into the journey's file from the places its words name (a stretch of the walls, the Golden Horn, Hagia Sophia), never guessed; a step that names no place colours nothing. As the reader moves on, the old area fades and the new one fades in, at one steady speed.
4. **The voice (Plus).** Heart reads each step's explanation: the Bible's read-aloud voice, made ahead on our own machine with its word timings, kept beside the Bible's recordings (audio.purifyapp.net). A bar on the board: play, pause, resume, and the step it is on. While it plays the board moves itself from step to step with the voice; a touch or a scroll by hand pauses it, and play goes on from there.
5. **Sound and music (Plus).** Sounds only where the step says them, as the air already is: the guns on the days of the bombardment, the sea at the chain and the ships, a bell where a step is a service. Small and real: never a battle's din, and no sound of a person hurt (the board's dignity rule). Behind the voice, the ambience the app already has (the sea, the wind), and a chant at the finish. Every sound CC0 or public domain, each with its row in `docs/licensing/audio-provenance.md`.
6. **The reader without Plus reads.** The same explanation on the grey board: no colour, no voice, no sound. The line already agreed stands: "With Purify Plus, the board comes alive."

### What holds it
- **Motion off:** no fade between areas (the colour is simply there) and a still board; the voice still plays.
- **Words readable:** the explanation stands on the step card's own ground. The names on the board stay readable over the colour: the colour relief was made under the grey's brightness cap, and its brightest pixel measured 2026-12-04 still holds the softest white (#d4d4d8) at about 4.7 to 1.
- **Phones:** the colour is one picture under one soft mask, and the sounds are short files fetched once.
- **Website first:** the journey is the website's until 2.1 (the apps' export leaves it out, and 2.0's scope is frozen), so the guided session reaches the apps with 2.1.

### The still, 2026-12-04
`docs/plans/v2.0/history-journey/guided-colour-12-april.jpg`: 12 April on a phone at 2x, the board as it is today in greys beside the same moment with the colour laid in where the guns struck (the walls from the Gate of the Pege to Blachernae, the three batteries and the Sultan's tent). Taken from the board itself, with the colour laid in for the still alone and taken out again.

### The work, in order
1. **The words for 1453's eleven steps,** from the sources and cited, to him to read. *Size: medium. Difficulty: medium. Risk: some (the history must be right, and Church lines wait for a priest).*
2. **Colour where it happens:** the colour relief back from the Vault, an area for each step, the soft mask that follows the steps. *Size: medium. Difficulty: medium. Risk: safe.*
3. **The voice:** Heart's recordings of the eleven explanations with their timings, the play bar, the board following the voice. *Size: major. Difficulty: hard. Risk: some (sound on phones, and a board that moves itself must still give way to the reader's hand).*
4. **Sound and music:** the sounds found and recorded, the ambience under the voice, the chant at the finish. *Size: medium. Difficulty: medium. Risk: some (too loud and it reads as a game; it is kept low).*
5. **Checks and a film,** for his yes; then the website at his yes. *Size: medium. Difficulty: medium. Risk: safe.*

### What he decides
1. Who gets what, as in the table?
2. The free map: grey with its hills (recommended: his word, "they get the grayscale", and it costs nothing more), or the flat map as today?
3. While the voice plays, the board moves itself step by step and a touch pauses it (recommended), or the reader scrolls and the voice follows?
4. Behind the voice: the ambience, with a chant at the finish (recommended: two sets of words at once are hard to follow), or a chant softly all the way?
5. Website first and the apps with 2.1, as the frozen scope has it (recommended), or into the 2.0 apps, which moves the test build past Dec 8?

## The board on a computer and on a phone (mended 2026-12-07)

His word, 2026-12-07, with a picture of the board on his computer: "ensure this is placed in the middle and optimized for desktop (and mobile is also buggy and laggy)". A chat of its own at his word (baton: `docs/handoffs/journey-board.md`).

### On a computer: in the middle
- **What was wrong, measured on the main web.** The board kept the account's left edge and ran to 3rem from the window's right (`lg:ms-0 lg:me-[calc((100%-100vw)/2+3rem)]`). At 1,280 px it stood from 253 to 1,222 (105 px right of the middle), at 1,440 from 318 to 1,382, at 1,680 from 415 to 1,622 (186 px right of the middle, a band of 415 px empty on its left), and the page's back-to-top button stood over its foot's right corner at every width.
- **What changed.** It stands in the middle of the window, over the account's column (which is in the middle), reaching out alike on both sides (`lg:mx-[calc((100%-100vw)/4+1.5rem)]`): the same width as before, so nothing else on it moves. Measured on the website's build: 148 px each side at 1,280, 181 and 180 at 1,440, 229 each side at 1,680; the back-to-top button 72, 104 and 153 px clear of it. `lib/history/__tests__/journeyDesk.test.ts` holds it from 1,024 to 2,560 px: in the middle, the width it had, the button clear.
- **The rest of a computer's layout, checked:** the step card in the board's foot, the map's scale for each step, and the board a screen tall under the bar. Nothing else changes without his yes.

### On a phone: the stutter
- **The walk.** The board's eleven steps walked with a finger's drag (real touch events, about 1,400 px a second, a pause of 1.1 s on each step) at 390 and 412 px, free and Plus, the app's motion on and off, with the phone's pace (the processor slowed 4x). The frames counted while the finger moved; the long frames (over 50 ms) with the scripts in them; the page's layouts and style passes. No GPU here, so the screen is drawn in software: the counts are for comparing, before and after on the same machine. Plus was a stand-in session in the test browser alone, its calls to the account answered there: no account and no server saw it.
- **What was wrong (the main web, before):**

  | Setup | Frames late while scrolling | Over 50 ms | Long frames | Of which the page laid out again inside a script |
  |---|---|---|---|---|
  | 390, free, motion on | 19% | 12 | 15 | 323 ms |
  | 390, free, motion off | 7% | 0 | 1 | 0 |
  | 390, Plus, motion on | 30% | 51 | 32 | 698 ms |
  | 390, Plus, motion off | 7% | 2 | 2 | 26 ms |
  | 412, free, motion on | 23% | 8 | 8 | 172 ms |
  | 412, free, motion off | 3% | 2 | 1 | 33 ms |
  | 412, Plus, motion on | 34% | 76 | 44 | 1,056 ms |
  | 412, Plus, motion off | 8% | 4 | 4 | 57 ms |

  With the motion off the frames kept time; with it on they did not, free and Plus. The cause, by the long frames' own scripts: each frame of the board's travel to a step set a place's name, then read the next name's size, so the browser laid the page out again once a name in every frame; the air of the Plus look read the board's title the same way; and each step picture's scene stalled 50 to 95 ms as it started, a third of it decoding its depth map in that frame. Stills of the eleven steps at 390 px showed nothing out of place (no name off the board or under the card, no picture over the card, no shift of the page), so the fault a reader feels is the stutter.
- **What changed** (`components/history/EventJourney.tsx`, nothing that is seen): a frame of the board only writes. The names' sizes and the title's box are read where the page is already laid out (the board's ResizeObserver, at the start and when one changes, so a name whose face comes late is placed again); where the reader is is read as the page scrolls, before the frame's work, and what it moves is set in the frame; a picture's depth map is decoded before its scene takes it. `lib/history/__tests__/journeyFrames.test.ts` holds each.
- **After (the website's build with the mend, the same walk):**

  | Setup | Frames late while scrolling | Over 50 ms | Long frames | Of which the page laid out again inside a script |
  |---|---|---|---|---|
  | 390, free, motion on | 22% | 5 | 5 | 70 ms |
  | 390, free, motion off | 9% | 2 | 2 | 18 ms |
  | 390, Plus, motion on | 30% | 31 | 6 | 6 ms |
  | 390, Plus, motion off | 8% | 0 | 0 | 0 |
  | 412, free, motion on | 20% | 6 | 3 | 33 ms |
  | 412, free, motion off | 10% | 3 | 4 | 38 ms |
  | 412, Plus, motion on | 34% | 41 | 9 | 36 ms |
  | 412, Plus, motion off | 8% | 1 | 2 | 14 ms |

  The main thread's own work in each frame, without its wait on the compositor, with the motion on (before, then after):

  | Setup | 90th / 99th of frames | Scripts in the walk | Style and layout in the walk |
  |---|---|---|---|
  | 390, free | 16.2 / 38.3 ms, then 14.0 / 26.4 | 4,641 ms, then 2,890 | 3,657 ms, then 2,689 |
  | 390, Plus | 14.8 / 44.2 ms, then 13.5 / 30.3 | 5,561 ms, then 3,402 | 3,711 ms, then 2,507 |
  | 412, free | 16.2 / 34.3 ms, then 12.9 / 27.9 | 5,066 ms, then 3,236 | 3,701 ms, then 2,790 |
  | 412, Plus | 17.0 / 49.1 ms, then 14.8 / 30.2 | 6,651 ms, then 4,112 | 4,205 ms, then 2,813 |

  The stalls are gone: long frames down by 62 to 81% with the motion on, the layouts inside scripts by 78 to 99%, no picture's scene among the long frames, and the slowest frames of the main thread's own work from 34 to 49 ms to 26 to 30. Nothing else moved: no script error, no shift of the page, the same step under the finger at every swipe, the card at every step.
- **What is left.** With the motion on, the share of late frames while scrolling stays at 20 to 34% on this machine. The rest is the drawing itself: the ground (the shore, and with Plus the relief cut to the shore) is painted again in every frame of a step's travel (3.1 to 4.3 s a walk, unchanged), and with Plus the leaning ground, the air and the picture's scene are put together by the compositor, which here, with no GPU, draws in software (the main thread waited 8 to 12 s a walk on it, against 1 to 1.4 s for free). A phone does that on its GPU, so this machine cannot say how much of it a phone feels: his walk on his phone says, and a phone's own browser bar (which hides as the page scrolls) cannot be tried here either. If the travel is still felt on a phone, the next mend is to move the ground as one picture while it travels (its own layer, moved by the compositor) and draw it sharp again when it lands, so no frame of the travel paints it. It would show as a slight softness of the ground while it moves, so it is a design for his yes. *Size: medium. Difficulty: medium. Risk: some (the leaning ground and the marks standing on it must stay together).*
- **Left as it is:** the parts row's check under the map (`components/history/EventPartsNav.tsx`, shared with the apps' Thread) still reads two boxes in a frame after the board has moved; that brings the frame's layout forward rather than doing it twice (about 1 ms a frame at the phone's pace), so it was not worth a change to a part the apps share.

### Checks, 2026-12-07
- `lib/history/__tests__/journeyDesk.test.ts` (the board in the middle from 1,024 to 2,560 px, the width it had, the back-to-top button clear) and `lib/history/__tests__/journeyFrames.test.ts` (a frame of the board only writes) fail on the old code, 22 of their 30 checks (the 8 that pass on both hold the width, which did not change), and pass on the new. `journeyPlus.test.ts`'s line for the air's words follows the title as last laid out.
- The unit suite: 1,414 files and 17,030 tests passed (8 skipped). Lint clean on the changed files. The website's production build passed, its TypeScript step with it. The Android export (`node scripts/gate/export.mjs --platform android`) compiles and writes its 6,737 pages, then its size guard refuses it: 85.3 MB packed, over the 85.0 MB ceiling. The same export cut from the commit before this change (`15bc139f`) is 85.3 MB too, so the excess was the branch's before this change (whose board is the website's alone), and it is named to the arbiter.
- checkMock with pixels on the board (`[data-journey-stage]`), on the website's build, at every step (its picture's part and the board after it), at 390, 800 and 1,032 px, on every palette and look (the five, the two earned by reading, the fourteen looks), each step held on the board while the checker scrolls: 66 of 66 pass in English. In Arabic, right to left, the same: 66 of 66 pass. In both, while a step's picture stands on the board, the place its words name lies under the picture's plate, so its name has no ground to read there (23 such in each language, the same ones): by eye it is under the picture, and it is measured, and passes, in the board's part after.
- The control the change moved beside: the back-to-top button at 1,280 and 1,680 px stands clear of the board, is on top where it stands, and a click takes the page to its top.
- Stills, at a screen's 2x: `history-journey/board-desk-1680-before.jpg` (the main web, as his picture), and `board-desk-1280-after.jpg`, `board-desk-1440-after.jpg`, `board-desk-1680-after.jpg` (the website's build with the mend). Nothing on a phone looks different, so no phone still: the record of the phone is the walk's numbers above.
