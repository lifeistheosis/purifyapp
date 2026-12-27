# The checker's word on the website's round 2

A fresh checker's, who built none of it and mends nothing. Each piece has its own word, and each word names the tree it was given on. The form is `../website-early/checker.md`'s.

| Piece | Tree | May it go live |
|---|---|---|
| A chapter's own end | `699f074a` | **Not yet.** What it does, it does well. One mend is with its builder: an open sheet must not turn the page. I look again when it is in |
| A new reader's first steps, on a phone and a tablet | `699f074a` | **No, as it stands.** A phone held on its side is trapped at the church step, and on the website the first week and the reminders never come back |
| The first steps, on a computer | none yet | Its new look is being laid in. I look when it stands |
| The wide notifications | `2ba560da` | Being checked |
| What comes from the first steps' builder: the two cards on the website's Today | none yet | Ven sees it in a picture first |
| Discover (way B), Traffic | none yet | Not in the tree yet |
| The gift of Plus, the mend for a given Pro, the ten saints and the share button | | Other checkers' |

**How it was looked at.** Two production builds side by side on one machine, the new tree and the same tree without the piece, and https://purifyapp.net read beside them. Input went through the browser's own door for touches, wheel and keys, not through a page's script. The database was a stand-in; no reader was real, nothing was sent anywhere, and every count was caught at the door. All of it was Chromium.

---

# A chapter's own end

**May it go live: not yet, for the tree `699f074aebc8cc6f3757802918d47ad3e6224dc7`.** Written on December 27, 2026.

**Why:** the pull onward feels as it does today, no reading is disturbed, no link and no title is lost, and the fault that would have stopped it (a tall window) is mended and holds. It waits for one thing the Overseer has asked its builder to put into the same patch, and I look again then.

## List 1: what is worse than today

Worst first.

1. **A tall window turned the page with verses still in sight. Mended, and the mend holds.** On the first tree (`00e12e8d`), with the old half screen gone, a window about 1,000 px tall or more stood at the page's end while the last verses were still being read: any key, or one notch of the wheel, opened the next chapter. In `699f074a` John 1's last verse has left the screen at the page's end at all 20 sizes I tried, and Psalm 116, 3 John and Revelation 22 at seven.
2. **The day's readings, closed with Done or with the x.** With its builder. On the last reading of the day the finish of a chapter comes in at once ("Matthew 2, Chapter read") as the readings are put away, over words the reader has just said they are done with. `components/bible/ChapterEnd.tsx`: what hides it asks whether the walk is still going, and the walk has just ended.
3. **Community's row on the shortest chapters.** With its builder. Small. The row is drawn once its place has been below the screen. With the page shorter at its foot, Psalm 116 never shows it at 1440x900, 1920x970, 430x932 and 820x1106, where today it comes. Of the twelve shortest chapters, a window of 2560x1300 loses eleven where today it loses eight. At 390x844 and 1280x720 none is lost.
4. **Some of its tests cannot fail.** With its builder. I broke 24 things one at a time: 13 were caught, 11 were not. The worst: with the guard for the day's readings taken out, the test for it still passes, since it looks a word up by its place in the file and "not found" counts as "before". Also free to break: the next chapter's first words taken from this chapter, none sent at all, a line four times as long, a finish that waits for ever, and one that moves with less motion on.
5. **Nits.** Four words in the catalogues have no use any more. At 320 wide the finish's own name can leave its number alone on the second line in Greek, Hungarian, Russian and Ukrainian (the way on's name no longer can). In Filipino a name breaks at its hyphen at 360 and 320.

## List 2: what a visitor sees change

1. A chapter ends as it opened: the cross, its name, "Chapter read". It is drawn once, as the reader comes to it.
2. Under it one way on: the next chapter's name and its first words, without a box. A tap opens it, and so does reading on.
3. The first time, one line says that scrolling on opens the next chapter. Once a pull has carried the reader on, it is gone.
4. Gone: "Continue reading", "Next chapter", the card for the chapter before, the row of books, and the half screen that named the next chapter a second time.
5. "v 51 of 51" goes quiet at the end.
6. Community's row names the book in the reader's own language (today in English).
7. Four fewer stops for the Tab key at a chapter's foot.

## The same on both (already so today)

1. **An open sheet turns the page behind it.** To be mended with this piece, and in 2.1's own build for the apps, by the Overseer's word. At the end of a chapter, a swipe inside the three dots' sheet or inside the menu opens the next chapter underneath (John 3 became John 4), on the live site too. **Tab** does it as well: someone who walks along the foot of the page with the keyboard is taken to the next chapter. `lib/reader/usePullOnward.ts` never asks whether the gesture began inside an open sheet, nor whether the key is one that scrolls.
2. Arabic uses two spellings for "chapter" in the same catalogue. The three lines of this piece now agree with each other.

## Checked and well

- **The pull**, new beside old and the live site: a finger, a wheel, a trackpad's glide, PageDown, Space, End, the arrows; at 390x844, 844x390, 1440x900 and 1920x970; with the processor four times slower; on John 1, Psalm 116, Psalm 118 and 3 John. It opens and stays shut in the same cases. A flick that runs out at the end stays, a second one opens.
- **Whole readings**: the kept place, the verse count, marks, copying, notes and what stays after a new load, listening to the end and on into the next book, the Fathers' column, a plan's day, the day's readings, seven downloaded Bibles, a signed-in reader (the same requests and the same things kept as today).
- **All 1,362 chapters**: every one answers, with the same title, description, address, picture, structured data and heading as before, no link lost, and the right next chapter under it.
- **The edges**: Genesis 1, Revelation 22 (no way on, and a pull does nothing), the last of a book, books of one chapter; 21 languages at 320 wide; Arabic and Urdu; 22 palettes and looks by the house's own check with 0 failures; 200% zoom; less motion; the keyboard and what a screen reader is told.
- **Speed**: the page weighs the same within a few hundred bytes, asks for the same files, and nothing moves while it loads.
- **The apps in readers' hands**: `apps-compat.mjs` refuses nothing for 1.9 and 2.0, and no route is touched.
- **On the tree**: types 0 errors, lint 0 errors from this piece, 1,630 test files with 18,889 tests passed, and the website builds.

## What I did not check, and why

- A real phone, and Safari and Firefox: none here.
- The Android export and its walk of the reader. They come last, on the tree with the mend in it.
- The sheet behind "Ambience": its button does not show in a phone's browser.

---

# A new reader's first steps: a phone and a tablet

**May it go live: no, for the tree `699f074aebc8cc6f3757802918d47ad3e6224dc7`.** Written on December 27, 2026, on what will not change with the new look for a computer. That look I check when it stands.

**Why:** nearly all of it is right, and it is shorter and clearer than what is there today. But one step traps a phone held on its side, and on the website two promises are not kept.

## List 1: what is worse than today

Worst first.

1. **The church step traps a phone held on its side.** Must be mended first. "Do you go to an Orthodox church?" is the only step that does not scroll whole (`components/onboarding/first/FirstSteps.tsx`, `step === "church" ? "overflow-hidden"`; the list in `YourChurch.tsx` keeps at least 116 px). Below about 430 px of height, Continue stands under the screen and no finger brings it up: at 667x375 it is at 376 to 427 and stays there. Every phone on its side is lower than that. The reader can choose a Church, and then only Skip. The same at 200% zoom on a phone. "I am a priest or deacon" is out of reach a little sooner, below about 540 px. Today's welcome scrolls on every step at that size and every button is reached. What should be: where the step is lower than what it holds, it scrolls whole, as the others do.
2. **On the website the first week never comes back.** The last screen names seven days ("Sunday: Your first Liturgy"), and after Begin the website never names one again. I came back on the Thursday and on the Sunday: nothing on Today, nothing on the front page. The card that carries the week stands only on the apps' Today (`components/today/TodayMobileV3.tsx`); the website's Today (`components/prayers/PrayersTodayClient.tsx`) has none. At the end of the first day's page "Back to Today" opens the front page. Today's welcome has the same gap, but it says only "Seven steps, one a day"; named days make it a promise. The Overseer has taken it up: the card comes to the website's Today as a patch of its own, which Ven sees first.
3. **On the website the reminders are asked nowhere.** The same cause. Today's welcome asks someone who has just made an account about prayer reminders, morning and evening, on the website too. The new steps leave that to a card on Today, which only the apps have. The same card would offer the account again to someone who went on without one. It comes with the same patch.
4. **A week begun on a Saturday reads backwards** for someone who has no parish: "Sunday, Your first Liturgy. Monday, Find a parish." Being mended. Begun on any other day it reads right; begun on a Sunday the parish stands on the Friday and the Liturgy's guide on the Saturday, its eve.
5. **One reader can be counted as two.** Being mended. All the way back to the front page and in again counts every screen a second time (`writeFirstMark(null)` forgets what was seen).
6. **An account made by email on a computer is counted late.** Being mended. It is counted as made only when a page is next loaded, where today it is counted at once. Someone who closes the tab from there is not counted.

## List 2: what a visitor sees change

1. On a computer, "Open Purify" leads to one short prayer before anything is asked: the Jesus Prayer under the face of Christ, "Amen" or "Not now".
2. The welcome's first screen and its list of what Purify holds are gone.
3. "Where are you coming from?" is as it was, without the glow.
4. One question in place of two: "Do you go to an Orthodox church?", with every Church by name. The day at its foot becomes that Church's own as it is chosen: December 13's saints for a Church on the Old Calendar.
5. The week by name, with its first day's button, in place of "Setting up your space".
6. A phone's front page asks nothing, as today; there the steps begin at the account, when someone opens the sign-up.

## The same on both (already so today)

1. **Tab leaves the steps** after the last button and walks into the page hidden behind them, in today's welcome too. Small to mend while the files are open.
2. Neither has a way in, on its account screen, for someone who already has an account.
3. The browser's or phone's own Back leaves to the page before. Coming back, the reader stands at the same step.
4. The Georgian card "What the Orthodox believe" loses its last letter at 390 wide, and "Kirchengeschichte" runs a little past its card at 320.
5. The site's own note about less motion stands over the lower part of a phone until it is answered.
6. The dialog tells a screen reader "Welcome to Purify" on two steps, where the question would be better.

## Checked and well

- **Every road**, on a computer from the front page and on a phone from the sign-up: without an account, with an account by email, with one that waits for its mail, every Skip (the prayer's "Not now", the three questions, the priest's screens, the week), back from every step, and the page loaded again on every step (the same step, the same answers, nothing counted twice). Afterwards the page works at once, and Back leads to the page before.
- **Who meets them**: after them nobody is asked again. Whoever has been through today's welcome never meets them, whoever stands in the middle of it finishes it, a reader of an earlier version meets "Welcome back" as today, and an account that has answered on another device is asked in today's form. An account made a minute ago meets the three questions. Someone on the way to a gift (`/signup?next=/gift`) is asked nothing.
- **The number that opens it**, at 0, 0.5 and 1. Turned to 0 while a reader stands at their Church, they go on in today's questions.
- **Its code late or lost**: two seconds late, the steps come; six seconds late, or never, today's welcome comes in their place.
- **A priest, in and back out**: nothing is counted of who is a priest or of a Church someone names, and nothing of it is sent before the end. A priest who goes back and says he is not Orthodox sends no request for the clergy's seal. One edge: who goes back and answers "Coming back" in place of his Church still has his request sent, though that answer never shows him the clergy's line again. A nit, since the team reads every request by hand.
- **The day under the Churches** on Nativity, Theophany, Pascha East and West, for a Church on each calendar.
- **Less motion**: nothing moves at all. **The keyboard**: the whole way, with the focus on each new step. **200% zoom**, but for the church step. **Arabic and Urdu**: mirrored right. **21 languages** on every step at 320, 360, 390 and 820: nothing new is cut. **22 palettes and looks** by the house's own check with the pixels.

## What I did not check, and why

- Signing in with Google or Apple: it cannot be tried here.
- A real phone, Safari and Firefox.
- The look from 1024 wide: it is being replaced.
- The steps inside the apps: they come with 2.1's own build.
- Whether the new words are right in each language. I looked at them for what is cut, not for what they say.
