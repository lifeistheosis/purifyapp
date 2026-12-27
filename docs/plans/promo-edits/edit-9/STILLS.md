# Edit 9: the stills

`stills.jpg` is the one sheet: eight frames, one for each bar of the table in `PLAN.md`, each with its reason. The film's own code drew them (`film.mjs`, `stage.js`) from the app's real screens (`screens.mjs`), so the render cannot differ. Nothing is rendered before Edgar's yes.

## Where it differs from the table

- **Every day.** In 2.1 a tap changes the day and a swipe turns the month, so the finger taps along the week.
- **Your Church.** The still is the tap. Right after it Today comes back changed, its two readings boxed. The day is January 7: the New calendar keeps the Forerunner and the Old keeps the Nativity, so the change is plain to see. The Church tapped is the first on the Old calendar in the app's own alphabetical list, so the film takes no side.
- **Thirty saints.** One ring, from the rope's knot to Moses's row in the app's own New list. The rope up close is Plus, so it is not shown.
- **Modern English.** The page stands as the app draws it when the phone's motion is off: every line at full strength, wherever it is on the screen.
- **Dates.** The film's own words hold none. The app's own date lines show on its screens, as on any phone.

## Checked

- `checkMock` at the eight moments: all pass. It reads the film's frame and words, and not the app's pages inside the phone. It is told three things by name: the film is dark on every palette, it is not turned round in Arabic, and the finger's mark is no picture frame.
- Every picture on every kept page, against both heritage lists: none is held. Three that the film's edge or the page's bar hides are taken out of the kept page.
- The four lines under the big words are the note's own, and no page or line holds a word of its `never` list (`docs/plans/v2.1/drop.json`).
- `noBounce.test.ts` and `promoLooks.test.ts` pass.

Not checked yet: the film in motion (seen only as a strip of small frames), the sound on the picture, the render.

## To draw them again

It needs the Android export in `out/`. The five sets run side by side, each in under a minute.

```
node docs/plans/promo-edits/edit-9/screens.mjs church      # and calendar, prayer, rope, saints
node docs/plans/promo-edits/edit-9/film.mjs --stills
node docs/plans/promo-edits/edit-9/film.mjs --check
node docs/plans/promo-edits/edit-9/film.mjs --sheet
```
