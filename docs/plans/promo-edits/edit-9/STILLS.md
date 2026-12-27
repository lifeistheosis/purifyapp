# Edit 9: the stills

`stills.jpg` is the one sheet: ten frames from the one shot, at least one for each bar of the table in `PLAN.md`, each with its reason. The film's own code drew them (`film.mjs`, `stage.js`) from the app's real screens (`screens.mjs`), so the render cannot differ. Nothing is rendered before Edgar's yes.

## Where it differs from the table

- **The new look, 2.69 to 5.19.** In place of the scroll, the finger taps Discover on the third beat and the Bible on the fourth. Each page gives way to the next as the app itself changes a tab: the old one fades in 0.14 s, the new one comes over it in 0.26 s, nothing travels, and the bar stands still. The Bible stands as it does after a first visit, without its two lines for a new reader.
- **Your Church.** The still is the tap. Right after it Today comes back changed, its two readings boxed. The day is January 7: the New calendar keeps the Forerunner and the Old keeps the Nativity, so the change is plain to see. The list stands in the app's own order with Constantinople first, the Church tapped is the first in that order on the Old calendar, and for the film the list ends at Jerusalem.
- **Every day.** In 2.1 a tap changes the day and a swipe turns the month, so the finger taps from day to day. The month is February 2027, on the same Old calendar: January has days whose fast in our calendar waits for an answer (`docs/plans/v2.1/theophany-fast/README.md`), and none of them may be in a public film. The finger goes from the 14th, the forefeast, to the 15th, the Meeting of the Lord, and on the last beat the corners close on the feast's own line.
- **Modern English.** The page stands as the app draws it when the phone's motion is off: every line at full strength, wherever it is on the screen.
- **Thirty saints.** One ring opens from the rope's knot on St. Luke and comes to rest as the picture at the head of his own Life. A beat later comes the app's New list, from Moses down. Luke's own row in that list is not shown, because St. James stands right under him and that picture is on the heritage list. The rope up close is Plus, so it is not shown.
- **Dates.** The film's own words hold none. The app's own date lines show on its screens, as on any phone.

## Checked

- `film.mjs --check`, two things. `checkMock` at the ten moments: all pass. It reads the film's frame and words, and not the app's pages inside the phone, and it is told three things by name: the film is dark on every palette, it is not turned round in Arabic, and the finger's mark is no picture frame. Then every one of the 1,106 frames: no row of the list below Jerusalem is in the picture (the next one stays 105 px under its foot), and no picture that was left out.
- Every picture on every kept page, against both heritage lists: none is held. Two that the film never reaches, one under the page's bar and one below the screen, are taken out of the kept page.
- No kept page holds a day whose fast waits for an answer: `screens.mjs` refuses one, on either calendar.
- The four lines under the big words are the note's own, and no page or line holds a word of its `never` list (`docs/plans/v2.1/drop.json`).
- `noBounce.test.ts` and `promoLooks.test.ts` pass.

Not checked yet: the film in motion (seen only as strips of small frames), the sound on the picture, the render.

## To draw them again

It needs the Android export in `out/`. The seven sets can run side by side, each in under a minute. St. Luke's icon is taken from `.promo/edit-9/luke.jpg` where that is there (715 by 836, public domain, [its page on Commons](https://commons.wikimedia.org/wiki/File:Saint_Luke_the_Evangelist_-_icon.jpeg)), or else from the app's own smaller copy.

```
node docs/plans/promo-edits/edit-9/screens.mjs church      # and tabs, calendar, prayer, rope, life, saints
node docs/plans/promo-edits/edit-9/film.mjs --stills
node docs/plans/promo-edits/edit-9/film.mjs --check
node docs/plans/promo-edits/edit-9/film.mjs --sheet
```
