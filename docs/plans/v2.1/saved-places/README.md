# Saved places reach the account: held for Ven's yes

1. **What was wrong.** With Plus, a phone sends its whole list of bookmarks. If the account already had one of them, the database refused the whole list, so new bookmarks stayed on the phone. Highlights and notes sent together, a hundred at a time, had the same fault; one made or changed on its own arrived.
2. **What it changes.** The database passes over what the account has and takes the rest. Nothing there is changed or removed, and no app needs an update.
3. **What a reader notices.** What they saved on one phone turns up on their other one, the next time each opens Purify.
4. **The risk.** A bookmark or highlight removed on one phone, and still on another, is sent back by the other. The phone that removed it keeps it away for 30 days from the removal, then it can return there; a new phone shows it at once. So something removed more than 30 days before this goes live, and still on another phone, can come back on the first day. That is worse than today, when such a list was mostly refused.
5. **How to take it back.** Two lines, at the top of `saved-places.sql`. No row is lost.

**The files.** `saved-places.sql` goes into `supabase/migrations/` as `<time>_saved_places.sql` at his yes, and `savedPlaces.test.patch` with it. `proof.sh` tries it on a made-up house: 34 checks, all right.

**Not the way first thought of.** Looking each place up before it goes in took 3.8 seconds for 5,000 bookmarks, against 0.1 this way, and grows with the square: under the reader's rights the index cannot be used for it. Handing the row to `on conflict do nothing` also names no field of an index, so nothing can fall out of step, and two devices in the same second both get through. The price: on these two tables `insert(...).select()` gives an empty list. Nothing does that, and the test holds it.

**Who writes there.** The three files that do (`lib/sync/bookmarks.ts`, `annotations.ts`, `tombstones.ts`) are the same to the byte in 1.9, 2.0, 2.1, on `main` and here. None reads an answer that changes. An edit still goes first as an update.

**What stays.** One row the table itself refuses (a kind it does not know) still stops its list. Two devices that put the same new places in, in opposite order at the same instant: the database stops one, and its next sending is whole. A removal that holds everywhere needs the server to remember removals; that is a job of its own, and I would do it next.

**The other lists.** Kept (plans, Remember, places, settings), the journal, prayers and the rope name the right key: not this fault. Gathered passages (`florilegium.ts`) have it in another shape: a collection whose id belongs to another account, as on a phone two readers shared before 2.0, is refused, and all the others with it. There a passage removed also comes back, as its own file says. The journal would stop the same way on such an id. Saints and prayers kept on the phone are never sent at all, by design. Nothing of these is touched.

**Not tried.** PostgREST itself: the proof sends the statements it makes. Production was not read, so its Postgres version and its two indexes are taken to be the repository's.
