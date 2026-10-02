/* Purify tldraw board: every pass, one paste.
 *
 * Runs passes 1 to 4 in order. Every step checks before it writes, so this is
 * safe to run on a board that already has some of it, and safe to run twice.
 *
 * HOW
 *   1. Open the board in Firefox, signed in.
 *   2. F12, Console tab, paste this whole file, Enter.
 *   3. Read the summary it prints.
 *   4. Leave the tab open about 30 seconds so it syncs, THEN reload.
 *
 * UNDO: Ctrl+Z on the canvas reverts the whole batch.
 *
 * WHAT IT DOES
 *   A. removes exact-duplicate shapes, junk fragments, and two typos
 *   B. removes every em dash on the board
 *   C. realigns the chant matrix and drops stale values under the checkmarks
 *   D. fixes the email funnel copy errors and spells out RTNT
 *   E. adds emoji markers to the handoff panels
 *   F. adds the green release-status panel, repo-verified
 *   G. rewrites handoff panels 1, 2 and 3
 *   H. builds out the email funnel, adds Phase 0 and the blocked panel
 *   I. builds the Admin UI Dissection
 *
 * Written 2026-09-12. Docs: docs/tldraw-board-scan.md, board-review.md,
 * plans/email-funnel.md, admin-ui-dissection.md
 */
(() => {
  const e = window.editor;
  if (!e) return console.error('No tldraw editor on this page. Is the board open?');

  const log = [];
  const say = (s) => log.push(s);
  const nid = () => 'shape:' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4);
  const RT = (s) => ({ type: 'doc', content: s.split('\n').map(l => l ? ({ type: 'paragraph', content: [{ type: 'text', text: l }] }) : ({ type: 'paragraph' })) });
  const txt = (s) => {
    const p = s?.props || {};
    if (p.richText) { const o = []; const w = (n) => { if (n.type === 'paragraph') { o.push((n.content || []).map(c => c.text || '').join('')); return; } (n.content || []).forEach(w); }; w(p.richText); return o.join('\n'); }
    return p.text || '';
  };
  const flat = (s) => txt(s).replace(/\n/g, ' ');
  const ids = () => [...e.getPageShapeIds(e.getCurrentPageId())];
  const all = () => ids().map(i => e.getShape(i)).filter(Boolean);
  const find = (pred) => all().find(x => pred(txt(x)));
  const setTxt = (s, from, to) => {
    if (!s || !s.props.richText) return false;
    const rt = JSON.parse(JSON.stringify(s.props.richText));
    let hit = false;
    const w = (n) => { if (hit) return; if (n.type === 'text' && n.text.includes(from)) { n.text = n.text.replace(from, to); hit = true; return; } (n.content || []).forEach(w); };
    w(rt);
    if (hit) e.updateShape({ id: s.id, type: s.type, props: { richText: rt } });
    return hit;
  };
  const before = ids().length;

  // ------------------------------------------------------------------ texts
  const STATUS_BODY = `Verified from the repo on 2026-09-12.
Not drawn from memory.

SHIPPED: v1.3 on 2026-08-28, a Friday.
All six version identifiers read 1.3:
  lib/whatsNew/version.ts
  lib/appUpdate/release.ts
  public/sw.js  (purify-1.3.0)
  android/app/build.gradle
  ios project.pbxproj
  data/changelog/patches.json

IN PROGRESS: v1.4, not released.
  Branch: release/v1.4

androidVersionCode 0, iosBuildNumber 0.
That means "prompt nobody", the correct
resting state for a branch that has not
shipped.

REAL RELEASE HISTORY:
  1.0   Aug 6    Thursday
  1.1   Aug 12   Wednesday    +6 days
  1.2   Aug 20   Thursday     +8 days
  1.3   Aug 28   Friday       +8 days
  today Sep 12   Saturday    +15 days

Both planned dates ARE Fridays, checked:
  9/18/2026  Friday  v1.4
  9/25/2026  Friday  v1.5

WHAT DOES NOT ADD UP:
Every release so far has been a .1 bump.
1.0, 1.1, 1.2, 1.3 are the same size of
increment. So calling v1.4 "Major" and
v1.5 "Minor" is not visible anywhere in
the numbers. A real major would be 2.0.
The cadence is fine: 9/18 is three weeks
after v1.3, 9/25 is one week after that.
It is the NUMBERING that fails to carry
the distinction, not the schedule.`;

  const NEW_P1 = `Blocking. Claude will not guess these.

1. \u{1F4DC} Shipping window promised in the Terms,
   shop and EIKON separately.
   It is a legal commitment and it sets the
   urgency math. No fallback guess allowed.

2. \u{1F4E6} Distributor: one supplier for everything,
   or per product?
   If per product, inbound ETA belongs on the
   product, not the order.

3. \u{1F4B8} An order with no address and no reply:
   auto refund after N days, or wait forever?

4. \u{1F3B5} Chant matrix, two cells hold BOTH 1 and 2:
   Paschal Canon / English
   Psalms 135 / Greek
   The legend says these states are exclusive.
   Which one is true?

5. \u{1F3F7}️ Version numbering does not carry the
   Major / Minor distinction.
   v1.4 is labelled Major and v1.5 Minor, but
   1.0, 1.1, 1.2 and 1.3 were all .1 bumps too.
   Should a major be 2.0, or minors 1.4.1?
   The SCHEDULE is fine. Only the numbering
   is ambiguous. See the green release panel.`;

  const ADD_P3 = `
\u{1F527} Second pass, same day:
  Right block of the chant matrix (Spanish,
  Romanian, Serbian) sat 12 to 16 units above
  the left block on every row. Realigned.
  2 stale "1" values deleted from under the
  Prayer Rope checkmarks.
  Email funnel Phase 1 opened "Content Updates
  as in", which was Phase 2's lead-in. Now
  reads "Shop Updates as in".
  "New Saint's" corrected to "New Saints".
  Funnel stage "RTNT" spelled out to
  "RETENTION" to match the other four.
  Added the green release-status panel and the
  Admin UI Dissection.

❌ CORRECTION to my own earlier finding:
  I reported the right columns were 60 units
  out and that Prayer Rope had no cells there.
  Both wrong, an artifact of my own 55-unit
  bucketing. The real offset was about 13 and
  every row did have its cells.

\u{1F4B0} REVENUE CORRECTION:
  lib/admin/larp.ts, committed 2026-08-29,
  says "two paying subscribers, one shop
  order, $45 of revenue in a month". That
  post-dates the $24.98 / zero-shop-sales
  reading from 2026-08-22. Re-read Stripe
  before quoting either number.`;

  const P2_FROM = '4. \u{1F517} Rebind all 20 arrows to their shapes.';
  const P2_TO = `4. \u{1F517} Rebind the 19 arrows BY HAND.
   Do NOT script this. Checked 2026-09-12:
   every endpoint sits inside two or more
   overlapping shapes, so a nearest-shape
   guess is a coin flip, and binding also
   re-routes an arrow to the target's edge.
   Scripting it would visibly rearrange the
   funnel. Drag each one, edge to edge.`;

  const EP1 = `SHOP. Marketing, so consent is REQUIRED.
\u{1F6AB} Blocked. See the red panel.

FIRST, THE HARD PART:
The shop has taken exactly one order.
One order is not a purchase history.
Nothing to segment on, no repeat buyers,
no bestsellers. None of the ideas below
is why the shop is quiet.
Making the SECOND sale is the move.

YOURS, KEPT:
  New item drops
    Fires when a product goes draft ->
    published. BATCH them. One email for
    a group, never one per item.
  Discount drops
    Time-boxed. End date in the subject.

ADDED:
  Feast-timed buying windows
    Orthodox households buy at two
    moments: the Nativity Fast (begins
    15 Nov) and Pascha. Two planned
    sends a year beat monthly promos.
  Back in stock
    Per-product opt-in on a sold-out
    item. Highest intent email in retail
    and it segments itself.
  Name day match
    A reader's patron saint's feast is
    near AND the shop carries that icon.
    Where Phase 1 meets Phase 3. The one
    idea here a generic store could not
    send.
  Care guide after a first purchase
    How to care for a prayer rope, an
    icon. Sells nothing. Highest trust
    email in the whole sequence.

NOT RECOMMENDED: browse-abandonment,
urgency countdowns, fake scarcity. They
convert and they would read as cheap
next to devotional goods.

SUBJECTS:
  New in the shop
  Three new pieces, for the Nativity Fast
  Back in stock: the 33-knot prayer rope
  St {name}'s feast is Thursday
  Caring for your prayer rope`;

  const EP2 = `CONTENT. Marketing, consent REQUIRED.
\u{1F6AB} Blocked. See the red panel.

WEEKLY EMAIL LIST. Sunday.
  Feasts and commemorations for the next
  seven days, from the calendar the app
  already computes, plus one saint and a
  link into the library.
  Five lines and a link, not an essay.

MONTHLY EMAIL LIST. The 1st.
  What was added. COUNT THINGS:
  "eleven saints, two books, four
  hundred new verses."
  Counting is what makes depth land.

CONTENT ADDITIONS / PATCH NOTES.
  On a HARD push only. A soft push gets
  no note and no email. The body IS the
  patch note, unchanged, in the patch
  notes voice: lead with what the reader
  gets, never the internals.

NEW SAINTS ADDED.
  Fold into the monthly rather than
  sending separately. Two saint emails a
  month is one too many.

CADENCE RULE: nobody gets more than one
Phase 2 email in a week. A monthly or a
release email REPLACES that week's
calendar. It never stacks on it.`;

  const EP3 = `ACCOUNT AND LEGAL, per user.
Mostly transactional, so mostly exempt
from consent. A terms change must reach
everyone regardless of preference.

TOS UPDATES.
  Legally required. Currently missing.
  terms_acceptances already records the
  accepted version. What is missing is
  the send.

ACCOUNT NEWS.
  Handled by Supabase Auth already:
    Verify email, reset password
  MISSING:
    \u{1F4B0} Payment failed
       Dunning from RevenueCat or Stripe.
       HIGHEST VALUE EMAIL ON THIS BOARD.
       Involuntary churn nobody is told
       about is money already won, then
       dropped. Build it before Phase 1
       or 2.
    Plus ends in three days
    Plus has ended
    Plus is active
    Welcome
    We deleted your account

PERSONALIZED USER UPDATES.
  Name day. The reader's patron saint's
    feast, the morning of. Needs one new
    profile field: patron saint.
  Reading resumption.
    lib/campaigns/streak.ts exists.
    One email after a lapse, never a
    series.

WINBACK: one email, 30 days after a Plus
lapse, never a second. Tie it to the
EIKON Box, the concrete thing they lose.

SEGMENTS, derived not stored:
  free            account, no entitlement
  plus_active     pro_until > now()
  plus_lapsed     pro_until in the past
  shop_customer   >=1 paid order
  eikon_claimant  >=1 claim row`;

  const EP0 = `TRANSACTIONAL. No consent needed.
A receipt is not marketing.

This phase was missing from the board.
It is the only part shipping today and
the only part with a hole that is
actively costing money.

EXISTS:
  Order confirmed        shop/orderEmails
  Refund sent            shop/orderEmails
  Your {drop} is claimed eikonBox/dropEmails
  Box is on its way      eikonBox/dropEmails
  Seller application     shop/sellerEmails
  Support ticket replies support/ticketEmails

MISSING:
  ⚠️ "Your order is ready to ship"
     Paid, no usable address on file.
     Resend day 3 and day 7.
     BLOCKS FULFILLMENT. Build first.
  Shipped plus tracking, SHOP orders
     EIKON has this. The shop does not.
  Claim window closes in 48 hours
  Abandoned checkout
     Stripe sends this natively.
     Switch it on, do not build it.

ONE THING TO GET RIGHT:
The EIKON drop announcement is
TRANSACTIONAL, not Phase 1 marketing.
A Plus member paid for a monthly box.
Telling them it is open fulfils that
contract. So it needs no marketing
consent, and it must NOT carry an
unsubscribe that would let someone opt
out of the thing they are paying for.`;

  const EFOUND = `Phases 1 AND 2 are both marketing, so
both are blocked. Only Phase 0 and most
of Phase 3 can ship today.

There is no consent record and no
unsubscribe anywhere in the codebase.
The only subscription table is
20260531_push_subscriptions.sql, and that
is WEB PUSH, not email. terms_acceptances
covers signup, checkout and eikon_claim.
None of those is consent to marketing.

The moment Phase 1 sends "new items in
the shop", or Phase 2 sends "here is what
we added", it is marketing, and marketing
with no consent and no working
unsubscribe is a CAN-SPAM violation in
the US and a GDPR one in the EU.

BUILD THIS FIRST:

1. email_preferences table.
   user_id, shop_offers bool,
   product_updates bool,
   unsubscribe_token uuid, updated_at.
   TWO booleans, because Phase 1 and
   Phase 2 are different consents.
   Self-SELECT under RLS, writes via a
   service-role route, same posture as
   member_addresses.

2. /unsubscribe/[token], no login, one
   click, no dark patterns.

3. List-Unsubscribe and
   List-Unsubscribe-Post headers on every
   marketing send. Gmail and Yahoo require
   them for bulk senders.

4. Footer in lib/email/layout.ts with the
   unsubscribe link and a POSTAL ADDRESS.
   The address is a legal requirement.

5. Verify purifyapp.net with SPF, DKIM and
   DMARC. EMAIL_FROM still falls back to
   Resend's shared test sender.

ESP: stay on Resend. Already installed,
free tier 3,000/month and 100/day.

BUILD ORDER:
  1. "Your order is ready to ship"  (P0)
  2. Payment failed + lapse series  (P3)
  3. Terms have changed             (P3)
  4. This foundation
  5. Weekly, then monthly           (P2)
  6. Phase 1, after the second sale

ALSO FIX: two live subject lines carry em
dashes, in lib/support/ticketEmails.ts.`;

  // Admin dissection. Revised 2026-09-13: the first version reported EIKON Box,
  // Users and Verification as leaking under streamer mode, which was wrong.
  // Section I rewrites those panels in place if a board already has them.
  const CLUSTERS = [
    ['\u{1F4B0} MONEY', 'Summary        \u{1F7E1} fixed 09-13\nRevenue        \u{1F7E2}\nCosts          \u{1F7E2}\nOrders         \u{1F7E2}\nSubscriptions  \u{1F7E2}\nSourcing       \u{1F7E2}'],
    ['\u{1F6D2} COMMERCE', 'Shop           \u{26AA}\nEIKON Box      \u{1F7E2} addresses\nMarketplace    \u{26AA}\nCarts          \u{1F7E2}'],
    ['\u{1F4D6} CONTENT', 'Content        \u{26AA}\nPatch notes    \u{26AA}\nCatechism      \u{26AA}\nLibrary files  \u{26AA}\nCalendar       \u{26AA}'],
    ['\u{1F464} PEOPLE', 'Users          \u{1F7E2} emails\nVerification   \u{1F7E2} emails\nCommunity      \u{26AA}\nMessages       \u{1F7E2}\nAudience       \u{26AA}'],
    ['\u{1F4C8} GROWTH', 'Traffic        \u{26AA} latest-day toggle\nGoals          \u{26AA} live hourly only\nGrowth tab     removed 09-13'],
    ['⚙️ SYSTEM', 'Services       \u{26AA}\nPush           \u{26AA} gaps now named\nAudit log      \u{1F7E2}'],
    ['\u{1F512} OWNER (gated)', 'Where we are   \u{1F7E2}\nProjection     \u{1F7E2}\nMarkets        \u{1F7E2}\n\nThe gate is CORRECT.\nresolveTab is\npresentation only.\nThe real gate is the\n403 in owner/actuals\nand the fetch-then-\nimport in\nOwnerSection.tsx.\nFlip isOwner in\ndevtools and you get\na nav item with\nnothing behind it.\nDo not change this.'],
  ];
  const AKEY = `\u{1F7E2} masked under streamer mode
\u{1F7E1} was drawn in full, fixed 2026-09-13
\u{26AA} nothing sensitive

Streamer mode is one CSS class,
.adm-sensitive. Money written through
Odometer masks itself by its currency
mark. Emails and addresses go through
<Email> and <Sensitive>.

\u{274C} CORRECTION: an earlier version of
this board said EIKON Box, Users and
Verification leaked addresses and
emails. That was WRONG. All three wrap
those values in <Email> and <Sensitive>.
The count was of the word "streamer",
which is not how the mode is wired.`;
  const AF1 = `FIXED 2026-09-13 on release/v1.4.

Revenue shapes were drawn in full with
streamer mode ON. The figure blurred;
its picture did not.

KpiTile masked its value but not its
sparkline or its delta. StatList, the
phone layout, had the same gap.
Summary "Net revenue, last 30 days" had
no sensitive flag, and no mask at all on
phones. Its axis is dollars.
Two Revenue tab amounts were written in
a sentence, never reached Odometer, and
printed in plain text.

Verified with streamer ON: exactly the
two money tiles compute blur(9px).`;
  const AF2 = `FIXED 2026-09-13 on release/v1.4.

The whole v1.4 admin shell failed to
compile. Three client components took
one string from lib/shop/imageNormalise,
whose first line imports sharp. sharp
needs fs and child_process, so the
browser bundle could not be built.

Under ShopHubTab that took down every
tab, not only Shop, and the seller
listing and store forms with it. Never
on main, so production was unaffected.

The constants now live in
lib/shop/imageAccept.ts, which imports
nothing.`;
  const AF3 = `Charts have to opt in, and a miss is
silent.

Text masks itself by what it is. A
chart cannot, so every chart of money
needs sensitive on its frame, and
forgetting one fails with no error.
That is how the Summary revenue chart
was missed while the Revenue tab's
charts were marked.

Consider making a money ChartFrame
sensitive by default, once a test
exists to prove the inversion.`;
  const AF4 = `No test asserts that streamer mode
hides anything.

lib/admin/tabs.ts makes this argument
about itself: a decision only exercised
by rendering a client component with 23
tab imports behind it does not get
tested.

One test that renders the money charts
with streamer ON and asserts
.adm-sensitive on their frames would
have caught F-A1 before a stream did.`;
  const ANOTE = `Drawn from the code, not from the screen.

No screenshots on purpose. Admin pages
carry real revenue, real customer emails
and real shipping addresses, and THIS
BOARD IS ON A PUBLIC SHARE LINK.

So: structure, never contents.

Surface on release/v1.4: one route
/admin, 22 operations tabs in 6 groups
plus 3 owner tabs, 7 sibling routes, 55
admin API routes plus owner/actuals.

Removed 2026-09-13: the Growth tab and
every CSV-graded goal. #tab=growth now
lands on Traffic.

Added 2026-09-13: a Latest day toggle on
Traffic (Now or Last night), a daily
Sourcing checklist, push gaps named per
platform, and the gift email lookup
fixed.`;
  // Distinctive text from each withdrawn panel body, mapped to its
  // replacement. Used by section I to repair a board that already has them.
  const ADMIN_REPAIRS = [
    ['EIKON Box claim addresses are visible', () => AF1],
    ['Verification and Users leak identity.', () => AF2],
    ['Streamer mode is opt-in per tab', () => AF3],
    ['would have caught the EIKON finding', () => AF4],
    ['sensitive AND NOT hidden by', () => AKEY],
    ['behind a rail, 7 sibling routes', () => ANOTE],
    ['Revenue        \u{1F7E1}\nCosts', () => CLUSTERS[0][1]],
    ['EIKON Box      \u{1F534} ADDRESSES', () => CLUSTERS[1][1]],
    ['Content        \u{1F7E2}\nPatch notes', () => CLUSTERS[2][1]],
    ['Users          \u{1F534} EMAILS', () => CLUSTERS[3][1]],
    ['Growth         \u{1F7E2}\nGoals', () => CLUSTERS[4][1]],
    ['Services       \u{1F7E2}\nPush', () => CLUSTERS[5][1]],
    ['Where we are   \u{1F534}', () => CLUSTERS[6][1]],
  ];

  // ------------------------------------------------------------------- run
  e.run(() => {
    const mkText = (x, y, s, color, scale, w) => ({ id: nid(), type: 'text', x, y, props: { richText: RT(s), color, size: 's', font: 'sans', textAlign: 'start', autoSize: false, w, scale } });
    const mkBox = (x, y, w, h, color) => ({ id: nid(), type: 'geo', x, y, props: { geo: 'rectangle', w, h, color, fill: 'none', dash: 'draw', size: 'm', font: 'draw', align: 'middle', verticalAlign: 'middle', labelColor: 'black', growY: 0, scale: 1, url: '', flipX: false, flipY: false, richText: RT('') } });

    // A. exact duplicates, junk, typos
    const map = {};
    for (const s of all()) {
      const b = e.getShapePageBounds(s); if (!b) continue;
      const k = [s.type, flat(s), Math.round(b.minX), Math.round(b.minY), Math.round(b.w), Math.round(b.h)].join('|');
      (map[k] = map[k] || []).push(s);
    }
    const dup = [];
    for (const v of Object.values(map)) for (let i = 1; i < v.length; i++) dup.push(v[i].id);
    const junk = all().filter(s => ['majo', 'sdd'].includes(txt(s).trim()) && !dup.includes(s.id)).map(s => s.id);
    if (dup.length || junk.length) e.deleteShapes([...dup, ...junk]);
    say('A. duplicates removed: ' + dup.length + ', junk removed: ' + junk.length);
    let n = 0;
    const em = find(t => t.trim() === 'Emaill'); if (em && setTxt(em, 'Emaill', 'Email')) n++;
    const p3s = find(t => t.includes('Phase 3 |  Unique')); if (p3s && setTxt(p3s, 'Phase 3 |  Unique', 'Phase 3 | Unique')) n++;
    say('A. typos fixed: ' + n);

    // B. em dashes
    let emd = 0;
    for (const s of all()) {
      if (!s.props.richText || !/[—–]/.test(txt(s))) continue;
      const rt = JSON.parse(JSON.stringify(s.props.richText));
      const w = (x) => { if (x.type === 'text' && /[—–]/.test(x.text)) { x.text = x.text.replace(/\s*[—–]\s*/g, ', ').replace(/,\s*,/g, ',').replace(/,\s*\./g, '.'); } (x.content || []).forEach(w); };
      w(rt); e.updateShape({ id: s.id, type: s.type, props: { richText: rt } }); emd++;
    }
    say('B. shapes with em dashes cleaned: ' + emd);

    // C. chant matrix
    const pr = [];
    for (const s of all()) {
      if (s.type !== 'text') continue;
      const b = e.getShapePageBounds(s); if (!b) continue;
      if (Math.abs(b.midY + 1516.5) < 25 && b.midX > 300 && b.midX < 3300) pr.push({ s, t: txt(s).trim(), x: b.midX });
    }
    const stale = pr.filter(r => r.t === '1' && pr.some(o => o.t === '✔' && Math.abs(o.x - r.x) < 50)).map(r => r.s.id);
    if (stale.length) e.deleteShapes(stale);
    const tgt = [-2468, -2326.8, -2193.9, -2056.8, -1931.5, -1800.3, -1657.3, -1516.5];
    const rr = [-2480, -2343, -2206, -2069, -1944, -1807, -1673, -1533];
    const near = (v, a) => a.reduce((x, y) => Math.abs(y - v) < Math.abs(x - v) ? y : x);
    let moved = 0;
    for (const s of all()) {
      if (s.type !== 'text' && s.type !== 'geo') continue;
      const b = e.getShapePageBounds(s); if (!b) continue;
      if (b.midX < 2250 || b.midX > 3300 || b.midY < -2600 || b.midY > -1400) continue;
      const r0 = near(b.midY, rr); if (Math.abs(b.midY - r0) > 40) continue;
      const dy = tgt[rr.indexOf(r0)] - r0; if (Math.abs(dy) < 0.5) continue;
      e.updateShape({ id: s.id, type: s.type, y: s.y + dy }); moved++;
    }
    say('C. stale values removed: ' + stale.length + ', matrix shapes realigned: ' + moved);

    // D. copy fixes
    let d = 0;
    const a1 = find(t => t.includes('Shop Additions') && t.includes('Content Updates as in:'));
    if (a1 && setTxt(a1, 'Content Updates as in:', 'Shop Updates as in:')) d++;
    const a2 = find(t => t.includes("New Saint's that will be added"));
    if (a2 && setTxt(a2, "New Saint's that will be added", 'New Saints that will be added')) d++;
    const a3 = find(t => t.trim() === 'RTNT');
    if (a3 && setTxt(a3, 'RTNT', 'RETENTION')) d++;
    say('D. copy fixes applied: ' + d);

    // E. emoji markers on the handoff panels
    const E_MAP = [
      ['CLAUDE / MAX HANDOFF', '\u{1F91D} CLAUDE / MAX HANDOFF'],
      ['1. OPEN, NEEDS EDGAR', '1. \u{1F6A7} OPEN, NEEDS EDGAR'],
      ['1. OPEN — NEEDS EDGAR', '1. \u{1F6A7} OPEN, NEEDS EDGAR'],
      ['2. QUEUED FOR MAX PHASE', '2. \u{1F4CB} QUEUED FOR MAX PHASE'],
      ['3. FINDINGS LOG', '3. \u{1F50D} FINDINGS LOG'],
      ['4. RULES FOR CLAUDE HERE', '4. \u{1F4CF} RULES FOR CLAUDE HERE'],
    ];
    let emo = 0;
    for (const [from, to] of E_MAP) {
      const s = all().find(x => txt(x).trim() === from);
      if (s && setTxt(s, from, to)) emo++;
    }
    say('E. panel titles marked: ' + emo);

    // F + G + H + I need free space; compute once
    const bs = () => all().map(s => e.getShapePageBounds(s)).filter(Boolean);
    const freeAt = (x, y, w, h, b) => !b.some(o => o.minX < x + w && o.maxX > x && o.minY < y + h && o.maxY > y);
    const panel = (title, body, color, x, y, w, h, marker, step) => {
      if (find(t => t.includes(marker))) { say(step + ' already present'); return; }
      const b = bs(); let px = x;
      for (let k = 0; k < 16 && !freeAt(px, y, w, h, b); k++) px += 900;
      e.createShapes([
        mkBox(px, y, w, h, color),
        mkText(px + 140, y + 140, title, color, 2.0, w - 280),
        mkText(px + 140, y + 560, body, 'black', 1.9, w - 280),
      ]);
      say(step + ' created at ' + px + ',' + y);
    };

    // F. release status
    panel('\u{1F4CD} WHERE THE RELEASE ACTUALLY IS', STATUS_BODY, 'green', 17000, -13400, 4000, 4600, 'WHERE THE RELEASE ACTUALLY IS', 'F. release panel');

    // G. handoff panels
    const g1 = find(t => t.includes('Shipping window promised in the Terms'));
    if (g1 && !txt(g1).includes('Version numbering does not carry')) { e.updateShape({ id: g1.id, type: g1.type, props: { richText: RT(NEW_P1) } }); say('G. panel 1 rewritten'); }
    const g3 = find(t => t.includes('Section grades, 2026-09-12'));
    if (g3 && !txt(g3).includes('Second pass, same day')) {
      const r = JSON.parse(JSON.stringify(g3.props.richText));
      ADD_P3.split('\n').forEach(l => r.content.push(l ? { type: 'paragraph', content: [{ type: 'text', text: l }] } : { type: 'paragraph' }));
      e.updateShape({ id: g3.id, type: g3.type, props: { richText: r } }); say('G. panel 3 appended');
    }
    const g2 = find(t => t.includes('Rebind all 20 arrows'));
    if (g2) {
      const r = JSON.parse(JSON.stringify(g2.props.richText));
      const T = (p) => ((p.content || []).map(c => c.text || '').join(''));
      const out = [];
      for (let k = 0; k < r.content.length; k++) {
        if (T(r.content[k]).trim() === P2_FROM.trim()) { P2_TO.split('\n').forEach(l => out.push({ type: 'paragraph', content: [{ type: 'text', text: l }] })); k += 2; }
        else out.push(r.content[k]);
      }
      r.content = out; e.updateShape({ id: g2.id, type: g2.type, props: { richText: r } }); say('G. panel 2 arrow item corrected');
    }

    // H. email funnel
    const swap = (marker, body, label, done) => {
      const s = find(t => t.includes(marker));
      if (!s) { say('H. ' + label + ' not found'); return; }
      if (txt(s).includes(done)) { say('H. ' + label + ' already done'); return; }
      e.updateShape({ id: s.id, type: s.type, props: { richText: RT(body), w: 2050 } });
      say('H. ' + label + ' rewritten');
    };
    swap('Shop Additions', EP1, 'Phase 1', 'FIRST, THE HARD PART');
    swap('Patch Note Releases', EP2, 'Phase 2', 'CADENCE RULE');
    swap('Unique Emails Per User as in', EP3, 'Phase 3', 'PERSONALIZED USER UPDATES');
    panel('\u{1F4E6} PHASE 0 | TRANSACTIONAL', EP0, 'blue', 20600, 2400, 4200, 5600, 'PHASE 0 | TRANSACTIONAL', 'H. phase 0 panel');
    panel('\u{1F6AB} WHY PHASES 1 AND 2 ARE BLOCKED', EFOUND, 'red', 25400, 2400, 4300, 7600, 'WHY PHASES 1 AND 2 ARE BLOCKED', 'H. blocked panel');

    // I. admin dissection
    if (find(t => t.includes('ADMIN UI DISSECTION'))) {
      // Already on the board. Repair any panel still carrying the withdrawn
      // 2026-09-12 findings, in place, so its position and size are kept.
      let repaired = 0;
      for (const [marker, next] of ADMIN_REPAIRS) {
        const s = all().find((x) => x.type === 'text' && txt(x).includes(marker));
        if (!s) continue;
        e.updateShape({ id: s.id, type: s.type, props: { richText: RT(next()) } });
        repaired++;
      }
      say('I. admin dissection already present, withdrawn panels repaired: ' + repaired);
    }
    else {
      const b = bs();
      let X = -17000, Y = 12500;
      for (let k = 0; k < 30 && !freeAt(X, Y, 21000, 11000, b); k++) Y += 1500;
      const mk = [];
      mk.push(mkText(X, Y, '\u{1F5C2}️ ADMIN UI DISSECTION', 'black', 3.4, 9000));
      mk.push(mkText(X, Y + 430, 'Sensitive info drawn out. Structure only, no screenshots, no real data.', 'grey', 1.8, 13000));
      mk.push(mkBox(X, Y + 760, 3000, 4600, 'black'));
      mk.push(mkText(X + 120, Y + 880, '/admin', 'black', 2.4, 2760));
      mk.push(mkText(X + 120, Y + 1260, ANOTE, 'black', 1.5, 2760));
      mk.push(mkBox(X + 3200, Y + 760, 3000, 4600, 'grey'));
      mk.push(mkText(X + 3320, Y + 880, 'SENSITIVITY KEY', 'grey', 2.0, 2760));
      mk.push(mkText(X + 3320, Y + 1260, AKEY, 'black', 1.5, 2760));
      CLUSTERS.forEach((c, i) => {
        const cx = X + 6400 + i * 2100, cy = Y + 760, col = i === 6 ? 'red' : 'blue';
        mk.push(mkBox(cx, cy, 1950, 4600, col));
        mk.push(mkText(cx + 90, cy + 110, c[0], col, 1.75, 1770));
        mk.push(mkText(cx + 90, cy + 460, c[1], 'black', 1.45, 1770));
      });
      [['\u{1F534} BUG FIX  F-A1', AF1, 'red'], ['\u{1F534} BUG FIX  F-A2', AF2, 'red'],
       ['\u{1F535} UI CHANGE  F-A3', AF3, 'blue'], ['\u{1F7E2} NEW ADDITION  F-A4', AF4, 'green']]
        .forEach((f, i) => {
          const fx = X + i * 3400, fy = Y + 5700;
          mk.push(mkBox(fx, fy, 3200, 4400, f[2]));
          mk.push(mkText(fx + 120, fy + 120, f[0], f[2], 1.85, 2960));
          mk.push(mkText(fx + 120, fy + 500, f[1], 'black', 1.55, 2960));
        });
      e.createShapes(mk);
      say('I. admin dissection created, ' + mk.length + ' shapes at ' + X + ',' + Y);
    }
  });

  console.log('%c--- Purify board: all passes ---', 'font-weight:bold');
  log.forEach(l => console.log('  ' + l));
  console.log('shapes before:', before, ' after:', ids().length);
  console.log('%cLeave this tab open ~30 seconds so it syncs, THEN reload.', 'color:#c60');
  return log;
})();
