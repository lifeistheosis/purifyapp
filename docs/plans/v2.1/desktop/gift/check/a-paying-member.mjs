// A gift opened by a member who pays (F-53): each event of their store writes the store's own last day over the row, so
// the gift's days are gone. Ours, a friend's PAID month, and the year somebody PAID for by email, all the same.
//
// The first part must hold once it is mended: the gift may wait while they pay, and not a day of it may be gone after. The second holds today and must go on: a gift never keeps a plan alive that
// was refunded, and nobody loses the time they pay for.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> a-paying-member
import { randomBytes, randomUUID } from "node:crypto";
import { asked, call, check, claim, daysFrom, end, faults, gift, laterWords, mails, person, plan, say, session, sql, store, wait } from "./lib.mjs";

const SHOPS = { Google: "PLAY_STORE", Apple: "APP_STORE", "the website": "RC_BILLING" };
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const near = (iso, days) => Math.abs((daysFrom(iso) ?? 0) - days) < 0.05;
await faults([]);
/** The three ways a gift comes to somebody, each opened by them. */
const GIFTS = {
  "a gift of ours, 90 days": async (p) => { await claim(p, await gift(p, { days: 90 })); return 90; },
  "a month that a friend paid for": async (p) => { const id = randomUUID(); await sql(`insert into public.gifts (id, user_id, tier, days, from_name, stripe_session_id, created_by_email) values ('${id}', '${p.id}', 'plus', 30, 'Peter Example', 'cs_test_${id}', 'gift:stripe')`); await claim(p, id); return 30; },
  "a year that somebody paid for, from their email": async (p) => { const code = [...randomBytes(24)].map((b) => LETTERS[b % 32]).join(""); await sql(`insert into public.gift_cards (code, from_name, to_name, to_email, amount_cents, currency, stripe_session_id) values ('${code}', 'Peter Example', 'Payer Example', 'payer@example.com', 100, 'usd', 'cs_test_${code}')`); const r = await call("/api/gifts/card/redeem", { body: { code }, as: await session(p) }); await claim(p, r.json.gift.id); return 365; },
};
/** What the store says, and on which day of theirs: a plan of 12 days, begun on the day before they open the gift. A gift may wait while they pay (audit F-53), so its days are counted on the evening the plan is over: each of them must be theirs then. On the way they have Plus every evening. */
const EVENTS = {
  "their next monthly renewal": [[12, "RENEWAL", 30], [42, "EXPIRATION", 0]],
  "they turn the renewal off, to use the gift": [[3, "CANCELLATION", 9], [12, "EXPIRATION", 0]],
  "their card fails once": [[12, "BILLING_ISSUE", 0], [14, "RENEWAL", 28, -2], [42, "EXPIRATION", 0]], // paid two days later, for the time from the old end on
};
const WHY = { CANCELLATION: { cancel_reason: "UNSUBSCRIBE" }, EXPIRATION: { expiration_reason: "UNSUBSCRIBE" } };

console.log("\nWhat should hold once it is mended\n");
const people = [];
for (const [name, shop] of Object.entries(SHOPS)) for (const [what, give] of Object.entries(GIFTS)) for (const [event, steps] of Object.entries(EVENTS)) people.push({ who: `pays through ${name}, opens ${what}; then ${event}`, shop, give, steps, seen: [], short: [] });
people.push({ who: "has nothing, opens 90 days, then starts a free trial of 7 days", shop: "PLAY_STORE", give: null, steps: [[7, "EXPIRATION", 0]], seen: [], short: [], trial: true });
for (const x of people) {
  x.p = await person("Payer Example"); const buys = () => store(x.p, "INITIAL_PURCHASE", x.trial ? 7 : 12, { shop: x.shop, ...(x.trial ? { period: "TRIAL" } : {}) });
  if (x.trial) { await claim(x.p, await gift(x.p, { days: 90 })); x.days = 90; await buys(); } else { await buys(); x.days = await x.give(x.p); }
  x.seen.push(say(await plan(x.p)));
}
let today = 0;
for (const day of [3, 7, 12, 14, 42]) {
  await laterWords(day - today); today = day; await wait(1200);
  await Promise.all(people.map(async (x) => {
    const step = x.steps.find((y) => y[0] === day); if (!step) { if (day < x.steps.at(-1)[0] && !((daysFrom((await plan(x.p))?.plus_until) ?? 0) > 0)) x.short.push(day); return; }
    const [, type, until, start = 0] = step, over = type === "EXPIRATION"; await store(x.p, type, until || -0.001, { shop: x.shop, start: Date.now() + (over || until === 0 || type === "CANCELLATION" ? until - 12 : start) * 864e5, more: WHY[type] ?? {} }); await wait(1200);
    const is = await plan(x.p); x.seen.push(say(is)); if (over) x.left = daysFrom(is?.plus_until) ?? 0; else if (!((daysFrom(is?.plus_until) ?? 0) > 0)) x.short.push(day);
  }));
}
for (const x of people) check(x.left >= x.days - 0.05 && x.left <= x.days + 0.05 && !x.short.length, `${x.who}: ${Math.max(0, x.left).toFixed(1)} days of ${x.days} are theirs once the plan is over${x.short.length ? `; without Plus on day ${x.short.join(", ")}` : ""} (${x.seen.join("; then ")})`);

console.log("\nWhat holds today and must go on\n");
{ const p = await person("Payer Example"); await store(p, "INITIAL_PURCHASE", 12); await store(p, "RENEWAL", 42); const is = await plan(p); check(near(is.plus_until, 42), `pays and has no gift; a renewal: ${say(is)}`); }
{ const p = await person("Payer Example"); await store(p, "INITIAL_PURCHASE", 12); await store(p, "EXPIRATION", -0.01); const is = await plan(p); check((daysFrom(is?.plus_until) ?? 0) <= 0, `pays and has no gift; the plan ends: ${say(is)}`); }
{ // Pro, given to one who already pays for Pro: two renewals later nothing is taken from them, and no email speaks of a charge.
  const p = await person("Payer Example"); await store(p, "INITIAL_PURCHASE", 20, { pro: true }); await claim(p, await gift(p, { tier: "pro", days: 90 })); const was = await plan(p); const n = (await mails()).length;
  await laterWords(20); await store(p, "RENEWAL", 30, { pro: true }); const one = await plan(p); await laterWords(30); await store(p, "RENEWAL", 30, { pro: true }); await wait(2500); const two = await plan(p);
  const took = (await asked()).filter((c) => c.method === "POST" && c.path.includes(p.id.slice(0, 8))); const wrote = (await mails()).slice(n).filter((m) => [m.body.to].flat().includes(p.email)).map((m) => m.body.subject);
  check(!took.length && !wrote.length && (daysFrom(two?.pro_until) ?? 0) >= 29.9, `pays for Pro, opens 90 days of Pro (${say(was)}); a renewal: ${say(one)}; a second: ${say(two)}; RevenueCat asked to take back ${took.length}, emails ${wrote.length}`); }
end();
