# The admin's Email page (2026-12-08)

His word, 2026-12-08: "So the email system, I don't really see an email system. I see the drop kit, but the
drop kit should be separate than the release of the emails. And also it says read the draft of the emails,
and it's just like a bunch of text. It's not like the design we have. So can you revamp like the specific
release email so it just shows image rather than like text? And I guess make it changeable, I guess, if needed."

## What changed

1. **Email is its own page** in the rail, under Tools, after Releases (`lib/admin/pages.ts`, tab `email`,
   `components/admin/tabs/EmailTab.tsx`). Everything about email lives there: send an email, what is going
   out, the month's count, the daily account email, the samples, the terms notice, who was written to.
   Releases keeps the drop kit, the notes and the push; its release email row now says only where to send
   it from, with **Open in Email**.
2. **The draft is the design, not text.** The page opens on the release email, drawn exactly as a reader
   gets it: the campaign route now also answers the email's HTML from `renderMarketing`, the same builder
   the send uses (`app/api/admin/email/campaign/route.ts`), shown in a sandboxed frame that fits its height
   (`components/admin/email/CampaignCard.tsx`, `EmailFrame`). The plain-text copy is folded under it.
3. **The words are his to change.** "Change the words" opens the opening line, each point's name and words,
   and the closing line, each field showing its words whole. The pictures and the order of the points stay
   the code's. Saved as one row of `site_settings` (`release_email_words`), laid over the code's words when
   the email is drafted (`lib/email/releaseWords.ts`, `lib/email/campaignDrafts.ts`), so the preview, the
   test to himself and the send are one email. "Back to the original words" removes the row. Words saved for
   one release never reach another's email. Words that break the email rules (an em dash, an exclamation
   mark, the clock, praise) are refused at the save, by the same check the send runs
   (`app/api/admin/email/release-words/route.ts`).

No migration: `site_settings` already exists and is written with the service role.

## Checks

- `checkMock` on the page at phone size, admin Dark palette, with the email open and its words being
  changed: 0 failures. It found four fields under 44px on a touch screen and the search field's icon set
  on the left; those were fixed (`components/admin/primitives.tsx` SearchInput: 44px on touch, start and
  end sides, the house `Close` icon in place of a typed ✕; `SendOrderControls.tsx`).
- On a computer the buttons are the admin's mouse size (34px, `pointer-fine`), as everywhere in the panel.
- `lib/email/__tests__/releaseWords.test.ts`: the code's words open the editor and pass the rules; his words
  lay over the email point by point and keep its pictures; another release's words are ignored; empty,
  over-long, em-dashed and exclaimed words are refused.
- `lib/admin/__tests__/pages.test.ts`, `rail.test.ts`: Email is a page of its own, after Releases.
- The Releases preview (`/admin/releases-preview#tab=email`) gives the page its month's count in the
  current shape (`lib/admin/releasesPreview.ts`, `SAMPLE_BUDGET`); the old stand-in crashed the count card.

## Pictures

`1-phone.jpg` (the page on a phone, opening on the release email), `2-computer.jpg` (the rail with Email
as its own page), `3-change-the-words.jpg` (the words open to change). Drawn on the dev server with the
2.0 email from the gallery builder; the email's site name is shown as the live site gives it.

## One tap from Releases (2026-12-08)

His word: "Make the emails in the drop kit one tap send so I could just easily send it out to everyone."

- **The release email** has **Send** on its own row in Releases (Store day). One tap opens a sheet with the
  subject, the email as readers get it, and **Send to N readers**: that tap sends it. The one look is kept on
  purpose, because a send to every reader cannot be unsent. The row then ticks itself and, opened, says how
  many had it at once and how many go by themselves on the hour. It is the Email page's own send
  (`components/admin/email/draft.ts`): the same draft, the same blockers (already sent, going out, words
  that fail the rules, no postal address, nobody to send to), the same route, oldest accounts first and no
  daily cap. A draft that cannot go shows no button, and the opened row says why. Reading and changing the
  words stay on the Email page (Open in Email).
- **The personal letter** has **Open in mail**: one tap opens his own mail app with its subject and words
  in; he adds who it is for and sends. It cannot go "to everyone" from Purify: everyone with an account gets
  the release email, and the letter is his own, from his own address, to people outside that list.
- **The admin's pop-up close button** (`components/admin/primitives.tsx`, Modal) is a finger's size on a
  touch screen with the house's Close mark, and says "Esc" only where there is a keyboard: checkMock found
  it 39px wide with a keyboard hint on a phone.

Checks: `checkMock` on the Store day list and on the open sheet at phone size, admin Dark palette: 0
failures each. In the Releases preview the last tap is refused in the browser ("This is the preview: it
sends and stores nothing."), so the button is wired to the real send and the preview stays safe.
Typecheck, eslint and the unit suite pass. Picture: `4-one-tap-send.jpg` (the reader count, 1,240, is the
preview's sample; the live page counts the real accounts).
