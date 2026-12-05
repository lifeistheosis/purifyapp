# Your Community profile's form, with nothing floating (2.0)

His word on test build 103, 2026-12-05 about 15:02 UTC, on a screenshot of Verified clergy in the profile editor (Bishop, Priest, Deacon and Monastic as outlined pills over two lines, three separate fields, Send request and Cancel, the save bar over the tab bar): "update this uk design it shouldn't have floating unoptimized boxes or buttons" ("uk" is "UI"). The same screen holds his notes 1 and 2 of that build: the Favorite verse's book list (the lag is mended; where the list opens is drawn here) and the link's platform, Android's own grey list (the white box is mended; the chooser is drawn here). `docs/plans/v2.0/build-103.md`.

**Waiting on his yes. Nothing is built until he says yes.** Picture: `drawing.jpg`, four screens of the app's own export at 390 by 844, made by `draw.mjs` from an export built from `draft.patch`, with a stand-in reader and plain sample words. `checkMock` passes on every changed part: the clergy section, the save bar and the three sheets (contrast on every palette, 44px targets, stripes, sparkle, rays, em dashes, mirroring, cut words). Its one look by eye, the page's seal standing behind the clergy sheet under its Parish row, is answered: the sheet is solid there and the seal does not show. A first drawing failed two checks, the Jurisdiction and Parish fields 25px tall, and its Send button ran to the screen's edges; both are mended in this one.

## What the form shows today, and where

| Thing | Where it stands today |
| --- | --- |
| Verified clergy | The last section of the form: the seal, its title and its line; "Ask for the seal" as an outlined pill. Tapped, the form opens in the section: the four ranks as outlined pills over two lines, three fields each in its own box, the privacy line, then Send request and Cancel as two loose buttons |
| The Favorite verse's book | What you keep close: a field that opens a generic list over the page (its own search box and every book), standing over the form's other fields, and with the keyboard down running under the foot of the screen (note 1) |
| A link's platform | Links: a pill holding Android's own chooser, the grey system list with round radio marks |
| The save bar | A box with a deep shadow floating 12px over the tab bar, 16px in from each side, while there is something to save |

Each thing stands once today and still does after: nothing moves between sections, nothing is added.

## After

| Thing | What it becomes |
| --- | --- |
| Verified clergy | The same section and words; under its line, one full-width row, "Ask for the seal" with a chevron, that opens the app's sheet. In it: Rank as four rows, the chosen one lit with its check; the three fields as one group, a line between each, each field a finger's height and its whole row a tap into it; the privacy line; Send request at the sheet's foot. Cancel leaves: the sheet closes as every sheet does (its close button, Back, a drag down, a tap above it) |
| The Favorite verse's book | The same field, its book and a chevron, that opens the app's sheet with its one search field: the books in the Church's order, the chosen one lit with its check and placed in the middle as it opens, one tap to choose. The search field waits for a tap, so the keyboard comes only when asked for |
| A link's platform | The same pill, its mark, its name and a chevron, that opens the same sheet, titled Links: the eight, each with its mark, the chosen one lit with its check |
| The save bar | The whole width, solid, standing on the tab bar: the same words and buttons |

## Why, choice by choice

| Choice | Why | What it does for the reader |
| --- | --- | --- |
| Every choice in the app's own sheet | The patron saint's row, in the same section as the verse, already opens it (build 95 note 17); the generic list and Android's grey list were the two left out | One way to choose on the whole screen; the list in reach of the thumb, never over the next field or off the screen (note 1), closed by the same gestures as every sheet |
| Rank as rows | Four outlined pills over two lines were the floating buttons; his rule of 2026-11-10 keeps a pill for a small choice that filters or switches what is on screen, and the rank is a form's answer | One list, each row 48px tall, plain which one is chosen |
| The three fields as one group | Three boxes floating apart; the group is the Bible's grouped list (`INDEX_LIST_LOOK`), a row lit as a whole while it is typed in, never a box round the tapped field (his rule of 2026-11-10) | Reads as one card to fill in, top to bottom |
| Send at the sheet's foot, Cancel gone | Two loose buttons at the end of a long form; the sheet holds its one action still at its foot, above the keyboard while one is up (`fill`) | Send is never scrolled away or under the keys; closing is the sheet's own |
| The save bar on the tab bar | A box floating with a shadow over the words; the shop's buy bar is the app's own bar at the foot (`components/shop/BuyBar.tsx`), here solid as the tab bar is | Nothing floats over the page; the bar reads as part of the foot. It steps away with the other bars while a field has the keyboard (`data-foot-bar`), as they all do |
| No new words | Every line is the app's own (`clergy.*`, `profile.*`) | All 21 languages already |

What stays: each section's own frame (every section of the form wears it), the preview card at the top, the order of the sections, and every field's words.

## After his yes

- `components/community/profile/ProfileChoosers.tsx` (new): the book's and the platform's choosers in the patron chooser's form.
- `components/community/profile/ClergyRequestCard.tsx`: the row, the sheet, the rows and the group.
- `components/community/profile/ProfileEditor.tsx`: the two choosers in place of the generic list and the select, and the save bar on the tab bar.
- A test that fails on build 103's code: the form opens no generic list and no `<select>`, every choice opens the app's `Sheet`, the clergy form has no pill and no Cancel, and the save bar is no floating box.
- The walks after the export: taps, checkMock, keyboard and motion on the profile editor, the three sheets opened and closed each way.
