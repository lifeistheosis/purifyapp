// The two queries beside the plan, and the statement that gives back what was paid for (pro-beside-plus/give-back.sql),
// tried on a throwaway database with every migration, filled by the website's own routes as they are today and by made-up
// people alone. On a tree with the mends fewer members lose anything, and the queries have to find just as many.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> ../../gift-days/trial/queries
//   GIFT_DAYS=off before it on a tree with the mend of F-53: the list is of gifts that were lost without it.
import { randomBytes, randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { call, calls, check, claim as tap, end, fault, faults, gift, happens, person, plan, rows, say, session, sql, store, tell as send, wait } from "../../gift/check/lib.mjs";

/** SQLS=<a folder>: the count and the statement from there, to try another line on the same people. */
const file = (f) => readFileSync(process.env.SQLS && /what-the-stores-say|give-back/.test(f) ? path.join(process.env.SQLS, path.basename(f)) : path.join(import.meta.dirname, "..", f), "utf8");
const read = (f) => file(f).replace(/^--.*$/gm, "").trim().replace(/;$/, "");
const lost = async (p) => (await rows(read("who-lost-one.sql"))).filter((r) => r.member === p.id);
const KEPT = 1200; // the webhook keeps its event after it has answered
/** They open a gift. Since audit F-66 it is marked with the second it was opened in and a part of it drawn by lot, so what comes next waits until that second is over. */
const claim = async (...a) => { const r = await tap(...a); await wait(1100); return r; };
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
/** A gift that a word took before this is lost, and one since then comes back by itself. The query names the moment, and so does the code. */
const MOMENT = Date.parse(/timestamptz '(\d{4}-\d\d-\d\d) (\d\d:\d\d)\+00'/.exec(file("who-lost-one.sql")).slice(1, 3).join("T") + "Z"), BEFORE = Math.ceil((Date.now() - MOMENT) / 864e5) + 1;
const CODE = path.join(process.env.TREE, "lib/gifts/days.server.ts");
if (existsSync(CODE)) check(Date.UTC(.../COUNTS_FROM = Date\.UTC\(([\d, ]+)\)/.exec(readFileSync(CODE, "utf8"))[1].split(",").map(Number)) === MOMENT, `the code counts from the same moment, ${new Date(MOMENT).toISOString()}`);
{ const p = await person(); await says(p, "INITIAL_PURCHASE", 12); await ago(p, 200); } // so the words are kept since 200 days ago
const cases = [
  ["Google, one of ours, a renewal", { taken: "yes", kind: "from us", days_left: 90, first_word: "RENEWAL" }, async (p) => { await says(p, "INITIAL_PURCHASE", 12); await claim(p, await gift(p)); await says(p, "RENEWAL", 42); }],
  ["Apple, a friend's month, the renewal turned off", { taken: "yes", kind: "a friend's month, paid for", days_left: 30, first_word: "CANCELLATION" }, async (p) => { await says(p, "INITIAL_PURCHASE", 12, { shop: "APP_STORE" }); await friend(p); await says(p, "CANCELLATION", 12, { shop: "APP_STORE" }); }],
  ["the website, a year by email, a failed card", { taken: "yes", kind: "a year by email, paid for", days_left: 365, first_word: "BILLING_ISSUE" }, async (p) => { await says(p, "INITIAL_PURCHASE", 12, { shop: "RC_BILLING" }); await year(p); await says(p, "BILLING_ISSUE", 12, { shop: "RC_BILLING" }); }],
  ["has nothing, opens 90 days, begins a trial ten days later", { taken: "yes", days_left: 80, paid_when_opened: false }, async (p) => { await claim(p, await gift(p)); await ago(p, 10); await says(p, "INITIAL_PURCHASE", 7, { period: "TRIAL" }); }],
  ["Pro, given to one who pays for Pro, a renewal", { taken: "yes", tier: "pro", days_left: 90 }, async (p) => { await says(p, "INITIAL_PURCHASE", 12, { pro: true }); await claim(p, await gift(p, { tier: "pro" })); await says(p, "RENEWAL", 42, { pro: true }); }],
  ["a renewal since the mend counts", { taken: "back", kind: "from us", days_left: 90, first_word: "RENEWAL" }, async (p) => { await says(p, "INITIAL_PURCHASE", 12); await claim(p, await gift(p)); await says(p, "RENEWAL", 42); }, true],
  ["pays, opened one, no word since", { taken: "next", days: 90 }, async (p) => { await says(p, "INITIAL_PURCHASE", 12); await claim(p, await gift(p)); }],
  ["opened before the words were kept", { taken: "maybe" }, async (p) => { await claim(p, await gift(p)); await ago(p, 230); await says(p, "RENEWAL", 40); }],
  ["Pro, given to one who pays for Plus, a renewal: Pro stands", null, async (p) => { await says(p, "INITIAL_PURCHASE", 12); await claim(p, await gift(p, { tier: "pro" })); await says(p, "RENEWAL", 42); }],
  ["a gift used up before they bought", null, async (p) => { await claim(p, await gift(p, { days: 30 })); await ago(p, 45); await says(p, "INITIAL_PURCHASE", 30); }],
  ["a gift, and no store at all", null, async (p) => { await claim(p, await gift(p)); }],
  ["test money is no word of a store", null, async (p) => { await claim(p, await gift(p)); await sql(`insert into public.plus_events (event_id, user_id, type, store, environment, product_id, event_at, purchased_at, expires_at) values ('${randomUUID()}', '${p.id}', 'INITIAL_PURCHASE', 'PLAY_STORE', 'SANDBOX', 'purify_plus', now(), now(), now() + interval '5 minutes')`); }],
];
for (const [what, want, lives, since] of cases) { const p = await person(); await lives(p); if (!since) await ago(p, BEFORE); const found = await lost(p); check(want ? is(found, want) : !found.length, `${what}: ${tell(found)}; ${say(await plan(p))}`); }
{ const p = await person(); await says(p, "INITIAL_PURCHASE", 12); await claim(p, await gift(p)); await claim(p, await gift(p, { days: 30 })); await says(p, "CANCELLATION", 12); await ago(p, BEFORE); const found = await lost(p); check(found.length === 2 && found.every((r) => r.taken === "yes" && Number(r.days_left) === r.days), `two gifts, the renewal turned off: ${tell(found)}`); }

console.log("\nwhat-the-stores-say.sql\n");
await sql("delete from public.plus_events");
// The last rows: who has paid for more than their row holds, and how it came. Each is there also when it says 0.
const PRO = "a paid Pro that the row does not hold", PLUS = "a paid Plus that the row does not hold", PAST = "a paid Plus whose last days they did not have: a Pro on top of it was over first", IN_A_MINUTE = "a gift was opened within a minute of it";
const LAST = [`${PRO}: ${IN_A_MINUTE}`, `${PRO}: otherwise`, `${PLUS}: under a Pro that is over`, `${PLUS}: under a Pro that still runs`, `${PLUS}: ${IN_A_MINUTE}`, `${PLUS}: otherwise`, PAST];
const last = (list) => { const said = Object.fromEntries(list.map((r) => [`${r.asked}: ${r.answer}`, Number(r.times)])); return LAST.map((k) => said[k]); }; const owed = async () => last(await rows(read("what-the-stores-say.sql")));
const none = LAST.map(() => 0), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
{ const list = await rows(read("what-the-stores-say.sql")); check(list.length === LAST.length && same(last(list), none), "with no word kept, the last seven rows alone, and each says 0"); }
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
{ const said = await owed(); check(same(last(answer), none) && same(said, [0, 2, 0, 0, 0, 0, 0]), `${PRO}: the two who pay for it, and nobody else, not even whose Pro was refunded (it says ${said})`); }

const all = (of = "true") => sql(`select md5(string_agg(x::text, '')) from (select * from public.entitlements where ${of} order by user_id) x`); const was = await all(); await rows(read("who-lost-one.sql")); await rows(read("what-the-stores-say.sql")); check(was === (await all()), "neither query changes a row");

/** The one paste for Edgar, held against the reads it is made of, each asked by itself. */
const onePaste = async (when) => {
  if (process.env.SQLS) return;
  const paste = file("../one-sitting/one-paste.sql"), one = (...cells) => cells.filter((x) => x !== null).join(" | ");
  const apart = [...(await rows(read("../names/look.sql"))).map((r) => one("the names", ...Object.values(r))), ...(await rows(read("what-the-stores-say.sql"))).map((r) => one("the stores", ...Object.values(r))),
    ...(await rows(read("../page-true/ropes-look.sql"))).map((r) => one("the ropes", ...Object.values(r))), "the server may mark a gift | true"];
  const whole = await sql(`begin transaction read only; ${paste}\ncommit`), box = await rows(paste.replace(/^--.*$/gm, "").trim().replace(/;$/, ""));
  check(whole.split("\n").length === apart.length && same(whole.split("\n"), apart), `${when}: in a transaction that allows no write it says the same ${apart.length} lines as its reads one by one`);
  check(box.length === 1 && same(Object.keys(box[0]), ["copy_this"]) && box[0].copy_this === whole, `${when}: they come in one box`);
};
console.log("\none-sitting/one-paste.sql\n");
await sql("alter table auth.identities add column if not exists identity_data jsonb"); // the bench's own accounts have none, and the names' read asks for it
await onePaste("over the words kept so far");
{ const said = await sql(`begin transaction read only; ${file("../pro-beside-plus/give-back.sql")}\ncommit`).then(() => "nothing", (e) => e.message); check(/read-only transaction/.test(said), `the same transaction refuses give-back.sql, which writes: ${said}`); }

console.log("\npro-beside-plus/give-back.sql\n");
await sql("delete from public.plus_events; delete from public.entitlements");
const GOOGLE = { shop: "PLAY_STORE" }, APPLE = { shop: "APP_STORE" }, WEB = { shop: "RC_BILLING" }, pro = { pro: true }, HOUR = 3_600_000, refund = { more: { cancel_reason: "CUSTOMER_SUPPORT" } };
/** Their Pro is over now, an hour after it began or more. */
const over = (p, shop) => says(p, "EXPIRATION", 0, { ...shop, ...pro, start: Date.now() - HOUR });
/** What each of them writes the row with: the table's own function, or since the mends a change of the row, or the making of one. */
const WRITES = Object.fromEntries(Object.entries({ gift: "app/api/gifts/claim/route.ts", store: "app/api/billing/revenuecat/route.ts" }).map(([who, route]) => [who, /writeGrant/.test(readFileSync(path.join(process.env.TREE, route), "utf8")) ? ["PATCH", "POST"].map((method) => ({ method, path: "^/rest/v1/entitlements$" })) : [{ path: "upsert_entitlement" }]]));
const held = async (p) => { for (let i = 0; i < 60; i += 1) { if ((await calls()).some((c) => c.fault && `${c.path} ${c.body}`.includes(p.id))) return true; await wait(100); } return false; };
/** Two in one moment: the first has read the row and is about to write it when the second changes it, so what the first writes comes last. */
const crossed = async (p, who, first, second) => { for (const w of WRITES[who]) await fault({ ...w, ms: 2500, about: p.id, times: 1 }); const a = first(); if (!(await held(p))) check(false, `nothing of the first ${who} was held back, so the two never crossed`); await second(); await a; await wait(KEPT); };
const life = (p) => sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`);
// Who was hit: which of the last rows counts them, how they lived, and what they have paid for: days of Plus, of Pro, the shop, whether it renews, and the days they went without.
const hit = [
  ["a year of Plus in Google Play, turned off when they took Pro on the website, and that Pro was over ten days ago", 2, [355, -10, "google", false, 10], async (p) => { await says(p, "INITIAL_PURCHASE", 365, GOOGLE); await says(p, "INITIAL_PURCHASE", 30, { ...WEB, ...pro }); await says(p, "CANCELLATION", 365, GOOGLE); await over(p, WEB); await ago(p, 10); }],
  ["a year of Plus in the App Store, and a Pro in Google Play that is over", 2, [365, 0, "apple", true, 0], async (p) => { await says(p, "INITIAL_PURCHASE", 365, APPLE); await says(p, "INITIAL_PURCHASE", 30, { ...GOOGLE, ...pro }); await over(p, GOOGLE); }],
  ["a year of Plus in the App Store, and a Pro in Google Play that still runs", 3, [365, 30, "google", true, 0], async (p) => { await says(p, "INITIAL_PURCHASE", 365, APPLE); await says(p, "INITIAL_PURCHASE", 30, { ...GOOGLE, ...pro }); }],
  ["a gift of Plus, opened as they buy a month of Pro", 0, [90, 30, "apple", true, 0], async (p) => { const g = await gift(p); await crossed(p, "gift", () => claim(p, g), () => store(p, "INITIAL_PURCHASE", 30, { ...APPLE, ...pro })); }],
  ["a gift of thirty days, opened as they buy a year of Plus", 4, [365, null, "google", true, 0], async (p) => { const g = await gift(p, { days: 30 }); await crossed(p, "gift", () => claim(p, g), () => store(p, "INITIAL_PURCHASE", 365, GOOGLE)); }],
  ["a step up in the App Store whose two words cross", 1, [365, 365, "apple", true, 0], async (p) => { await says(p, "INITIAL_PURCHASE", 12, APPLE); await crossed(p, "store", () => store(p, "PRODUCT_CHANGE", 12, APPLE), () => store(p, "RENEWAL", 365, { ...APPLE, ...pro })); }],
  ["a step down from Pro to Plus in the App Store, and word that Pro is over comes after the payment for Plus", 2, [30, 0, "apple", true, 0], async (p) => { await says(p, "INITIAL_PURCHASE", 20, { ...APPLE, ...pro }); await ago(p, 20); await says(p, "RENEWAL", 30, APPLE); await says(p, "EXPIRATION", 0, { ...APPLE, ...pro, start: Date.now() - 20 * 24 * HOUR }); }],
  ["their first month of Plus, which the database never took", 5, [30, null, "google", true, 0], async (p) => { for (const w of WRITES.store) await fault({ ...w, when: "before", how: "500", about: p.id }); await send(await happens(p, "INITIAL_PURCHASE", 30, GOOGLE)); await wait(KEPT); }],
];
// Who is fine, or was given their money back: no row counts them, and nothing of theirs is touched.
const fine = {
  "pays for Plus": async (p) => says(p, "INITIAL_PURCHASE", 30, GOOGLE),
  "pays for Pro": async (p) => says(p, "INITIAL_PURCHASE", 30, { ...APPLE, ...pro }),
  "a month of Plus under a year of Pro": async (p) => { await says(p, "INITIAL_PURCHASE", 30, GOOGLE); await says(p, "INITIAL_PURCHASE", 365, { ...WEB, ...pro }); },
  "turned their Plus off, and it runs to its end": async (p) => { await says(p, "INITIAL_PURCHASE", 30, WEB); await says(p, "CANCELLATION", 30, WEB); },
  "Plus was over before that Pro was": async (p) => { await says(p, "INITIAL_PURCHASE", 30, GOOGLE); await says(p, "INITIAL_PURCHASE", 60, { ...WEB, ...pro }); await ago(p, 61); await says(p, "EXPIRATION", -31, { ...GOOGLE, start: Date.now() - 61 * 24 * HOUR }); await over(p, WEB); },
  "the year of Plus was refunded, and the refund names its last day": async (p) => { await says(p, "INITIAL_PURCHASE", 365, GOOGLE); await says(p, "INITIAL_PURCHASE", 30, { ...WEB, ...pro }); await says(p, "CANCELLATION", 365, { ...GOOGLE, ...refund }); await over(p, WEB); },
  "the year of Plus was refunded, and its end was told": async (p) => { await says(p, "INITIAL_PURCHASE", 365, GOOGLE); await says(p, "INITIAL_PURCHASE", 30, { ...WEB, ...pro }); await over(p, WEB); await says(p, "CANCELLATION", 0, { ...GOOGLE, ...refund }); await says(p, "EXPIRATION", 0, { ...GOOGLE, more: { expiration_reason: "CUSTOMER_SUPPORT" } }); },
  "in the App Store Pro took the place of their Plus, and is over": async (p) => { await says(p, "INITIAL_PURCHASE", 365, APPLE); await says(p, "PRODUCT_CHANGE", 365, APPLE); await says(p, "RENEWAL", 30, { ...APPLE, ...pro }); await over(p, APPLE); },
  "the same, and no word of that Plus names its start": async (p) => { await sql(`insert into public.entitlements (user_id, plus_until, pro_until, plus_source) values ('${p.id}', now() - interval '1 day', now() - interval '1 day', 'apple')`); await kept(p, "RENEWAL", "APP_STORE", -20, null, 345); await kept(p, "RENEWAL", "APP_STORE", -10, -10, -1, { product: "purify_pro:yearly" }); await kept(p, "EXPIRATION", "APP_STORE", -1, -10, -1, { product: "purify_pro:yearly" }); },
  "on the website their Plus was changed for a Pro, which is over": async (p) => { await says(p, "INITIAL_PURCHASE", 365, WEB); await says(p, "PRODUCT_CHANGE", 365, WEB); await says(p, "RENEWAL", 30, { ...WEB, ...pro }); await over(p, WEB); },
  "stepped down from Pro to Plus": async (p) => { await says(p, "INITIAL_PURCHASE", 20, { ...APPLE, ...pro }); await says(p, "PRODUCT_CHANGE", 20, { ...APPLE, ...pro }); await ago(p, 20); await says(p, "RENEWAL", 30, APPLE); },
  "their card failed, after a Pro on top was over": async (p) => { await says(p, "INITIAL_PURCHASE", 20, GOOGLE); await says(p, "INITIAL_PURCHASE", 5, { ...WEB, ...pro }); await over(p, WEB); await says(p, "BILLING_ISSUE", 3, GOOGLE); },
  "pays, and opened a gift in peace": async (p) => { await says(p, "INITIAL_PURCHASE", 30, GOOGLE); await claim(p, await gift(p)); },
  "Plus for life, an older Plus that still runs, and a Pro that is over": async (p) => { await says(p, "INITIAL_PURCHASE", 365, GOOGLE); await life(p); await says(p, "INITIAL_PURCHASE", 30, { ...WEB, ...pro }); await over(p, WEB); },
  "test money": async (p) => { await sql(`insert into public.plus_events (event_id, user_id, type, store, environment, product_id, event_at, purchased_at, expires_at) values ('${randomUUID()}', '${p.id}', 'INITIAL_PURCHASE', 'PLAY_STORE', 'SANDBOX', 'purify_plus', now(), now(), now() + interval '30 days')`); },
  "has nothing, and opened a gift": async (p) => { await claim(p, await gift(p)); },
};
const near = (iso, days) => (days === null ? iso === null : iso !== null && Math.abs((Date.parse(iso) - Date.now()) / (24 * HOUR) - days) < 0.02);
/** Their row holds less than they have paid for. Pro carries Plus, so its day counts for both; and more is no fault here, since a gift that is opened well goes on top of what they bought. */
const lacks = (row, [plus, proDays]) => { const at = (iso) => (iso ? (Date.parse(iso) - Date.now()) / (24 * HOUR) : -Infinity), has = at(row?.pro_until); return Math.max(at(row?.plus_until), has) < plus - 0.02 || (proDays !== null && has < proDays - 0.02); };
const right = (row, [plus, proDays, shop]) => !!row && near(row.plus_until, plus) && near(row.pro_until, proDays) && row.plus_source === shop;
const lived = await Promise.all([...hit.map(async ([what, i, want, lives]) => { const p = await person(); await lives(p); return { what, i, want, p, row: await plan(p) }; }), ...Object.entries(fine).map(async ([what, lives]) => { const p = await person(); await lives(p); return { what, p, row: await plan(p) }; })]);
await faults([]);
{ const p = await person(); await says(p, "INITIAL_PURCHASE", 30, GOOGLE); await says(p, "INITIAL_PURCHASE", 5, { ...WEB, ...pro }); await over(p, WEB); await ago(p, 31); await says(p, "EXPIRATION", -1, { ...GOOGLE, start: Date.now() - 31 * 24 * HOUR }); }
const were = lived.filter((x) => x.want), short = were.filter((x) => lacks(x.row, x.want)), others = `user_id not in (${short.map((x) => `'${x.p.id}'`).join(", ") || "gen_random_uuid()"})`;
for (const x of were) console.log(`      ${short.includes(x) ? "hit " : "well"}  ${x.what}: ${say(x.row)}`);
{ const count = LAST.map((_, i) => (i === 6 ? 1 : short.filter((x) => x.i === i).length)), said = await owed(); check(same(said, count), `the last rows count each of the ${short.length} who were hit where they belong, the one whose days are all gone by, and none of the ${Object.keys(fine).length} who are fine (${said})`); }
await onePaste("over the members who were hit");
const giveBack = async () => { const [head, tail] = file("../pro-beside-plus/give-back.sql").replace(/;\s*$/, "").split(/\n(?=select o\.user_id as member)/); return JSON.parse(await sql(`${head}\nselect coalesce(json_agg(x), '[]') from (${tail}) x`)); };
const before = await all(others), given = await giveBack();
check(given.length === short.length && short.every((x) => given.some((g) => g.member === x.p.id)), `it puts right the ${short.length} who were hit and nobody else`);
for (const x of short) { const row = await plan(x.p), g = given.find((y) => y.member === x.p.id); check(right(row, x.want) && row.auto_renew === x.want[3] && Number(g?.days_without) === x.want[4], `${x.what}: ${say(x.row)} is now ${say(row)}, ${g?.days_without} days without`); }
check(before === (await all(others)), "nobody else's row is touched");
check(same(await owed(), [0, 0, 0, 0, 0, 0, 1]) && !(await giveBack()).length, "asked again, the rows say 0 but for the days that are gone by, and a second time it finds nobody");
end();
