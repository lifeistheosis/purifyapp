# The release email's link tag, tested end to end (2026-12-19)

His ask (`docs/overseer-log.md`, 19:42, "yes to both"): 2.0's release email went to every reader who takes them in its first week
(8 to 14 Dec) and only 3 visits carried its tag (`purify-link://email-release-2.0` in `analytics_sessions.referrer`).
Is the tag lost on the way, or was the email not opened or clicked? Report what is broken and the fix before the next
release email.

## What was tested

1. **The links as sent.** `links.mts` builds the email with the sample tool's own builder (`lib/email/samples.ts`)
   and tags it as the send does (`lib/email/linkTag.ts`, tag `email-release-2.0`). It has two links to the site, both
   tagged: the button, `https://purifyapp.net/whats-new?via=email-release-2.0`, and the name at the top,
   `https://purifyapp.net/?via=email-release-2.0`. The unsubscribe link is left untagged, as it should be. The ten
   pictures and the points link nowhere.
2. **Redirects.** Both answer 200 on the live site with no redirect, so nothing on our side drops the tag.
3. **The apps.** Neither app takes these links. The Android app claims only `/gift`
   (`android/app/src/main/AndroidManifest.xml`), and that claim is not proved anyway: `assetlinks.json` names only
   the admin app (`net.purifyapp.admin`), not the reader app (`net.purifyapp.purify`). The iPhone app claims no links
   (no Associated Domains; `/.well-known/apple-app-site-association` is a 404). So a tap always opens a browser.
4. **The visit.** `follow.mjs` opens both links on the live site as an iPhone and as an Android phone, touches the
   page once, and reads what the page sends to `/api/track` (answered in the test, so no visit is recorded). All four
   sent the page view with `tag: email-release-2.0`, and took the tag off the address. The tag wins over any referrer
   (`lib/analytics/sessionStart.ts`).
5. **Gmail's clipping.** The email is 19 KB, far under the 102 KB at which Gmail hides the rest, and the button is
   near its top.

## What the week's numbers say

The website's What's New had 19 visits in that week (6 the week before), and the website's visits rose only from
609 to 645. Many tag-less clicks from the email would have shown there; they did not. What's New inside the apps
rose from 28 to 66, which fits readers reading the email and opening their app, a visit no link can tag.

## What is broken

Not the tag: a click that reaches the site in a browser keeps it. What is missing is any count of opens and clicks:

- A tap is counted only once the reader touches the website's page; one who looks and leaves is not.
- A reader with the app is sent to the website, not the app. Most of them will open the app themselves, and that is
  not counted as the email's.
- No open or click figures are kept anywhere we know of. Resend keeps them only if its open and click tracking are
  on for purifyapp.net (Resend, Domains), and nothing in the repository says they are. The privacy page names the
  link tag and nothing else for emails.

## The fix, for his yes (none built)

1. **Count every tap ourselves** (recommended first; a small change, safe). The email's site links go through a short
   counting address on purifyapp.net that adds one to a count for that email and that link (never who tapped), then
   sends the reader on to the page with the tag, as now. Taps are counted the moment they happen, from any mail app,
   whether the page is touched or not, and each email's card in the admin shows them. It needs a new table (SQL for
   his yes), one sentence on the privacy page (his yes), and a guard so the address only ever sends to our own pages.
2. **Open What's New in the app for readers who have it** (a medium change, some risk; ships with a store build).
   Android: the reader app in `assetlinks.json` with its Play app signing fingerprint (from Play Console, App
   integrity; `/gift` waits on the same step) and `/whats-new` in its link claim. iPhone: the Universal Links file
   and Associated Domains. The app keeps the tag when it opens the page, so its visit counts as the email's. The
   risk: a claim too wide would open the app for every link to the site.
3. Not advised: Resend's own open and click tracking. Its redirect and pixel are a third party's, Apple Mail opens
   every email on its own (opens read high), the privacy page would change, and its redirect stops a link opening the
   app.

A small extra, a design for his yes: each point's picture could link to its own page (tagged), so a reader has more
than one thing to tap.

## What he can check (a minute each)

- **Resend**: Domains, purifyapp.net: are open and click tracking on? If on, the Emails list has the 2.0 release
  emails' opens and clicks, to set against the 3 tagged visits.
- **A sample**: the admin's Email, Samples, sent to his own address (it sends every email). On his phone, press and
  hold the release sample's button: an address starting `https://purifyapp.net/whats-new?via=` means no click
  wrapper. A sample's links carry the samples' own tag (`email-email-sample`), not the release's.

## The scripts

    # the links as sent (lib/email/samples.ts imports server-only, so a stub stands in for it)
    mkdir -p /tmp/stubs/server-only && echo '{"name":"server-only","main":"index.js"}' > /tmp/stubs/server-only/package.json && : > /tmp/stubs/server-only/index.js
    NODE_PATH=/tmp/stubs NEXT_PUBLIC_SITE_URL=https://purifyapp.net npx tsx docs/plans/v2.1/release-email-tag/links.mts

    # the live site as two phones (nothing is recorded)
    node docs/plans/v2.1/release-email-tag/follow.mjs

## Building it (his yes, 2026-12-19 19:56: "yes to counting taps and opening the app")

Counting per email and per link only, never per reader; Resend's own tracking stays off. On the branch, not live:

- **The count**: `supabase/migrations/20261219195844_link_taps.sql` (a table of counts per email tag, page and UTC day, and one function that adds one; no
  reader in it). **Its SQL waits for his yes.**
- **The tap**: the tracker posts it the moment a page opens with an email's tag on its address, before the wait for
  input that a visit has (`components/analytics/AnalyticsTracker.tsx`, `lib/analytics/taps.ts`), to
  `/api/track/tap` (`/api/track`'s guards: the apps' origins, automation dropped, at most thirty an hour from one
  address). An email's links only; a post's tag (`?via=tiktok-bio`) stays a visit's source.
- **The admin**: Mailings gets a Taps column and, under each email, its links' taps
  (`img/1-mailings-phone.jpg`, `img/2-mailings-computer.jpg`; made-up figures). Blank, not 0, for an email sent
  before the counter or for two letters that share one tag. With it, the row's line no longer says "who opened it"
  (nothing counts opens), the card's empty cells lose their dashes, and the admin's tables and tags are set by start
  and end so they mirror in Arabic. Drawn by `draw.mjs` here; checkMock passes on a phone, and on a computer all but
  the admin's mouse-sized controls, its standard.
- **The privacy page**, drafted for his yes (legal is his), a paragraph after the list in "What we record":
  - English: "When you open a link from one of our emails, we also add one to a count for that email and the page
    the link opened, for that day. It counts taps, not people: nothing about you, your account, your device or your
    visit is kept with it, and it is never joined to the session above."
  - German: "Wenn du einen Verweis aus einer unserer E-Mails öffnest, zählen wir außerdem für diese E-Mail und die
    Seite, die der Verweis geöffnet hat, an diesem Tag eins dazu. Gezählt werden Aufrufe, nicht Menschen: Nichts über
    dich, dein Konto, dein Gerät oder deinen Besuch wird dazu behalten, und die Zählung wird nie mit der Sitzung oben
    verbunden."
- **The link form**, agreed with the Updates chat (its answer, 2026-12-19 20:55): an email's link to a page the app
  shows (What's New and the home page, `APP_GO_PAGES` in `lib/links/go.ts`) is `https://purifyapp.net/go/<page>?via=<tag>`;
  any other link stays plain, so nobody is sent into the app only to be sent out again. The website sends `/go/<page>`
  on to `/<page>?via=<tag>` (`app/go`, a 302; through the dev server: one hop, two for the home page's slash, and
  anything odd lands on our own site). From 2.1 the apps claim `/go/` (the Updates chat's part: Android's
  `pathPrefix`, and the iPhone's Universal Links once he turns on Associated Domains) and open the page with the tag
  kept (`goLinkTarget` in `lib/native/appLinks.ts`, `components/native/ShortcutListener.tsx`), or the website in the
  browser for a page the app does not show. Store builds before 2.1 claim no `/go/` address, so for them it is the
  website's redirect. To walk on a phone with the 2.1 build: a `/go/` link opens What's New in the app, and its tap
  is counted.

Nothing here goes live until his yes to the SQL and the privacy words; the two go up in the same push.
