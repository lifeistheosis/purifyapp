# Round 1, live

**Live since December 27, 2026, 04:36 UTC:** `46d83cb2c` on `main`, tree `f1b47061293ce29369e2e637237790f0651265d3`, the tree both checkers said yes to. Ven's word, typed in the Overseer's chat at 04:23 UTC: "put it live and keep going".

**The way back:** `node scripts/release.mjs back`, or the commit before it, `5002467f2`.

## What it holds

- The new profile, on a phone and a computer (`profile/`), with the lilies' old drawing until a priest has read their source.
- The shop's front page, with the new card in every list (`shop-front/`).
- A Pro that was given beside a Plus that is paid for (F-58, `pro-beside-plus/`).

## What was seen after the push

| Asked | Found |
|---|---|
| The version on the page | The pushed commit, at 04:35:48 UTC |
| `live-look.mjs` | 20 addresses answer, a page that is not there says so, 23 screens on a phone, a tablet and a computer, nothing thrown |
| The shop by eye, from top to foot | Right on 390 and on 1440 wide. Its 50 links all open |
| What the two apps ask (`apps-answers.mjs`) | 57 answers, not one changed |
| `release.mjs live`, `probe-live.mjs`, `search-engine-walk.mjs` | All pass |

## Not seen

- **The profile with a real account.** The page asks for a sign-in, and no account is used from here. Its checker walked the same tree, built, with made-up readers. Ven looks at his own: `https://purifyapp.net/account/profile`.
- A real renewal of a member who was given Pro. In the audit log, a line `plus.charge_not_checked` means that a RevenueCat key is missing on Render, or that it did not answer.
- A real phone, Safari, Firefox, a purchase.

## Open since before it

The bracelet's picture is the black one, and the first type in the cart is still the silver one (`is_default`). Ven saves it once in the admin, Shop.
