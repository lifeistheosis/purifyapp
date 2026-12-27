// The two queries beside the plan, tried on a throwaway database with every migration, filled by the website's own
// routes as they are today and by made-up people alone.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> ../../gift-days/trial/queries
import { randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

import { call, check, claim, end, faults, gift, person, plan, rows, say, session, sql, store, wait } from "../../gift/check/lib.mjs";

const read = (f) => readFileSync(path.join(import.meta.dirname, "..", f), "utf8").replace(/^--.*$/gm, "").replace(/;\s*$/, "");
const lost = async (p) => (await rows(read("who-lost-one.sql"))).filter((r) => r.member === p.id);
const KEPT = 1200; // the webhook keeps its event after it has answered
const says = async (p, ...word) => { await store(p, ...word); await wait(KEPT); };
/** Everything of one person, so many days ago. */
const ago = (p, days) => { const by = (cols) => cols.map((c) => `${c} = ${c} - interval '${days} days'`).join(", "); return sql(`begin; set local session_replication_role = replica;
  update public.gifts set ${by(["claimed_at"])} where user_id = '${p.id}'; update public.entitlements set ${by(["plus_until", "pro_until"])} where user_id = '${p.id}';
  update public.plus_events set ${by(["created_at", "event_at", "purchased_at", "expires_at"])} where user_id = '${p.id}'; commit`); };
const friend = async (p) => { const id = randomUUID(); await sql(`insert into public.gifts (id, user_id, tier, days, from_name, stripe_session_id, created_by_email) values ('${id}', '${p.id}', 'plus', 30, 'Peter Example', 'cs_test_${id}', 'gift:stripe')`); await claim(p, id); };
const year = async (p) => { const code = [...randomBytes(24)].map((b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join(""); await sql(`insert into public.gift_cards (code, from_name, to_name, to_email, amount_cents, currency, stripe_session_id) values ('${code}', 'Peter Example', 'Payer Example', 'payer@example.com', 100, 'usd', 'cs_test_${code}')`); const r = await call("/api/gifts/card/redeem", { body: { code }, as: await session(p) }); await claim(p, r.json.gift.id); };
const is = (found, want) => found.length === 1 && Object.entries(want).every(([k, v]) => (typeof v === "number" ? Math.abs(Number(found[0][k]) - v) < 0.11 : found[0][k] === v));
const tell = (found) => found.map((r) => `${r.taken}, ${r.kind}, ${r.tier} ${r.days}, ${r.first_word ?? "no word yet"}, ${r.days_left ?? "?"} days left, the row now "${r.plan_now}"`).join("; ") || "not listed";

console.log("\nwho-lost-one.sql\n");
await faults([]);
{ const p = await person(); await says(p, "INITIAL_PURCHASE", 12); await ago(p, 200); } // so the words are kept since 200 days ago
const cases = [
  ["Google, one of ours, a renewal", { taken: "yes", kind: "from us", days_left: 90, first_word: "RENEWAL" }, async (p) => { await says(p, "INITIAL_PURCHASE", 12); await claim(p, await gift(p)); await says(p, "RENEWAL", 42); }],
  ["Apple, a friend's month, the renewal turned off", { taken: "yes", kind: "a friend's month, paid for", days_left: 30, first_word: "CANCELLATION" }, async (p) => { await says(p, "INITIAL_PURCHASE", 12, { shop: "APP_STORE" }); await friend(p); await says(p, "CANCELLATION", 12, { shop: "APP_STORE" }); }],
  ["the website, a year by email, a failed card", { taken: "yes", kind: "a year by email, paid for", days_left: 365, first_word: "BILLING_ISSUE" }, async (p) => { await says(p, "INITIAL_PURCHASE", 12, { shop: "RC_BILLING" }); await year(p); await says(p, "BILLING_ISSUE", 12, { shop: "RC_BILLING" }); }],
  ["has nothing, opens 90 days, begins a trial ten days later", { taken: "yes", days_left: 80, paid_when_opened: false }, async (p) => { await claim(p, await gift(p)); await ago(p, 10); await says(p, "INITIAL_PURCHASE", 7, { period: "TRIAL" }); }],
  ["Pro, given to one who pays for Pro, a renewal", { taken: "yes", tier: "pro", days_left: 90 }, async (p) => { await says(p, "INITIAL_PURCHASE", 12, { pro: true }); await claim(p, await gift(p, { tier: "pro" })); await says(p, "RENEWAL", 42, { pro: true }); }],
  ["pays, opened one, no word since", { taken: "next", days: 90 }, async (p) => { await says(p, "INITIAL_PURCHASE", 12); await claim(p, await gift(p)); }],
  ["opened before the words were kept", { taken: "maybe" }, async (p) => { await claim(p, await gift(p)); await ago(p, 230); await says(p, "RENEWAL", 40); }],
  ["Pro, given to one who pays for Plus, a renewal: Pro stands", null, async (p) => { await says(p, "INITIAL_PURCHASE", 12); await claim(p, await gift(p, { tier: "pro" })); await says(p, "RENEWAL", 42); }],
  ["a gift used up before they bought", null, async (p) => { await claim(p, await gift(p, { days: 30 })); await ago(p, 45); await says(p, "INITIAL_PURCHASE", 30); }],
  ["a gift, and no store at all", null, async (p) => { await claim(p, await gift(p)); }],
  ["test money is no word of a store", null, async (p) => { await claim(p, await gift(p)); await sql(`insert into public.plus_events (event_id, user_id, type, store, environment, product_id, event_at, purchased_at, expires_at) values ('${randomUUID()}', '${p.id}', 'INITIAL_PURCHASE', 'PLAY_STORE', 'SANDBOX', 'purify_plus', now(), now(), now() + interval '5 minutes')`); }],
];
for (const [what, want, lives] of cases) { const p = await person(); await lives(p); const found = await lost(p); check(want ? is(found, want) : !found.length, `${what}: ${tell(found)}; ${say(await plan(p))}`); }
{ const p = await person(); await says(p, "INITIAL_PURCHASE", 12); await claim(p, await gift(p)); await claim(p, await gift(p, { days: 30 })); await says(p, "CANCELLATION", 12); const found = await lost(p); check(found.length === 2 && found.every((r) => r.taken === "yes" && Number(r.days_left) === r.days), `two gifts, the renewal turned off: ${tell(found)}`); }

console.log("\nwhat-the-stores-say.sql\n");
await sql("delete from public.plus_events");
const LAST = "a paid Pro that the row does not hold", noPro = (list) => (list.at(-1)?.asked === LAST && list.filter((r) => r.asked === LAST).length === 1 ? Number(list.at(-1).times) : NaN);
{ const none = await rows(read("what-the-stores-say.sql")); check(none.length === 1 && noPro(none) === 0, "with no word kept, one row alone, and it says 0"); }
const kept = (p, type, shop, at, from, to, { reason = null, product = "purify_plus:monthly", late = "2 seconds" } = {}) => { const day = (d) => (d === null ? "null" : `now() + interval '${d} days'`); return sql(`insert into public.plus_events (event_id, user_id, type, store, reason, environment, product_id, event_at, created_at, purchased_at, expires_at) values ('${randomUUID()}', '${p.id}', '${type}', '${shop}', ${reason ? `'${reason}'` : "null"}, 'PRODUCTION', '${product}', ${day(at)}, ${day(at)} + interval '${late}', ${day(from)}, ${day(to)})`); };
{ const p = await person(), q = await person(), r = await person(), refund = { reason: "CUSTOMER_SUPPORT" }, pro = { product: "net.purifyapp.purify.pro.yearly" }, unnamed = { product: "prod_example" };
  await kept(p, "INITIAL_PURCHASE", "PLAY_STORE", -100, -100, -70); await kept(p, "RENEWAL", "PLAY_STORE", -70, -70, -40, { late: "3 hours" }); await kept(p, "BILLING_ISSUE", "PLAY_STORE", -40, -70, -40);
  await kept(p, "RENEWAL", "PLAY_STORE", -35, -35, -10); await kept(p, "CANCELLATION", "PLAY_STORE", -20, -35, -20, refund); await kept(p, "EXPIRATION", "PLAY_STORE", -20, -35, -20, refund);
  await kept(q, "RENEWAL", "APP_STORE", -50, -50, 315, pro); await kept(q, "CANCELLATION", "APP_STORE", -10, -50, 315, { ...pro, ...refund });
  await kept(r, "INITIAL_PURCHASE", "RC_BILLING", -200, -200, -170, unnamed); await kept(r, "RENEWAL", "RC_BILLING", -100, -100, -70, unnamed); await kept(r, "SUBSCRIPTION_PAUSED", "RC_BILLING", -90, null, -70, unnamed); await kept(r, "EXPIRATION", "RC_BILLING", -70, -99, -70, unnamed); }
const answer = await rows(read("what-the-stores-say.sql"));
for (const [asked, shop, said, times] of [
  ["a renewal begins", "PLAY_STORE", "where the last period ended", 1], ["a renewal begins", "PLAY_STORE", "within 40 days of its end", 1], ["a renewal begins", "RC_BILLING", "later than 40 days after", 1], ["a renewal begins", "APP_STORE", "with no period told before it", 1],
  ["a refund names", "PLAY_STORE", "the moment of the refund", 1], ["a refund names", "APP_STORE", "the end of the period", 1], ["a failed card names", "PLAY_STORE", "the end of the period", 1], ["an expiry names", "PLAY_STORE", "its own moment", 1],
  ["a word that lacks its start or its end", "RC_BILLING", "SUBSCRIPTION_PAUSED, no start", 1], ["the plan by the product's name", "RC_BILLING", "prod_example: does not say", 4], ["the plan by the product's name", "APP_STORE", "net.purifyapp.purify.pro.yearly: Pro", 2], ["a word of the end names", "PLAY_STORE", "a period told before", 3], ["a word of the end names", "RC_BILLING", "a period not told before", 1], ["a word comes", "PLAY_STORE", "later", 1],
]) check(answer.some((r) => r.asked === asked && r.store === shop && r.answer === said && Number(r.times) === times), `${asked}, ${shop}: ${said}`);

// Who pays for Pro: the member above whose row holds nothing, one whose row says Plus alone, one whose row says a Pro that is over. Not the five after them.
{ const pro = { product: "purify_pro:yearly" }, row = (p, plus, to) => sql(`insert into public.entitlements (user_id, plus_until, plus_source, pro_until) values ('${p.id}', now() + interval '${plus} days', 'apple', ${to === null ? "null" : `now() + interval '${to} days'`}) on conflict (user_id) do update set plus_until = excluded.plus_until, pro_until = excluded.pro_until`);
  for (const [plus, to, ...words] of [
    [12, null, ["PRODUCT_CHANGE", -1, -18, 12, {}], ["RENEWAL", -1, -1, 364, pro]], [12, -30, ["RENEWAL", -30, -30, 335, pro]],
    [364, 364, ["RENEWAL", -1, -1, 364, pro]], [12, null, ["RENEWAL", -60, -60, 305, pro], ["EXPIRATION", -3, -60, -3, pro]], [12, null, ["RENEWAL", -18, -18, 12, { product: "prod_example" }]], [12, null, ["RENEWAL", -18, -18, 12, {}]],
  ]) { const p = await person(); await row(p, plus, to); for (const [type, at, from, end, more] of words) await kept(p, type, "APP_STORE", at, from, end, more); }
  const test = await person(); await sql(`insert into public.plus_events (event_id, user_id, type, store, environment, product_id, event_at, purchased_at, expires_at) values ('${randomUUID()}', '${test.id}', 'INITIAL_PURCHASE', 'APP_STORE', 'SANDBOX', 'purify_pro', now(), now(), now() + interval '30 days')`); }
{ const said = noPro(await rows(read("what-the-stores-say.sql"))); check(noPro(answer) === 1 && said === 3, `${LAST}: the three who pay for it, and nobody else (it says ${said})`); }

const all = () => sql("select md5(string_agg(x::text, '')) from (select * from public.entitlements order by user_id) x"); const was = await all(); await rows(read("who-lost-one.sql")); await rows(read("what-the-stores-say.sql")); check(was === (await all()), "neither query changes a row");
end();
