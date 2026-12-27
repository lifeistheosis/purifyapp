# 49. Pray Together, redrawn

**Yes**, on his page, 2026-12-26, to all three: the phone's list, one prayer's page, and the computer. Built after 2.1's final build is cut on December 29. Drawn 2026-12-26 on the app's own code; the change is `held.patch`, cut again the same night at `b180a5b0`, and none of it is on the branch as app code.

**The pool of light behind the icons is out,** on the board and on one prayer's page: his word the same night (`.claude/rules/design.md`, "No spotlight, no glow"). Each icon hangs whole on the page's own ground. The lit pictures are kept in `kept/`. The page also prays in the English a reader picked, which 2.1 brought after the first drawing.

His word: "prayer campaigns fully revamped". "It has to be clean and minimal, and yes mobile and desktop". "The overview should be brief". "Especially for mobile, I want it to feel smooth, look smooth, and I want it to be shareable".

| Picture | What it shows |
|---|---|
| `before-board-phone.jpg`, `after-board-phone.jpg` | The board on a phone, a few minutes past nine in the evening |
| `before-page-phone.jpg`, `after-page-phone.jpg` | One prayer's page on a phone |
| `before-board-computer.jpg`, `after-board-computer.jpg` | The board on a computer |
| `before-page-computer.jpg`, `after-page-computer.jpg` | One prayer's page on a computer, the screen he sent on December 10 |

Everyone in them is made up, and so is every number.

## What is weak today

- **The board** puts a paragraph, a button, a filter, two boxes and a disclaimer around four names, and three of the four stand under the same icon. Its word is "campaign", which is not a word of prayer. On a computer it is a phone's column in the middle of an empty screen.
- **One prayer's page** has three buttons and three doors, and the prayer itself begins at the foot of the screen.
- **The icon is stretched** to two or three times its pixels, so it is blurred. On a computer it stands off centre, ends in a hard edge, and the words lie on it.

## The board, each choice and why

- **Tonight's nine o'clock prayer first.** It is the one prayer everyone shares, so there is something to do at once, even on a night when nobody has asked.
- **His sentence, and the number inside it:** "312 people prayed at nine tonight. Now it's your turn." It is of everyone whose nine has come. Where none has yet, it is last night's. Never a zero, never "praying now".
- **The Holy Trinity of Rublev:** three at one table. Its prayer would be the Trisagion, which says "us", and which most know by heart.
- **Then the people:** a first name, what for, until when. Each need has its own icon: Christ, His Mother or a feast, never another saint's face beside a name.
- **"Ask for prayers" stands on the list's own line,** so someone in trouble finds it on the first screen.
- **On a computer the icon stands whole beside the words,** as wide as the bar above it, and the four people stand in one row under both, so the whole page is seen at once. Nothing lies on the icon there.
- **A date is never cut in two.** On a phone and a tablet it stands on the need's own line, on a computer under it.
- **Gone:** the paragraph, the filter, the second box, the disclaimer. The rules stand where one asks.

## One prayer's page, each choice and why

- **One column, the same on a phone and on a computer.** The icon stands whole, at a size its own pixels fill, so it is sharp.
- **"For Maria", then the asker's own words.** Who and why, before anything else.
- **"86 people have prayed. Someone just prayed."** One quiet line: she is not alone, and neither is the reader.
- **The prayer is there, with her name in it.** Nothing to open, and at this size nothing to scroll.
- **One button, Amen, and Share quiet under it.** Report and Block stay behind the three dots.
- **Updates and comments go.** A prayer is not a thread; the asker changes their own line instead. The longer prayer a need carries today (a psalm, the Trisagion) stays with those who add the name to their own prayers.

## For him to settle

1. **The number itself.** The old rule (`CONTRIBUTING.md`, "On prayer, no figures at all") feared that a number makes a person proud of prayer or ready to lose heart, and that the need with the fewest looks the least when it is the one that needs somebody.
2. **So no number stands beside a name in the list.** One nobody has prayed for says "Be the first to pray".
3. **Updates and comments leave,** and so does the word "campaign".

## The shared card, in two lines

The Vladimir icon (`public/covers/saints/theotokos.v1.jpg`, 1088 by 1360) fills 1080 by 1350 with its own pixels: "Pray with me", the ask, and "Purify App" small at the foot.
A name stands on it only if the one who asked says so.

## By eye (checkMock's list, answered)

- **From the app's own parts:** yes, the board, the page, their bars, the menu and Share are the app's own components. New: the opening of the board, its rows, and the column of the page.
- **Icons:** back, search, menu, dots, plus sign and Share, all the app's own. Purify Plus is named nowhere but in the site's own bar.
- **Sample words:** none of Scripture or of a Father. The prayer is the app's own text (`prayers.commemorate.living`).
- **New words, for the 21 catalogs:** "Tonight at nine", "{n} people prayed at nine tonight.", "{n} people prayed at nine last night.", "One person prayed at nine tonight.", "Now it's your turn.", "One short prayer, the same for everyone.", "Ask for prayers", "For {name}", "Be the first to pray", "{n} people have prayed.", "One person has prayed.", "Someone just prayed." Every other word is one the app has.

## Checked

Types: no errors. Lint: clean on what changed. `checkMock` passes on the seven palettes for the board and for one prayer, each on a phone and on a computer. By eye: the eight pictures, 360 by 640 and 820 wide, and the four new screens in Light and in Arabic (the new words are still in English there). Without the pool: types, `checkMock` on the seven palettes for all four, and the four pictures by eye.

The first drawing of the board on a computer failed by eye, though nobody had looked: the names lay on the icon and it cut a halo. It was drawn again as above.

**Not checked:** a real phone, 412, 768 and 1024 wide, the page of someone reposed, of one that waits or of one that has ended, and the app's export. **Not drawn in this short round:** the quiet finish (note 26 has it: the cross and "Glory to God."), starting one, the nine o'clock screen, name days. So Pray, "Remind me daily" and Amen do nothing yet in the patch.

## For the build, after his yes

- **Counting:** totals for an evening and for a prayer, never who. A device counts once for each, with a limit against false taps. "Someone just prayed" only when another reader's Amen came in the last ten minutes. The privacy page changes before anything is counted.
- **A priest reads** the icon given to each need, the Trisagion with the Trinity, and the line for the living: it is the app's own and still waits for its clergy review (`docs/editorial-standards.md`, item 17).
- **Larger cuts of the icons:** the Trinity for the sharpest phones (964 pixels wide, 1,170 wanted), and three of the eight an asker may choose.
- **A reader's own prayers stand first in the list,** since "Your campaigns" goes. The prayer for the reposed is four long sentences, so that page scrolls and needs its own look.
- **"Campaign" goes everywhere:** the menus, the start page, the link's preview. The tests that hold "nobody is counted" and the three doors change with it.
- **Note 26 sets its prayer in the serif,** this one in DM Sans, as the rule for designs says. One of the two gives way.
- **Every unit test was run on it on December 26.** Seventeen fail, and most only follow the design: the help shown to a writer in danger, a reader's words in their own direction, asking again and the menu on a computer are all there, in a new place, so `safety`, `ownWords`, `again` and `change` in `lib/campaigns/__tests__/` follow the new lines. `boardKind` goes with the filter, and `lib/community/__tests__/prayAndTalk.test.ts` follows.
- **Three things the drawing leaves out, and the build has to place:** the town or country of a need (`place`), the source under the prayer for the reposed (`lib/prayers/__tests__/modernPlaces.test.ts`), and the picture or icon its asker chose (`change`, `noPicturesIn19`, `storePictures`).
- **Two rules it meets:** nine o'clock is told to `lib/prayers/__tests__/ruleForHour.test.ts`, and the icon's caption, "The Holy Trinity, by St Andrei Rublev", comes from the catalogs.

Size: large. Hard: medium. Risk: it opens to everyone at once with people's needs in it, so moderators are ready first, and its switch turns it off in one step.

## To draw it again

In a copy (`../README.md`) with its website running: `node draw.mjs <copy> <port> before`, then `git apply held.patch` there, then the same with `after`, and with `check`.
