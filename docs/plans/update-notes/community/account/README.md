# What an account can tell (N85 the recap, N86 the users' Vault)

January 1, 2027. Found out, and Ven's three questions answered the same day. One small mend stands beside this page as a patch. Nothing is drawn, and nothing else is built. Read from the code of the branch and from the database's own tables, on a house of made-up people. No real account was read.

"The users' Vault" is the place in the app. "The Vault" alone is where unused work is kept.

## In one look

- **The recap tells of 2026 alone,** his answer: from Purify's first day, May 19, to December 31, 2026. It is shown on July 1, 2027. The first year badge goes to every account made in 2026.
- **So only what carries a day in 2026 can be told.** On the account everything does. On the phone most things do, and a few do not (section 2).
- **It is put together on the reader's own phone.** The account's part comes from the website, the phone adds its own, and what the phone adds is never sent. No table is needed, and nothing more about a reader reaches us than today.
- **Prayer stays out, but for the day.** The account does hold which prayer was checked off on which day, since the run of days is counted from it, as the privacy page says. The recap never reads which, and never how many.
- **From 2.1 the phone can remember a chapter of the Bible read to its end.** Until now the app said "Chapter read" and forgot. It serves the users' Vault and the next year's recap, not this one: `read-days.patch` (section 5). One line of the privacy page goes with it and waits for his typed yes.

## 1. On every account, free or Plus

The sentences are examples, and every figure in them is made up.

| What | Kept in | It could say of 2026 | Never |
|---|---|---|---|
| The days a reader was here | `prayer_completions`, a day and a kind | "You were here on 112 days." The first day. The fullest month | Which prayer, or how many |
| What the day held, apart from prayer: a chapter of the Bible, a saint's life, a work of the Fathers, a lesson | The same. **Told apart only since October 2, 2026** | "Since October, Scripture on 40 days and a saint on 31" | |
| A reading plan read to its end: the Psalter, the Gospels | The same, with its day (plans began on September 30) | "You read the four Gospels, and finished on December 3" | |
| The longest run of days | Counted from the days of 2026. The one in `reader_streaks` is of all time | "Your longest run: 40 days" | The days that were quietly forgiven |
| Badges | `user_badges`, and some worked out from other things | Those whose day is in 2026 | |
| The day the account was made, the patron saint, the calendar | `profiles` | "With us since May." The saint's feast | |
| Today's Catechism: the days done, and collections finished | `quiz_attempts`, `collection_progress` | "You finished The Creed" | A score held against anybody's |
| Christmas 2026 | The account's own record | "You were here for the first Christmas" | |
| Posts and replies, and what others gave them | `community_posts`, `_replies`, `_reactions`, `_responses` | "You began 6 discussions. 41 people said Amen" | Anything taken down or held. Who |
| Name-day greetings, sent and had | `name_day_greetings`, by year | "You greeted 9 people on their name day" | Who |
| Reading together | `group_path_days` | "You read with your circle on 22 days" | What others in it did |
| Saints whose writings they asked for | `saint_bumps` | "You asked for St. Isaac. His works are here now" | |
| Recipes, journal pages shared by link | `trapeza_recipes`, `shared_pages` | "3 recipes for the fast" | |
| Campaigns of prayer: joined, begun, and the days | `prayer_campaigns`, `_prayers`, `_days` | Nothing | For whom, and how often. It is prayer |
| Names prayed for, living and departed | `intentions_living`, `_departed` | Nothing | All of it |
| Gifts, a founding number, weeks of Plus | `gifts`, `founding_places`, `plus_weeks` | In the users' Vault: "Founding member, number 12" | Any price |
| Orders and reviews in the shop | `shop_orders`, `shop_reviews` | Nothing in the recap. A door to Orders from the users' Vault | Any price |

The forty days of Great Lent have a badge, but the Lent of 2026 was over before Purify's first day, so this recap has none.

## 2. On the phone: what kept its day, and what did not

With Plus most of these travel to the account (`annotations`, `bookmarks`, `florilegia`, `user_kept`, `journal_entries`), each with the day written here. Without Plus they are on that phone alone.

| On the phone | Its day | For 2026 |
|---|---|---|
| A saved verse, prayer, saint or reading | The day it was saved | Told. "The first thing you saved" |
| A highlighted verse | The first day, since 1.7 (October 17, 2026). One without a day is older than that, so it is of 2026 too | Told. "You marked 214 verses, most of them in John" |
| Marks on words | The day, since 1.9 | Told |
| A highlighted paragraph, a note | The day it was last changed, never the first | Told, unless it was changed in 2027 |
| A reading plan | The day it began and each day read | Told |
| A walk through a book, a lesson of Learn to pray | The day of each | Told |
| A florilegium and each line in it | The day of each | Told. "You gathered 3" |
| A page of the journal | The day it was begun | At most how many. Its words are never read |
| A work of the Fathers read to its end | **None.** Its place in the book keeps the day it was last open | Named only when that day is in 2026 |
| A council read to its end | **None** | Not told |
| Verses by heart | Only the day each was last asked, and a known verse comes back every 30 days | Not told: by July each says 2027 |
| Reading paths, saved chants | **None** | Not told |
| A chapter of the Bible | **Kept nowhere before 2.1** | Not told. So "You read the Gospel of John" cannot be said of 2026, except by the plan of the four Gospels |

After a move to a new phone with Plus, a highlighted verse brings the day it was last changed, not the first.

**Kept nowhere, and it stays so:** chants heard, and time spent. Visits are counted without an account, and the privacy page promises that the two are never joined. So no "minutes", ever.

A work, or a verse by heart, loses 2026 as soon as it is opened again. 2.1 could write a page of 2026 down once, before they do. I do not recommend it: it is one more thing kept about a reader, for very little.

## 3. Ven's three answers, January 1, 2027

By tap, in the Overseer's chat.

**1. Which year: "2026 alone".**

- From May 19 to December 31, 2026. What a reader did from January 1, 2027 is not in it, and neither is 2.1.
- The badge is worked out from the day the account was made, as Early Reader is (`lib/profile/badges.ts`): every account made in 2026. The line stands at noon UTC on January 1, 2027, when 2026 is over in every land.
- A reader who came in 2027 sees what Purify did in 2026, and no badge.
- An account made in 2027 on a phone that was used before it carries the days of 2026 with it. Its reader sees their own part too, without the badge: the day an account was made is ours to know, the days are the phone's word.

**2. What it tells a reader about themselves: yes, as it was written.**

- The days they were here, their longest run, what they read to the end, what they marked and saved, what they gave to others, and their badges.
- Of prayer, nothing but the day. No rank, and nobody compared with anybody.
- For a free reader the phone's part lives on that phone. On a new one it is gone, and the page does not pretend otherwise.

**3. Theirs alone, with one picture to share: yes.**

- The picture holds the badge, the year 2026 and Purify's name, and no number of days. The Lord asks that prayer be kept in secret (Matthew 6:5-6).
- His priest reads the personal words before they are final.

## 4. What follows, and needs no question

| The note says | How it is done | New SQL |
|---|---|---|
| "a one-time event, and it sticks to the user's account" | The account already remembers which news it has seen, on every device (`lib/library/seenSync.ts`). The recap is one more line there. Again from Settings and from the users' Vault | None |
| "a first year badge" | Worked out, as above | None |
| "I think it should be a website push" | The player goes into a version that is out before July. Its words, pictures and figures come from the website that day, so they can be changed until the last hour, and the app grows by almost nothing. A phone that never took that version cannot play it: its reader sees it on the website | None |
| "what we've done as Purify" | From the record of what each version brought, month by month, from the beta in May to 2.0 in December: books, saints, languages, prayers. **Never how many readers, and never money** | None |
| The reader's own part | One new address on the website answers with counts alone, to the reader it is about. It asks the database for the days, and for the marks that are not prayers (`day:` and `plan:`), so which prayer is never even fetched. The phone adds its own. Nothing is stored | None |
| A reader with little | A part that would be empty is left out. Never a zero, and never "only" | |
| A reader with no account | Sees what Purify did. One line says that the rest needs an account | |
| Everyone else | It reads aloud to a screen reader, stands still where motion is off, and holds in Arabic and Urdu (N59, N84) | |

The notification of July 1 is Admin's, at his word that day. The recap itself needs one line on the privacy page, at his yes, when it is built. It is drawn after the pages of 2.1.

## 5. What is read to its end is remembered, with its day

**For the chat of the fixes:** `read-days.patch`. It applies on today's branch, and no screen looks any different.

**What is kept,** on the phone alone: a chapter of the Bible, a work of the Fathers and a council read to their end, each with the first day in that year. A book read again the next year is told in that year too. No time, no place in it, no count, and nothing of prayer. The whole Bible in one year is 37 KB. It belongs to the account signed in on that phone, as all a reader keeps does (`lib/accounts/ownership.ts`).

**When a chapter counts:**

- "Chapter read" stands whole on the screen, and the page was looked at for one second for each verse. John 3 asks for 36 seconds.
- A chapter left at verse 30 and finished the next day asks for the last seven.
- A chapter flung through on the way to the next is not kept, and neither is one left open in a pocket.
- The day's reading, when it is part of a chapter, is not that chapter.
- A chapter only listened to is not kept: a voice left on through the night would say that a sleeper read Genesis.

**Tried** by a finger on the house's own website, at his phone's size:

| What was done | Kept |
|---|---|
| John 3, read to the end | Yes, with today's date |
| John 3 flung through, then on to John 4 | No |
| Left at verse 30, opened again there, finished | Yes, after the last seven verses' time |
| Psalm 116, two verses | Yes, after about three seconds |
| The day's reading, John 3:1-15, walked to its end | No |
| The First Council of Nicaea, to its foot | Yes, and the earned palettes still count it |

The walk is `chapter-read.mjs`. Two new tests (14 cases) stand in the patch, and two of them fail on the code of today. Types, lint and the neighbouring tests pass. Not run: the whole suite, an app export, an iPhone. The chat that lays it does.

**The privacy page's line, legal text: it waits for Ven's typed yes.** Word for word in `privacy-line.patch`, as a paragraph of its own right after the one that says what stays on the device, and held by `privacyLines.test.ts`:

> On this device alone, signed in or not, Purify also remembers what you have read to its end (a chapter of the Bible, a work of the Fathers, a council) and the day. We never receive it.

> Nur auf diesem Gerät, angemeldet oder nicht, merkt sich Purify auch, was du bis zum Ende gelesen hast (ein Kapitel der Bibel, ein Werk der Väter, ein Konzil), und den Tag. Wir erhalten es nie.

The two patches go in together or not at all: the page says a thing before the app does it. This one lies with the other patches that touch the page in any order, and without them (`../lag/step-7-privacy.patch`, and two in `../../admin/`). 2.1's letter says "The privacy page names two more things we keep.", and with this line they are three (`docs/release/OWED.md`). With the one on Community's last posts they are four.

## 6. The users' Vault, from the same list

Everything N86 names is there today, without a new table, and it is not bound to one year:

| On its shelves | From |
|---|---|
| Badges | The account |
| The year: the recap of 2026, to play again. Christmas 2026 | The account |
| Read to the end: plans, works of the Fathers, councils, walks, and from 2.1 the books of the Bible | The phone. The plans also from the account |
| The days: the longest run, the forty days | The account |
| Given to others: posts, recipes, greetings | The account |
| Doors to what has a page of its own: Saved, Florilegium, journal, Orders | |

**Nobody else sees it.** A profile shows its badges, as it does today, and nothing more comes out of here. A free reader sees on one line what lives on this phone alone, and that Plus carries it. That is true, and it says so without pressing.

## 7. What was not looked at

- No real account. How many readers have enough for a recap is a private number. Admin can count it for him alone.
- Nothing is drawn. The order he gave stands: the badge, the reader's year, then Purify's.
- The player's weight and speed on an older phone. They are measured with its first drawing.
