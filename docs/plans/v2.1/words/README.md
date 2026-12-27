# The app's words in every language: what was kept

The job: `docs/plans/v2.1/words-in-every-language.md`. All of it is in the catalogs, `lib/i18n/messages/`. This folder is for whoever writes the next line.

| File | What it is |
|---|---|
| `checked.md` | For each language, what the fresh checker changed and why, what was read and left as right, and what in the older catalog is doubtful. **Read your language's part before you write a line in it**, and give it to a translator. |
| `brief.md` | The translators' brief: how the app speaks to the reader in each language, and the rules. |
| `lines.md` | Where each of the 178 lines is drawn, and what to mind in it. |
| `values.md` | What a device writes into a line's `{date}`, `{day}`, `{duration}` and `{price}` in each language. A line has to read rightly with it. |
| `check.mjs.txt` | What a machine can find in new lines: a missing or changed placeholder, a dash, a stray script, an ending that differs. |
| `put-in.mjs.txt` | Puts new lines into the catalogs by key, in the order of `en.json`. It never touches a line that is there. |
| `look.mjs.txt` | The gift pages in each of their states, the shop, a piece, Chants and Settings, at 360 wide in any language, with what is cut. |
| `more.mjs.txt` | A campaign being started and edited, a post in Community, Cheesefare Week, the same way. |
| `measure.mjs.txt` | The measure both use: words cut short, words past the edge. |
| `signed.mjs.txt` | The gift card, the profile's card and Security as a made-up signed-in reader sees them. |
| `week.mjs.txt` | A new reader's first week on the apps' Today. |
| `incode.mjs.txt` | Lists the English sentences that stand in the code itself, where no catalog and no test reaches them. |

To run one, copy it out as a `.mjs` file; its first lines say how. Everyone in them is made up.

## Seen on the way, and not mended

Older than this job, and outside it. None of it stops 2.1. Three lines with a wrong meaning were mended the same night; the rest stands.

**English in the code itself**

- The new test holds the catalogs. It cannot see a sentence written straight into the code, and about sixty that a reader or a buyer meets are: the offline notices of the apps (`components/offline/OfflineStates.tsx`), the contact form, the EIKON Box, and in the shop the reviews, the refunds and the messages. About forty more stand on the seller's own pages, and the website's front page has two strips in German and English only (`components/marketing/MadeOfStrip.tsx`, `app/page.tsx`). `incode.mjs.txt` lists them.
- The general error "Something went wrong." (`lib/community/client.ts`, `lib/trapeza/client.ts`, `lib/shop/useAsyncData.ts`), and the times on a Community post ("2h", "just now": `timeAgo` in `lib/community/types.ts`; `lib/community/relativeTime.ts` beside it already knows every language).
- Two of them carry a long dash: `components/offline/OfflineStates.tsx` ("isn't available yet") and `components/shop/BuyerRefundSection.tsx` ("Approved").

**A wrong meaning, mended the same night**

- Arabic, `calendar.fast.brightWeek.rule` and `trinityWeek.rule`: "حتى الأربعاء والجمعة" can be read "until Wednesday and Friday". They say "بما فيه الأربعاء والجمعة" now, "Wednesday and Friday included". The new Cheesefare line says "في الأربعاء والجمعة أيضًا", "on Wednesday and Friday too": it has a verb before it, and these two have none, so there "on Wednesday" could be heard as when the week falls.
- Urdu, `study.history.era.estrangement.blurb`: "تکفیریں" for the excommunications of 1054 is the Muslim word for calling a man an unbeliever. It says "کلیسیائی اخراج" now, as the new line does.
- The rest of both catalogs was read for the same two words. No other line had that meaning.

**Cut or crowded on a small phone**

- A shop card's arrival line is one line, 135 pixels wide on a phone of 360, 150 at 390 and 161 at 412 (`components/shop/ProductCard.tsx`). English needs 136 for "Arrives Jan 7 to Jan 25", and so loses its end at 360. Arabic, Urdu, Turkish and Indonesian fit there; Bulgarian, Serbian, Polish, Greek, Romanian, Italian, Spanish and Nepali from 390; Ukrainian, German, French and Hungarian at 412; Russian, Portuguese, Georgian and Filipino nowhere. Longer dates need about 8 more. Two lines would hold it everywhere.
- "Add to my prayers" on a campaign's page, and "Everyone in Community can read this" beside Create and Post: cut in English, and in nearly every language.
- In Community, writing a post: "Ask a priest" and "Share a line" in the row of three, cut in German, Russian, Georgian and Nepali. Reading: the third filter runs under the button beside it in Russian and Georgian.
- The bar at the foot of a piece's page, when few are left ("Ready to Ship · Only 2 left"): the end is cut in Georgian, Italian, Greek, Serbian, Ukrainian, Polish and Filipino.
- A campaign's Comments tab in Georgian breaks inside the word.
- A few titles on Chants (Georgian, Filipino, Bulgarian), "For those who have fallen asleep" on a campaign in Indonesian, and the shop's "Create a free account" in Ukrainian.
- The website's top bar on Community, for a signed-in reader at 360: its menu button stands 12 pixels past the edge, in every language.
- In Arabic and Urdu, the "..." menu of a post opens past the left edge, and its words are cut off: `components/community/ActionMenu.tsx` measures from the right alone, and there the button stands on the left. **Mended on December 26:** it opens from the edge its button stands at.
- An order's number breaks at its hyphen in a narrow row (German, Georgian).
- The bar at the foot of the app, in Georgian: Discover loses its end while it is the open one.

**The direction of English in Arabic and Urdu**

- A piece's name, its second line and its policy say no direction: "33-Knot" reads "Knot-33", and a full stop stands at the wrong end.
- The favorite verse on a profile's card, the same.
- The @ of a handle in `components/community/profile/ProfileViewer.tsx`, the fault mended here in `ProfileCard.tsx`. **Mended on December 26**, in the footer and on About too.
- On the calendar, the day's feast or saint stands in English at the far side of its row, away from its picture: the name in `components/calendar/PhoneCalendar.tsx` lacks `rtl:text-right`. `node scripts/rtl-walk.mjs out` stops on it. **Mended on December 26:** its line is the page's, and the English on it reads from the left. That walk's list in `docs/plans/v2.1/arabic-bible/README.md` is shorter now: the gift page and the shelf on Chants were English only for want of these words.
- `scripts/rtl-walk.mjs` says the first questions were answered with version 3, and the app asks again since 4. It measures every page underneath that screen. The other walks say 99. **It says 99 since December 26.**

**Dates in English**

- Georgian and Nepali: the browser of an Android phone writes no dates in them, so a date stands in English ("January 7"), as does "1 month" on the gift pages. On `/give` the server writes the date in the language and the browser writes it again in English.

**Two ways of saying one thing**

- Ukrainian says Старий Заповіт in some lines and Старий Завіт in others. A Ukrainian priest could say which.
- Romanian and Hungarian are polite on the campaign pages and familiar everywhere else. German is familiar but for `plus.ambience.body`, `shop.youMayAlsoLike`, `footer.findUs` and the last tab of the bar ("Sie"), and calls a campaign Gebetsaktion or, in twelve lines, Gebetsanliegen.
- Polish speaks to a man in `shop.youHaveNotStartedA` and `campaigns.err.today`.
- Serbian and Romanian: the older cross-reference lines (`plus.crossrefs.body`, `premium.plus.crossRefs.sub`) are not good grammar. The new gift line says it rightly.
- Russian: a campaign's first tab says "О себе", about oneself. It is a profile's word (`profile.tabAbout`), used for both.
- Georgian has two names for a prayer campaign, in fifteen lines and in five.
- Urdu has three names for Great Lent, and Nepali two.
- The shop says Purify Pro where the gift says EIKON Box.

**On a screen**

- The ICXC bracelet's choice reads "Silver: Silver": in the shop's own data the choice is named Silver, where Color was meant.
- When an owner's tag on a Community post fails, the app shows its general error and never the line written for it, `community.tagFailed`.
- When a gift is not found or fails, a grey waiting bar stays over "Purify Plus" (`components/gifts/CardGiftClient.tsx`).
- On a wide screen, Settings' "Back to chooser" is 20 pixels high, too small for a finger.

**In English, unclear**

Each was put into the twenty languages by what the page means. The English was left as it is.

| Line | What is unclear |
|---|---|
| `bible.ot.whyAnswer`: "The Hebrew is the older text, the one the Greek was translated from, and it is here too" | The Hebrew here is the Leningrad Codex, a copy of about the year 1000, not the text the translators had. A reader may take it for that very text. The answer still waits for its clergy check and no reader sees it: this belongs to that check. |
| `orderGift.noneBody`: "If the parcel was sent to you, use its label below." | The label is on the parcel, not below. What is meant: type below what the label says. |
| `shop.christmasMayMissDec25`, `shop.christmasAfterDec25`: "Christmas Day" | Which one? The shop speaks of two, December 25 and January 7. Where a reader's own Church keeps the 7th (Russian, Ukrainian, Serbian, Georgian and others), our line names the 25th. |
| `orderGift.onItsWayBody` "opens", `orderGift.signIn` "receive", `orderGift.readyBody` "claim" | Three words for one act. |
| `orderGift.hasPlusBody`: "for when it ends" | The gift, or the plan? The line beside it says "when your plan ends". The languages say the plan. |
| `orderGift.signedOutBody`: "it goes straight onto your account. Making one is free." | "It" and "one" name nothing near. The gift, and an account. |
| `chants.shelf.lent`: "Lent and the Judgement" | A song on the same page says Last Judgment. "Judgement" alone is a court or a sentence in most languages, so ours say the Last Judgment. |
| `giveGift.whenLine`, `giveGift.thanksOn`, `giveGift.thanksNow`: "It" | No noun is near. The languages say the gift. |
| `cardGift.signedInBody`: "the year is yours" | Several languages first read it as this calendar year, or as time in general. "A year of Plus is yours" could not be. |
| `onboard.week.nicaea`, `onboard.week.carthage` | No "The", where Ephesus and Chalcedon have one. |
| `shop.kind.shirt`: "Shirt" | A T-shirt, or a shirt with a collar? Most languages have a word for each. Ours say T-shirt, where there is one. |

## Not checked

- No native Orthodox reader has seen these words. It is worth asking for, most of all in Urdu, Nepali, Georgian, Filipino and Indonesian. What they could settle first: the name of Cheesefare Week in Spanish, Indonesian and Nepali (the rule under it is right either way), and the older names of St. Ignatius and St. Leo in Urdu.
- The pictures were looked at in German, Russian, Georgian, Arabic and Nepali. In the other fifteen languages a machine measured the same pages: it finds a word cut or past the edge, and never an ugly break.
- About fifty lines never came onto a screen: kinds of goods not on sale today, eight names of the first week, a few error lines, and what the shop says of delivery on other days. Each stands where another like it was seen.
- The app's own export was built from these words and walked on six pages (a parcel's gift, Chants, the prayers' setting, a new campaign, the calendar, the shop), signed out and without a network, in the five languages, and right to left in Arabic and Urdu. The other pages were seen on a development server.
- It was all seen in a computer's browser at a phone's width, not on a phone.

