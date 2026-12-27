// A Plus they paid for that runs longer than the Pro on top of it (audit F-61), through the website's own route, on a real
// Postgres with every migration and its guards. Every person is made up, and RevenueCat is played by bench.mjs.
//
//   ends      eight pairs of stores, and four ways for Pro to be over: the year of Plus is theirs to its own last day
//   short     the same for a month of Plus that ends before that Pro, which is taken back early
//   silent    twelve ways for RevenueCat to say nothing: the year stands, by its own store, and he is told once
//   refunded  a Plus that was refunded does not come back, whichever word comes first, with RevenueCat's list behind, and
//             when word of the refund never came
//   apple     inside the App Store Pro takes the place of the Plus, and Apple gives the rest back
//   week      a free week that waits for their plans to end
//   life      Plus for life; Plus given for good to readers from before the paywall; and rows the code before left behind
//   race      two words in the same instant
//   node run.mjs <the tree> longer-plus          (or one part: longer-plus:ends)
import { asked, check, end, faults, happens, later, logged, mood, note, person, phone, plan, rows, rung, sql, stands, tell, took, wait, wrote } from "./lib.mjs";

const part = process.argv[2]; const owner = await person("Owner Example", { email: "owner@example.com" }); await phone(owner); await faults([]);
const GOOGLE = "PLAY_STORE", APPLE = "APP_STORE", WEB = "RC_BILLING"; const WORD = { [GOOGLE]: "google", [APPLE]: "apple", [WEB]: "stripe" }; const NAME = { [GOOGLE]: "Google", [APPLE]: "Apple", [WEB]: "the website" };
const PAIRS = Object.keys(WORD).flatMap((plus) => Object.keys(WORD).filter((pro) => plus !== APPLE || pro !== APPLE).map((pro) => [plus, pro]));
const TOLD = "plus.after_pro_not_checked", DID = "plus.after_pro", LOOK = "Purify: a member's billing needs a look";
const days = (iso) => (iso ? (new Date(iso).getUTCFullYear() >= 2900 ? "for life" : Math.round((Date.parse(iso) - Date.now()) / 8640) / 1e4) : "none"); const near = (a, b) => typeof a === "number" && Math.abs(a - b) < 0.02; const list = (a) => a.join(", ") || "nothing";

const cases = []; const add = (group, what, steps, want) => { if (!part || part === group) cases.push({ group, what, steps, want, seen: {} }); };
/** A purchase, or any other word of a plan. `until`: days from now, or the very day. */
const word = async (p, type, until, how) => { const r = await tell(await happens(p, type, until, how)); if (r.status !== 200) throw new Error(`${type} was answered ${r.status}: ${r.text.slice(0, 120)}`); };
const buy = (p, shop, until, how = {}) => word(p, "INITIAL_PURCHASE", until, { shop, ...how });
const over = (p, shop, how = {}) => plan(p).then((r) => word(p, "EXPIRATION", r.pro_until, { shop, pro: true, start: 1, ...how }));
const back = async (p, shop, pro, how = {}) => { for (const type of ["CANCELLATION", "EXPIRATION"]) await word(p, type, -0.00001, { shop, pro, start: 1, known: { refunded: true }, ...how }); };
/** RevenueCat sends word of the Plus whose renewal we turned off for them. */
const turnedOff = async (x, shop, until) => { if ((await took(x.p)).some((t) => t.startsWith("cancel"))) await word(x.p, "CANCELLATION", until, { shop }); };
const has = (x, plus, pro, source, renews) => { const r = x.row; const f = [];
  if (plus === null ? days(r?.plus_until) > 0 : plus === "for life" ? days(r?.plus_until) !== plus : !near(days(r?.plus_until), plus)) f.push(`Plus has ${days(r?.plus_until)} days, and ${plus ?? "none"} is right`);
  if (pro === null ? days(r?.pro_until) > 0 : !near(days(r?.pro_until), pro)) f.push(`Pro has ${days(r?.pro_until)} days, and ${pro ?? "none"} is right`);
  if (source && r?.plus_source !== source) f.push(`the store on the row is ${r?.plus_source}, and ${source} is right`); if (renews !== undefined && r?.auto_renew !== renews) f.push(`"renews" is ${r?.auto_renew}, and ${renews} is right`); return f; };
/** Nothing refunded, ended or written since Pro stood, and he was told so many times. */
const quiet = (x, told = 0) => [...(x.took.length > x.seen.took ? [`RevenueCat was asked for ${list(x.took.slice(x.seen.took))}`] : []), ...(x.wrote.length > x.seen.wrote ? [`they were written ${list(x.wrote.slice(x.seen.wrote))}`] : []), ...(x.told === told ? [] : [`he was told ${x.told} times, and ${told} is right`])];
const stood = async (x) => { x.seen.took = (await took(x.p)).length; x.seen.wrote = (await wrote(x.p)).length; };

const onTop = (plus, pro, year, how = {}) => ({ 0: (x) => buy(x.p, plus, year), 10: (x) => buy(x.p, pro, how.days ?? 30, { pro: true, start: 1, period: how.trial ? "TRIAL" : "NORMAL", ...(how.trial ? { known: { status: "trialing" } } : {}) }), 10.5: async (x) => { x.both = await plan(x.p); await turnedOff(x, plus, year - 10.5); await stood(x); } });
/** While Pro runs: the longer day stands from the first moment, and the store named is Pro's. */
const both = (x, plus, pro, source) => { const f = has({ row: x.both }, plus, pro, source).map((s) => `while Pro ran: ${s}`); return f; };

for (const [plus, pro] of PAIRS) {
  const what = (how) => `a year of Plus through ${NAME[plus]}, Pro through ${NAME[pro]} that ${how}`; const renews = (trial) => trial || plus === APPLE;
  add("ends", what("runs out"), { ...onTop(plus, pro, 365), 40: (x) => over(x.p, pro) }, (x) => [...both(x, 354.5, 29.5, WORD[pro]), ...has(x, 325, null, WORD[plus], renews(false)), ...quiet(x)]);
  add("ends", what("is renewed, turned off, and runs out"), { ...onTop(plus, pro, 365), 40: async (x) => { await word(x.p, "RENEWAL", 30, { shop: pro, pro: true, start: 2 }); }, 41: async (x) => { x.mid = await plan(x.p); await word(x.p, "CANCELLATION", 29, { shop: pro, pro: true, start: 2 }); await stood(x); }, 70: (x) => over(x.p, pro, { start: 2 }) }, (x) => [...both(x, 354.5, 29.5, WORD[pro]), ...has({ row: x.mid }, 324, 29, WORD[pro], true).map((s) => `renewed: ${s}`), ...has(x, 295, null, WORD[plus], renews(false)), ...quiet(x)]);
  add("ends", what("is taken back after five days"), { ...onTop(plus, pro, 365), 15: (x) => back(x.p, pro, true) }, (x) => [...both(x, 354.5, 29.5, WORD[pro]), ...has(x, 350, null, WORD[plus], renews(false)), ...quiet(x)]);
  add("ends", what("was a free week they did not go on with"), { ...onTop(plus, pro, 365, { days: 7, trial: true }), 11: (x) => word(x.p, "CANCELLATION", 6, { shop: pro, pro: true, start: 1, period: "TRIAL" }), 17: (x) => over(x.p, pro, { period: "TRIAL" }) }, (x) => [...both(x, 354.5, 6.5, WORD[pro]), ...has(x, 348, null, WORD[plus], renews(true)), ...quiet(x)]);

  add("short", `a month of Plus through ${NAME[plus]}, Pro through ${NAME[pro]} taken back after five days`, { ...onTop(plus, pro, 30), 15: (x) => back(x.p, pro, true) }, (x) => [...both(x, 29.5, 29.5, WORD[pro]), ...has(x, 15, null, WORD[plus], renews(false)), ...quiet(x)]);
  add("short", `the same, through ${NAME[plus]} and ${NAME[pro]}, and RevenueCat is silent`, { ...onTop(plus, pro, 30), 15: async (x) => { await mood(x.p, "503"); await back(x.p, pro, true); } }, (x) => [...has(x, plus === APPLE ? null : 15, null), ...quiet(x, 1)]); // word of the Plus we turned off has put its own day back on the row; Apple's cannot be turned off, so there he looks

  add("refunded", `Plus through ${NAME[plus]} refunded while Pro through ${NAME[pro]} runs, which then runs out`, { ...onTop(plus, pro, 365), 12: (x) => back(x.p, plus, false), 40: (x) => over(x.p, pro) }, (x) => [...has(x, null, null), ...quiet(x)]);
  add("refunded", `Plus through ${NAME[plus]} refunded while Pro through ${NAME[pro]} runs, and its word never came; Pro runs out`, { ...onTop(plus, pro, 365), 12: (x) => happens(x.p, "CANCELLATION", 353, { shop: plus, known: { refunded: true } }), 40: (x) => over(x.p, pro) }, (x) => [...has(x, null, null), ...quiet(x)]);
  const late = (until) => ({ known: { until: Date.now() + until * 864e5, refunded: false } }); // what RevenueCat's list still says
  for (const [order, told, play] of [
    ["the Plus first", 1, async (p, a, b) => { await a(p); await wait(1500); await b(p); }], ["Pro first", 0, async (p, a, b) => { await b(p); await wait(1500); await a(p); }], ["in the same instant", null, (p, a, b) => Promise.all([a(p), b(p)])],
  ]) add("refunded", `Plus through ${NAME[plus]} and Pro through ${NAME[pro]} refunded together, ${order}, and RevenueCat's list has not heard`, { ...onTop(plus, pro, 365), 15: (x) => play(x.p, (p) => back(p, plus, false, late(350)), (p) => back(p, pro, true, late(25))) }, (x) => [...has(x, null, null), ...quiet(x, told ?? x.told)]);
}

for (const [i, how] of ["503", "500", "wrong key", "too many questions", "slow", "hangs up", "words, not JSON", "no list", "an empty list", "never seen them", "no names", "names by number"].entries()) for (const [plus, pro] of [PAIRS[i % 8], PAIRS[(i + 3) % 8]]) add("silent", `RevenueCat: ${how}. A year of Plus through ${NAME[plus]}, Pro through ${NAME[pro]} taken back, and the word comes twice`, { ...onTop(plus, pro, 365), 15: async (x) => { await mood(x.p, how); await back(x.p, pro, true); await wait(how === "slow" ? 18_000 : 2_000); await back(x.p, pro, true); if (how === "slow") await wait(16_000); } }, (x) => [...has(x, 350, null, WORD[plus], plus === APPLE), ...quiet(x, 1)]);

for (const last of [false, true]) {
  const change = (x, year) => tell({ type: "PRODUCT_CHANGE", id: `c-${x.p.id}`, app_user_id: x.p.id, store: APPLE, environment: "PRODUCTION", product_id: "purify_plus", new_product_id: "purify_pro", entitlement_ids: ["plus"], purchased_at_ms: 1, expiration_at_ms: Date.now() + year * 864e5, event_timestamp_ms: Date.now(), period_type: "NORMAL" });
  const step = async (x) => { await happens(x.p, "EXPIRATION", -0.00001, { shop: APPLE }); if (!last) await change(x, 355); await word(x.p, "RENEWAL", 30, { shop: APPLE, pro: true, start: 1 }); if (last) await change(x, 355); };
  add("apple", `a year of Plus stepped up to Pro in the App Store, the word of the change ${last ? "after" : "before"} the payment; Pro is renewed once and runs out`, { 0: (x) => buy(x.p, APPLE, 365), 10: step, 10.5: stood, 40: (x) => word(x.p, "RENEWAL", 30, { shop: APPLE, pro: true, start: 2 }), 40.5: stood, 70: (x) => over(x.p, APPLE, { start: 2 }) }, (x) => [...has(x, null, null), ...quiet(x)]);
}

const waits = (p) => sql(`insert into public.plus_weeks (offer, user_id, kind, days, had_row) values ('a-made-up-week', '${p.id}', 'kept', 7, true)`); const week = async (x) => { x.week = (await rows(`select starts_at, ends_at from public.plus_weeks where user_id = '${x.p.id}'`))[0]; };
const waiting = (x) => (x.week?.starts_at ? ["the free week has begun, and it should wait"] : []);
add("week", "a free week waits; a year of Plus through Google, Pro through the website that runs out: it waits on", { ...onTop(GOOGLE, WEB, 365), 11: (x) => waits(x.p), 40: (x) => over(x.p, WEB), 41: week }, (x) => [...waiting(x), ...has(x, 324, null, "google", false), ...quiet(x)]);
add("week", "a free week waits; Pro alone, that runs out: the week begins and is not cut", { 0: (x) => buy(x.p, WEB, 30, { pro: true, start: 1 }), 1: async (x) => { await waits(x.p); await stood(x); }, 30: (x) => over(x.p, WEB), 31: week }, (x) => [...(x.week?.starts_at ? [] : ["the free week has not begun"]), ...has(x, 6, null, "comp"), ...quiet(x), ...(x.did.length ? ["the audit log says that a Plus of theirs ended"] : [])]);
add("week", "a free week waits; a month of Plus through Google, Pro through the website taken back with fifteen days of the month to go", { ...onTop(GOOGLE, WEB, 30), 11: (x) => waits(x.p), 15: (x) => back(x.p, WEB, true), 16: week }, (x) => [...has(x, 14, null, "google", false), ...quiet(x)]);

add("life", "Plus for life, and a Pro through the website that runs out: for life, and RevenueCat is not asked", { 0: (x) => sql(`select * from public.grant_plus_lifetime('${x.p.id}', 'cs_${x.p.id}', 'pi_${x.p.id}', 100, null, null)`), 1: (x) => buy(x.p, WEB, 30, { pro: true, start: 1 }), 2: async (x) => { await stood(x); x.asks = (await asked()).filter((c) => c.path.includes(x.p.id)).length; }, 31: (x) => over(x.p, WEB), 32: async (x) => { x.more = (await asked()).filter((c) => c.path.includes(x.p.id)).length - x.asks; } }, (x) => [...has(x, "for life", null, "lifetime"), ...quiet(x), ...(x.more ? [`RevenueCat was asked ${x.more} times`] : [])]);
for (const [shop, how, m] of [[GOOGLE, "runs out", "well"], [WEB, "is taken back", "503"], [APPLE, "runs out", "503"]]) add("life", `a reader from before the paywall, with Plus for good; Pro through ${NAME[shop]} that ${how}, RevenueCat ${m === "well" ? m : "silent"}: Plus stands, and nobody is told`, { 0: (x) => sql(`insert into public.entitlements (user_id, is_supporter, plus_until, plus_source) values ('${x.p.id}', true, '2099-12-31', 'legacy')`), 1: (x) => buy(x.p, shop, 30, { pro: true, start: 1 }), 2: async (x) => { x.mid = await plan(x.p); await stood(x); }, 31: async (x) => { if (m !== "well") await mood(x.p, m); await (how === "runs out" ? over(x.p, shop) : back(x.p, shop, true)); } }, (x) => [...(x.mid.plus_source === WORD[shop] && days(x.mid.pro_until) > 28 ? [] : [`while Pro ran the row said "${x.mid.plus_source}", Pro ${days(x.mid.pro_until)} days`]), ...(new Date(x.row.plus_until).getUTCFullYear() >= 2099 && x.row.plus_source === "legacy" && x.row.is_supporter && !(days(x.row.pro_until) > 0) ? [] : [`they hold Plus to ${x.row.plus_until} of "${x.row.plus_source}", Pro ${days(x.row.pro_until)}`]), ...quiet(x)]);
for (const [plus, pro] of PAIRS) add("life", `the code before wrote Pro's day over a year of Plus through ${NAME[plus]}; the Pro through ${NAME[pro]} runs out now`, { 0: async (x) => { await happens(x.p, "INITIAL_PURCHASE", 355, { shop: plus }); await happens(x.p, "INITIAL_PURCHASE", 30, { shop: pro, pro: true }); await stands(x.p, { source: WORD[pro], plus: 30, pro: 30 }); await stood(x); }, 30: (x) => over(x.p, pro) }, (x) => [...has(x, 325, null, WORD[plus], true), ...quiet(x)]);
add("life", "a row with no day of Plus on it, and then a Pro through Google that runs out", { 0: async (x) => { await sql(`insert into public.entitlements (user_id, is_supporter) values ('${x.p.id}', true)`); await buy(x.p, GOOGLE, 30, { pro: true, start: 1 }); x.both = await plan(x.p); }, 1: stood, 30: (x) => over(x.p, GOOGLE) }, (x) => [...both(x, 30, 30, "google"), ...has(x, null, null), ...quiet(x), ...(x.row.is_supporter ? [] : ["their mark as a supporter is gone"])]);

// Everybody lives the same days, in the same order.
const each = async (todo, f, wide = 8) => { const q = [...todo]; await Promise.all(Array.from({ length: wide }, async () => { while (q.length) { const x = q.shift(); try { await f(x); } catch (e) { x.wrong ??= String(e.message ?? e).slice(0, 200); } } })); };
await each(cases, async (x) => { x.p = await person("Reader Example"); });
let now = 0; for (const day of [...new Set(cases.flatMap((x) => Object.keys(x.steps).map(Number)))].sort((a, b) => a - b)) {
  if (day > now) { await later(day - now); await sql(`update public.plus_events set ${["created_at", "event_at", "purchased_at", "expires_at"].map((c) => `${c} = ${c} - interval '${day - now} days'`).join(", ")}`); } now = day;
  await each(cases.filter((x) => x.steps[day]), async (x) => { await x.steps[day](x); await wait(x.what.includes("slow") ? 0 : 2_200); x.row = await plan(x.p); }, 24);
}
let told = 0; await each(cases, async (x) => { x.took = await took(x.p); x.wrote = await wrote(x.p); x.told = (await logged(x.p, TOLD)).length; x.did = await logged(x.p, DID); told += x.told; });
for (const group of [...new Set(cases.map((x) => x.group))]) { const mine = cases.filter((x) => x.group === group); const bad = mine.filter((x) => (x.faults = x.wrong ? [x.wrong] : x.want(x)).length); check(!bad.length, `${group}: ${mine.length - bad.length} of ${mine.length} as they should be`); for (const x of bad.slice(0, Number(process.env.SHOW ?? 6))) console.log(`        ${x.what}: ${x.faults.join("; ")}`); }
if (cases.length) { const rings = (await rung()).filter((r) => r.title === LOOK); check(rings.length === told, `his phone rang ${rings.length} times, for ${told} members written down for him`); check(!rings.some((r) => /example\.com|reader-|[0-9a-f]{8}-[0-9a-f]{4}/i.test(`${r.title} ${r.body}`)), "no name, address or account on his lock screen"); for (const b of new Set(rings.map((r) => r.body))) note(`his phone: "${b}"`); }

if (!part || part === "race") {
  // Two words in the same instant, a few thousandths of a second apart: what they paid for must stand whichever comes first.
  const N = Number(process.env.RACES ?? 25); const GAPS = [0, 3, 8, 15, 25, 40, 70]; const all = GAPS.flatMap((gap) => Array.from({ length: N }, (_, i) => ({ gap: i % 2 ? gap : -gap, first: i % 4 > 1 })));
  const race = async (what, play, want) => { const bad = []; await each(all.map((x) => ({ ...x })), async (x) => { x.p = await person("Reader Example"); const [a, b] = await play(x); await Promise.all([wait(Math.max(0, -x.gap)).then(() => tell(a)), wait(Math.max(0, x.gap)).then(() => tell(b))]).then((rs) => { for (const r of rs) if (r.status !== 200) x.again = true; }); if (x.again) { await tell(a); await tell(b); } await wait(1500); x.row = await plan(x.p); const f = want(x); if (f.length) bad.push(`${x.gap} ms: ${f.join("; ")}`); }, 6); check(!bad.length, `${what}: ${all.length - bad.length} of ${all.length}${bad.length ? `. Not: ${bad.slice(0, 3).join(" | ")}` : ""}`); };
  await race("a year of Plus through Google and a month of Pro through the website, bought together", async (x) => { if (x.first) await stands(x.p, { source: "gift", plus: -30 }); return [await happens(x.p, "INITIAL_PURCHASE", 365, { shop: GOOGLE }), await happens(x.p, "INITIAL_PURCHASE", 30, { shop: WEB, pro: true })]; }, (x) => has(x, 365, 30));
  await race("Pro through the website ends as the Plus through Apple beneath it is renewed", async (x) => { await stands(x.p, { source: "stripe", plus: 0, pro: 0 }); await happens(x.p, "INITIAL_PURCHASE", -0.0001, { shop: WEB, pro: true }); return [await happens(x.p, "RENEWAL", 30, { shop: APPLE }), await happens(x.p, "EXPIRATION", -0.0001, { shop: WEB, pro: true })]; }, (x) => has(x, 30, null, "apple"));
  await race("Pro through Google is taken back as the year of Plus through the website is refunded", async (x) => { await stands(x.p, { source: "google", plus: 350, pro: 25 }); await happens(x.p, "INITIAL_PURCHASE", 350, { shop: WEB }); await happens(x.p, "INITIAL_PURCHASE", 25, { shop: GOOGLE, pro: true }); const gone = { known: { refunded: true } }; return [await happens(x.p, "EXPIRATION", -0.0001, { shop: WEB, ...gone }), await happens(x.p, "EXPIRATION", -0.0001, { shop: GOOGLE, pro: true, ...gone })]; }, (x) => has(x, null, null));
}
note("Nothing left this machine: every call was answered by bench.mjs, every email was caught, every person is made up.");
end();
