# Section FAQs, and the Church's calendars by jurisdiction

A brief for the v2.0 development chat (session_01VuYTwc1qekL8Gg5GoJmqaf), written 2026-11-30 in the two-week goals chat (session_01VuYTwaU1wvNXTzsfDMk1iv) at his word. **Nothing is planned in detail and nothing is built.** Plan first, his yes, then work, and the cost is named before anything that costs.

## His words (verbatim, 2026-11-30)

"Actually, yeah. You should. If you can, add the other traditional calendars for the jurisdictions and their fasting rules. And yeah, just add that to the quick FAQ. If anything, you should add a FAQ to the yeah, you should add a FAQ to every section. So for example, add a FAQ to prayers, add a FAQ to saints, add a FAQ to discover. Not discover, but add a FAQ to the calendar, add a FAQ to the Bible. And honestly, I kind of want it as a pop-up, right? Like it's like a little info button, right? Maybe the I for the whole entire thing. However it is, and it explains the most asked questions, right? So for example, if it's on saints, right? How do we source the saints, right? How can we request saints? How is the work translated, etc. And then just explain that we use public domain. But then also do I was gonna say that we're open to, you know, if you own the work and you want us to use it, you can send it to us. Also the calendars, if you're gonna add the other jurisdictions and their fasting rules, incorporate that, and then also mention that in their FAQ and their little information tab. But like also we have to go over the design on where the button's gonna be for each section, especially for mobile also, so it's clean and it looks nice. Yeah, and also I've been working in the other chat, so if you can real quick, just connect to 2.0 development."

## Why it came up

A reader asked in Community (2026-11-29): "I'm a little confused on the calendar about the fast I thought it was fish only on Sunday and Saturday but that's what I heard. Can someone explain it".

The calendar shows one usage for everyone. In the Nativity Fast, `fastingStatus` in `lib/calendar/orthodox.ts` (the block under "Nativity Fast") gives fish on every day but Wednesday and Friday until 19 December, then wine and oil on weekdays from 20 to 24 December, with fish on Saturday and Sunday throughout. Its own comment calls this "common Eastern Orthodox practice (Constantinople/Greek tradition)". Many parishes and monasteries keep fish on Saturday and Sunday only, which is what the reader had heard. Nothing on the calendar tells a reader that practice differs. `/faq` says it (`faq.fasting.q`), but a reader on the calendar never sees it.

A reply was drafted for him to post (in plain words: both are real, Purify follows the common Greek parish practice, many keep the stricter rule, follow your priest). The "his yes" asked was whether the calendar should say this, and his answer is this brief.

## What exists (read on the branch, 2026-11-30)

- **The FAQ page:** `app/(app)/faq/page.tsx` and `components/faq/FaqList.tsx`. Each question has a key with its answer in all 21 languages (`lib/i18n/messages/`). It already has the calendar (`faq.calendar.q`, `ui.theDefaultIsTheNew`), the fast (`faq.fasting.q`, `ui.trustYourPriestTheFasting`), the prayer texts, and "Where are the Russian saints?" (`ui.theSaintsIndexLeansGreek`, which already says "write to us").
- **The parts for the button and the pop-up:** `components/ui/icons/Info.tsx` and the shared bottom sheet `components/ui/Sheet.tsx`, which is mobile-only by convention (a computer uses a popover or sidebar unless the caller opts in with `desktop`).
- **Jurisdictions on the calendar: scaffolding only.** `lib/calendar/matrix.ts` has two axes. The reckoning (New or Old) is live as the calendar's toggle. The tradition axis declares `ecumenical`, `moscow`, `constantinople`, `antiochian`, `serbian` and `rocor`, but only `ecumenical` ships. `fastingRulesRef` is declared and nothing reads it. See also `data/calendar/README.md`.
- **A reader's jurisdiction is already asked elsewhere:** in the clergy steps of onboarding (`lib/onboarding/clergy.ts`, `components/onboarding/ClergySteps.tsx`) and in the parish finder (`lib/parishes/`). Check whether a reader's jurisdiction is already known, so the calendar can follow it without asking twice.
- **The calendar is already being changed in this chat:** `docs/plans/v2.0/calendar.md` is the admin's own calendar, not the readers'. Keep the two apart.

## What he asked

1. **An info button on each section** that opens a short pop-up of that section's most-asked questions. He named Prayers, Saints, the Calendar and the Bible, and said "every section", but not Discover. The plan proposes the full list for his yes.
2. **The Saints' questions, his examples:** how the saints are sourced; how to ask for a saint; how a work is translated; that we use the public domain; and that someone who owns a work and wants us to use it can send it to us.
3. **The Church's other calendars by jurisdiction, with their fasting rules,** chosen by the reader and explained in the Calendar's pop-up and in `/faq` ("the quick FAQ").
4. **Where the button stands on each section,** phone first, drawn for his yes before anything is built.

## What binds it

- **Content: `docs/editorial-standards.md`.**
  - A jurisdiction's fasting rule comes from that jurisdiction's own published source (its typikon or its official calendar) and is cited in the data, rule by rule.
  - The facts are restated in plain words. Text from a copyrighted calendar is never copied, and nothing is guessed.
  - A jurisdiction whose rule cannot be sourced is not offered.
  - Wording about the faith or practice goes to the clergy and editorial queue and then to his yes, never straight to ship.
  - Check today's default against its own source first, before anything is built on it: the Nativity Fast's weekday fish, Monday as well, until 19 December.
- **Every answer is true today** (the pre-build gate, rule 4). While there, read the existing `/faq` for lines older than the app. "Will there be akathists, audio, accounts, and cross-device sync?" and "Where are the Russian saints?" both read that way.
- **The owners' line** ("if you own the work"):
  - It is an invitation, never a promise to publish, and needs written permission.
  - It joins the gate's named list of permissions awaited.
  - Its wording is legal acceptance, so it is his to approve (a stop condition in AGENTS.md).
- **Plus:** never promised to every reader. If a pop-up mentions Plus at all, it says truly what is free and what is Plus.
- **Design: the rules in CLAUDE.md.**
  - Drawn from the app's own parts (the `Info` icon, `Sheet`) and rendered from the native export.
  - `checkMock` passes: five palettes, 44 px targets, no side stripe beside an answer, no sparkle, no rays, no em dashes, Arabic mirrored.
  - Phone first (360 to 412 px), and no parchment in the drawing.
  - Each thing once: the pop-up does not repeat what its page already shows, and it ends with a way to the full `/faq`.
  - No floating pill and no floating action button.
  - The pop-up opens in the house's motion, and reduced motion stays still.
  - Every choice in the drawing carries its reason, for his yes or no.
- **Languages:** 21.
  - Existing keys come first: `/faq`'s answers can serve the pop-ups.
  - New answers are written in English first, for his yes.
  - The translations are priced before they run.
- **Where it ships:** with 2.0, nothing to main. Add it to `docs/plans/v2.0/SCOPE.md` under its right letter, with its cost.

## The order of work (proposed)

1. **The plan, in this file, for his yes, with its cost:**
   - the sections that get a button;
   - each pop-up's questions, in plain English;
   - where the button stands on each section, on a phone and on a computer;
   - the jurisdictions offered first, each with its source.
2. **The drawings:** the button's place on each section and one pop-up, from the native export, `checkMock` passing, each choice justified. His yes.
3. **The pop-ups and the `/faq` additions,** in English first.
4. **The calendars by jurisdiction:**
   - each rule as data, with its source;
   - the reader's choice (in the calendar, or once for the whole app: his call);
   - `fastingStatus` reading the matrix's rule;
   - tests that hold each rule to its cited source on known days (for example a Tuesday of the Nativity Fast under each tradition).
5. **The translations,** priced first.
6. **The fix checklist** (`docs/OPERATIONS.md`) and the gate's probes.

## For him to answer (one or two at a time)

1. Which sections get a button beyond Prayers, Saints, the Calendar and the Bible.
2. Which jurisdictions come first.
3. Does a reader choose a tradition in the calendar alone, or once for the whole app?
4. The owners' line, in its final words.

## Cost

Not yet measured. The plan and the drawings come first and are priced before they start. The jurisdictions' sources are the larger part (reading each jurisdiction's own rule), so they are priced on their own.

## The plan (2026-11-30, his "Write the plan, do that"; for his yes)

### 1. The sections that get the "i"

Prayers, Saints, the Calendar (with the Fast), the Bible, Councils, Theology (with Apologetics, Heresies and Topics), History, Chants, Today's Catechism, Community and the Shop (EIKON). **Not** Discover (his word), not Today (it is the day, not a section), and not Settings or the account, which carry their own help.

### 2. What each pop-up asks

Three to five questions a section, each opening its answer in place, and a last row, **All questions**, to `/faq`. Each thing once: a pop-up never repeats what its page already shows. Answers come from `/faq`'s keys where they exist, and the rest are written in English at step 3, true today (gate rule 4).

- **Saints** (his five): Where do the saints' lives come from? Can I ask for a saint? How are the works translated? Why only the public domain? I own a work: can Purify carry it? The answers say what the editorial standards say: public-domain sources, cited; the Fathers' works only in public-domain English, word for word, never translated by us (`docs/editorial-standards.md`); a saint asked for is read and added when a public-domain source is found (`ui.theSaintsIndexLeansGreek` already says "write to us").
- **Calendar:** Which calendar does Purify follow, and can I switch? (`faq.calendar.q`) Why is the fast here different from my parish? (new: practice differs; Purify follows the common Greek parish usage; many keep fish on Saturday and Sunday alone; follow your priest; through the clergy queue). Can I choose my Church's calendar? (said only once it can). Why do the saints of the day differ between Churches?
- **Bible:** Which Bible do you use, and why? (`faq.bible.q`) Why the King James for the New Testament? (`faq.kingJames.q`) Why Nestle 1904 for the Greek? (`faq.nestle.q`) Where does the commentary come from? Can I listen?
- **Prayers:** Where do the prayers come from? (`faq.prayerTexts.q`) Can I pray with others? Why is a prayer shorter here than in my prayer book? (the public-domain printing, as the Akathist's note says).
- **Councils, Theology, History, Chants, Catechism, Community, Shop:** two or three each (where the words come from, who wrote what is not a source, what waits for a priest's review, how to tell us of a mistake), listed at step 3 for his yes.

### 3. Where the button stands (drawn for his yes before anything is built)

- **One place everywhere:** the trailing end of the section's title row, top right on a phone and on the left in Arabic and Urdu, which mirror. The `Info` glyph (`components/ui/icons/Info.tsx`) at 20 px in a 44 px target, in the page's own ink.
- Sections with the shared top bar (the Calendar, Councils, Theology, History and the rest) put it in the bar's `trailing` slot; the tabs with their own header (Prayers, Saints, the Bible) put it beside their title.
- **The pop-up** is the shared sheet (`components/ui/Sheet.tsx`): from the bottom on a phone, and with its `desktop` opt-in a centred panel on a computer. It opens in the house's motion; reduced motion stays still.
- Not a floating button, not a pill, no side stripe beside an answer (his rules).

### 4. The calendars by jurisdiction

- **First, before anything is built on it:** today's default is checked against its own source (the Greek Archdiocese's published fasting guidance), above all the Nativity Fast's weekday fish to 19 December (`lib/calendar/orthodox.ts`, "Nativity Fast").
- **Proposed first:** Greek (Constantinople), Russian (Moscow, and ROCOR on the Old calendar), Antiochian and Serbian: the traditions the code already names (`lib/calendar/matrix.ts`). The OCA is not among them; adding it is one more value in the tradition check, a small SQL change for his sign-off.
- **Each rule** from that Church's own published source, cited rule by rule in `data/calendar/fasting-<tradition>.json`, restated in plain words and never copied. A tradition whose rule cannot be sourced is not offered.
- **The reader's choice:** in the Calendar, beside the New and Old switch, saved on the account in `profiles.calendar_tradition` (already in production, so no SQL for the six named) and on the device when signed out. `fastingStatus` reads the chosen rule. Tests hold each rule to its source on known days (a Tuesday of the Nativity Fast under each).
- **Wording** through the clergy queue, then his yes.

### 5. The owners' line (a draft; his words to approve, since it is a legal invitation)

> Do you hold the rights to an Orthodox work and want readers to have it? Write to us. We read every offer, and we publish only with written permission.

It joins the gate's list of permissions awaited, and it promises nothing beyond reading.

### 6. The cost, and what goes in 2.0

| Step | Cost |
|---|---|
| The drawings: the button on each section and one pop-up, from the export, `checkMock` passing, each choice justified | about $10 to $15 |
| The pop-ups and the `/faq` additions, in English | about $10 to $15 |
| The translations, 21 languages | about $10 to $20 |
| The calendars by jurisdiction: reading four Churches' sources | about $15 to $30 |
| The calendars by jurisdiction: the data, the choice, the tests | about $15 to $25 |
| **In all** | **about $60 to $105** |

**Recommended:** the pop-ups in 2.0 (about $30 to $50). They answer the reader now, and the Calendar's says plainly that practice differs, which is the question that started this. The calendars by jurisdiction go in 2.0 only if their sources and the clergy review are done by about 7 December; the review's timing is not ours, so otherwise 2.1. His call (SCOPE C18 and D7).

### His answers (2026-11-30, relayed by the goals chat; his words: "Yes to all recommended")

1. **The sections:** Prayers, Saints, the Calendar, the Bible, Councils, Theology, History, Chants, Catechism, Community and the Shop, as part 1 has them. Not Discover.
2. **The first jurisdictions:** Greek, Russian (and ROCOR), Antiochian, Serbian, and the OCA too. The OCA's one SQL change still waits for his sign-off on its text, and travels with the calendars.
3. **The tradition is chosen in the Calendar**, and saved to the account.
4. **The owners' line**, as drafted in part 5.
5. **The calendars by jurisdiction go in 2.1 outright**, so slow sources and the clergy review cannot hold 2.0. **The "i" pop-ups stay in 2.0**, the Calendar's included, which says that fasting practice differs.

Next: the drawings (the button on each section and one pop-up, about $10 to $15), for his yes before the build.

### The drawings (2026-11-30, for his yes)

`docs/plans/v2.0/section-faq/drawings-390.jpg`, drawn by `docs/plans/v2.0/section-faq/draw.mjs` on the native export at phone size: ten sections' own screens with the proposed button placed, and the Calendar's pop-up. Nothing is built. Each button is a copy of the control beside it (its classes, so its size, ink and 44 px target) holding the Info glyph's own drawing; the pop-up is `components/ui/Sheet.tsx`'s own markup. All eleven placed screens and the pop-up pass `checkMock` (contrast on the five palettes, targets, glyphs, palette tokens, stripes, mirroring, rays, sparkle, em dashes). **The Shop is not in the picture:** the export drawn from here was built without the shop's switch (`NEXT_PUBLIC_SHOP_ENABLED`, `app/(app)/shop/layout.tsx`), so its pages answered "This page is not in our index", and a button over that would be a picture of an error. The switch is on everywhere readers are (his word, 2026-11-30: "that key has already been set"; checked the same day: purifyapp.net/shop answers 200, and `.github/workflows/android-apk.yml` and `ios-release.yml` set it to 1); only this container lacked it. Its bar is the plain back bar, so its button stands as Community's does.

Each choice, and why:

1. **Where:** at the right end of the section's top row, in Arabic and Urdu at the left (logical sides, so it mirrors), the one place a reader looks for a page's own actions, the same on every section so it is learnt once. On the shared bar (the Calendar, Councils, Theology, History) it comes after search; on the plain back bar (the Saints, Chants, Catechism, Community, the Shop) it stands alone at the end.
2. **Prayers and the Bible:** their header already holds Plus, search and the bell, so a fourth round button there would crowd the row. The "i" stands just after the title instead, where it reads as "about Prayers".
3. **The look:** the Info glyph (a ring with the letter's stem and dot, drawn in the hand of the bell and the back arrow), 20 px in a 44 px target, in the bar's own ink. Not a pill, not a floating button, no stripe (his rules).
4. **The pop-up:** the app's shared sheet, up from the bottom on a phone (on a computer its centred panel). Three questions, each answer opening in place, and **All questions** to `/faq`. The drawn one is the Calendar's, the question that started this: its fasting answer is the FAQ's own words ("Trust your priest ..."), and a reader learns that practice differs without leaving the calendar.
5. **What it does for the reader:** the answer where the question comes up, in one tap, and back to the page with one more.

### Built (2026-11-30, his "yes to all, continue")

- **The "i" and its pop-up:** `components/faq/SectionInfo.tsx`, the questions in `lib/faq/sectionFaq.ts`, as drawn: beside the title on Prayers and the Bible (`components/mobile/MobileHeader.tsx`, `info`), at the end of the apps' back bar on the Saints, Chants, the Catechism, Community and the Shop (`components/nav/NativeBackBar.tsx`), and after search on the shared bar of the Calendar, Councils, Theology and History. Built on the top's one round button (`components/nav/topPlate.ts`). Walked on the phone website: each opens its sheet, each answer opens in place.
- **The words, in English, for his yes:** 51 new keys (`sectionFaq.*` in `lib/i18n/messages/en.json`), each checked against the app first: the Bible read aloud (all 260 New Testament chapters, no Old Testament, held by the test to `public/audio/read/index.json`), the councils' edition (33 of 38 documents cite Percival's volume, every one names its own, held by the test to `data/councils/`), and what is Purify's own waiting for a priest's review (the standing note). Dropped as not true for every reader today: "Can I pray with others?" (campaigns are open to testers only, `lib/campaigns/flags.ts`).
- **/faq:** every new question joins the end of its list, in the sections' order, so "All questions" finds them; and its Russian saints answer is made true (St Sergius and St John of Kronstadt were "on the roadmap" and are in the app).
- **Not yet:** the "i" on a computer (the bars it stands in are a phone's; its place beside each page's heading is drawn next, for his yes), the 20 languages and German's own FAQ file (after his yes to the English), and the jurisdiction calendars (2.1).
- **Tests:** `lib/faq/__tests__/sectionFaq.test.ts`, and the bars' own tests read it in.

### The "i" on a computer: drawn (2026-11-30, for his yes)

`docs/plans/v2.0/section-faq/drawings-desktop.jpg`, by `docs/plans/v2.0/section-faq/draw-desktop.mjs` on the website at 1440 wide. On a computer the sections' own heads differ (centred, to the left, three columns, a picture beside), so a button beside each would stand somewhere else on every page. The phone's rule puts it at the right end of the top row, and a computer's top row is the site's own bar, the same on every page: the "i" stands first in its right-hand group, before Support, on the eleven sections' own pages only, in the bar's own ink on the top's one round button, named on hover ("About the Saints"). Its pop-up is the shared sheet's centred panel. Both pass `checkMock`. A tablet's website (768 to 1023 wide, where the bar folds into its menu) is the same rule's next drawing, once this one has his yes.

### For him, one or two at a time (answered above)

1. The sections in part 1: yes, or which to change?
2. The first jurisdictions: Greek, Russian, Antiochian, Serbian, and the OCA as well (one small SQL change)?
3. A tradition chosen in the Calendar (recommended), or once for the whole app?
4. The owners' line, in its final words.
5. The calendars by jurisdiction in 2.0 or 2.1.
