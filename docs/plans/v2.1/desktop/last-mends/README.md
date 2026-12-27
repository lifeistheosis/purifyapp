# 2.1's last move, for the website's round 2

`last-mends.round.patch` is laid on round 2 as it stands (tree `5a87742f`, last in the list: `heritage-list.patch`). It is the whole of 2.1's last move, in one:

1. Our own picture (`/art/plus.webp`) on the window that offers Plus, and the journal's covers there with no work from Greece or Italy (`../plus-picture/`).
2. A tab's title is never cut: the flame steps aside on Bible and Prayers (`../larger-letters/title-360/`).
3. The patron saint's name on Profile breaks between words only; the words on the saint's band and History's end where the shade is solid; "Feast day" over a feast.
4. Back finds the prayer book's chapter, and "Every day of the plan", open.
5. The streak no longer falls at a sign-in: the days kept without an account go up first (`lib/prayers/sync.ts`).
6. A member with no signal keeps Plus: "could not ask" is not "no" (`lib/entitlements/`). "{}" at a sign-in when the server is down is now a sentence.
7. The buttons after a checkout and on the shop's support page, the Plus chip on a gathering, the gift page's pen, a gift not found.

It differs from the apps' commit in one test: "follows a phone's letters there and back" is left out, since round 2 has no `sayPhoneLetters()`.

**`after.round.patch`** goes on after it: what the two checkers found, December 27.

- "Sync now" on the Data page keeps no time when nothing was sent, and a server's 500 or 429 is not a "no" to a member. The same lines as in the apps' commit `b52827f4b`.
- The website alone: the streak no longer falls at a sign-in that comes back as a new page (Google, Apple, a link in an email). The device notes which account has its days (`purify.accounts.daysSentTo`); one that has not gets them before the streak is asked for. Every reader signed in today sends their days once more at their next visit: they are the same days, so nothing changes for them.

**`sent-only-if-taken.round.patch`** goes on after that, with the website's next push. It need not hold this one: no reader loses a day either way.

- The device notes that an account has its days only when the server took them, so after a sending that failed the next page sends them first again. Tried on the built site with the first sending refused: the number falls on that page, as before, and is right from the next page's first moment.
- The test of "Sync now" (`syncNow.test.ts`), which was left out of `after.round.patch`, and two breaks no test noticed. The apps need none of this.
