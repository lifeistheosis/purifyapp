# A gift that is opened never writes over what a store has just written

**State: not to be laid on yet, December 27, 2026, 09:15 UTC. The checker's own trial found a hole in it, below, under "Open". It goes to the gift's checker, who found the fault, once that is mended and every trial is through.** Finding F-66. One patch for the website's server alone. No SQL, no new word for a reader, and the route answers as before. Nothing of production was read or called: every member is made up.

- **What a member would have seen:** they have just paid for Pro, and open a gift of Plus in the same moment. The gift opens, and the Pro they paid for is gone until it renews, on a yearly plan most of a year.
- **What they see now:** both. The gift's days begin where what they paid for ends.
- **Before the push it wants Edgar's typed yes,** as F-60 and F-61 do. There is nothing in it for him to look at.

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/pro-beside-plus/gift-door.patch`. **It needs three patches under it, in this order:** `../gift/gift.patch` (it changes the same route), `after-check.patch` (F-60, which brings the way to write) and `longer-plus.patch` (F-61, which lets that way look at the row first). So it goes up with the gift or after it, never before.

## Open

**Two taps on one gift, on two devices, where each one's first try to mark the gift fails: its days can count twice** (192 in place of 102, once in the 168 double taps of `../gift/check/crossing.mjs`). One tap's second try marks it. The other's second try then finds it marked, takes that for its own lost answer, and writes the days too. The code before wrote one fixed date from both, so twice added nothing; this patch works the days out on the row as it stands. The mend: a tap knows its own mark, so only the tap that marked the gift writes its days.

## The fault

Opening a gift read their row at the start, worked the days out, marked the gift, and at the end wrote the whole row back. What a store had written in between was gone. The checker saw it for a Pro just bought. The same moment had more victims:

| In the moment a gift is opened | Before | Now |
|---|---|---|
| Pro is bought, and the gift is of Plus | The Pro is off the row | Both stand |
| A plan of the gift's own kind is bought or renewed | It is cut to the day the gift had worked out before | The gift's days go on top of it |
| Their plan is refunded | The refunded days come back, with the gift's on top | The gift's days alone |
| Another gift of theirs is opened | One of the two is lost | Both count |

## The mend

**A gift writes its own days, and nothing else, on the row as it stands at that moment** (`app/api/gifts/claim/route.ts`, `lib/gifts/grant.ts`).

- `writeGrant` hands it the row, the days are worked out on that, and they are written only while neither day there has moved since. If one has, it looks again. For this the write now watches the day of Pro too, not the day of Plus alone, which makes the store's own words stricter as well.
- A gift of Plus writes the day and the source of Plus. It has no word on Pro, nor on the supporter's mark. A gift of Pro writes both days, each only where it is the later one.
- **Never twice.** That rule of F-54's mend stays. When an answer is lost, the days may be on the row already: then their dates stand, and writing them once more adds nothing. They are worked out again only where they surely are not there: an earlier day stands in their place, or a store is named over a gift of Plus, since every word of a store writes over one (`mayBeThere`).
- What the route answers is the day that stands on the row, in the spelling it had. The box shows it. The apps in the stores read only whether it went well.

## What stays as it was

- **A store that speaks after the gift is opened writes over its days.** That is F-53, and has its own plan (`../gift-days/`).
- Marking a gift and writing its days are still two steps, so a server that stops between them loses it, as `../gift/check.md` says.
- **In doubt, and with two gifts of one length opened in the same second,** the second of them is taken for the first one's lost answer. It takes a lost answer too, and I found no way to tell them apart without a new column.
- **Plus given by hand from his panel still writes the whole row** (F-68). After this patch it is the last door that does, but for `scripts/grandfather-plus.mjs`, which is run by hand.

## Proof

Not finished yet. So far: 35 of 35 guards broken once turn a test red, and the tests of `lib/gifts` pass. The trials on the made-up house, the whole suite, the types and the website's build come next, and stand here when they are through.

## For the checker

1. **Your trials watch for `upsert_entitlement`, which opening a gift no longer calls.** So `crossing`, `keeps`, `opened-and-written`, `more` and `ways` would slow or fail a step that is not there, and pass for nothing. `gift-door-trials.patch`, beside this file, gives them the right one by the tree they run on. I have not touched your files: lay it on if you agree.
2. `gift-door.mjs`, beside this file, is my own trial on your bench: copy it into `../gift/check/`, then `node run.mjs <the tree> gift-door`. It asks one thing: whatever crosses, the row must end as one of the two orders leaves it when nothing crosses.
3. Where I would push hardest: `mayBeThere`, when an answer is lost and something else lands in the same moment; and two taps with two gifts at once.
