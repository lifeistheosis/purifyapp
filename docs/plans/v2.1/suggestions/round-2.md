# Suggestions, round 2: the Saints section (2026-12-18)

His ask, relayed by the overseer the same evening: revamp Saints. (1) The big card at the top, the Most Holy Theotokos: time for a change, brainstorm what could go in it. (2) By kind: a better design than the pills. (3) A lot more chants: a list of what to add, the first a Gregorian hymn he found and will send. Pictures for his yes.

How this round works: he picks one direction for 1 and for 2, and only the one he picks is drawn, from the app's own components on the export and passed through `checkMock` (CLAUDE.md, "Mockups are held to the app's guardrails"; "Spend only what was asked": one version, stills). The still beside this file, `round-2/saints-today.jpg`, is Saints as it is on purifyapp.net at 390 px, 2026-12-18.

What Saints shows today, top to bottom (his rule, "Each thing once on a screen"): the title and one line; search; the Theotokos card (her icon, a title, four outlined name pills, a paragraph, Read her life); By kind, a row of 15 pills with counts; By century, a bar chart; then 342 saint cards, Anthony the Great first.

## 1. The big card at the top

The Theotokos card never changes, so a returning reader scrolls past the same thing every day. It also carries its own row of four pills (her titles), which are labels, not choices.

- **A. Today's saint (recommended).** The card shows the saint the Church keeps today, on the reader's own calendar (New or Old, and the Church they chose): the icon, the name, one line, Read the life. On a great feast, the feast's own saint (December 25: the Nativity's; January 7 on the Old calendar). The card changes every day, which is the reason to open Saints again. Today also names the day's saint, but on another screen; on Saints it stands once. The Theotokos keeps her page, found in "Holy Women" and in search, and leads the card on her own feasts.
- **B. Your patron saint.** For a reader who has chosen one: their patron, with the days to their name day. Everyone else sees A. Warm, but most readers have not chosen one, so most would see A anyway.
- **C. The coming feast.** A count down to the next great feast and the saints of it. Strong in the weeks before Christmas and Lent, empty in between.

Each drops the four pills and keeps one line of words, by his text standard.

Size: small to medium. Hard: easy (the day's saint is already worked out for Today). Risk: safe.

## 2. By kind, without pills

15 kinds, from Apostles (24) to The Bodiless Hosts (1). They are filters, where his pill rule allows a pill, but he is moving away from pills here, and 15 in a sideways row hides 12 of them.

- **A. Picture cards in a sideways shelf (recommended).** One tall card for each kind, as Prayers' Practices cards are drawn: the icon of a well-known saint of that kind filling it, the kind's name and its count over it. Tap shows that kind's saints below, as now. The face on each card is chosen so it is not the first saint in the list under it, so no one stands twice in the first screens.
- **B. A grid of picture tiles, two across.** All 15 seen at once, at the cost of a long block before the saints start (8 rows).
- **C. Plain rows with a small icon,** like a settings list. Quiet and clear, but 15 rows push the saints far down.

Size: small to medium. Hard: easy (the pictures exist). Risk: safe.

## 3. Chants to add

His first: the Gregorian hymn he will send. After it, ranked by the Church's year, so each meets readers when it is sung. Each needs his recording; its words are shown as sung, one to one (CLAUDE.md, "Chant words as sung"). Already in: Agni Parthene, the Paschal Canon, the Prayer Rope Anthem, Psalms 117 and 135, The Terrifying Judgement. Already chosen for 2.1: Psalm 136 and the penitential hymns (`docs/plans/v2.1/chants-pre-lent/`).

| # | Chant | When it is sung | Shelf |
|---|---|---|---|
| 1 | Your Nativity, O Christ our God (troparion) | Dec 25 / Jan 7 | a new Feasts shelf |
| 2 | Today the Virgin (kontakion of the Nativity) | Dec 25 / Jan 7 | Feasts |
| 3 | Christ is born, glorify Him (the Nativity katavasia) | from Nov 21 to the feast | Feasts |
| 4 | When You were baptized in the Jordan (Theophany troparion) | Jan 6 / Jan 19 | Feasts |
| 5 | Let my prayer arise (Psalm 140, Presanctified Liturgy) | Lent, from March 2027 | Lent |
| 6 | Lord of hosts, be with us (Great Compline) | Lent | Lent |
| 7 | Christ is risen (the Paschal troparion) | Pascha, May 2, 2027 | Pascha |
| 8 | O gladsome Light (Vespers) | every evening | a new Daily shelf |
| 9 | The Cherubic Hymn | every Liturgy | Daily |
| 10 | It is truly meet (Axion Estin) | every Liturgy | Mother of God |
| 11 | Rejoice, O Virgin Theotokos | Vigil, every week | Mother of God |
| 12 | Beneath your compassion (the oldest hymn to her) | Vespers, Lent | Mother of God |
| 13 | Holy God (Trisagion) | every Liturgy | Daily |
| 14 | Memory eternal | for the departed | Prayer |

1 to 4 meet readers this winter only if he records them soon; 5 to 7 are for 2.1's Lent and Pascha. Each counts toward the minimum of 2 chants an update.

Size: small each. Hard: easy, once his recording is in. Risk: some (a holder may ask for words or a recording to be taken down, his accepted risk).

## His answers

**2026-12-18, relayed by the overseer** (his words on rounds 1 and 2 together, in `round-1.md`): A for the top card (today's saint) and A for By kind (picture cards in a sideways shelf), to be drawn for his yes. Chants: yes to the list; each waits for his recording.

## Drawn for his yes (2026-12-18): 1A and 2A

Drawn on the native export (`node scripts/gate/export.mjs`) from the branch at `8ae549b6`, with the change held in `round-2/held.patch` (the app itself is untouched), photographed by `round-2/mock-saints.mjs` at 390 px on December 19, 2026. `checkMock` passes every rule on every palette, the words' contrast measured on the pixels under them.

- `round-2/after-saints-top.jpg`: the top of Saints, today's saint, then the kinds shelf, then the centuries. (The floating tab bar is hidden in this one tall still only, so it does not sit across the card.)
- `round-2/after-saints-kind-chosen.jpg`: a kind chosen (Apostolic Fathers): its card ringed as the lit tile is, "Clear filters" shown, the list below it.

Found on the way: **1A is half built already.** The branch has carried today's saint at the top since his yes of 2026-12-14 (the fifty, 36), with the Theotokos card kept under it, so the page had two big cards. The change drawn removes the second: today's saint alone, and the Theotokos's card only on a day the calendar names no saint with a page here (and on her own feasts, when she is the day's saint). She is still first in the list below and in Holy Women.

Why each choice:

- **Today's saint alone at the top.** What it is: one card, the saint the reader's own calendar keeps today. Why: a page that changes every day is a reason to open it, and one big card instead of two puts the kinds on the second screen, not the third. The look: the card the page already uses (`FeaturedSaintCard`), nothing new.
- **The kinds as picture cards.** What it is: 15 cards, 128 by 184 px, that scroll sideways, each with an icon of a saint of that kind above and its name and count below. Why: an icon says "Martyrs" or "Holy Women" faster than a word in a pill, and a sideways row of pictures shows three at a time where pills showed three and a half words. What it does: the same filter as before, the same counts, the same "Clear filters".
- **The words on the card's own ground, not on the picture.** First drawn with the name over the picture, as Prayers' Practices tiles do; checkMock failed it (two-line names over gold icons fell to 1.9:1 on Candlelight). Below the picture they read on every palette.
- **Each face chosen not to stand twice.** Each card's saint is one not among the first cards of the list below, and no saint is on two cards. Once a kind is chosen, its card's saint is one of that kind, so it is in the list it opens (Ignatius in the still): that is the card's own subject, not a repeat on the first screen.
- **Not drawn, and kept in the build:** the "New" filter (the saints a reader has not opened since the update) becomes a card of its own when there are new ones, as its pill is today.

Size: small. Hard: easy. Risk: safe (one component, `components/saints/SaintsBrowser.tsx`; the apps take it with the next store build).

**2026-12-18, relayed by the overseer:** yes to the Saints pictures. Sent to the Updates chat to build.

## Built (2026-12-18, the Updates chat)

The held change, finished: `components/saints/SaintsBrowser.tsx`, its "MOCK" marks taken out, each kind's face worked out by `kindFaces` (exported for its test), and the "New" filter kept as a card of its own on the shelf while there are new saints, wearing a new saint's icon. Tests: `lib/saints/__tests__/kindShelf.test.ts` (new, fails on the old code); `saintsToday.test.ts`, `ui/underTheFinger.test.ts` and `library/newMarks.test.ts` brought to the one card at the top and the New card. Checked on the branch's own page at 390 px (`round-2/built-saints-top.jpg`): today's saint alone at the top, 15 kind cards each with its picture, no pill left, checkMock green on the shelf. The website at his word; the apps with the next store build.
