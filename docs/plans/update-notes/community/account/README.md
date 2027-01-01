# What an account can tell (N85 the recap, N86 the users' Vault)

January 1, 2027. First step: found out, nothing built. Read from the code of the branch and from the database's own tables, on a house of made-up people. No real account was read.

"The users' Vault" is the place in the app. "The Vault" alone is where unused work is kept.

## In one look

- **Every account knows the days.** On which day a reader was here, and what kind of thing was kept: a chapter, a saint's life, a work of the Fathers, a lesson. Also their longest run, their badges, what they wrote in Community, and Christmas 2026.
- **A free account does not know what its reader marked, saved or read to the end,** but for a reading plan finished. Highlights, notes, saved things, the journal, plans half read and books of the Fathers stay on the phone. They travel with Plus alone.
- **So both pages are put together on the reader's own phone.** The account's part comes from the website, the phone adds its own, and what the phone adds is never sent. No table is needed, and nothing more about a reader reaches us than today.
- **Prayer stays out.** The account does hold which prayer was checked off on which day, since the run of days is counted from it, as the privacy page says. Neither page may read which. The day alone, never the prayer's name, and never how many.
- **One thing has to begin in 2.1, or July cannot tell it:** nothing remembers a chapter of the Bible read to its end. The app says "Chapter read" and forgets. The phone alone would keep it.

## 1. The list

The sentences are examples, and every figure in them is made up.

### On every account, free or Plus

| What | Kept in | It could say | Never |
|---|---|---|---|
| The days a reader was here | `prayer_completions`, a day and a kind | "You were here on 112 days." The first day. The fullest month | Which prayer, or how many |
| What the day held, apart from prayer: a chapter of the Bible, a saint's life, a work of the Fathers, a lesson (told apart since October 2, 2026) | The same | "Scripture on 80 of them. A saint on 31" | |
| A reading plan read to its end: the Psalter, the Gospels | The same, with its day | "You read the four Gospels, and finished on March 3" | |
| The longest run, and the days the 7, 40 and 100 came | `reader_streaks` | "Your longest run: 40 days" | The days that were quietly forgiven |
| The forty days of Great Lent, when something was kept on each | Worked out from the days | Its badge | |
| Badges | `user_badges`, and some worked out from other things | All of them, and the day where one is known | |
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

### On the phone, and on the account only with Plus

| What | Kept in, with Plus | It could say |
|---|---|---|
| Highlights and notes | `annotations` | "You marked 214 verses, most of them in John" |
| Saved verses, prayers, saints, readings | `bookmarks`, each with its day | "The first thing you saved" |
| Florilegia | `florilegia` and their items | "You gathered 3" |
| Verses learned by heart | `user_kept` | "12 verses by heart" |
| A plan half read, a book half read, the place in each | `user_kept` | "You are in the middle of two" |
| A work of the Fathers read to its end, with its day | `user_kept` | "You read On the Incarnation" |
| The journal | `journal_entries` | At most how many pages. Its words are never read |

### On the phone alone

Lessons on prayer, walks through a book chapter by chapter, paths, councils read to their end, saved chants.

### Kept nowhere

Chapters of the Bible read, chants heard, time spent. Visits are counted without an account, and the privacy page promises that the two are never joined. So no "minutes", ever.

## 2. What follows, and needs no question

| The note says | How it is done | New SQL |
|---|---|---|
| "a one-time event, and it sticks to the user's account" | The account already remembers which news it has seen, on every device (`lib/library/seenSync.ts`). The recap is one more line there. Again from Settings and from the users' Vault | None |
| "it gives them a badge, a first year badge" | Worked out from the day the account was made, as Early Reader is (`lib/profile/badges.ts`) | None |
| "I think it should be a website push" | The player goes into a version that is out before July. Its words, pictures and figures come from the website that day, so they can be changed until the last hour, and the app grows by almost nothing (84.3 of 85.0 MB today). A phone that never took that version cannot play it: its reader sees it on the website | None |
| "what we've done as Purify" | From the record of what each version brought, month by month: books, saints, languages, prayers. **Never how many readers, and never money** | None |
| The reader's own part | One new address on the website answers with counts alone, to the reader it is about. It asks the database for the days, and for the marks that are not prayers (`day:` and `plan:`), so which prayer is never even fetched. The phone adds its own. Nothing is stored | None |
| A reader with little | A part that would be empty is left out. Never a zero, and never "only" | |
| A reader with no account | Sees what Purify did. The badge needs an account, and the page says so in one line | |
| Everyone else | It reads aloud to a screen reader, stands still where motion is off, and holds in Arabic and Urdu (N59, N84) | |

The notification of July 1 is Admin's, at his word that day. The recap needs one line on the privacy page, at his yes, and so does a chapter remembered on the phone.

## 3. Three questions for Ven

**1. What may it tell a reader about themselves?**
I recommend: the days they were here, their longest run, what they read to the end, what they marked and saved, what they gave to others, and their badges. Of prayer, nothing but the day. No rank, and nobody compared with anybody. And from 2.1 on, the phone remembers a chapter of the Bible read to its end, so that July can say "You read the Gospel of John".
*Risk: for a free reader that part lives on the phone. On a new phone it is gone.*

**2. Which year is it, and who gets the badge?**
He said "2026 recap", "the first year of Purify", and July 1. I recommend **Purify's first year**: from the first day, in May 2026, to July 1, 2027, and the badge for every account made before that day.
*Risk: the next one is not in January, as everyone else's is. But a "2026" shown in July is half a year old, and leaves out everybody who came in 2027.*

**3. Is it the reader's alone, or made to be shown?**
I recommend: theirs alone, with one picture at the end made to share. It holds the badge, the year and Purify's name, and no number of days. The Lord asks that prayer be kept in secret (Matthew 6:5-6), and a card that counts a reader's days invites them to show it. His priest reads the words of the personal part before they are final.
*Risk: it is shared less than a card full of figures.*

## 4. The users' Vault, from the same list

Everything N86 names is there today, without a new table:

| On its shelves | From |
|---|---|
| Badges | The account |
| The year: the recap, to play again. Christmas 2026 | The account |
| Read to the end: plans, works of the Fathers, councils, walks | The phone. The plans also from the account |
| The days: the longest run, the forty days | The account |
| Given to others: posts, recipes, greetings | The account |
| Doors to what has a page of its own: Saved, Florilegium, journal, Orders | |

**Nobody else sees it.** A profile shows its badges, as it does today, and nothing more comes out of here. A free reader sees on one line what lives on this phone alone, and that Plus carries it. That is true, and it says so without pressing.

## 5. What was not looked at

- No real account. How many readers have enough for a recap is a private number. Admin can count it for him alone.
- Nothing is drawn. The order he gave stands: the badge, the reader's year, then Purify's.
- The player's weight and speed on an older phone. They are measured with its first drawing.
