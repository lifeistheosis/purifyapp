# A gift that is opened never writes over what a store has just written

**State: built, and mended the same day, December 27, 2026. Its last trials still run (09:42 UTC). It goes to the gift's checker, who found the fault, once they are through.** Finding F-66. One patch for the website's server alone. No SQL, no new word for a reader, and the route answers as before. Nothing of production was read or called: every member is made up.

- **What a member would have seen:** they have just paid for Pro, and open a gift of Plus in the same moment. The gift opens, and the Pro they paid for is gone until it renews, on a yearly plan most of a year.
- **What they see now:** both. The gift's days begin where what they paid for ends.
- **Before the push it wants Edgar's typed yes,** as F-60 and F-61 do. There is nothing in it for him to look at.

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/pro-beside-plus/gift-door.patch`. **It needs three patches under it, in this order:** `../gift/gift.patch` (it changes the same route), `after-check.patch` (F-60, which brings the way to write) and `longer-plus.patch` (F-61, which lets that way look at the row first). So it goes up with the gift or after it, never before.

## The fault

Opening a gift read their row at the start, worked the days out, marked the gift, and at the end wrote the whole row back. What a store had written in between was gone. The checker saw it for a Pro just bought. The same moment had more victims:

| In the moment a gift is opened | Before | Now |
|---|---|---|
| Pro is bought, and the gift is of Plus | The Pro is off the row | Both stand |
| A plan of the gift's own kind is bought or renewed | It is cut to the day the gift had worked out before | The gift's days go on top of it |
| Their plan is refunded | The refunded days come back, with the gift's on top | The gift's days alone |
| Another gift of theirs is opened | One of the two is lost | Both count |

## The mend

**1. A gift writes its own days, and nothing else, on the row as it stands at that moment** (`app/api/gifts/claim/route.ts`, `lib/gifts/grant.ts`).

- `writeGrant` hands it the row, the days are worked out on that, and they are written only while neither day there has moved since. If one has, it looks again. For this the write now watches the day of Pro too, not the day of Plus alone, which makes the store's own words stricter as well.
- A gift of Plus writes the day and the source of Plus. It has no word on Pro, nor on the supporter's mark. A gift of Pro writes both days, each only where it is the later one.
- What the route answers is the day that stands on the row, in the spelling it had. The box shows it. The apps in the stores read only whether it went well.

**2. Each tap has a mark of its own.** A tap marks the gift with the second it opens it in and a millionth of a second that no other tap will have, in one change that lands only while the gift waits. So when an answer is lost, the gift itself says whose mark it carries. Only the tap that marked it writes its days, and only that one puts it back. The checker's "one order that pays twice" (`../gift/check.md`, "Small") is closed by this.

**3. When the answer to a write is lost, its dates may be on the row already** (`mayBeThere`). If they may be, they stand, and are not added again. They surely are not where an earlier day stands, or where a store is named over a gift of Plus, since every word of a store writes over one: then the days are worked out again, on what is there.

**The first version had a hole, and the checker's own trial found it.** It was on the branch from 08:42 to 09:15 UTC and in no round. The days were worked out on the row, but a tap still could not tell its own mark from another's: two taps on two devices, where the first try of both failed, gave a gift twice (192 days in place of 102, once in 168 double taps). The code before wrote one fixed date from both, so twice added nothing. Part 2 is the cure.

## What stays as it was

- **A store that speaks after the gift is opened writes over its days.** That is F-53, and has its own plan (`../gift-days/`).
- Marking a gift and writing its days are still two steps. A server that stops between them loses it, as `../gift/check.md` says. So does a third failure in a row, when nobody can look or put it back; the log then names the gift.
- A write that is given up twice and still lands later, after the last look, is counted, and the gift waits as well. It lands only if nothing on the row has moved, so the time for it is short.
- **In doubt, and with two gifts of one length opened in the same second** by a member whose plan runs, the second is taken for the first one's lost answer. It takes a lost answer too, and I found no way to tell them apart without a new column.
- A second tap can be told "opened before" while the first then fails for good and the gift waits again. Nothing is lost: it stands there at their next visit.
- **Plus given by hand from his panel still writes the whole row** (F-68). After this patch it is the last door that does, but for `scripts/grandfather-plus.mjs`, which is run by hand.
- `claim_gift`, the function that marked a gift before, has no caller now. It stays in the database: the way back to the code before needs it.

## Proof

December 27, 2026, on `main` with the gift's two patches, F-60's, F-61's and this one.

| What | How it went |
|---|---|
| **Every order there is** (`every-order.test.ts.txt`): two taps, or a tap and a store's word, each step in every order, with up to three failures anywhere, each before the step is done or after it. Four kinds of member, five words, gifts of Plus and of Pro, on the route's own code | **567,048 orders, no wrong end.** With two taps and a word at once and one failure, 1,965,382 more. With four failures for one tap and a word, 127,954 more. The first version goes wrong for 17 of the 48 kinds |
| `gift-door.mjs`, my trial on the made-up house: a gift and a store's word cross in 16 ways, or two gifts do | Still running |
| The checker's own `crossing`: 168 double taps, gifts opened before, the order that paid twice, and Pro bought in the same moment | 16 pass, none fails, the order that paid twice among them (on the tree without this patch that one fails) |
| The checker's `opened-and-written`, `once`, `none` and `keeps` | Still running |
| `card`, `more`, `ways`, `truth`, `who`, `a-paying-member` | Still running |
| Each guard broken once | 44 of 44 turn a test red |
| The tests of `lib/gifts`, types and lint | 156 pass; 0 errors; clean |
| On round 2, with `not-leaving.patch` over it | Goes on plainly, tree `7de473e6da52`. Its types, tests and build come next |
| The apps in readers' hands | `scripts/apps-compat.mjs` passes. What they send and what they read is unchanged |

**Not run:** the apps' export, since no page, style or code of theirs is touched.

**Not checked:** production. The route now changes the `gifts` table itself, where a function did it before. The server already makes and lists gifts there, and the table dates from before the change that gives new tables to nobody (`docs/DATABASE.md`), so the right should be there. One line that only reads proves it, and I would have it read before the push: `select has_table_privilege('service_role', 'public.gifts', 'UPDATE');` must say true. If it said false, no gift could be opened.

## For the checker

1. **Your trials watch for `upsert_entitlement` and `claim_gift`, which opening a gift no longer calls.** So `crossing`, `keeps`, `opened-and-written`, `more`, `ways` and `card` would slow or fail a step that is not there, and pass for nothing. `gift-door-trials.patch`, beside this file, gives them the right step by the tree they run on, and leaves them as they are on a tree without this patch. I have not touched your files: lay it on if you agree.
2. `gift-door.mjs`, beside this file, is my own trial on your bench, and needs that patch: copy it into `../gift/check/`, then `node run.mjs <the tree> gift-door`. It asks one thing: whatever crosses, the row must end as one of the two orders leaves it when nothing crosses.
3. `every-order.test.ts.txt`, beside this file, is the model (a text file here, or the type check would read it). Copy it to the tree's `lib/gifts/__tests__/every-order.test.ts`, then `FAILS=3 npx vitest run lib/gifts/__tests__/every-order.test.ts`. It takes forty seconds.
4. Where I would push hardest: `mayBeThere`, when an answer is lost and something else lands in the same moment; and whether the model's own list of right ends (`once`, `wiped`, `said`) is too kind anywhere.
