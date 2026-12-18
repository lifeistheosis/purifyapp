# Suggestions, round 1 (2026-12-18)

The Suggestions chat (session_01VuYTwc7HKwrEvY5iuHdR1H), at his word "yes start the suggestions chat". Suggestions only: nothing here is built until he says yes, and each yes goes to the chat whose lane it is.

Read as a new reader on a phone (390 px) on the live site, purifyapp.net, main `9f726d2db`, 2026-12-18 about 19:00 UTC. Stills beside this file in `round-1/`. Numbers from `node scripts/owner-report.mjs` the same hour: 3,983 accounts, 128 new this week; 26 paying Plus (0.7% of accounts), 5 set to end (19%), 16 cancelled in the store in 30 days; 1 shop order in 30 days. The goal: $5,000 unspent by about 28 February (`docs/plans/goal-5k.md`), and only money paid up front lands in time.

Ranked by what each brings.

## 1. Give the Christmas gift of Plus a door (website only)

- **Where:** the gift page, `/give` (still `round-1/1-gift-page.jpg`), and Plus's own page, `/pricing` (`round-1/1-pricing-top.jpg`).
- **What is there now:** the gift page is finished and selling ($59.99, a year, opened on December 25 or January 7), but the only link to it on the whole site is one line in the FAQ (`app/(app)/faq/page.tsx`; nothing else in `app/`, `components/` or `lib/` points to `/give`). Plus's page does not name it.
- **What changes:** until January 7, one quiet row under Plus's page's title ("Give a year of Plus · $59.99"), and the same on the shop's Nativity card (item 3), both opening `/give`. Website only: the apps never show it (the stores bill digital goods themselves, and a door to a card payment from inside the apps breaks their rules).
- **Why:** it is the plan's fastest cash (goal-5k: about 20 gifts hoped for; 3 sold so far). Seven days to December 25, twenty to January 7. A gift nobody can find cannot sell.
- **Size:** small. **Hard:** easy. **Risk:** some, because it is a website push in the busiest week; the apps are not touched.

## 2. Prayers: say each prayer once

- **Where:** Prayers (`/prayers`), still `round-1/2-prayers-twice.jpg`.
- **What is there now:** Evening prayers and the Nicene Creed stand twice on one screen: in "Pray now" at the top and again in "The prayer book, I. The daily rule" below (his rule, "Each thing once on a screen").
- **What changes:** "Pray now" keeps only what the hour brings that the open daily rule does not already show (the Prayer of St Ephrem, Psalm 50), or the daily rule opens closed so the prayer stands once in view. A list of the screen's things comes first, as the rule asks.
- **Why:** the first prayer screen a new reader sees repeats itself; it reads as filler, not as a prayer book.
- **Size:** small. **Hard:** easy. **Risk:** safe (the apps take it with the next store build).

## 3. Shop: the Nativity card shows an icon already shown above it

- **Where:** Shop (`/shop`), still `round-1/3-shop-twice.jpg`.
- **What is there now:** the Hodegetria and Pantocrator Icon is in "New in" and again, alone, in "Nativity ... In the shop for the feast" one scroll below. Twice on one screen, and the feast's card offers no Nativity piece.
- **What changes:** on the website the feast card carries the gift of Plus (item 1) beside a piece not already in "New in"; in the apps, the piece alone. After January 7 it moves on to the next feast as it does now.
- **Why:** each thing once; and the feast card becomes the gift's second door where people are already shopping for Christmas.
- **Size:** small. **Hard:** easy. **Risk:** safe in the apps, some on the web (as item 1).

## 4. Prayer ropes: point the shop's best seller to the Jesus Prayer

- **Where:** Shop, "Prayer ropes and the prayer corner" (still `round-1/4-shop-ropes.jpg`), and Prayers, "The prayer of the heart" ("Learn how to pray it").
- **What is there now:** the prayer rope with cross and tassel is the shop's most sold piece (7 sold), and Prayers teaches the Jesus Prayer, but neither page leads to the other. A reader's post he tagged on 2026-12-10 (`edc8d322`) misses the digital prayer rope he took down on 2026-10-10.
- **What changes:** on a prayer rope's product page, one line, "How to pray with it", to the Jesus Prayer guide; and under the guide, one line to the shop's ropes. No counter comes back: that stays his call (`docs/plans/v2.1/SCOPE.md`, the tag). The tag is answered by pointing the reader to the real rope and the guide.
- **Why:** it ties the shop to prayer, which is what the shop is for, and answers the tag without undoing his decision.
- **Size:** small. **Hard:** easy. **Risk:** safe.

## 5. Great saints missing: the next update's ten

Purify has 321 saints in the last store build (`data/release/content-baseline.json`), yet these are not in it and answer 404 on the site (`/saints/demetrius`, `/saints/panteleimon`, `/saints/john-climacus` probed). Each is a household name to Orthodox readers, so a reader who looks for one meets nothing. Proposed for 2.2's minimum of 10 (CLAUDE.md, "A minimum for every update"), each from public-domain sources, verbatim and named, its icon's rights recorded:

| Saint | Feast | Why now | Public-domain source for the Life |
|---|---|---|---|
| John Climacus, of the Ladder | Mar 30; 4th Sunday of Lent (Apr 4, 2027) | Lent 2027 | Dictionary of Christian Biography (1877 to 1887), "Joannes Climacus" |
| Andrew of Crete | Jul 4 | his Great Canon is read in Lent's first week (Mar 15 to 18, 2027) | Dictionary of Christian Biography, "Andreas Cretensis" |
| Charalampos | Feb 10 | in time for his feast | Baring-Gould, The Lives of the Saints (1872 to 1877), February |
| Blaise of Sebaste | Feb 11 | in time for his feast | Baring-Gould, February |
| Demetrius of Thessalonica | Oct 26 | among the most loved | Baring-Gould, October; Dictionary of Christian Biography |
| Panteleimon the Healer | Jul 27 | among the most loved; the Athos monastery already named in a Life here | Baring-Gould, July |
| Macrina the Younger | Jul 19 | named in Basil's and Gregory of Nyssa's Lives here, with no page of her own | Gregory of Nyssa, Life of Macrina, tr. W. K. Lowther Clarke (1916) |
| Joachim and Anna | Sep 9 | the Theotokos' parents | Protevangelium of James, Ante-Nicene Fathers vol. 8 (1886); doctrine framing to the clergy |
| Vladimir of Kiev | Jul 15 | Baptizer of Rus; "Conversion of Kievan Rus" is a history story already | Mouravieff, A History of the Church of Russia, tr. Blackmore (1842) |
| Olga of Kiev | Jul 11 | his grandmother, the same story | Mouravieff (1842) |

Also open, his call: St John Kochurov (asked for by a reader, passed to the Updates chat today); Timothy of Polotsk (tag `7f4f1372`, waits on a Church source); the Kiev Caves Paterikon (tag `339ca22f`: no public-domain English known; the Church Slavonic and 19th-century Russian printings are public domain, if a reading in Russian is wanted).

**Size:** medium. **Hard:** the icons' rights. **Risk:** some (an icon may wait on a letter; doctrine on Joachim and Anna to the clergy).

## 6. Two prayers for the next update

- **Thanksgiving after Holy Communion.** Purify has the prayers before Communion (`rules/pre-communion`) and nothing for after, so a reader who prepared with Purify is left at the chalice. Source: Hapgood, Service Book of the Holy Orthodox-Catholic Apostolic Church (1906), to be checked for the full set before it is built.
- **The Trisagion for the departed.** Your rule already carries the names of the departed, and only the one prayer "O God of spirits" (`lib/prayers/commemoration.ts`). Source: Hapgood (1906), the Office for the departed.

**Size:** small each. **Hard:** easy. **Risk:** safe (verbatim, public domain; any framing to the clergy).

2.1's two chants are already chosen (`docs/plans/v2.1/chants-pre-lent/`), so none are proposed here. History stories: for a later round.

## His answers

(Recorded in his words when he gives them.)

**2026-12-18, relayed by the overseer:** "4 is a good idea. I like 4. Three, fix 3. Honestly, do all the suggested ones you just mentioned, right? And add the Christmas gift of plus is a good idea also. Remember, that could also show up in the notifications, right?"

All six yes. Sent by the overseer to Updates (1, 2, the Prayers half of 4, 5, 6) and Shop (3, the rope page's half of 4). His add on 1: the gift in the notifications (the bell) too. A note for the chat that builds it: the bell is shown in the apps as well, and a link from inside the apps to a card payment for a digital good breaks Apple's and Google's rules, so the gift's notice goes to the website's bell alone, or in the apps without a link.
