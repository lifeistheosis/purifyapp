# The shelf of scenes

Old photographs for the cards of a saint's story. **Whoever writes a story picks a scene by its word, and a new saint costs only his text.**

![The shelf](shelf.webp)

| Word | The line on the card | What St. Anthony's story tells under it |
|---|---|---|
| `nile` | Memphis, Egypt, about 1900 to 1920 | His village, his little sister, his good land |
| `church` | Church of the Nativity, Bethlehem, 1898 to 1946 | He walks into church as the Gospel is read |
| `tomb` | A rock tomb outside Jerusalem, about 1920 to 1933 | He prays alone in a tomb |
| `cave` | From a cave on Mount Sinai, 1898 to 1946 | The roof seems to open |
| `desert` | Dunes in Egypt, about 1934 | He goes into the desert |
| `constantine` | Mosaic, Hagia Sophia, Constantinople, 10th century | The emperor writes to him |

**To use one:** `"scene": "desert"` on a card in the saint's file (`../../../saints/story/`), then `node scripts/stories.mjs <slug>`. Never on the first card or the last, which are his icon's, and never on a quotation that stands alone. A scene stands once in a story.

**To add one,** only where the shelf has nothing for the card:
1. Find a photograph whose record says it is free. The Library of Congress answers our machines (`docs/plans/promo-edits/edit-10/PICTURES.md` says how); Wikimedia does not. Never one from the heritage list, since a card of a story can be sent.
2. Open it whole, and then near. Look for what does not belong to the saint's time (a car's track, a hat), for somebody who only half shows, for an icon that the cut would harm, for writing on the plate, and for a burst of light. A bright spot that draws the eye from what the card tells is held back, as a printer does (`HELD`): the church has one. Dust on a plate is spotted out only on smooth ground (`DUST`): the dunes.
3. Give it its row in `scenes.py` here, and run `python3 -I scenes.py <folder> <word>`. Then `node scripts/covers-avif.mjs`.
4. Give it its row in `lib/today/stories/scenes.ts` and in `docs/licensing/STORY_SCENES.md`. The line on the card is the place and the year, as the record has them. `lib/today/__tests__/scenes.test.ts` holds the three together.
5. Look at it on a phone, on a small phone, on a tablet, with the phone on its side, and in Arabic, where the close stands on the other side: what the card tells must be seen in each.

**Its weight:** none in the app. On the website each is about 100 KB, and a story asks for two cards ahead and no more.

The pictures here are the finished files, for `public/covers/scenes/`. The records, and the pictures that were left out: `docs/licensing/STORY_SCENES.md`, in `today.patch`.
