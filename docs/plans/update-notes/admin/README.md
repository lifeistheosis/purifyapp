# Admin: languages counted, the owner's emails

The Overseer's brief of January 1, 2027, for Ven's notes N80, N53, N55 and N81 (`../notes.md`, his words).

| | Note | Stands at |
|---|---|---|
| 1 | N80, how complete each language is | Done. `docs/languages.md`, written by `node scripts/languages.mjs` |
| 2 | N53, the owner's brief tells what is true | Built: `brief-true.patch`, for the website's next push. Every email to him is listed below. The new look waits for the design system |
| 3 | N55, what notifications the app sends | Not begun |
| 4 | N81, "Report a translation" on the website | Not begun |

## 1. How complete each language is (N80)

"i actually want my Claude to track the language completion".

**The answer, January 1, 2027, version 2.1.** The menus are in every language, all but 43 lines. Almost everything a reader opens from them is still English.

- **The most complete after English:** Russian and Greek (40 in 100), then Arabic, Portuguese, Serbian and Spanish, level at 37. German stands at 27 and the other 13 at 20.
- **The largest gap:** the saints' works, in no other language. Reading aloud is in none either, prayers in German alone (9 of 27 texts), and 14 languages have no Bible.
- **Every version widens the gap unless translations come with it.** German fell from 2.0 to 2.1, in prayers from 25 to 22: new English prayers came, and no German ones.
- **No record says that a native speaker or a priest has read any of our translations,** in any language. So every figure but the Bible's is ours, unread.

**How it is counted.** From the app's own files, by the words a reader sees, and English on the screen counts as missing. "In all" is five parts, each counting the same: menus, Bible, prayers, saints with their works, audio. The page says what stands outside the five (the commentary, history, the councils, the days' saints).

| File | What it is |
|---|---|
| `scripts/languages.mjs` | Starts it, about three seconds; with `--dry` it writes nothing. The count itself is `scripts/language-completion.mjs` |
| `data/release/languages.json` | The figures, with one row kept for each version. 2.0 was counted too, from its own commit |
| `docs/languages.md` | The page to read |
| `data/release/native-readers.json` | Who has read a translation: "native speaker" or "priest", and the day. Never a name |
| `lib/i18n/__tests__/languageCompletion.test.ts` | Refuses a version that was not counted, a page edited by hand, and a translated file that the count does not know |

It runs with each release: `docs/RELEASE.md` ("The short version", "What refuses a release") and the checklist `docs/release/TEMPLATE.md`.

**Proved:** a second count in Python, sharing no code with the first, gives the same figure for every part. The test was seen to fail on an uncounted version, on a hand edit and on an unknown translation.

### The gaps, in the order I would close them

The largest gap is not the best first step: the works are 6.35 million words.

| | What | English words | Why there |
|---|---|---:|---|
| 1 | The Verse of the Day, from the Bibles already in the app | 0 to translate | It is English for a Spanish, Portuguese, Arabic, Greek, Russian or Serbian reader, though their own Bible is in the app. Only Turkish has it, by machine and labelled so |
| 2 | Each day's saints and feasts | 5,200 | On the first screen, every day, in English for everyone |
| 3 | The prayers | 18,200 | Small, and used daily. N82: a priest or a native speaker reads them before they go live |
| 4 | A Bible for the 14 without one | 0 to translate | From printed editions that Purify may use: Italian and German first |
| 5 | The saints' lives | 95,000 | The short entry first, then the life |
| 6 | The works, and reading aloud | 6.35 million, and a voice for each language | Last, and chosen one by one |

**For the notes that wait on this:**

- **Spanish (N51) and Portuguese (N54)** stand at the same place: every menu, 66 of 78 Bible books (the 12 others, and the Greek parts of Esther and Daniel, are missing), no prayers, 10 of 361 saints begun, no works, no audio.
- **Italian (N54):** every menu and no Bible at all. The rest as Spanish.
- **Kurdish (N79):** nothing yet. The menus alone are 36,300 words.

### Found on the way

| What | Whose |
|---|---|
| The lives of Mary of Egypt and Seraphim of Sarov in German are another text than the English ones: five paragraphs for four, and a slip ("einen großen schweren Kreuz") | Saint Additions |
| Our German prayers say they stand "in der Tradition der Diözese Berlin und Deutschland". Nothing records that anybody there has read them | Theology |
| The akathist in the app is its first kontakion alone, in English too | Theology |
| 43 lines stand in the code and not in the catalogs, English for everyone (`docs/languages.md` names the files). The count cannot see a few more in plain `.ts` files: "Something went wrong." (`lib/community/client.ts`, `lib/trapeza/client.ts`, `lib/shop/useAsyncData.ts`) and "5m ago" (`lib/community/types.ts`) | Updates |
| The table `locale_status` is read and written by nothing. The file in the repository is the one truth | Nobody's. Leave it |
| `docs/i18n.md` was the plan of v6.4. It now says so, and points here | Done |

## 2. The owner's brief tells what is true (N53)

"it says DROP V1.9 BUT WE ARE ALREADY IN V2.1".

**Why 1.9 still stood there.** A day planned on the Releases page is kept as an open task, and nothing ever closed one: not ticking every piece of the step, and not the next version. Once the next version has its file, that page shows the new one alone, so the old days can be neither ticked nor cleared. His email, the strip and the Calendar say every open task of the last six weeks. So 1.9 was asked until December 31, 2.0 would be until about January 17, and 2.1's six steps would come next.

![The email of December 31, before and after](brief-before-after.jpg)

**The mend, `brief-true.patch`.** One rule, `lib/admin/releaseRows.ts`, for all four places that read the board:

1. A version older than the one being made asks for nothing. Its step counts as done where its pieces went out, and as skipped otherwise.
2. Of the version being made, one step is asked: the first that is not finished. It closes by itself once each of its pieces is sent, done or set aside on the Releases page, and a tick taken back asks again.
3. A step whose pieces all wait, by the drop's own file, is not asked.
4. A version is told on the day readers were told of it. The email said "was published" on the day he accepted its note, which can be days before.

**Why it holds for good:** it asks which version is being made now, and not whether somebody tidied up the one before. Nothing is written to the database.

**Proved:** 15 new cases in `releaseRows.test.ts`, and six in two tests beside it. On the code as it is today, the four that read through the whole email fail. The 169 related tests, the types and the lint pass. The patch lies clean on the branch and on the live website's code (`dc16f3d9`). **Not run:** the website's build and the whole unit suite, which its push runs. The real tasks were not seen: the cause is read in the code.

**The risk:** once the next version's file is on the website, the last steps of the one before (a notification, the first week's numbers) are asked no more, done or not. Close a version before the next one's file goes live.

**For Updates:** his word is that 2.1 goes to no store before all of his notes are in, and the drop's file does not say so. Until it does, the email will ask him to submit it. Four lines mend that, for the website's same push: `node scripts/drop.mjs waits <piece> "all of his notes are in"` for `appstore-whats-new`, `appstore-promo`, `step-submit` and `play-whats-new`.

### Every email that goes to him

| Email | When | Out of date |
|---|---|---|
| The owner's brief | Every morning at 7:30 New York, and the week's form on his day. A line on his phone comes with it | 1.9's and 2.0's steps, all of 2.1's steps at once, and the day a version "was published". All three are in the patch |
| New ticket | Each message to support, by the website's form or by email | Its button opens the older page, `/admin/support`, and not Messages. It says "support console", and "Purify Shop support" for all of Purify |
| A store is asking to open | When a seller asks | "The marketplace console" is now Shop, Marketplace, and its button leads to the store's page, not to where he opens it |
| A goal reached | Once for each goal, when it has held for four weeks. His switch for it is on Goals | Nothing |
| The first email in a new look | Once for each new look of the readers' emails, to him before any reader | Nothing |
| A test | Only when he presses for one: a campaign, a gift's letter, the samples | They are the readers' emails, which are not part of this note |
| The planner's reminder, and "Your week" on Mondays | Not since November 13: the brief took their place | The code is still there |

The readers' three new letters (first week, pick up, fasting companion) can go to him alone first. All three are off. What Stripe, the stores, Render and Supabase send him is theirs.

**For the new look,** once the design system is there:

1. Say what a step is, and lead to it: "Purify 2.1: store texts, then submit both builds", opening Releases. Today it says "2.1 drop: with the store submissions", and "Open the board" opens the Calendar.
2. "Yesterday" stands over today's date.
3. Each of the others in the same look, with its button on the page where the thing is done.
