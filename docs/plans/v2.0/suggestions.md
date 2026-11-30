# What to do now for 2.0: the full list (2026-11-30)

His word, 2026-11-30: "make a massive list of suggestions on what we should do right now for v2.0".

Read against the goal (`docs/plans/goal-5k.md`: $5,000 unspent by about 28 February 2027) and the scope (`SCOPE.md`). The plain fact behind the order: **the date is the biggest lever.** The account step in the apps roughly doubles sign-ups, store money lands 2 to 6 weeks late, and Apple slows down over Christmas week. So everything below is ranked by what protects a mid-December release and cash that lands before February.

Marks: **(his)** a call only he can make. **(ours)** work the chat does at his yes. Costs are from SCOPE where it names them.

## 1. This week: protect the date

1. **Freeze the scope today (his).** Yes to SCOPE's cut line: D1 to D3 and D5 move to 2.1. After that, nothing new joins 2.0 unless it is a fault.
2. **Set the target dates (his).** Recommended: faults done by 5 Dec, the test build and its gate 6 to 8 Dec, his walk 8 to 9 Dec, store submission by 11 Dec, live about 12 to 15 Dec. Apple's review usually slows over Christmas week, so later than about 18 Dec is a risk.
3. **Decide Studio Audio (his, C2).** Recommended: remove the perk line. It promises something that does not exist, and the pre-build gate fails on it. About $2.
4. **Section 5, the week's close (his).** Its drawing waits for his yes. If it is not a yes by about 2 Dec, move 5.1 to 5.4 to 2.1 rather than let it push the date.
5. **The commentary, short first (C15): ship marked or move it (his).** Its plan says "your priest reads each", but no priest reviews Purify now. Either release it marked for later review (as the chants and the sets were) or move it to 2.1.
6. **Priests verified by church email (C14): move to 2.1 (his).** It needs a migration, a new email step and admin work; it is not what brings sign-ups or cash before February.
7. **The pricing page revamp: ship or move (his).** It is half done. Prices and terms are his; layout only otherwise.
8. **Prayers on a computer: ship or move (his).** Built for his yes.
9. **Silver Night, the app's own art: yes, no, or 2.1 (his).** Built dark; some pictures are still missing. Missing pictures mean 2.1.

## 2. Money before February (the goal)

10. **The Christmas gift of Plus live on the web by about 10 Dec (his yes to its SQL, then ours).** Built at $59.99. Cash lands in days through Stripe. After about 15 Dec it sells little.
11. **The founding membership (his: price, cap, stores and web).** The strongest single lever in the goal plan. Capped and framed as founding, never as a discount.
12. **Stripe Tax on or off for the gift (his).** Needed before the gift goes live.
13. **Check the US store rules on linking to the website to buy Plus (ours to research, his to decide).** Court rulings in 2025 opened links to web checkout in the US. If they allow it now, web sales land in days instead of up to 45, and Stripe's fee replaces the store's cut. Policy risk: each store's exact rules must be followed. Research first, build nothing yet.
14. **Default the web paywall to the yearly plan (his).** The goal needs cash up front. Design only; the prices stay his.
15. **Cash App Pay on the gift checkouts (ours, at his word).** One line in each of the two gift checkouts, plus a switch in Stripe. US buyers who prefer Cash App can pay with it. Low cost, low risk.
16. **A reminder before a free trial ends (ours).** Stops silent cancellations; in the goal plan as a leak to stop.
17. **His note to the members set to end (his).** Admin, Money, Members. Written by him, sent by him.
18. **Google Play's cancel survey (his).** Turned on in Play Console; tells us why people leave.
19. **EIKON at Christmas (his).** The promo edits point to the gift and the shop; he posts. His margin figures are needed to know what it earns.
20. **Founding patrons, a one-time gift with names in Credits (his).** Must say plainly that it is not tax-deductible. Can read as begging if framed badly, so last on this list.

## 3. Costs and the database (before 11 Dec)

21. **Supabase's grace period ends 11 Dec (his, by about 5 Dec).** Watch egress on the Usage page; decide whether to pay one month.
22. **Measure the Disk IO fix (his paste, ours to read), 2 to 3 Dec.** The same query as before; fix 2 (a daily totals table) only if the reads are still heavy.
23. **Move the brief's and the weekly letter's counts onto the shared day memory (ours).** Small, and it removes the last repeated counts of the heaviest statement.
24. **No new paid tools before February (his rule in the goal plan).** Anything that costs must pay back before 28 Feb.

## 4. The faults still open (all go into 2.0, his rule)

25. **John 1's Community link goes blank for 211 ms (ours, B5).**
26. **Four page switches 98t could not reproduce (ours, B6):** the Creed into a council document, the Bible to 1 Samuel, the doctrine shelves to vestments, the work pill (26 px). Walk them on the export.
27. **"Tomorrow: Pentecost: the Descent of the Holy Spirit", two colons (his word on the wording, B8).** Proposed: the page's own bar name.
28. **Testers mode marks (ours, B9):** over the Bible's chapter pill, and cut short for "Another Christian tradition".
29. **The commentary rail on the World English Bible's Psalms (ours).** The WEB numbers the Psalms the Hebrew way and the commentary the Greek way, so some psalms can show the wrong Father's notes. A fault, so it belongs in 2.0.
30. **The council page's button change is on the branch but not on main (ours).** Main and the branch must be one line before the store builds are cut from it.

## 5. The gate and the release (RELEASE.md)

31. **Run the full unit suite before every push to main (ours).** The quick related-tests run missed a broken test this week; the full suite caught it. About 3 minutes per push.
32. **One export and the pre-build gate on it (ours, his to set how far).** Every screen, every checkMock rule, real taps, Back, no empty pictures, no line naming a page that is gone.
33. **Write the patch note from `since-1.9.md` (ours, his to accept).** Only what readers can see and what is on. Learn by heart sets are on and go in.
34. **The six version numbers and the update prompt (ours, after each store serves 2.0).** The live site still tells iPhones build 31 (probed 2026-11-30).
35. **New store pictures from the 2.0 export (ours, C4).** The 1.9 set shows old screens. About $10 to $20.
36. **iOS 27 SDK and the runner (ours, C5).** Apple needs it for uploads from April 2027; check now so 2.0's iPhone build is not stopped. About $2 to $5.
37. **The drop prepared before submission (ours, his to send):** store texts, Discord, the board message, the release email, a notification, captions. Ready the day both stores serve it.
38. **The release email for 2.0 (ours, his to send).** What changed for readers, in his voice.
39. **"Done for today": the privacy page's sentence, then light it (his, C3).**
40. **1.9's leftover after-release steps (his):** the board message and note, the terms notice, the faith answers' SQL, open campaigns, the Psalms 113 to 115 count.

## 6. Quality and safety

41. **A security pass on what is new since 1.9 (ours):** every new route has its rate limit and zod check, every new table its row rules, no secret in a file.
42. **The gift's checkout end to end on the live site with a real card (his, after it is live).** One real purchase, then a refund.
43. **Read the store builds' compatibility once more before main moves (ours).** The guard does it on every push; worth a manual read of the routes the apps call when 2.0 changes them.
44. **A real-phone walk of Keep Plus with renewal off (his, A5).** Owed since it was built.
45. **The Android release build walked on a device (his).** R8 shrinking fails on phones, not in builds.

## 7. Content and editorial

46. **The Terrifying Judgement (his paste).** The recording is uploaded; it needs the words as sung. In 2.0 if the words come before the freeze, else 2.1.
47. **Trace the Eighth Council's words (ours, research).** The Filioque page's 879 to 880 lines name no edition; until a public-domain printing is found they stay off any card.
48. **The theology pages' 48 untraced quotations (ours, after 2.0).** Hidden already; find their editions or drop them for good.
49. **Two more learn-by-heart sets later (his pick):** for example the Theosis page and a Beatitudes set from Scripture. Not for 2.0.
50. **Nativity Fast content now (his to post).** Readers are in the fast until 24 Dec; the app already shows it on Today. A clear promo angle.

## 8. Readers: keep and grow

51. **Ask for a store rating after a finish moment (ours, at his yes).** Right after a set is known or a week is completed, not at random. Apple allows three prompts a year, so the moment matters.
52. **Measure the account step after 2.0 (ours).** Sign-ups as a share of visitors in the apps, against the 2.7% today.
53. **A brief line for the gift and the founding membership (ours).** So the morning brief says what each sold.
54. **Reminders that need no account (2.1).** Recommended first of the D5 ideas, after the release.
55. **The welcome on Today and "What are you looking for?" (2.1).** As SCOPE recommends.

## 9. Small polish found this week (ours, only if the date allows)

56. **The saints' works reader in the Bible's new button look.** Consistency with the reader tools.
57. **Downloaded Bibles' word marks saved to the account.** They stay on the device today. 2.1 unless he wants it now (it needs a server change).
58. **Today's card head after a quote is answered says "Remember the verse".** A small wording fault for quotes and the reader's own words.

## 10. What not to do before the release

59. **No new features.** Each one costs a gate run and pushes the date, and the date is worth more.
60. **No paid ads, no new subscriptions to tools.** The goal plan's rule.
61. **No migration that is not needed for 2.0.** Each one needs his sign-off and a production run.

## The five to start today, recommended

1. His yes to the cut line and the dates (items 1 and 2).
2. His yes to the gift's SQL and Stripe Tax, so it is live by 10 Dec (items 10 and 12).
3. The founding membership's price and cap (item 11).
4. The open faults, one by one (items 25 to 30).
5. Studio Audio removed (item 3).
