# 31. The profile on a computer, and the same on a phone

**Yes**, to the computer and to the phone, on his page, 2026-12-26. Built after 2.1's final build is cut on December 29. Drawn 2026-12-26 on the website's own code at `b726e0bd`; the change is `held.patch`, and none of it is on the branch as app code.

His word, December 24: it "should get revamped in desktop design". The day drawn is Friday, January 29, 2027. The reader is made up, and so is every number (`../reader.mjs`).

| Picture | What it shows |
|---|---|
| `before-computer.jpg`, `after-computer.jpg` | The first screen on a computer, 1440 wide |
| `whole-computer.jpg` | The whole new page |
| `security.jpg` | Another section: only the right side has changed |
| `before-phone.jpg`, `after-phone.jpg` | The same page on a phone, 390 wide |
| `member-and-first-day.jpg` | A member of Plus who has dressed the card, and a reader on their first day |

## What is weak today

- **A computer has no You.** `/account` sends a signed-in reader to Profile (`DesktopAccountGate`). So where they left off, the verse they kept, their shelf, their books, their journal and their Florilegium have no page there.
- **The reader stands twice:** picture, name and badges at the top, and again under "Your Community profile".
- **Two Edits.** "Edit" changes the name and nothing else. "Edit profile" changes everything but the name.
- **The old red flame and four counts are still there** (verses, paragraphs, notes, bookmarks). He sent both away on the phone in October.
- **"Back to chooser" leads nowhere:** it opens `/account`, which comes straight back.
- **One column in the middle**, 820 px wide and 2,000 px long, in line with nothing above it.

## The proposal, each choice and why

One rule: **the phone's Profile becomes the left column, and the phone's You becomes the right.** Nothing new to learn, and each thing stands once.

- **Left: who they are, held in place.** Going to Security, Data or Sessions changes only the right side, so a reader never loses their place. On a short screen the column goes up until its foot shows, and holds there.
- **One card, the one others see** when they tap the name. A member's colours, frame and name show on it, so what they chose is seen by them too, every time.
- **One Edit.** The name becomes the editor's first field. The whole card opens it.
- **The patron saint and the Church together:** the two a reader belongs to. The line about the feast's note moves into the sheet where the saint is chosen.
- **Right: their life here.** The week on the prayer rope, as on the phone. No flame, no counts.
- **Where they left off comes first and largest.** It is what a reader opens the app for, and it is one click.
- **A verse they kept, beside what they have kept.** Then their books, journal and Florilegium, the three doors a computer never had.
- **His seven rows last, quiet, in his order** of November 29: What's new, Purify Plus, Settings, Privacy, About, Support, Sign out.
- **Its edges are the top bar's:** the left under the logo, the right under Plus. The bar is untouched.
- **Nothing is shown empty.** On a first day there is the card, the saint and Church to choose, and the doors.
- **All in DM Sans.** The verse keeps the reading letter.

**On a phone** the same card, tray, week and one row to the account. Who the reader is now fits one screen; it was one and a half. The top bar is as it is.

## By eye (checkMock's list, answered)

- **From the app's own parts:** the Community card, the patron's card, the Church's chooser, the rope, the pick-up card, the verse, the shelf and the rows are the app's own. New: the frame that holds the two columns, and a wide form of the pick-up card.
- **Icons:** none added. **Plus** stands where the bar and his row have it, with its lock on the Florilegium, and is promised to nobody.
- **Words:** every line is one the app already has. None is new.
- **Sample words:** the verse is the app's own King James. The status is plain.

## Checked

- `checkMock` on the seven palettes passes: the page on a computer and on a phone, and a member's card on a phone. On Security it finds one fault, and it is today's own: "Try again" is 20 px high and needs 44.
- By eye at 360, 390, 820, 1032 and 1440 wide, in Light, and in Arabic, where both columns change sides.
- The held column measured at 720, 789 and 1,000 px high: its foot is always on the screen.
- Types: no errors.
- **Fitted again on December 26**, on the branch at `2e324588b`: one place had moved under it, the old strip's "Back". Types: no errors, alone and with notes 32 and 54 over it. Every unit test with the three together: eleven fail, each because it reads the shape of today's page (below); the rest pass.

**Not checked:** a real phone, the app's export. The editor with the name in it is not drawn.

## For the build

- **The card is built flat: no light behind the portrait.** His word the same night ("i dont like that glow/highlight design"; `.claude/rules/design.md`, "No spotlight, no glow"). The pictures here were drawn before it and still show the card lighter at its top. Note 54's patch takes the light out for every card, so the two are built together, 31 first. If he says no to 54, `.profile-light` still goes out of `ProfileTop`.
- **8 px more above the card's picture** (`pt-6` to `pt-8` in `ReaderCard.tsx`): the tallest of note 54's frames, the dove, touches the card's edge at 6.
- **Size and risk:** middling. All four sections of the account share the new frame, so each is walked by hand first. The apps draw the phone's page at any width and never the frame.
- **The page has to say its own name, "Your account"** (his note 5, `lib/nav/__tests__/oneName.test.ts`), and the strip that said it goes. The place for it is one line over the sections in the left column. It is not in the picture he said yes to, so he sees it before it is built.
- **Tests that hold today's shape and follow the build:** that one; `oneSettings.test.ts` beside it; `lib/platform/__tests__/notInApps.test.ts`; `patronChooser`, `patronHome` and `youAndProfileOnePiece` in `lib/profile/__tests__/`; `lib/you/__tests__/youTab.test.ts`; and the walk of the export near line 2931 of `scripts/export-walk.mjs`.
- The Data section has a second patron saint chooser: it goes on a computer, since the left column has it.
- **The card's name is in Lora today**, his pick of October 31, and in DM Sans here, by his later rule for every design. The build sets it so wherever the card stands, or one card would wear two letters.
- The picture that flies from You lands on the card's picture (`lib/ui/routeMotion.ts`, `carryIn`).
- **Found in the app today:** in Arabic and Urdu a handle reads "catherine@", and an English status has its full stop at the wrong end. Both need their own direction (`components/community/profile/ProfileCard.tsx`).
