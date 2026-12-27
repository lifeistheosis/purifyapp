# Saved places: the checker's word

**May Edgar be asked for his yes? Yes, for `saved-places.sql` as it stands (`e93ea2eaa`).** Yes as well for its smaller first step, bookmarks alone, and that is the one I would ask him for: see below. December 27, 2026, by a checker who built none of it. Line 4 of the README, the risk he reads, tells the whole price now.

**In short.** It does what it says, with the real code of every version in readers' hands, through the true PostgREST, on Postgres 15, 16 and 17. The database loses nothing, changes nothing that is there, and shows no reader anything of another's. It has one price: what a reader took away on one device comes back more often, when another device still has it.

![One made-up reader's phone, today and with the mend](check/today-and-mended.jpg)

## Asked, and answered

| | | How I know |
|---|---|---|
| Can anything of a reader's be lost? | **No** | 376 made-up lives: two or three devices over weeks, spells without signal, each device running one version's own code. Every kept place is in the account and on the other devices, the newest note is the one the account keeps, and nothing was refused. In 120 such lives on today's database, 1,024 bookmarks and 297 newest notes were missing from the accounts |
| Can another reader see anything? | **No, not from the database** | Another reader, or nobody signed in, gets the same refusal, word for word, whether the place is there or not. It runs with the caller's own rights, and nobody can call it. A phone that two readers share is another matter: "The price", 3 |
| The apps' own sendings: 1.9 (`6700c2e65`), 2.0 (`39cdaf15c`), the live site (`711110531`), 2.1 (`b52827f4b`) | **All go in** | The code that sends is the same to the byte in the four, and each was run from its own commit. In a browser, on round 2's build: four chapters saved, three on a computer and one on a phone. Today one of the four reaches the account; with the mend all four, on both devices |
| An id that is already there | **Passed over** | The reader's own id, another reader's, one id twice in a list, one row or many, a reader or the server: the row there stays as it is, nothing of it is shown, the rest of the list goes in |
| Thousands of rows | **Yes** | Two devices with 3,000 bookmarks and 1,000 notes each, in three versions' own code: all in the account, on both, and on a new one. A thousand notes take about a second. One list of 20,000 took up to 1.4 seconds here, of the 8 that Supabase gives a reader's request |
| Two devices at once | **Yes** | The second waits, then goes in, also when the first is given up. New places in opposite order at the same instant: the database stops one, as the README says, and its next sending was whole every time |
| Run twice, and taken back | **Yes** | It goes in twice, also when sent as Supabase's own runner sends a file (a stand-in for it). Made to fail half way, it leaves nothing. Taken back, the schema is the same to the byte. In and out 25 times while readers were sending: of 5,130 sendings none was refused or lost |
| Changes that later versions will make | **Yes** | A column more or less, one key more in the index, a backup put back: nothing to do in the function |
| Its test, and the rest | **Yes** | With the SQL in the migrations' folder: 19,075 unit tests, the types, and the lint of the new test. Eleven guards broken one by one, eleven noticed. The builder's own proof: all right |

## The smaller first step: bookmarks now, notes later

The README offers it. `check/bookmarks-alone.sql` is the builder's file without its last trigger. The same trials and the same lives ran on it: every line about bookmarks holds, and highlights and notes are as they are today.

| | Today | Bookmarks alone | The whole |
|---|---|---|---|
| A new bookmark reaches the account | Only while it holds none of them | **Always** | **Always** |
| A highlight or note made with a signal | Arrives | Arrives | Arrives |
| One made without a signal | Mostly stays on its phone | As today: 55 newest notes missing in 40 lives | **Always arrives** |
| A note that was deleted comes back into the account, words and all | Seldom | **As today:** 8 of 95 | 24 of 95 |
| On a phone that two readers share on 1.9, a note goes into the other's account | Only when they share no place | **As today** | Always |

**I would ask him for bookmarks alone first.** A bookmark is only ever sent with the whole list, so every member with a second one meets the fault; most notes go one by one, and arrive. And what comes back or crosses over is worst when it is somebody's own words. The notes then follow with the server's memory of removals, at a yes of their own. The new test's first case must then ask for one table and not two: that is the builder's.

## The price of the whole, to be told to him

Tried with the real code (`check/price.mjs`). With bookmarks alone the same is true of bookmarks, and of no note.

1. **Taken away on one phone, still on another.** It is in the account again as soon as the other opens: 369 of 602 in the made-up lives, against 58 of 543 today. What was taken away more than 30 days before this goes live comes back on the first day, also on the phone that took it away. **A note comes back with its words**, also one that was private and deleted for that.
2. **Taken away after it goes live:** the phone that did it keeps it away for 30 days. Taken away on both, it stays away.
3. **Two readers on one phone that still runs 1.9.** What the first left there, notes and their words, goes into the second's account, and from there onto the second's own devices. Today a list goes in only when the two have no place in common in it, so this widens a hole that is there and makes no new one. 2.0 and later keep the two apart.

It is still right to do. Today a member's new bookmarks do not reach the account at all, and a lost phone takes them along; what comes back can be taken away again. And the other device never stopped showing it.

**Next, as the builder says:** the server remembers removals. It ends 1 and 2.

## Small, none of it in the way

- No other file in `supabase/migrations/` has a `begin;` and `commit;` of its own. With them it went in and was recorded just the same. `check/folder-shape.sql` is the same thing in the folder's own shape, if the builder prefers it.
- An upsert that means to write over what is there does nothing on these two tables now, as `insert().select()` gives nothing back. Nothing in the app does either, and the test holds both.
- A column the database works out itself (`generated always`) would stop every new bookmark. The test forbids it, so that part of it must stay.
- The function's `else` takes any table but bookmarks for annotations. It hangs on the two alone.

## Beside it: a sentence that is not true, on the live site, in 1.9, in 2.0 and in 2.1

The Saved page tells everybody "Verses, highlights, prayers and saints you have kept, newest first. Sign in to keep them on every device." (`app/(app)/saved/page.tsx:30`, `study.whatYouVeBookmarkedAnd`, in every language). Verses and highlights go with Plus alone, and prayers and saints are never sent (`lib/sync/bookmarks.ts:53`). When the free week ends it promises for free what is Plus's. The app has true words for it already: `ui.syncLockedBody`.

## Not checked

- **Production.** Its Postgres version, and whether its two indexes are the repository's. The mend names none of their fields, so another shape would not break it.
- **The built apps on a phone.** Their code was run, each version from its commit, not the app itself.
- **Supabase's own runner.** Only the stand-in, on 16 and 17.

To try it again: `check/run.sh`, about six minutes.
