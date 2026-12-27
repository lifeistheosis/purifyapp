# The checker's word: 2.1's last mends

Written December 27, 2026, by a checker who built none of it and mended nothing.

| | The word | For what |
|---|---|---|
| **The website** | **Yes** | Round 2's tree `997670d59d45`, for `last-mends.round.patch` and `after.round.patch` in it. The rest of the round is its own checker's |
| **The apps** | Not yet: still being looked at | `b52827f4b` |

## The website, tree `997670d59d45`

Its own build, with a made-up house of readers behind it (`../made-up-house/`), walked in Chromium. Every changed line read. `after.round.patch` is line for line the apps' `b52827f4b` in the four files they share.

| Looked at | What I saw |
|---|---|
| A sign-in that comes back as a new page, six days on the device and one day or none in the account, on a phone and at a desk | The days go first, then the streak is asked for. The number says 6 all the way, and on the next page |
| Two accounts on one device: the first signs out by the site's own button, a prayer is marked, the second comes in by a new page or by password, then the first again | Nothing of the first one's goes to the second, whose first sending is empty. What was marked after the sign-out goes back to the first. Nothing is lost |
| The same account signs out, marks a prayer and comes back | The sign-out takes the note away, and the new mark goes up with the others |
| Two tabs, the second account comes in at the second tab | Each tab sends only the second one's own |
| Who asks first, the streak or the bridge | It does not matter: whichever comes first looks, and the days are sent once |
| Storage that is shut | Nothing is sent, nothing breaks, and the account's own number stands |
| Storage that is full | The note cannot be written, so the days go once more at each page. They are the same days |
| A sending that takes 2.5 seconds, and one that never answers | The number waits, 6 all the way. After four seconds it stops waiting, no note is written, and the next page sends again |
| A reader who was signed in before | The days go once more at the next visit, and nothing changes for them |
| "Sync now" on the Data page, opened with no signal | Without Plus, once it is back: the lock and the sheet, no time stamped. With Plus: all goes and the time is stamped. Still none: "Something went wrong. Try again in a moment.", no time stamped |
| A member while the accounts' server answers 500, 429, a page of HTML with 200 or with 500, 503, or nothing | Collections open, sync open, the plan waits, and what the device keeps stays "yes" |
| A reader without Plus in the same places | Shut in every one: nothing opens on a guess |
| A refusal (403) | It is an answer: shut |
| Fifteen of seventeen new lines broken on purpose | The tests notice. The two they do not: below |
| Types, lint on the changed files, the whole unit suite | 0 errors; clean; all pass |

**Small things, none of them a stop:**

1. **A sending that fails is noted as sent** (`lib/prayers/sync.ts`, `sendTo`). `pushAllLocalPrayerState()` says nothing of a 503 or of no network, so the note is written all the same, and the next page does not send of itself. The days go a moment later where the account has a day already, and at the next mark where it has none. The mend: let it say whether it went, and write the note only then.
2. **"Sync now" has no test on the website.** `lib/profile/__tests__/syncNow.test.ts` is in the apps' commit and not in the patch, and the old line that watched it was taken out. It passes on this tree as it is.
3. **Two breaks that no test notices**: sending at once, inside the auth callback, and not on the timer; and writing the note before the sending. The code is right in both.

**Not run:** a real phone and Safari; Google's and Apple's own windows (a sign-in that comes back was made as its last step leaves it: the cookies, then a page); a link in a real email.
