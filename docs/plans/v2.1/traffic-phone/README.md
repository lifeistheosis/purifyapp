# Traffic on a phone, drawn

**Yes**, on his page, 2026-12-26. Admin builds it once 2.1's final build is cut on December 29.

Drawn on 2026-12-25 for Edgar's yes. His word, 2026-12-06, with a picture of this page on his phone: "make a way better phone design". It follows the calm rules (`../../v2.0/admin-calm.md`) and the plan a chat made from that picture (`../../v2.0/admin-phone.md`, its marks 1 to 5). **Nothing is built.** The drawing is a patch in this folder. It lands at his yes, after 2.1's final build is cut on December 29.

**What is weak today, in a line:** more than a third of the screen is gone before the first number, seven names run into each other, and the map is a small strip in a box.

`before.jpg` and `after.jpg` are the same screen at the same size. `after-now-whole.jpg` and `after-where-from-whole.jpg` are the two new pages from top to foot. Every figure in them is made up, and each picture says so.

## The choices

| What | Why | What it does for him |
|---|---|---|
| **The app's own top bar:** the page's name, then the eye, search and the bell | "the top bar should always stay consistent throughout the app" (2026-12-25). Today the admin's is a search box, and the name stands again under it | One bar everywhere. The name is said once, and the first number stands at 160 px instead of 370 |
| **Four names: Now, Where from, New readers, In use** | "I actually agree with your suggestions" (2026-12-23, `../admin-sections.md`). Seven ran into each other and off the edge | All four stand whole at 360, and nothing is hidden to the side |
| **The names are quiet:** the open one in full ink with a short line under it | Two rows of white pills competed, one over the other (mark 3) | One strong control is left: the range |
| **Two figures, no boxes:** on the site now, visitors today | His yes to only these two (2026-12-17). Second lines used to be cut (mark 4) | Each says what it is measured against, whole |
| **The map from edge to edge** | It was a strip in a box (mark 5). Empty ocean is left off, so it opens from Alaska to New Zealand | The lands are half as large again |
| **The range under the map,** beside the five shades it changes | A choice stands next to what it changes | It is plain what Today, 7 days and 30 days do |
| **A finger on the map opens the country,** and the country names who is there | "zoom into a specific country" (2026-10-30) | The nearest reader answers, so a thumb does not open the wrong one |
| **Who is here:** the five newest, the rest one tap away | The calm rules: the newest few, the rest a tap away | He sees who came last without scrolling past everyone |
| **Each day** keeps a range of its own, with its three lines as switches | His no to one range for the whole page (2026-12-17) | A long look back does not disturb the map |
| **Where from:** the ways in, then the countries, then what they read on | Each thing once. The names behind each way in stand under it | Nothing has to be opened to be read |
| **A figure that could not be read says "Not read"** | The section's own rule | He is never shown a 0 that is not one |
| **The eye hides every figure and place** on both new pages | It is his way to show the screen to others | No place and no count can be read while it is on |

New readers and In use wear the new bar and keep today's insides. Each gets a drawing of its own.

## Where the seven went

| Today | In the drawing |
|---|---|
| Overview, Map, Live | Now. Their countries and languages are in Where from |
| Sources | Where from |
| Onboarding | New readers |
| Screens, Engagement, In use | In use: Screens, Pages, Features |

Nothing is dropped: the downloads, the regions, the languages and the browsers are there. An old link or a saved one to any of the seven opens the page that holds it, and the search still finds each by its old name.

## Beside the drawing of the whole admin

`../admin-next/`, of December 23, also waits for his yes. The four names, Who is here and Each day come from it. Two things there are not here:

- **Its new numbers:** praying readers, what is new and used again, and the heat map of taps. Nothing counts them yet, and the privacy page says so first. They have their place in In use.
- **Its frame** (Run, Build and Grow), which has a bar of its own. If he takes that frame, this page stands in it as it is.

## Broken on the live site, found on the way

1. **Traffic's names run into each other** at 360, 390 and 412. `tab-names.patch`, with a test. It goes with December 26's small push, whatever he says to the drawing.
2. **The chart's line runs one day ahead** while today is still counting, so each point stands over the next day. The same on a computer. `chart-days.patch`, with a test. It can land by itself after December 29.
3. **A finger on the Live map opens the wrong reader** where points stand close: 7 of the sample's 12 at 390. Mended in the drawing.
4. **The eye leaves some figures readable.** With it on, every figure should blur (his word, 2026-11-24: "im saying for everything"). The numbers beside the countries and the ways in, and those on Onboarding and Screens, stay sharp: they are not in a kind of row the eye's rule knows (`HorizontalBars` in `components/admin/charts.tsx`; the rule is in `app/admin/admin-theme.css`, "BLUR FOR EVERYTHING"). Money, Content and the shop use the same rows and were not looked at. On Now and Where from the drawing hides every one. The rest is not mended.
5. **Money's "This month" touches "30 days"** by 4 px at 360. Not mended.

## Size and risk

Medium, for the website alone: 15 files, 3 of them new, no route, no database. **The risk:** the bar and the row of names are shared, so all 15 admin pages change on a phone at once. Each was opened at 360 with the drawing on. The computer's admin stays as it is.

If he would rather keep today's bar, the rest can stand under it: say so, and it is drawn that way.

## How it was checked

- `checkMock` with pixels, on all five palettes and in Arabic's direction: 23 looks at 360, 390, 412 and 768, every rule.
- Every control tapped with a finger in a browser, each judged by what it did. The bar was measured beside the app's own.
- Types, lint and the whole unit suite (1,591 files, 18,535 tests), with the drawing on.
- **Not checked:** his own phone, Safari on an iPhone, his real figures, a phone on its side, and the website's build.

`checkMock`'s list for the eye: the page is the real admin, with its own parts, letter (Inter) and icons, and only the proposed change is new. The admin is on the website alone, so it is not in the app's export. The words are plain, English only as the admin is, and an existing word was used wherever there was one. No Scripture and no Father is quoted, and Plus is not promised.

## The files

| File | What it is |
|---|---|
| `draft.patch` | The drawing. It goes on top of `chart-days.patch` |
| `chart-days.patch`, `tab-names.patch` | The two mends, each by itself |
| `sample.mjs` | The made-up answers the page is drawn on. Nothing in it was ever counted |
| `draw.mjs` | Takes the pictures and runs every check. Its first lines say how |
| `walk.mjs` | Taps every control |
