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
