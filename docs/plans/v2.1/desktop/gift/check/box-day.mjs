// The day that the box names as a gift is opened, against the day that stands once the hourly look has been (F-53, both
// halves). My two other measures count the days alone, and never what the reader is told.
//   GIFT_DAYS=2020-01-01 CRON_SECRET=rehearsal node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> box-day [--built]
// Eighteen ways to stand, each with 30 days of Plus and with 30 of Pro. Where the gift waits, the row must not move.
import { call, check, claim, end, faults, gift, laterWords, note, person, plan, say, sql, store, wait } from "./lib.mjs";

const DAY = 864e5, HOUR = 1 / 24, LAST = 30, G = { shop: "PLAY_STORE" }, A = { shop: "APP_STORE" }, W = { shop: "RC_BILLING" }, pro = (s) => ({ ...s, pro: true });
await faults([]); let today = 0;
const far = (iso) => (iso ? (Date.parse(iso) - Date.now()) / DAY : null), show = (n) => (n === null ? "no day" : n > 9000 ? "no end" : `${n.toFixed(1)} days`);
const look = async () => { const r = await call("/api/cron/lifecycle", { method: "GET", headers: { "x-cron-secret": process.env.CRON_SECRET ?? "" }, timeout: 240_000 }); if (r.status !== 200) throw new Error(`the look was answered ${r.status}: CRON_SECRET=rehearsal before the command`); };
const each = async (todo, f, side = 6) => { const q = [...todo]; await Promise.all(Array.from({ length: side }, async () => { while (q.length) await f(q.shift()); })); };

/** A store's word on a plan bought on day `from` and paid to day `to`. */
const word = (type, how, from, to, more = {}) => (p) => store(p, type, to - today, { ...how, start: Date.now() + (from - today) * DAY, ...more });
const buys = (how, from, to, more) => [from, word("INITIAL_PURCHASE", how, from, to, more)];
const off = (how, on, from, to, more = {}) => [on, word("CANCELLATION", how, from, to, { ...more, more: { cancel_reason: "UNSUBSCRIBE" } })];
const over = (how, from, to) => [to, word("EXPIRATION", how, from, to - 0.001, { more: { expiration_reason: "UNSUBSCRIBE" } })];
const failed = (how, from, to) => [LAST, word("BILLING_ISSUE", how, from, to, { known: { status: "in_grace_period" } })];
const opens = (tier, days, on) => [on, async (p) => claim(p, await gift(p, { tier, days }))];

// Plus is always the first of two: one bought beside a paid Pro is given back by the website itself, and the store's word
// of that would have to be told here as well.
const STAND = [
  ["has nothing"],
  ["pays for Plus", buys(G, 10, 40)],
  ["has turned Plus off", buys(G, 10, 40), off(G, 12, 10, 40)],
  ["pays for Plus, and the card failed", buys(A, 0, 33), failed(A, 0, 33)],
  ["pays for Pro", buys(pro(A), 10, 40)],
  ["has turned Pro off", buys(pro(A), 10, 40), off(pro(A), 12, 10, 40)],
  ["pays for Pro, and the card failed", buys(pro(A), 0, 33), failed(pro(A), 0, 33)],
  ["has turned Pro off, and an older Plus in another store is over", buys(G, 0, 22), buys(pro(A), 2, 82), off(G, 3, 0, 22), off(pro(A), 4, 2, 82), over(G, 0, 22)],
  ["pays for Pro, and an older Plus in another store is over", buys(G, 0, 22), buys(pro(A), 2, 82), off(G, 3, 0, 22), over(G, 0, 22)],
  ["has turned Pro off, and a longer Plus in another store too", buys(W, 0, 100), buys(pro(A), 2, 62), off(W, 3, 0, 100), off(pro(A), 4, 2, 62)],
  ["has turned Pro off, and an older Plus in the App Store goes on", buys(A, 0, 40), buys(pro(G), 2, 82), off(pro(G), 4, 2, 82)],
  ["has a Plus that was turned off, and the Pro on top of it is over", buys(G, 0, 62), buys(pro(A), 2, 25), off(G, 3, 0, 62), off(pro(A), 4, 2, 25), over(pro(A), 2, 25)],
  ["is in a free trial", buys(A, 28, 35, { period: "TRIAL", known: { status: "trialing" } })],
  ["has turned a free trial off", buys(A, 28, 35, { period: "TRIAL", known: { status: "trialing" } }), off(A, 29, 28, 35, { period: "TRIAL" })],
  ["has Plus for life", [5, (p) => sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`)]],
  ["was given Plus for good", [5, (p) => sql(`insert into public.entitlements (user_id, is_supporter, plus_until, plus_source) values ('${p.id}', false, '2099-12-31', 'legacy')`)]],
  ["has a gift of Plus already", opens("plus", 60, 10)],
  ["has a gift of Pro already", opens("pro", 60, 10)],
];
const people = STAND.flatMap(([kind, ...steps]) => ["plus", "pro"].map((tier) => ({ kind, tier, steps })));
await each(people, async (x) => { x.p = await person("Reader Example"); });
for (const d of [...new Set(people.flatMap((x) => x.steps.map(([on]) => on))), LAST].sort((a, b) => a - b)) {
  if (d > today) { await laterWords(d - today); today = d; await wait(400); }
  await each(people, async (x) => { for (const [on, f] of x.steps) if (on === d) { await f(x.p); await wait(1200); } });
}

await each(people, async (x) => { x.was = await plan(x.p); x.box = (await claim(x.p, await gift(x.p, { tier: x.tier, days: 30 }))).json ?? {}; x.named = far(x.tier === "pro" ? x.box.proUntil : x.box.plusUntil); await wait(1300); x.then = await plan(x.p); });
await laterWords(2 * HOUR); await look(); await wait(2500); console.log("");
for (const x of people) {
  x.is = await plan(x.p); const stands = far(x.tier === "pro" ? x.is?.pro_until : x.is?.plus_until), same = JSON.stringify(x.was) === JSON.stringify(x.then);
  const right = x.box.waits ? same : x.named === null || x.named > 9000 ? stands > 9000 : stands !== null && Math.abs(stands + 2 * HOUR - x.named) < 0.02;
  check(right, `${x.kind}, and opens 30 days of ${x.tier === "pro" ? "Pro" : "Plus"}: the box says ${x.box.waits ? `that it waits${same ? "" : ", but the row moved"}` : show(x.named)}${x.box.waits ? "" : `; two hours on, ${show(stands)} stand`}${right ? "" : `   [before: ${say(x.was)}; then: ${say(x.then)}; at the end: ${say(x.is)}]`}`);
}
const short = people.filter((x) => x.box.waits && x.named < Math.max(far(x.was?.plus_until) ?? 0, far(x.was?.pro_until) ?? 0) - 1);
note(`a box in an older app, that knows no waiting, is told a day before the end of what they have: ${short.map((x) => `${x.kind}, ${x.tier}: ${show(x.named)}`).join("; ") || "never"}`);
end();
