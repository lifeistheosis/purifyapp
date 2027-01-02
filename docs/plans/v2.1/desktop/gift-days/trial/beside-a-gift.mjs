// What the unit tests try in memory alone, on a true Postgres with every migration and through the website's real routes
// (F-53, part 1): each finding that the mend closes, told in every order, late and twice; and what can stand beside an
// opened gift: a free week, a plan that moves between two accounts, a product whose name says neither Plus nor Pro, and
// a word that could not be kept.
//
//   GIFT_DAYS=2020-01-01 CRON_SECRET=rehearsal node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> ../../gift-days/trial/beside-a-gift [--built]
//   One part: beside-a-gift:words, moves, unnamed, unkept, week. The week is for everybody in the database, so it comes last.
import { randomUUID } from "node:crypto";

const { call, check, claim, daysFrom, end, fault, faults, gift, happens, laterWords, person, plan, rows, say, sql, tell } = await import(new URL("lib.mjs", new URL(process.env.LIB ?? "../../gift/check/", import.meta.url)));

const DAY = 864e5, part = process.argv[2], doing = (p) => !part || part === p;
const GOOGLE = "PLAY_STORE", APPLE = "APP_STORE", WEB = "RC_BILLING", SHOPS = [GOOGLE, APPLE, WEB], NAME = { [GOOGLE]: "google", [APPLE]: "apple", [WEB]: "stripe" };
let today = 0;
const on = async (day) => { if (day > today) await laterWords(day - today); today = day; };
const ms = (day) => Math.round(Date.now() + (day - today) * DAY);
const look = async () => { const r = await call("/api/cron/lifecycle", { method: "GET", headers: { "x-cron-secret": process.env.CRON_SECRET ?? "" }, timeout: 240_000 }); if (r.status !== 200) throw new Error(`the look was answered ${r.status}: CRON_SECRET=rehearsal before the command`); };
const each = async (todo, f, side = 8) => { const q = [...todo]; await Promise.all(Array.from({ length: side }, async () => { while (q.length) await f(q.shift()); })); };
const orders = (all) => (all.length < 2 ? [[...all]] : all.flatMap((x, i) => orders(all.toSpliced(i, 1)).map((rest) => [x, ...rest])));

/** It happened on day `said`, of a plan that is paid from day `from` to day `to`: RevenueCat knows it, and this is its word. */
const word = (p, type, said, { shop = GOOGLE, pro = false, product, from = 0, to = 30, ...more } = {}) =>
  happens(p, type, new Date(ms(to)).toISOString(), { shop, pro, ...(product ? { product } : {}), start: ms(from), more: { event_timestamp_ms: ms(said), ...more } });
const taken = async (e) => { const r = await tell(e); if (r.status !== 200) throw new Error(`${e.type} was answered ${r.status} ${r.text.slice(0, 160)}`); };
const says = async (...of) => taken(await word(...of));
const opens = async (p, days, tier = "plus") => claim(p, await gift(p, { tier, days }));
const near = (iso, day) => Math.abs((daysFrom(iso) ?? -1e6) - (day - today)) < 0.02;
/** Plus to that day, by that name; Pro too, or none that runs. */
const has = (row, { to, name, pro = null, renews }) => !!row && near(row.plus_until, to) && row.plus_source === name && (pro === null ? !((daysFrom(row.pro_until) ?? 0) > 0) : near(row.pro_until, pro)) && (renews === undefined || row.auto_renew === renews) && row.billing_issue_at === null;

await faults([]);

if (doing("words")) {
  console.log("\nEach finding, in every order, late, once and twice, without a gift and beside one of 90 days\n");
  const refund = { cancel_reason: "CUSTOMER_SUPPORT" }, card = { cancel_reason: "BILLING_ERROR" };
  const STORIES = SHOPS.flatMap((shop) => [false, true].flatMap((pro) => {
    const kind = pro ? "pro" : "plus", plain = { shop, pro }, year = { shop, pro, product: `purify_${kind}_year` };
    const other = shop === GOOGLE ? WEB : GOOGLE, paid = shop === APPLE ? "RENEWAL" : "INITIAL_PURCHASE";
    return [
      { what: "F-62, a failed card and the payment that mended it", words: [["BILLING_ISSUE", 30, { ...plain, grace_period_expiration_at_ms: 46 }], ["CANCELLATION", 30, { ...plain, ...card }], ["RENEWAL", 33, { ...plain, from: 30, to: 60 }]], stands: { ...plain, from: 30, to: 60 } },
      { what: "F-63, a renewal, and turned off and on again after it", words: [["RENEWAL", 30, { ...plain, from: 30, to: 60 }], ["CANCELLATION", 32, { ...plain, from: 30, to: 60, cancel_reason: "UNSUBSCRIBE" }], ["UNCANCELLATION", 33, { ...plain, from: 30, to: 60 }]], stands: { ...plain, from: 30, to: 60 } },
      { what: "F-69, a year in another store, and the refund of the month", words: [["INITIAL_PURCHASE", 20, { ...year, shop: other, from: 20, to: 386 }], ["CANCELLATION", 25, { ...plain, ...refund }], ["EXPIRATION", 25, { ...plain, to: 25, expiration_reason: "CUSTOMER_SUPPORT" }]], stands: { ...year, shop: other, from: 20, to: 386 } },
      { what: "F-79, a month changed to a year at once", words: [[paid, 31, { ...year, from: 31, to: 397 }], ["PRODUCT_CHANGE", 31, { ...plain, from: 30, to: 60, new_product_id: year.product }]], first: [["RENEWAL", 30, { ...plain, from: 30, to: 60 }]], stands: { ...year, from: 31, to: 397 } },
      ...(pro || shop !== APPLE ? [] : [{ what: "F-73, a year of Plus changed for a month of Pro", year: true, words: [["RENEWAL", 31, { shop, pro: true, from: 31, to: 61 }], ["PRODUCT_CHANGE", 31, { ...year, from: 0, to: 366, new_product_id: "purify_pro" }]], stands: { shop, pro: true, from: 31, to: 61 } }]),
    ].map((s) => ({ ...s, who: `${s.what} (${NAME[shop]}, ${kind})`, begins: s.year ? { ...year, to: 366 } : plain }));
  }));
  const people = STORIES.flatMap((s) => orders(s.words).flatMap((order) => [1, 2].flatMap((times) => [0, 90].map((days) => ({ s, order, times, days })))));
  await each(people, async (x) => { x.p = await person("Reader Example"); await says(x.p, "INITIAL_PURCHASE", 0, x.s.begins); });
  await on(10);
  await each(people.filter((x) => x.days), (x) => opens(x.p, x.days));
  await on(34);
  const wrong = new Map();
  await each(people, async (x) => {
    for (const w of x.s.first ?? []) await says(x.p, ...w);
    // RevenueCat knows of each since it happened; then its words come in the order of this life.
    const made = new Map();
    for (const w of x.s.words) { const more = { ...w[2] }; if (more.grace_period_expiration_at_ms) more.grace_period_expiration_at_ms = ms(more.grace_period_expiration_at_ms); made.set(w, await word(x.p, w[0], w[1], more)); }
    for (const w of x.order) await taken(made.get(w));
    if (x.times === 2) for (const w of x.order.toReversed()) await taken(made.get(w));
    const { shop, pro, product, from, to } = x.s.stands, is = await plan(x.p);
    const ok = has(is, { to, pro: pro ? to : null, name: NAME[shop], renews: true });
    await says(x.p, "CANCELLATION", 34, { shop, pro, product, from, to, cancel_reason: "UNSUBSCRIBE" });
    const off = await plan(x.p), still = has(off, { to: to + x.days, pro: pro ? to : null, name: x.days ? "gift" : NAME[shop], renews: false });
    if (!ok || !still) (wrong.get(x.s) ?? wrong.set(x.s, []).get(x.s)).push(`${x.order.map((w) => w[0]).join(", ")}${x.times === 2 ? ", twice" : ""}${x.days ? ", beside a gift" : ""}: ${say(is)}; renewal off: ${say(off)}`);
  });
  for (const s of STORIES) { const all = people.filter((x) => x.s === s).length, bad = wrong.get(s) ?? []; check(!bad.length, `${s.who}: ${all - bad.length} of ${all} ways end right${bad.length ? `. ${bad[0]}` : ""}`); }
}

if (doing("moves")) {
  console.log("\nA plan that moves to another account, each of the two with a gift of 30 days\n");
  today = 0;
  const people = await Promise.all(SHOPS.map(async (shop) => ({ shop, from: await person("Anna Example"), to: await person("Peter Example") })));
  await each(people, (x) => says(x.from, "INITIAL_PURCHASE", 0, { shop: x.shop }));
  await on(2); await each(people, (x) => opens(x.to, 30));
  await on(5); await each(people, (x) => opens(x.from, 30));
  await on(10);
  await each(people, (x) => taken({ type: "TRANSFER", id: randomUUID(), store: x.shop, environment: "PRODUCTION", event_timestamp_ms: ms(10), transferred_from: [x.from.id], transferred_to: [x.to.id] }));
  await look();
  for (const x of people) { const kept = await rows(`select user_id, reason, product_id, expires_at, price_usd from public.plus_events where type = 'TRANSFER' and user_id in ('${x.from.id}', '${x.to.id}')`); check(kept.length === 2 && kept.every((k) => k.product_id === null && k.expires_at === null && k.price_usd === null), `${NAME[x.shop]}: the move is kept for both accounts, with whose it was, the store and the day, and nothing else`); }
  for (const x of people) { const row = await plan(x.from); check(has(row, { to: 60, name: "gift" }), `${NAME[x.shop]}: the one it left has the plan to the day it was paid to, and the whole gift after it: ${say(row)}`); }
  await on(30); await each(people, (x) => says(x.to, "RENEWAL", 30, { shop: x.shop, from: 30, to: 60 }));
  for (const x of people) { const row = await plan(x.to); check(has(row, { to: 60, name: NAME[x.shop], renews: true }), `${NAME[x.shop]}: the one it came to pays from now on, and their gift waits: ${say(row)}`); }
  await on(60); await each(people, (x) => says(x.to, "EXPIRATION", 60, { shop: x.shop, from: 30, to: 60, expiration_reason: "UNSUBSCRIBE" }));
  // Eight days of their gift were used before the plan came.
  for (const x of people) { const row = await plan(x.to); check(has(row, { to: 82, name: "gift" }), `${NAME[x.shop]}: and is over: the 22 days that were left when it came begin: ${say(row)}`); }
}

if (doing("unnamed")) {
  console.log("\nA product whose name says neither Plus nor Pro, beside a gift of 30 days\n");
  today = 0;
  const people = await Promise.all(SHOPS.flatMap((shop) => [false, true].map(async (pro) => ({ shop, pro, p: await person("Reader Example") }))));
  await each(people, (x) => opens(x.p, 30));
  await on(10); await each(people, (x) => says(x.p, "INITIAL_PURCHASE", 10, { shop: x.shop, pro: x.pro, product: "membership_a", from: 10, to: 40 }));
  await on(40); await each(people, (x) => says(x.p, "EXPIRATION", 40, { shop: x.shop, pro: x.pro, product: "membership_a", from: 10, to: 40, expiration_reason: "UNSUBSCRIBE" }));
  for (const x of people) { const row = await plan(x.p); check(has(row, { to: 60, name: "gift" }), `${NAME[x.shop]}, ${x.pro ? "Pro" : "Plus"}: the word itself says which plan it is, and the 20 days left begin: ${say(row)}`); }
}

if (doing("unkept")) {
  console.log("\nA word that cannot be kept\n");
  today = 0;
  const people = await Promise.all(SHOPS.flatMap((shop) => [0, 30].map(async (days) => ({ shop, days, p: await person("Reader Example") }))));
  await each(people, async (x) => { await says(x.p, "INITIAL_PURCHASE", 0, { shop: x.shop }); if (x.days) await opens(x.p, x.days); });
  await on(30);
  for (const x of people) {
    const e = await word(x.p, "RENEWAL", 30, { shop: x.shop, from: 30, to: 60 });
    await fault({ method: "POST", path: "^/rest/v1/plus_events$", when: "before", how: "500", about: x.p.id, times: 1 });
    const first = (await tell(e)).status, then = (await tell(e)).status, row = await plan(x.p);
    check(first === (x.days ? 500 : 200) && then === 200 && has(row, { to: 60, name: NAME[x.shop], renews: true }), `${NAME[x.shop]}, ${x.days ? "with a gift: it is asked for again, and then taken" : "without a gift: taken at once, as today"} (${first}, ${then}): ${say(row)}`);
  }
  await faults([]);
}

if (doing("week")) {
  console.log("\nA free week for everybody, on day 5 to day 12, beside a gift of 30 days\n");
  today = 0;
  const made = async (who) => ({ who, p: await person("Reader Example") });
  const before = await made("opened the gift before it, and buys on day 10"), within = await made("opened the gift within it, and buys on day 20"), pays = await made("pays to day 30, and opened the gift on day 10");
  await opens(before.p, 30); await says(pays.p, "INITIAL_PURCHASE", 0, {});
  await on(5);
  const kinds = async () => Object.fromEntries((await rows(`select user_id, kind from public.plus_weeks where user_id in ('${before.p.id}', '${within.p.id}', '${pays.p.id}')`)).map((w) => [w.user_id, w.kind]));
  await sql("select count(*) from public.start_plus_week('a-made-up-week', now() + interval '7 days', 7)");
  const is = await kinds(); check(is[before.p.id] === "added" && is[within.p.id] === "running" && is[pays.p.id] === "kept", `the week is added to the gift, runs for who has nothing, and is kept for who pays (${Object.values(is).join(", ")})`);
  await on(7); await opens(within.p, 30);
  await on(10); await opens(pays.p, 30); await says(before.p, "INITIAL_PURCHASE", 10, { from: 10, to: 40 });
  { const row = await plan(before.p); check(has(row, { to: 40, name: "google", renews: true }), `${before.who}: the plan's own day, and the gift waits: ${say(row)}`); }
  { const row = await plan(within.p); check(has(row, { to: 42, name: "gift" }), `${within.who}: the gift begins after the week: ${say(row)}`); }
  await on(12.1); await sql("select public.end_plus_weeks()"); await look();
  { const row = await plan(within.p); check(has(row, { to: 42, name: "gift" }), `${within.who}: the week is over, and not a day of the gift went with it: ${say(row)}`); }
  await on(20); await says(within.p, "INITIAL_PURCHASE", 20, { from: 20, to: 50 });
  await on(30); await says(pays.p, "EXPIRATION", 30, { to: 30, expiration_reason: "UNSUBSCRIBE" });
  { const row = await plan(pays.p); check(has(row, { to: 60, name: "gift" }), `${pays.who}: their plan is over, and the gift begins: ${say(row)}`); }
  await on(40); await says(before.p, "EXPIRATION", 40, { from: 10, to: 40, expiration_reason: "UNSUBSCRIBE" });
  { const row = await plan(before.p); check(has(row, { to: 67, name: "gift" }), `${before.who}: the plan is over, and the 27 days that were left of the gift and its week begin: ${say(row)}`); }
  await on(50); await says(within.p, "EXPIRATION", 50, { from: 20, to: 50, expiration_reason: "UNSUBSCRIBE" });
  { const row = await plan(within.p); check(has(row, { to: 72, name: "gift" }), `${within.who}: the plan is over, and the 22 days that were left begin: ${say(row)}`); }
  await on(60.1); await look();
  { const row = await plan(pays.p); check(!!row && near(row.plus_until, 67.1) && row.plus_source === "comp", `${pays.who}: the gift is used up, and the week that was kept for them begins by itself: ${say(row)}`); }
  await on(67.2); await sql("select public.end_plus_weeks()"); await look();
  { const row = await plan(pays.p); check(!((daysFrom(row?.plus_until) ?? 0) > 0), `${pays.who}: and is over after seven days: ${say(row)}`); }
}
end();
