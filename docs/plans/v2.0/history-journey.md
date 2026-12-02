# History: the Step by step as a journey (plan, for his yes)

His word, 2026-12-02, with a picture of the Fall of Constantinople's Step by step (the small dark map over the dated steps):

> also what can we do to make the step by step more immersive? maybe we can fully mix in the map with the details (i.e shows the map and premium users get a actuall better map design realistic rather than black and white, and also for both free and premium while they scroll the user is taken through the different aread and the art pops up and shows the user thats dedicated to that specific time in history for the context and a better visual (and maybe you can add the 3d map depth effect for plus users and maybe evben add effects for example like visual flames effects or maybe even rain or shadow etc smoke)

Nothing here is built. This page is the plan, and it waits for his yes.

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
