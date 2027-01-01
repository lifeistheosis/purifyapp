---
paths:
  - "app/**/*.tsx"
  - "app/**/*.css"
  - "components/**/*.tsx"
  - "lib/email/**"
  - "lib/share/**"
  - "docs/brand/**"
  - "public/brand/**"
---

# Design

Nothing designed ships without his yes.

## How a design is made

- **Mockups.** Draw from the app's own component, rendered from the app export, and change only what is proposed. Never draw interface by hand. `checkMock` (`scripts/mock-check.mjs`) passes before he sees it, and its by-eye list is answered.
- **One system first, then the pages** (`docs/plans/update-notes/README.md`).
- **Phone first**, 360 to 412 wide, then wider.
- **Every design is justified**: a short reason for each choice (what it is, why, what it does for the reader).
- **Orthodox first, open to everyone.** What a newcomer meets (the front page, the first steps, a store picture, an advert) makes sense in one look to someone who is not Orthodox, and is no less Orthodox for it. **The front page is for everyone who comes,** and answers first what a Christian who is not Orthodox asks: who passed down the Scriptures, where the Church of the Apostles went. What only an Orthodox reader knows how to use, a prayer rope for one, does not stand on it.
- Sample words are plain, Plus is never promised to every reader, and a string that exists is used again. A new one goes into all 21 catalogs in the same commit.
- A page, report, card or email starts from the kit (`docs/brand/design-kit.md`), and `node docs/brand/kit/check.mjs` passes. Emails are designed in `lib/email/` itself: one heading, one quiet line, and a centred foot that always has the way to unsubscribe, who sent it, the company's registered address and the site.

## Never

These read as AI-made and cheap to him. Tests in `lib/ui/__tests__/` and `checkMock` hold most of them.

- **No spotlight, no glow.** Nothing darkens the screen round one thing to point at it, on a tour or anywhere else, and no pool of light stands behind a mark, a word or a picture to make it stand out. What is new wears its thin red outline, and the word New stands with it quietly: never a filled badge over the name.
- **No side stripes.** No bar or one-sided border down the edge of a quote, note, card or callout. Quotes and notes stand on their own type. A true divider is allowed by name and reason (`DIVIDERS` in `noSideStripes.test.ts`, `data-mock-allow="stripe"`).
- **No light rays.** No burst of beams behind a subject.
- **No sparkle star.** Not the four-point icon, not its glyphs. Use the icon from `components/ui/icons` that names the thing.
- **No red dots.** The cross is whole and one colour in every logo, flag and card. The red count on the bell stays.
- **No parchment** in a design: no cream, sepia or aged paper. A light ground is a clean neutral, and the dark palettes lead. The app's own Light palette stays for readers who choose it.
- **No galaxy band**, no big lone figure, and no dark box holding several things at the top of a screen.
- **Floating pills only where they belong**: a small choice that filters or switches what is on screen. A list of places to go gets pictures, rows or cards.
- **No box around a tapped field.** A field in use shows its own fill, a fine edge and the caret, never a thick white or red ring. The keyboard's ring stays.

## The look

- **All in the app's sans**, DM Sans, for every title, word and figure. Never a serif in a design.
- **The text design standard.** A section opens with one short heading and at most one quiet line. Labels are short nouns. Facts on one line are parted by middle dots. A note is one plain sentence. Built as `components/admin/money/Head.tsx`.
- **One top bar.** It is the same on every page: the same buttons, in the same places. No design changes it, and a before and after is taken at one width, or it seems to move. The one exception, his yes: on Prayers and Bible the flame steps aside where the page's name would be cut.
- **Each thing once on a screen.** List what the screen shows before drawing it. A thing that stands twice keeps its fuller place. The one exception: a player's bar always says what plays.
- **Today opens with its picture,** whole: the picture, the greeting, Begin, the saint, the readings. No card stands over it; every card goes under the readings.
- **One page for one thing.** No list page for a single item: its door opens the item, and the list returns with the second.

## Motion

- **Every page switch is a transition**, in the motion the app already tunes in `app/globals.css`, never an instant cut. A card that opens its own page carries its picture into it.
- **A page arrives whole, and the tap is answered at once.** One movement brings a page in, and nothing inside it fades or waits its turn after. First pictures come with it (`READY_PICTURES`), a long list shows its first rows at once (`useRowsNow`), and nothing is written on `<html>` during a switch. The record: `docs/plans/v2.1/smooth.md`.
- **A bar over a picture fades in and out,** on the website and in the apps, never in one step (`lib/nav/barGround.ts`; `app/globals.css`, `--bar-turn`).
- **A finish is a moment of its own.** When a reader ends a prayer, a lesson or a reading, the end is shown, smooth and well made.
- Reduced motion stays still.

## The brand

- **Jesus First, Nation Second.** Where a nation's sign stands, what is Christ's stands above it, in front, and the same on all; the nation gives only its colours. Every detail of a flag points to Christ or the Church, with its verse or tradition named, and a priest reads the meanings before one is printed, posted or sold. The logo and the flags: `docs/brand/flag/README.md`.
