# The plan for when the Claude plan is upgraded

Talked through with him on 2026-12-23 in the overseer's chat, planning only. His word on it: "These are perfect ... save all this. This is all good. We will talk on that later." Nothing here has started, and each step still waits for his go. The live figures behind it (members, the bank, cancellations) went to him in the chat and are kept out of this file, since the repository is public; `node scripts/owner-report.mjs` gives them fresh. The goal it serves: `docs/plans/goal-5k.md`.

## What was found

- **The founding membership is built and switched off.** Plus for life, $249 for the first 20 people, then $299 (`lib/premium/lifetime.ts`). Its SQL is on main; `https://purifyapp.net/api/plus-life` answered `"open": false` on 2026-12-23, so the pricing page does not show it. The switch is `PLUS_LIFETIME_OPEN=1` on Render, his alone; the other switches are in `docs/plans/v2.0/founding-lifetime.md`.
- **The gift of a year is on sale** at $59.99 (`/gift/card`).
- **2.1 cannot go to the stores yet:** it needs 2 new chants and 2 new prayers (`docs/plans/v2.1/build-115.md`). Its saints and history stories are done.

## Before the upgrade (his part, no Claude credits)

1. Check whether Stripe has verified the company's account (still pending in the log of 2026-12-17).
2. Pick two chant recordings.
3. Try test build 115: yes or no on the Arrange list with names only, and on "Saved" on the prayer pages.
4. Copy the two SHA-256 codes from Play Console (App integrity, App signing).

## After the upgrade, in this order

1. **Open the founding membership**, once the company's Stripe account takes the money: check the terms' words, make one real test purchase, then send readers one short letter with one button.
2. **The gift for 7 January** (Old Calendar Christmas), if the upgrade comes in time.
3. **Find out why members cancel**, before building anything to stop it.
4. **Finish and release 2.1**, naming any founding places left when it goes out.
5. **Redesigns and new ideas wait** until 2.1 is out.

## Making the credits last

- One chat works at a time, from a brief written beforehand.
- One website update a day.
- Fewer test builds, since each needs the whole gate.

## The risk, named to him

If the founding places do not sell, the goal is not reached by 28 February. The advice given: move the date before discounting, because cheap offers cost the brand more than a later date.
