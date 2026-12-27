// A gift opened by a member who pays (F-53): each event of their store writes the store's own last day over the row, so
// the gift's days are gone. Ours, a friend's PAID month, and the year somebody PAID for by email, all the same.
//
// The first part must hold once it is mended. The second holds today and must go on: a gift never keeps a plan alive that
// was refunded, and nobody loses the time they pay for.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> a-paying-member
import { randomBytes, randomUUID } from "node:crypto";
import { asked, call, check, claim, daysFrom, end, faults, gift, later, mails, person, plan, say, session, sql, store, wait } from "./lib.mjs";

const SHOPS = { Google: "PLAY_STORE", Apple: "APP_STORE", "the website": "RC_BILLING" };
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const near = (iso, days) => Math.abs((daysFrom(iso) ?? 0) - days) < 0.05;
await faults([]);
/** The three ways a gift comes to somebody, each opened by them. */
const GIFTS = {
  "a gift of ours, 90 days": async (p) => { await claim(p, await gift(p, { days: 90 })); return 90; },
  "a month that a friend paid for": async (p) => { const id = randomUUID(); await sql(`insert into public.gifts (id, user_id, tier, days, from_name, stripe_session_id, created_by_email) values ('${id}', '${p.id}', 'plus', 30, 'Peter Example', 'cs_test_${id}', 'gift:stripe')`); await claim(p, id); return 30; },
  "a year that somebody paid for, from their email": async (p) => { const code = [...randomBytes(24)].map((b) => LETTERS[b % 32]).join(""); await sql(`insert into public.gift_cards (code, from_name, to_name, to_email, amount_cents, currency, stripe_session_id) values ('${code}', 'Peter Example', 'Payer Example', 'payer@example.com', 100, 'usd', 'cs_test_${code}')`); const r = await call("/api/gifts/card/redeem", { body: { code }, as: await session(p) }); await claim(p, r.json.gift.id); return 365; },
};
/** What the store tells us next, and the day it names. The time they pay for, and the gift's days besides, should stand. */
const EVENTS = { "their next monthly renewal": ["RENEWAL", 42], "they turn the renewal off, to use the gift": ["CANCELLATION", 12], "their card fails once": ["BILLING_ISSUE", 12] };

console.log("\nWhat should hold once it is mended\n");
for (const [name, shop] of Object.entries(SHOPS)) await Promise.all(Object.entries(GIFTS).map(async ([what, give]) => {
  for (const [event, [type, until]] of Object.entries(EVENTS)) {
    const p = await person("Payer Example"); await store(p, "INITIAL_PURCHASE", 12, { shop }); const days = await give(p); const was = await plan(p); await store(p, type, until, { shop }); const is = await plan(p);
    check((daysFrom(is?.plus_until) ?? 0) >= until + days - 0.05, `pays through ${name}, opens ${what} (${say(was)}); then ${event}: ${say(is)}, of ${until + days} days`);
  }
}));
{ const p = await person("Buyer Example"); await claim(p, await gift(p, { days: 90 })); await store(p, "INITIAL_PURCHASE", 7, { period: "TRIAL" }); const is = await plan(p); check((daysFrom(is?.plus_until) ?? 0) >= 89.9, `has nothing, opens 90 days, then starts a free trial of 7 days: ${say(is)}`); }

console.log("\nWhat holds today and must go on\n");
{ const p = await person("Payer Example"); await store(p, "INITIAL_PURCHASE", 12); await store(p, "RENEWAL", 42); const is = await plan(p); check(near(is.plus_until, 42), `pays and has no gift; a renewal: ${say(is)}`); }
{ const p = await person("Payer Example"); await store(p, "INITIAL_PURCHASE", 12); await store(p, "EXPIRATION", -0.01); const is = await plan(p); check((daysFrom(is?.plus_until) ?? 0) <= 0, `pays and has no gift; the plan ends: ${say(is)}`); }
{ // Pro, given to one who already pays for Pro: two renewals later nothing is taken from them, and no email speaks of a charge.
  const p = await person("Payer Example"); await store(p, "INITIAL_PURCHASE", 20, { pro: true }); await claim(p, await gift(p, { tier: "pro", days: 90 })); const was = await plan(p); const n = (await mails()).length;
  await later(20); await store(p, "RENEWAL", 30, { pro: true }); const one = await plan(p); await later(30); await store(p, "RENEWAL", 30, { pro: true }); await wait(2500); const two = await plan(p);
  const took = (await asked()).filter((c) => c.method === "POST" && c.path.includes(p.id.slice(0, 8))); const wrote = (await mails()).slice(n).filter((m) => [m.body.to].flat().includes(p.email)).map((m) => m.body.subject);
  check(!took.length && !wrote.length && (daysFrom(two?.pro_until) ?? 0) >= 29.9, `pays for Pro, opens 90 days of Pro (${say(was)}); a renewal: ${say(one)}; a second: ${say(two)}; RevenueCat asked to take back ${took.length}, emails ${wrote.length}`); }
end();
