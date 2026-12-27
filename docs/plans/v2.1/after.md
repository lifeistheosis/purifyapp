# Found on the way, for after 2.1

Small things seen while 2.1 was made, and in no section's hand-over. Each section takes its own from December 30, tells Ven what a reader would notice, and deletes the line here once it is mended. What a section already carries stands in its own page in `docs/handoffs/`.

| Section | What | Where |
|---|---|---|
| Updates | Safari on macOS 14 shows about 25 soft glasses plain | `december-29.md`, "After it" |
| Updates | With a chant playing, a phone's foot hides its last line under the player's bar, on every page of the website | Seen on December 26 |
| Updates | A window that opens by itself can still open over an open menu; Keep Plus's no longer does | `OPEN_MENU` in `lib/ui/inPageMove.ts`, used in `components/billing/KeepPlusHost.tsx` alone |
| Updates | With a window open, Back leaves the page and Tab goes behind it. Saints forgets its filter after Back. The foot says 2026 on January 1. A day or an address that does not exist, in the calendar and the florilegium, answers as if it did | `website-early/checker.md`, "The same on both" |
| Updates | Seven old smoke tests fail on today's site too, since they look for words that have changed | `history:26`, `meta-pages:17`, `prayers-today:7`, `seller-console:78`, `mobile-shell:276` and `:460`; the seventh by a run |
| Updates | One word spelled the British way, "both paths are honoured" | `lib/i18n/messages/en.json`, `ui.everythingYouSaveLivesIn` |
| Updates | Three names are spelled two ways in the app's languages: Antioch in German (Antiochia, Antiochien) and in Nepali, and "Apostle" in Turkish (Elçi, Havari) | `reading.tradition.antioch` beside `onboard.church.antioch`; `readAloud.cover.peter` beside `saints.group.apostles` |
| Updates | In Georgian and Nepali a date can turn into English a moment after a page opens: the server writes the month, the browser has no names for the months in those two languages, and writes it again (React's error 418 in the console). The new front page is free of it. 51 files outside the admin write a date in the browser, counted by search and not yet looked at one by one | `docs/plans/v2.1/desktop/front-page/checks/hyd.mjs` sees it on any page; `lib/i18n/deviceDates.ts` |
| Updates | Between midnight and dawn Today says "Good morning" and offers the morning prayers, while its own list marks Small Compline as "Now": two hours at once | Seen live on December 27. It goes with note 21, whichever look he takes: `docs/plans/v2.1/suggestions/notes/21-looks/` |
| Updates | On a phone the website's Today moves 51 points down for everyone, as its date and its fast come in | Seen by the first steps' builder on December 27, on the live site too. The place can be held before the first paint, as the week's card holds its own (`docs/plans/v2.1/desktop/first-steps/README.md`, "The page stands still"). With note 21 |
| Shop | On the EIKON store in Light and in 2026 Christmas, the top bar's names are hard to read at the very top, over the picture | Seen live on December 26; it was so before the new bar |
| Suggestions | The front page on a phone lying on its side opens on the church and a line or two of the title. The picture's own words, for a blind reader, are English in every language | `components/marketing/front/` |
| Suggestions | **The lights his rule refuses, still in the app,** to put to him once, after the release: the verse of the day (`.verse-light`, `.verse-cross-lit`), the Plus button in the bar, where Plus is tried (`.plus-try-glow`, `.plus-try-tile-lit`), the lit choice in Settings (`.set-track`), a lit badge (`.profile-medal[data-lit]`), the verified badge's halo, the banners "Dome light" and "Candle glow", the cross of a saint with no picture, the sheet "Purify is better in the app". The horizon at the app's opening is his own pick | `.claude/rules/design.md`, "No spotlight, no glow" |
| Commentaries | Some words of the Bible run together, in 1 Kings 3, 10, 12 and 16 | `website-early/checker.md` |
| Commentaries | In the app, the sheet of a verse's commentary opens at its full height on the first tap in a chapter, and at about 60% on the second | Seen in the 2.1 export on December 26: `components/bible/CommentarySheetHost.tsx`, `lib/ui/useDraggableSheet.ts` |
| Commentaries | Some cards are a summary set just as a Father's own words are, and only the line at the foot says "A quick summary of his words" | John 1:14 (St. Cyril), John 1:1 and Matthew 5:3 (St. Gregory) |
| Updates | An app export built without `NEXT_PUBLIC_SITE_URL` asks `purifyapp.onrender.com` for its large pictures. And `build:android` stops at the shop's piece page when the shop's list comes back empty, as it does with no Supabase address | `FALLBACK` in `lib/site.ts`; `generateStaticParams` in `app/(app)/shop/[store]/[piece]/page.tsx` |
| Theology | "By this evening" in Urdu ("شام تک") wants a native reader | `push-2026-12-26/README.md` |
| Saint Additions | The ten saints' lives want a native Orthodox reader, first in Urdu, Nepali, Filipino, Turkish, Georgian and Indonesian | `docs/plans/saints/languages/checked.md`, "For a native reader" |
| Theology | Where the picture of St. John with St. Prochorus comes from: the online collection of the Hellenic Institute in Venice, by its own page. Read that collection's terms, then keep the picture, ask for it, or take another | The covers, his saint's page and, in grey, the Plus page: `docs/licensing/COVER_ICONS.md` |
| Posts | The stores' pages stand in English alone. An idea, not asked for | `docs/launch/STORE-LISTINGS.md` |

**To say to him, his to decide:** `/api/community/clergy` is a new public address, made for 2.1's "Ask a Priest". It gives two counts and nothing else: how many verified clergy there are, and how many answered this month.
