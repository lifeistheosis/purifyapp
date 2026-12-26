# 64. The rest of the front page: each of his five words opens onto the real thing

**It waits for his yes.** No app code is on the branch: the whole change is `held.patch`. The opening, its round arrow, the day's row and the top bar are as they are today.

His words:

- 2026-12-26, 13:44 UTC, in the Overseer's chat: "I also want the rest of the front page redesigned. i want a 10/10 UI experience".
- From before, and kept: "I want someone to be able to scroll through the different reviews that we put" (2026-10-17). The phones of the app go on moving, whatever the device asks for (2026-09-27). The round arrow at the opening, with its nudge, is the one he asked back (2026-10-01).

| Today | Drawn |
|---|---|
| ![](before-computer.jpg) | ![](after-computer.jpg) |
| ![](before-phone.jpg) | ![](after-phone.jpg) |

The day in the pictures is Monday, January 18, 2027. The readers, their words and both stores' counts are made up in them: the repository is public.

## What is weak today

After his picture the page turns into an older site: titles in a serif, line icons, boxes, a white screen between two dark ones. On a computer it is eight screens that snap, most of them half empty, on five left edges, and the round arrow follows the visitor down them. It tells and never shows. Three sections ask the same thing ("Begin where you stand", "Where would you like to begin?", "Open Purify"), and the four pillars stand twice. The computer's phones show an app from September, with the gold button that is gone. Nearly all of it is in English for every language but German.

## The design in one line

**The title over it says pray, learn, sing, read, discover. Under it each word stands by itself, and opens onto the real thing, to use right there.** The word is white. The thing under it is grey, and turns white as the visitor uses it.

| His word | What opens | What a hand does | Where it leads |
|---|---|---|---|
| **Pray.** | "Lord Jesus Christ, Son of God, have mercy on me, a sinner." | A tap on the prayer rope is one prayer: the next knot comes, and the words light one after another, as they are said. After 33, "Glory to God." and Purify's cross | The prayer rope, the Psalter |
| **Learn.** | "Why people kiss icons.", with its answer, beside the icon of Christ of Sinai | "Next" turns to "Venerating an icon.", then to "If you would rather watch." | Your first Liturgy |
| **Sing.** | "O give thanks unto the Lord; for he is good: Alleluia." | One tap plays Psalm 135, and each word lights as it is sung | The chant's own page |
| **Read.** | John 1:1-5, "And the light shineth in darkness" | A tap on a verse brings St. John Chrysostom's own words on it | The Gospel of John, St. John Chrysostom |
| **Discover.** | A wall of icons on a computer, a row to swipe on a phone | The saint under the hand is named, with the sentence their life opens on. A click opens it | Their page, all the saints |

Then **the app as it is today**, its two phones rising with the scroll, both stores and their ratings. Then **what readers say**, one row to move through. Then **one close**: the door of the church that stood far off in the mist, now near and half open, "Come and see.", and one button.

**On a computer the words share one place at the left,** under the opening's title, and stand still there while the things go by at the right with the visitor's own scroll. They change in the title's own motion. **On a phone each piece follows the one before,** about one screen each.

## Each choice, and why

- **His five words, and no others.** The title has just said them, so nobody has to learn a new order, and the page keeps the promise its first line makes.
- **White, then grey.** One rule for all five: what is his is white, what is yours to use is grey until you use it. It says "try me" without an icon, a box or an instruction.
- **Pray: one prayer and one touch.** The Jesus Prayer is the shortest prayer the Church has, and a visitor who has never prayed can say it. The rope is the app's own, drawn by the same code. 33 is the shortest rope, so it has an end, and the end is a moment. Nothing is counted for anyone or kept.
- **Learn: the first thing a visitor sees people do.** Someone who has never been inside sees people kiss a picture, and wonders. The answer is the site's own guide to the first Liturgy, word for word, and beside it is the icon it speaks of: Christ of Sinai, of the sixth century, whole.
- **Sing: Psalm 135 in English.** The words are the psalm's, so they need no telling, and they are sung in the visitor's language. Nothing sounds by itself. The singers are named beside the button. The picture is his own, the two chanters at their stand.
- **Read: John 1:1-5, and one Father.** See the next part.
- **Discover: faces, not a list.** True icons all, each with its rights recorded. Gold stands beside blue. The first a phone names is St. Nicholas, whom everyone knows.
- **The app shown as it is:** Today, and the Gospel of Matthew with the Fathers under it, both photographed from the app's own code. No gold button.
- **The reviews without boxes,** on their own type. Each says what its store says.
- **The close is the opening again.** The words stand at the left, and where the church stood far off is its door, close and half open. "Come and see." is Christ's own word to the first two who followed him (John 1:39). One button. Under it, quiet as the day stands under the opening, the verse the page ends on today.
- **No ornament.** Type, space, his pictures, real icons and the app itself. Nothing glows, and nothing is there only to be seen.
- **One scale with the opening:** 8, 12, 16, 24, 40, 64, one left edge, all in DM Sans.
- **It is night on every palette,** as his picture over it is.

## What differs from the idea it began with

The Overseer's brief gave the idea of the five words. Two things are not as it said:

1. **Read is the opening of the Gospel of John, not the day's Gospel.** The day's Gospel already stands in the day's row, one screen above. All 730 days of 2027, on both calendars, were tried: on many there is no Father, no picture of him that may be used here, or words of his that begin in the middle of an argument. A passage chosen once can be chosen at its best, and "the light shineth in darkness" belongs to a page that is one night and ends at an open door.
2. **The round arrow stays, on the opening alone.** The brief names it as weak. He asked for it back himself on October 1, and the opening leaves room for it. So it says "there is more" there, a press brings the first piece, and it goes once the visitor is on their way. It no longer follows them down the page.

## For his word

- **The singers of Psalm 135 have not been asked.** The recording is Eikona's own release (`docs/licensing/audio-provenance.md`). Until they say yes, the same button opens the chant's own page, and nothing else of the design changes: one word in `lib/marketing/frontPath.ts` (`PATH_CHANT.plays`).
- **"Come and see." stands over an app's button.** They are Christ's words, and also the ones parishes invite with. Some may find it too much there. The other way is to close on "Open Purify" alone.

## The risk

- **It is a new page for whoever knew the old one,** and for Google. Every address the old page linked to is linked still, and the words change once.
- **On a phone the page is longer,** by about half. Each piece is something to do, and the store button stands on the first screen and again after them.
- **It is heavier code than a page of text:** the rope, the player and the words are fetched as they come near, and a slow phone was tried.
- **The library is in English** for the verses, the Fathers, the saints' lines and the chant, as it is on their own pages. A visitor in another language reads those pieces in English, and everything around them in their own.
- Smaller: "honour" (the guide to the Liturgy) and "honored" (the life of St. Nicholas) now stand on one page. Both are the library's own.

## What leaves the page

The four pillars, both lists of where to begin, the white band with the verse (the verse itself stays), "What we are made of" (the About page and the foot say it, and `/pricing` says "No ads. No tracking."), the snap, and the round arrow under the opening.

## Where it stands

2026-12-26, 15:46 UTC. The design is whole and working, built as the website is built, and the pictures above are of that build. The Overseer looks first; then one ask goes on his page, with a page he can scroll himself. The last checks run meanwhile, and this file says each one when it is done: speed, smoothness, the keyboard, a screen reader, a page twice as large, every palette, every language, the apps' export, the whole unit suite. `held.patch` is a first cut, from `151071e4`.
