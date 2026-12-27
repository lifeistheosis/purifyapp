# The checker's word: a phone's larger letters

Written December 27, 2026, by a checker who built none of it and mended nothing.

An Android phone whose letters are set larger makes every size once more as large, also one a script or a width has just worked out, and leaves the boxes. So words that are fitted to their room stop fitting. An iPhone does not do it by itself, but since 2.1 the app does it there (`lib/ui/phoneTextSize.ts`), from its own size up to half again.

| | The word | For what |
|---|---|---|
| `../kept-tiles/larger-letters.patch` | **Yes** | As pushed in `1b0db84a2d` |
| `../kept-tiles/larger-letters.round.patch` | **Yes** | The same lines for the website, compared, not walked |
| `bars.patch` | Not pushed yet | |
| `../kept-tiles/larger-letters-2.patch` | Not pushed yet | |

## How I looked

The branch with the patch laid on it, its Android export built, opened in Chromium the way the app's shell opens it, as a made-up reader who has kept things. `../made-up-house/walk/app.mjs` draws the larger letters: every size in the stylesheet and every size a script sets, once more as large. Two sizes of a phone's setting, 1.15 and 1.3.

## You's kept tiles

| Looked at | What I saw |
|---|---|
| All 21 languages at 360 and 390, letters at 1.15 and 1.3 | 84 looks, all whole: no word broken or cut, nothing on the count, the cross or the small words. Before it, at 1.3, a word broke in most languages, English's "Readings" too |
| The same at the normal size | 42 pictures, the same to the pixel as before the patch, but for about twenty faint pixels in the tab bar's icon, which differ between two runs of one export as well |
| The tiles | They grow with the letters, all alike |

## Where else letters are sized from their room

| The place | Its lines | With larger letters |
|---|---|---|
| The tab bar | `components/nav/MobileTabBar.tsx:362`, `lib/ui/tabLabelFit.ts` | At 1.15 Greek's words are cut at 360. At 1.3 German's too, and English's touch |
| The top bar's title | `components/mobile/MobileHeader.tsx:98`, `lib/ui/titleFit.ts` | "Prayers" is cut at 1.15 |
| A cover's title and author | `components/covers/WorkCover.tsx:129` | At 1.3 some lines pass the poster's edge by 2 to 3 px |
| The faces' names on a council | `lib/councils/faceLabel.ts:14` | At 1.3 they run into each other |
| Discover's tiles | `components/discover/DoorTiles.tsx:98` | At 1.3 a long word breaks inside its tile |
| The saints' web card | `components/saints/web/WebCard.tsx:53` | At 1.3 a long name is cut at the card's top |

Whole at 1.3, or with room by reading: a study's cover and its cards, the councils' map, one or two letters in a circle.

## Not checked

- A real phone.
- The website in an Android browser with larger text.
