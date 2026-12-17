# Switching days on the computer's calendar (built for his yes, 2026-12-17)

His word, 2026-12-17, with a still of the website's December: "on the site can we optimize the switching between
days on the calendar?", and at the plan: "Build it", and at the stills: "Put it live". On the branch (`1aab14afc`) and on the website alone (`71c830a88`, live
at 13:52 UTC), merged back into the branch (`4d3963949`).

## What was slow

Measured on build 112's export at 1440 wide (three clicks), and on the website on the branch, run locally (same
conditions for both codes):

- **The whole page dissolved on every click.** A day chosen was pictured as a page switch: the month, its marks, the
  bar over it and the day's panel all cross-faded into themselves, and the page settled 389 to 419ms after the click
  on the export (415 to 479ms locally). Midway, two days' words lay over each other in the panel, a line apart where
  the fasts' lines differed, and both days were ringed (`img/now-mid.jpg`, slowed eight times).
- **The pictures came late.** On the website each icon in the new day's panel comes through the image optimizer,
  about 0.2s each (up to 0.4s for one not yet made since the last deploy, timed on the main web). After a click,
  2 to 4 of a day's 5 to 7 pictures were in place when the panel arrived; resting on the day first changed nothing.

## What it is now, and why

- **The month stands still and the ring is on the day at once.** Only the panel changes. A click is answered where
  the reader clicked, and nothing that did not change moves. (`MoveParts.rest: "still"` in `lib/ui/inPageMove.ts`;
  the stylesheet holds the page still while the panel moves.)
- **The panel changes through, not across.** The old day leaves in 90ms (the house's instant duration) and the new
  one comes in over 160ms after it, on the house curve: two days' lines never stand over each other, and nothing
  inside the panel lands sideways (Gate 2.0's 56px fault stays mended: the panel is moved as a picture).
- **The pictures are asked for ahead, on the website.** The day the pointer rests on (or the keyboard reaches), and
  the days either side of the chosen one, have their pictures asked for at the sizes the panel draws them
  (`components/calendar/dayPictures.ts`). The apps carry their pictures, so nothing is asked for there.
- **A month turned, Today and the reckoning still move the page**, as a page switch: there the whole month changes.
- **The phone does the same** (his word the same day: "do the same for the phone calendar"; at its stills, "Put it
  live": on the website alone as `0b40d43f4`, live at 14:27 UTC). A day tapped fills at
  once, the panel under the month changes through, and what follows it glides; the page stays where the thumb left
  it. On the website the days either side of the chosen one have their pictures asked for (a phone has no pointer to
  rest).

## The numbers, the website on the branch run locally (development build, beside the gate's walks)

| | Old | New |
|---|---|---|
| The page dissolves | yes | no, the panel alone |
| Settled after the click | 415 to 479ms | 308 to 421ms |
| Pictures in place on arrival, after resting on the day | 2 to 4 of 5 | 5 of 5, three days of three |
| On a phone (Pixel 7, touch, three days of February 2027): the page dissolves | yes | no, the panel alone |
| On a phone: settled after the tap | 426 to 446ms | 326 to 373ms |

The live site will be quicker on both counts: the development build is slower than the site, and the gate's walks
were running beside it.

## The look

`img/now-mid.jpg`: the old switch midway, slowed eight times. `img/new-mid.jpg`: the new one at the same moment, the
month sharp and the old day leaving. `img/new-end.jpg`: the new day in, with every picture.
On a phone: `img/phone-now-mid.jpg` (two days' headings, fasts and saints over each other) and `img/phone-new-mid.jpg`
(the month still, the old day leaving), and `img/phone-new-end.jpg`. The round "N" at the foot of the phone stills is
the development server's own badge, not the app.

## Held by

- `lib/calendar/__tests__/daySwitch.test.ts` and `lib/ui/__tests__/inPageMove.test.ts` (the option, its stylesheet
  and the calendar's two kinds of move).
- `scripts/export-walk.mjs`, section 80: a day clicked at 1440 wide moves the panel alone and settles within 350ms,
  the chosen day alone is ringed, and a month turned still moves the page. On build 112's export (the old code) it
  fails on the two counts it should: the page dissolved, and settled at 391ms. It is run on the next export.
