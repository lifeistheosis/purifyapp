# The front page, checked by someone who built none of it

**May it go live: not yet. The word is no for the tree `7a09f2496fbb29f530d8e7a3c3d966902e100212`, because of one broken button on the first screen (fault 1).**

Unfinished: saved early, at 07:09 UTC on December 27, 2026, while the check goes on. Points without a word below are not looked at yet.

I made that tree myself with `scripts/overseer/round.mjs`, and it came out the same to the letter. At 07:09 UTC the round had become `71f1c296f94880256c42193ad364767aad619944`: 28 files of round 2 differ (billing, a reader's name, the shop's reviews), and none of the front page's.

## Faults, worst first

### 1. The round arrow under the opening does nothing (tablet and computer)

- **Where:** `components/marketing/front/OpeningArrow.tsx`, line 31. It looks for an element named `path-pray`. The prayer rope that bore that name is gone, and the first piece is named `path-apostles` now.
- **What happens:** pressed with the mouse, or with Enter from the keyboard, the page stays where it is. At 1440 x 900 and at 820 x 1180, both ways: scroll 0 before, 0 after.
- **What should:** it brings the first piece, "Where did the Church of the Apostles go?". Today's live page has an arrow in the same place, and it works.
- **See it again:** open the front page at 1440 x 900 and click the round arrow at the foot of the picture.
- **No test holds it.** All tests pass with the arrow dead.

### 2. In Greek the verse over the door has the number of another verse

- **Where:** `lib/marketing/frontPath.ts`, `PATH_COME.said`, which names Arabic alone.
- **What happens:** the Greek page says "Έρχεσθε και ίδετε." and "Κατά Ιωάννην 1:39". In the Patriarchal text, which is the Greek Bible of this site (`public/bibles/grc-lxx-patriarchal/john.json`), those words are verse 40, and verse 39 is "They said to him, Rabbi, where do you stay?".
- **What should:** 1:40 in Greek, the way Arabic already has its own 1:46.
- **See it again:** the front page with the cookie `purify_locale=el`, at its end. The page's own test knows of it: it lets Greek alone be one verse off.
