# The minimalist batch (2.1)

His yes of 2026-12-14 ("yes to all") to eleven changes found by a fresh walk of the app and the website,
sent by the arbiter's session with his Allow: build them before the Wed Dec 16 freeze, "use your own
design reference", and "if time runs short, drop 9 to 11 first". Each is on the branch with a test that
fails on the old code.

| # | What he said yes to | What was built | Commit |
|---|---|---|---|
| 1 | Today: no "0-day streak" box, no "missed" labels; no "Start your streak" on You/Account | The streak card (the website's Today and the account) is not drawn before a first day is kept, as the bar's flame and the rope already were; a lapsed streak names the way back and the best, never a 0. A day not kept is named by its day alone. You puts nothing in the rope's place. | 72d71343 |
| 2 | No red bell "1" signed out; drop the second header row | On a phone's browser the website's header is the one bar: the section's "i", search and, signed in, the bell beside the menu (Plus is in the menu). The tab's own bar keeps its name for a screen reader and draws nothing; the apps keep it. The red count is for a reader signed in alone. | 8877d57f, 93179cc9 |
| 3 | Prayer book: no "Planned ·" lines | The planned lines are gone from the book; what is planned stays in its data. | baf12cbe |
| 4 | Bible: "Discussed in Community" out of Scripture, behind a link | One quiet row at the chapter's foot; where readers have talked about it, it says how many and opens a sheet with the posts; where none has, the row is Start a conversation. | 43c6be4e |
| 5 | Each thing once: the Jesus Prayer, the fast line, the feast on saint pages, the reckoning note | The lesson no longer quotes the prayer the page gives; a fast's rule line only where it tells more than its label; the feast under a saint's name is gone (it stands in his Life); the reckoning note is behind the calendar's (i) alone. | 51589f56 |
| 6 | Saint pages: "Ask for more writings" into the Writings | At the Writings' foot, after the last work; at the foot of his Life where he has no Writings yet, so the ask is never lost. Share (and Save on a computer) stay under his name. | 9eac3201 |
| 7 | Footer: no repeats, one Plus page, "Community" not "Chat" | Each place once (Saints in the Library; the calendar's This month and the Fast; Today once). Every Plus link opens /pricing, the page the apps open; /premium stays for links already out. Discover's door says Community. | 084ec3c2 |
| 8 | Bible: "Before you read" and the red-dot note the first time alone | A book's introduction the first time that book is opened; the red verse numbers' line on the first chapter that has them. Read before the first paint, so neither is drawn and then taken away. | e35a6701 |
| 9 | Onboarding: about ten steps to two or three, the account optional | Held: the first to drop, and the largest. |  |
| 10 | Phone menu: five items and More, one header | One header done with 2; the menu's five-and-More is held. |  |
| 11 | Commentary: by Father, one line each, quotes on tap; the "John 1:127" label | The label: the verse alone names the sheet and the count stands beside it, said in words to a screen reader (the computer's rail read "Verse 127" the same way). The grouping is held. | 0152dfa0 |

## Why each looks as it does

- **1.** The house rule was already "no zero as a first sight" (the bar's flame, the rope); the website's
  card was the one place that still said "0-day streak". A lapsed reader keeps their best, which is
  theirs, and the card never closes a gap on a new reader's page (its hold stands only where a kept day
  is stored).
- **2.** Pages with their own bar already had one bar on a phone's browser ("One bar on a phone", 2026-10-01).
  The tabs were the exception. Folding the tab's row into the header keeps search and the bell one tap
  away and gives the picture the top of the screen. Plus stays in the menu, so the header's right side
  holds only icons and fits a 320 phone (the "i" steps aside under 360).
- **4.** A row, not a card: the chapter ends on Scripture, and the conversation is one tap away. The
  arrival rules stand (drawn only from the feed's answer, only once its place is below the screen).
- **6.** The ask is about his writings, so it stands with them, after what is already here.
- **7.** A footer is a map: one line per place. /pricing is the page that sells and the one the apps
  already open, so the website now says the same thing in the same place.
- **8.** Read before paint as the streak's pre-paint does, so a returning reader never sees the words
  flash and vanish.

## Checked

- Each item's own test fails on the old code; typecheck, eslint and the push guard's tests passed on every push.
- The export (the gate's Android export of 93179cc9, 76.5 MB packed, every guard passed) walked in 21 sections
  (1 to 4, 7 to 9, 13, 20, 22, 25, 27, 29, 32, 33, 36, 39, 42, 45, 46, 48): **709 checks, none failed**, the new
  ones among them (You shows nothing in the rope's place for a new reader; a saint's name and Share on the first
  screen with no request under it; the request at the Writings' foot with what asking means; Discover's
  Community door; the Fathers' sheet centred on a tablet).
- The website's phone header (item 2) was seen run locally at 320, 360 and 390 (Prayers, Discover, the Bible,
  the account) and at 1280: one bar, nothing wider than the screen.
- `screens.jpg`: the export at 390 (a saint's page and his Writings' foot; You for a new reader; Genesis 1 the
  first time and again) and the website's phone header.

Not in the walked export: item 11's label (0152dfa0, after it). Its markup moved the count out of the sheet's
name; the next export's walk (section 33) covers it.
