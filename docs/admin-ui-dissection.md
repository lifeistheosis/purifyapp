# Admin panel UI dissection

Written 2026-09-12, to sit beside the desktop UI Dissection on the tldraw
board. Same method: enumerate the surface, annotate it with the board's own
Footnotes Color Key (Bug Fixes red, New Additions green, UI Change blue).

**No screenshots, and that is deliberate.** The desktop dissection could use
screenshots because those pages are public. Admin pages are not. Every
worthwhile admin screenshot would carry real revenue figures, real customer
emails and real shipping addresses, and the tldraw board is on a public share
link. So this dissection is drawn from the code: structure, not contents.
That is the "sensitive info drawn out" requirement, satisfied by never
capturing it in the first place.

## The surface

One route, `/admin`, rendering 26 tabs behind a rail, plus seven sibling
routes.

**Ops mode, 23 tabs:** Summary, Traffic, Growth, Goals, Calendar, Revenue,
Orders, Subscriptions, Costs, Content, Patch notes, Catechism, Library files,
Shop, EIKON Box, Sourcing, Community, Verification, Messages, Users, Push,
Services, Audit log.

**Owner mode, 3 tabs, gated:** Where we are, Projection, Markets.

**Sibling routes:** `/admin/shop`, `/admin/shop/new`, `/admin/shop/[id]`,
`/admin/support`, `/admin/styleguide`, `/admin/charts-preview`,
`/admin/shell-preview`.

Behind them, 55 admin API routes plus `owner/actuals`.

The owner gate is correctly built. `lib/admin/tabs.ts` says so in its own
header: `resolveTab` decides what the rail offers and is presentation only.
The real gate is the 403 in `app/api/owner/actuals/route.ts` and the
fetch-then-import in `OwnerSection.tsx`. Flipping `isOwner` in devtools gets
you an extra nav item and nothing behind it. That is the right shape and it
should not be changed.

## Streamer mode, and where it actually stopped

> **CORRECTION, 2026-09-13.** The first version of this section, written
> 2026-09-12, reported that EIKON Box addresses (F-A1) and Users and
> Verification emails (F-A2) were exposed under streamer mode. **Both were
> wrong.** They came from counting the word "streamer" in each tab, but streamer
> mode is not wired that way. It is one CSS class, `.adm-sensitive`, applied by
> the `Sensitive` and `Email` components and by `Odometer` for any text carrying
> a currency mark. `EikonBoxTab` wraps every name, email and address in those
> components, and so do Users and Verification. Nothing was leaking there. The
> original table and findings are withdrawn rather than edited in place, so the
> mistake stays visible.

`lib/admin/streamer.ts` is the redaction primitive. Its own docstring: "Hides
the figures an audience should not have: money and addresses." It sets
`data-adm-streamer` on `<html>`, one rule in `app/admin/admin-theme.css` blurs
everything marked `.adm-sensitive`, and the toggle goes amber when on.

Coverage of TEXT is good, and mostly automatic. Money written through
`Odometer` masks itself by its currency mark. Emails and addresses go through
`Email` and `Sensitive`.

What the class could not reach was anything DRAWN rather than written, and
anything written outside those components. The owner found the first one on a
live stream on 2026-09-13: the revenue figure was blurred and its chart was not.
A sweep of every chart in the panel found the rest.

### F-A1 (replaces the withdrawn one). Revenue shapes were drawn in full under streamer mode

Red. Fixed 2026-09-13 on release/v1.4.

- `KpiTile` masked its value but not its sparkline or its delta, so "Shop
  revenue 90d" and "MRR" on the Summary page showed every spike and the
  percentage change beside a blurred number.
- `StatList`, the phone layout of the same tiles, had the same gap.
- The Summary page's "Net revenue, last 30 days" chart had no `sensitive` flag
  on desktop and no mask at all in its phone disclosure. Its axis is dollars.
- Two amounts on the Revenue tab were written inside a sentence, never reached
  `Odometer`, and printed in plain text.

Verified on `/admin/shell-preview` with streamer mode on: the sparkline boxes of
exactly the two money tiles compute `filter: blur(9px)`, and the visitor,
user and subscriber-count tiles stay readable.

### F-A2 (replaces the withdrawn one). Drawn values have to opt in, and the misses are silent

Blue, a design note. Text masks itself by what it is. A chart cannot, so every
chart of money needs a `sensitive` prop, and forgetting one fails silently. That
is how the Summary revenue chart was missed while the Revenue tab's charts were
marked.

### F-A3. There is no test that streamer mode hides anything

Green, a missing addition. `lib/admin/tabs.ts` makes the argument itself: a
decision that can only be exercised by rendering a client component with
twenty-three tab imports behind it does not get tested. A test that renders the
money charts with streamer on and asserts `.adm-sensitive` on their frames would
have caught F-A1.

## Other observations

**Growth and the CSV goals are gone.** Removed 2026-09-13 at the owner's
instruction. See the header of `components/admin/tabs/GoalsTab.tsx`.

**The rail is grouped on release/v1.4.** An earlier version of this note said
the rail was 26 flat tabs. That describes production on `main`. This branch
already groups it into Overview, Growth, Revenue, Content, Community and System.

**Three preview routes ship in the admin tree.** `styleguide`,
`charts-preview` and `shell-preview`. In production all three render for an
admin and 404 for everyone else. In development `shell-preview` and
`charts-preview` render for anyone, which is their purpose, while `styleguide`
still 404s without an admin session. They are developer surfaces behind the
same gate as customer data.

**`larp.ts` was checked and is fine.** It inflates reads for design testing,
announces itself on screen, and `installLarpWriteGuard` holds the panel read
only while it is on.

## Suggested fix order

1. ~~F-A1~~ Done on release/v1.4.
2. F-A3. Add the streamer test, so the next chart cannot regress it.
3. F-A2. Consider making `ChartFrame` sensitive by default for charts whose
   series are money, once the test exists to prove the inversion works.
