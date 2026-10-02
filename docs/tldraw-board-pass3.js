/* Purify tldraw board, pass 3: finalize the email funnel section.
 *
 * Revised after reading the three section bios as written. The first draft
 * mis-read Phase 1 as transactional; it is shop MARKETING (new items, discount
 * drops). That means Phases 1 AND 2 both need consent, and transactional email
 * has no phase on the board at all. This adds one.
 *
 * Verified in the repo 2026-09-12: Resend is installed, lib/email/send.ts is a
 * working transactional wrapper, five modules already send mail, and there is
 * NO consent table and NO unsubscribe anywhere.
 *
 * HOW: open the board signed in, F12, Console, paste, Enter.
 * UNDO: Ctrl+Z reverts the whole batch.
 * SAFE TO RE-RUN.
 * Leave the tab open ~30s before reloading so it syncs.
 *
 * Full spec: docs/plans/email-funnel.md
 */
(() => {
  const e = window.editor;
  if (!e) return console.error('No tldraw editor on this page.');

  const log = [];
  const nid = () => 'shape:' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4);
  const RT = (s) => ({ type: 'doc', content: s.split('\n').map(l => l ? ({ type: 'paragraph', content: [{ type: 'text', text: l }] }) : ({ type: 'paragraph' })) });
  const txt = (s) => {
    const p = s?.props || {};
    if (p.richText) {
      const out = [];
      const walk = (n) => { if (n.type === 'paragraph') { out.push((n.content || []).map(c => c.text || '').join('')); return; } (n.content || []).forEach(walk); };
      walk(p.richText);
      return out.join('\n');
    }
    return p.text || '';
  };
  const ids = () => [...e.getPageShapeIds(e.getCurrentPageId())];
  const find = (pred) => ids().map(i => e.getShape(i)).find(x => x && pred(txt(x)));

  const P1 = `SHOP. Marketing, so consent is REQUIRED.
🚫 Blocked. See the red panel.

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

NOT RECOMMENDED: browse-abandonment "we
miss you", urgency countdowns, any fake
scarcity. They convert and they would
read as cheap next to devotional goods.

SUBJECTS:
  New in the shop
  Three new pieces, for the Nativity Fast
  Back in stock: the 33-knot prayer rope
  St {name}'s feast is Thursday
  Caring for your prayer rope`;

  const P2 = `CONTENT. Marketing, consent REQUIRED.
🚫 Blocked. See the red panel.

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
  Do not write a second version.

NEW SAINTS ADDED.
  Fold into the monthly rather than
  sending separately, unless one
  addition is big enough to carry its
  own send. Two saint emails a month is
  one too many.

CADENCE RULE: nobody gets more than one
Phase 2 email in a week. A monthly or a
release email REPLACES that week's
calendar. It never stacks on it.`;

  const P3 = `ACCOUNT AND LEGAL, per user.
Mostly transactional, so mostly exempt
from consent. A terms change must reach
everyone regardless of preference.

TOS UPDATES.
  Legally required. Currently missing.
  terms_acceptances already records the
  accepted version, so the version is
  known. What is missing is the send.

ACCOUNT NEWS.
  Handled by Supabase Auth already:
    Verify email, reset password
  MISSING:
    💰 Payment failed
       Dunning from RevenueCat or Stripe.
       HIGHEST VALUE EMAIL ON THIS BOARD.
       Involuntary churn nobody is told
       about is money already won, then
       dropped. Lifetime revenue is
       $24.98. Recovering one failed
       charge beats any campaign here.
       Build it before Phase 1 or 2.
    Plus ends in three days
    Plus has ended
    Plus is active
    Welcome
    We deleted your account

PERSONALIZED USER UPDATES.
  Two that are possible today:
    Name day. The reader's patron saint's
      feast, the morning of. Needs one
      new profile field: patron saint.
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
  shop_customer   >=1 paid order (one so far)
  eikon_claimant  >=1 claim row`;

  const P0 = `TRANSACTIONAL. No consent needed.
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
out of the thing they are paying for.
The announce route already exists and
the instinct will be to file it under
Shop. Do not.`;

  const FOUND = `Phases 1 AND 2 are both marketing, so
both are blocked. Only Phase 0 and most
of Phase 3 can ship today.

There is no consent record and no
unsubscribe anywhere in the codebase.
The only subscription table is
20260531_push_subscriptions.sql, and that
is WEB PUSH, not email. terms_acceptances
covers signup, checkout and eikon_claim.
None of those is consent to marketing.

Everything sending today is transactional,
which is why this has not bitten yet. A
receipt needs no opt-in. The moment Phase
1 sends "new items in the shop", or Phase
2 sends "here is what we added", it is
marketing, and marketing with no consent
and no working unsubscribe is a CAN-SPAM
violation in the US and a GDPR one in the
EU.

BUILD THIS FIRST:

1. email_preferences table.
   user_id, shop_offers bool,
   product_updates bool,
   unsubscribe_token uuid, updated_at.
   TWO booleans, because Phase 1 and
   Phase 2 are different consents.
   Self-SELECT under RLS, writes via a
   service-role route, same posture as
   member_addresses. Transactional is NOT
   a column: it is not optional.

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
   Resend's shared test sender, and bulk
   from a shared sender lands in spam.

ESP: stay on Resend. Already installed,
free tier is 3,000/month and 100/day,
which covers Purify with room. No second
vendor, no new bill.

BUILD ORDER:
  1. "Your order is ready to ship"  (P0)
  2. Payment failed + lapse series  (P3)
  3. Terms have changed             (P3)
  4. This foundation
  5. Weekly, then monthly           (P2)
  6. Phase 1, once the shop has taken a
     payment and there is something to
     segment on.

ALSO FIX: two live subject lines carry em
dashes, in lib/support/ticketEmails.ts:
  "Re: your request — {num}"
  "We got your message — {num}"

Full spec: docs/plans/email-funnel.md`;

  e.run(() => {
    const boxes = () => ids().map(i => e.getShapePageBounds(i)).filter(Boolean);
    const freeAt = (x, y, w, h, bs) => !bs.some(b => b.minX < x + w && b.maxX > x && b.minY < y + h && b.maxY > y);

    const swap = (marker, body, label, done) => {
      const s = find(t => t.includes(marker));
      if (!s) { log.push(label + ': not found, skipped'); return; }
      if (txt(s).includes(done)) { log.push(label + ': already rewritten'); return; }
      e.updateShape({ id: s.id, type: s.type, props: { richText: RT(body), w: 2050 } });
      log.push(label + ': rewritten');
    };
    swap('Shop Additions', P1, 'Phase 1', 'FIRST, THE HARD PART');
    swap('Patch Note Releases', P2, 'Phase 2', 'CADENCE RULE');
    swap('Unique Emails Per User as in', P3, 'Phase 3', 'PERSONALIZED USER UPDATES');

    const panel = (title, body, color, x, y, w, h, marker) => {
      if (find(t => t.includes(marker))) { log.push(marker + ': already there'); return; }
      const bs = boxes();
      let px = x;
      for (let k = 0; k < 14 && !freeAt(px, y, w, h, bs); k++) px += 900;
      e.createShapes([
        { id: nid(), type: 'geo', x: px, y, props: { geo: 'rectangle', w, h, color, fill: 'none', dash: 'draw', size: 'm', font: 'draw', align: 'middle', verticalAlign: 'middle', labelColor: 'black', growY: 0, scale: 1, url: '', flipX: false, flipY: false, richText: RT('') } },
        { id: nid(), type: 'text', x: px + 140, y: y + 140, props: { richText: RT(title), color, size: 'l', font: 'sans', textAlign: 'start', autoSize: false, w: w - 280, scale: 2.0 } },
        { id: nid(), type: 'text', x: px + 140, y: y + 560, props: { richText: RT(body), color: 'black', size: 's', font: 'sans', textAlign: 'start', autoSize: false, w: w - 280, scale: 1.9 } },
      ]);
      log.push(title + ' created at ' + px + ',' + y);
    };

    panel('📦 PHASE 0 | TRANSACTIONAL', P0, 'blue', 20600, 2400, 4200, 5600, 'PHASE 0 | TRANSACTIONAL');
    panel('🚫 WHY PHASES 1 AND 2 ARE BLOCKED', FOUND, 'red', 25400, 2400, 4300, 7600, 'WHY PHASES 1 AND 2 ARE BLOCKED');
  });

  console.log('--- Purify board, pass 3: email funnel ---');
  log.forEach(l => console.log('  ' + l));
  console.log('shapes now:', ids().length);
  console.log('Leave the tab open ~30s so the change syncs before you reload.');
  return log;
})();
