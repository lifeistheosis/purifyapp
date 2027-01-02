# The pieces, and how to use them

For every chat that builds a page. What each one is and why: `system.md`, part 5. Their rules: `app/pieces.css`. All of them on one page: `checks/kit.mjs`.

**Colors have a job, never a shade.** `bg-card`, `bg-fill`, `border-line`, `text-ink`, `text-quiet`, `bg-accent text-on`, `text-accent`, `text-red`, `text-green`. They are right in all 23 looks by themselves, so a page names no look and no color by hand, and no share of one (`text-paper/60`).

**A glow or a shadow that must be fainter on paper** says so with `--light`, which is 1 in a light look and 0 in a dark one: `calc(0.5 - 0.3 * var(--light))`. Never with a second rule for a look by its name: the looks that came after it took that look's color.

| You need | Write |
|---|---|
| A card | `<section className="ui-card">` |
| A group of rows | `<div className="ui-group">`, or a `ul` with its `li`s. It draws the line between rows itself: no `border-t`, no `divide-y` |
| A row | `<Link className="ui-row"><Icon size={20} /><span className="ui-words">Name<small>Second line</small></span><ChevronRight size={16} /></Link>`. Works inside a group, and alone on a page. The chosen one of a list: add `bg-fill` and a check at its end |
| One row that is a card | `ui-card ui-row` |
| The one full button of a screen | `ui-full`, with `w-full` where it is as wide as the page |
| Any other button | `ui-quiet`. The one action of a card: `ui-quiet ui-on`. In a line of words: `ui-quiet ui-small hit-44`. It takes something away for good: `ui-quiet text-red` |
| An icon alone | `ui-icon`, and over a picture `data-over=""` |
| One of two to four | `<div role="group" className="ui-choice">` with plain buttons in it. The chosen one says so itself: `aria-pressed`, `aria-selected`, `aria-checked` or `aria-current` |
| A filter of what is on the screen | `ui-chip`, `aria-pressed` |
| On and off | `<button role="switch" aria-checked={on} aria-label="..." className="ui-switch shrink-0" />` at the row's end, or a `span` with `data-on` where the whole row is pressed |
| How much, of a few steps | `ui-slider`, as `components/settings/ReaderSize.tsx` draws it: the track, its marks, the knob, `role="slider"` with its arrows |
| A page of settings | `Section`, `Row`, `LinkRow`, `ButtonRow`, `Switch` and `Track` of `components/settings/LitPanel.tsx`. A form opens in a `Sheet` from its row, and never stands open on the page |
| The looks to choose from, in a row | `components/settings/ReadingModePages.tsx`, with `look-marks` |
| A box to write in | `ui-field` |
| A sheet | `components/ui/Sheet.tsx`, never by hand. Its ground is the look's own (`--sheet-on`) |
| A window, a list under its button | `ui-window`, `ui-menu` |
| A section's name | `ui-heading` |

- **Letters:** `text-title` 28, `text-title-sm` 22, `text-body` 17, `text-ui` 15, `text-caption` 13. All DM Sans. `font-serif` only for what is read: Scripture, a prayer, a life, a book.
- **No shadow, glow, gradient or blur** on what lies on a page. What floats has `shadow-float`.
- **A word is never cut** with dots: it takes a second line. Only a reader's own words may be cut, after two lines.
- **Words never lie over a face,** and a picture that is not our own drawing is never tinted (`Print` is for `public/art/` and `public/today/`).
- **Every height is a least height.** Look at it also with letters half as large again, in Arabic, at 600, 768, 834, 964 by 434, 1280 and 1920.
- **A number in a small circle keeps its drawn size**, `text-[calc(11px/var(--letters,1))]`, and its label says it aloud: at the largest letters it was larger than its circle.
- **Look at it in Dark, Light, True black, Roses and 2026 Christmas** before you say it is done: `node docs/plans/update-notes/system/checks/wide.mjs <tag> /your/page/ default,parchment,black,rose,christmas2026 434x964,834x1194 5`. What opens over a page: `sheets.mjs`, where you add yours in one line.
- **A piece that does not fit your page:** say so to the chat of the one design, and do not change `app/pieces.css` or `components/ui/` yourself: every page stands on them.
