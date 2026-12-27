// Random lives. Made-up members buy Plus and Pro in any store, go on, stop, are given their money back, have a card that
// fails, step up and down inside the App Store, day after day, and every word of it goes to the real webhook. What they
// have paid for is kept here, apart from the website's code, and their row is held against it on every single day.
//
//   well      RevenueCat is well, and each word comes when it happens
//   crossed   the words of two plans land in the same instant, in any order, and some come twice
//   silent    RevenueCat says nothing on the day a Pro is over: no paid day may go unless his phone rang for it
//   weeks     a free week waits for the end of what they pay for
//   forever   Plus for life, and Plus given for good before the paywall, with a Pro on top
//   stays     as in well, and each day's emails go out: who is asked why they leave, or told that a plan ends, is held
//             against what they did; and so are "renews" and "their card failed" on the row (audit F-64). It wants
//             CRON_SECRET=rehearsal before the command
//   give-back everybody lives to the last day whatever goes wrong. Then ../../gift-days/what-the-stores-say.sql counts who
//             lacks what they paid for, ../../pro-beside-plus/give-back.sql gives it back, and both are held against the
//             truth. For a tree WITHOUT the mends: it is they who are to be put right
//
//   gifts     they open gifts besides, of Plus and of Pro (audit F-53). A gift's day is used only on a day that nobody
//             paid for: what is left of theirs is counted here from the days they paid for, and the row is held against it
//             every evening. On the last one every plan is given back, and all that is left must stand. CRON_SECRET=rehearsal
//             before the command, since the website looks for itself once a day. LATE=0.2: that share of the words comes a
//             day or two late, and what follows it after it. OFTEN=0.04: how many open one on a day
//
//   LIVES=240 DAYS=100 SEED=1 node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> lives[:part] --built
//   One plan of each kind at a time, as the app sells them: two of one kind are F-69. SHOW=n prints n wrong lives in full,
//   ONLY=274,296 lives those alone, SQLS=<a folder> takes the count and the statement from there, and CROSS=1 lets the
//   words of two plans land in the same instant in any part. NOSTART=0.3 with give-back: that share of the kept words
//   name no start, as a word can.
import { readFileSync } from "node:fs";
import { call, check, claim, end, faults, gift, happens, later, logged, mails, mood, note, owned, person, phone, rows, rung, sql, tell, took, wait } from "./lib.mjs";

const part = process.argv[2] ?? "well", ON = part === "give-back", N = Number(process.env.LIVES ?? 240), LAST = Number(process.env.DAYS ?? 100), SEED = Number(process.env.SEED ?? 1), SHOW = Number(process.env.SHOW ?? 3), BARE = Number(process.env.NOSTART ?? 0), DAY = 864e5, CLOSE = 120_000;
const GIFTS = part === "gifts", OFTEN = Number(process.env.OFTEN ?? 0.04), LATE = Number(process.env.LATE ?? 0);
const WEB = "RC_BILLING", GOOGLE = "PLAY_STORE", APPLE = "APP_STORE", SHOPS = [WEB, GOOGLE, APPLE], WORD = { [GOOGLE]: "google", [APPLE]: "apple", [WEB]: "stripe" }, RC = { [GOOGLE]: "play_store", [APPLE]: "app_store", [WEB]: "rc_billing" }, NAME = { [GOOGLE]: "Google", [APPLE]: "Apple", [WEB]: "web" };
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const each = async (todo, f, wide = 10) => { const q = [...todo]; await Promise.all(Array.from({ length: wide }, async () => { while (q.length) await f(q.shift()); })); };
const iso = (ms) => new Date(ms).toISOString(), days = (ms) => Math.round((ms - Date.now()) / DAY * 10) / 10;
await faults([]); const owner = await person("Owner Example", { email: "owner@example.com" }); await phone(owner);

const ONLY = process.env.ONLY?.split(",").map(Number); const lives = Array.from({ length: N }, (_, i) => ({ n: i, r: dice(SEED * 100_003 + i), subs: [], said: [], wrong: null, paid: [], gifts: [], waits: [] })).filter((l) => !ONLY || ONLY.includes(l.n)); let day = 0, words = 0, refused = 0;
await each(lives, async (l) => { l.p = await person("Reader Example"); });
const of = (l, kind) => l.subs.find((s) => s.kind === kind && s.live), chance = (l, x) => l.r() < x, pick = (l, a) => a[Math.floor(l.r() * a.length)];

/** It happens at the store: RevenueCat knows it, and this is the word it will send. */
const word = async (l, type, s, { more = {}, known = {}, quiet = false } = {}) => {
  const e = await happens(l.p, type, iso(s.until), { shop: s.shop, pro: s.kind === "pro", start: Math.round(s.start), period: s.trial ? "TRIAL" : "NORMAL", known: { renewing: s.renewing, refunded: !!s.refunded, status: s.trial ? "trialing" : "active", periodEnd: null, ...known }, more: { price: ["INITIAL_PURCHASE", "RENEWAL"].includes(type) && !s.trial ? 5 : 0, ...more } });
  if (["INITIAL_PURCHASE", "RENEWAL"].includes(type)) l.paid.push((s.period = { kind: s.kind, from: s.start, to: s.until })); else if (s.refunded && s.period) s.period.to = Math.min(s.period.to, Date.now());
  if (!quiet) l.said.push(`day ${day}: ${type.toLowerCase()} of ${s.kind} by ${NAME[s.shop]}${s.trial ? ", on trial" : ""}, to ${days(s.until)} days from then`); return { plan: s.kind, e };
};
const buys = (l, kind, shop, len, trial = false) => { const s = { kind, shop, len: trial ? 30 : len, trial, start: Date.now(), until: Date.now() + (trial ? 7 : len) * DAY, renewing: true, live: true }; l.subs = l.subs.filter((x) => x.live || x.kind !== kind || x.shop !== shop); l.subs.push(s); return s; };
const back = async (l, s) => { l.back = day; s.live = false; s.refunded = true; s.renewing = false; s.until = Date.now() - 1000; return [await word(l, "CANCELLATION", s, { more: { cancel_reason: "CUSTOMER_SUPPORT", price: -5 } }), await word(l, "EXPIRATION", s, { more: { expiration_reason: "CUSTOMER_SUPPORT" } })]; };

/** What comes on this day, by itself and by chance. */
async function today(l) {
  const out = [];
  for (const s of [...l.subs]) {
    if (!s.live) continue;
    if (s.trouble !== undefined) { if (day < s.trouble) continue; delete s.trouble; if (chance(l, 0.5)) { s.start = s.until; s.until += s.len * DAY; if (s.until < Date.now()) s.until = Date.now() + s.len * DAY; out.push(await word(l, "RENEWAL", s)); } else { s.live = false; s.renewing = false; out.push(await word(l, "EXPIRATION", s, { more: { expiration_reason: "BILLING_ERROR" } })); } continue; }
    if (s.until > Date.now()) continue;
    if (!s.renewing) { s.live = false; out.push(await word(l, "EXPIRATION", s, { more: { expiration_reason: "UNSUBSCRIBE" } })); continue; }
    if (s.kind === "pro" && s.shop === APPLE && !of(l, "plus") && chance(l, 0.2)) { // They stepped down in the App Store: the next period is Plus's, and word of the old one's end comes or does not.
      s.live = false; s.renewing = false; const next = buys(l, "plus", APPLE, 30); const over = await word(l, "EXPIRATION", s, { quiet: true }), begun = await word(l, "RENEWAL", next); out.push(...(chance(l, 0.4) ? [begun] : chance(l, 0.5) ? [over, begun] : [begun, over])); l.said.push(`        (stepped down from Pro inside the App Store${out.includes(over) ? "" : ", and nobody said that Pro is over"})`); continue;
    }
    if (chance(l, 0.15)) { s.trouble = day + 1 + Math.floor(l.r() * 3); out.push(await word(l, "BILLING_ISSUE", s, { known: { until: Date.now() + 5 * DAY, status: "in_grace_period", ...(chance(l, 0.5) ? { periodEnd: s.until } : {}) } })); continue; }
    s.trial = false; s.start = s.until; s.until += s.len * DAY; out.push(await word(l, "RENEWAL", s));
  }
  const plus = of(l, "plus"), pro = of(l, "pro");
  for (const s of [plus, pro]) if (s?.live && s.trouble === undefined && s.until > Date.now() + DAY / 2 && !out.some((w) => w.plan === s.kind)) {
    if (chance(l, 0.012)) out.push(...(await back(l, s))); else if (s.renewing && chance(l, 0.03)) { s.renewing = false; s.off = { day, trial: s.trial }; out.push(await word(l, "CANCELLATION", s, { more: { cancel_reason: "UNSUBSCRIBE" } })); } else if (!s.renewing && chance(l, 0.02)) { s.renewing = true; delete s.off; out.push(await word(l, "UNCANCELLATION", s)); }
  }
  if (out.length || l.subs.some((s) => s.live && s.trouble !== undefined)) return out;
  const len = () => pick(l, [30, 30, 90, 365]);
  if (!plus && !pro && chance(l, 0.12)) { const kind = l.forever ? "pro" : chance(l, 0.7) ? "plus" : "pro"; out.push(await word(l, "INITIAL_PURCHASE", buys(l, kind, pick(l, SHOPS), len(), chance(l, 0.2)))); }
  else if (plus && !pro && chance(l, 0.07)) {
    const shop = pick(l, SHOPS), trial = chance(l, 0.25);
    if (shop === APPLE && plus.shop === APPLE) { // One group in the App Store: Pro takes the place of the Plus, and Apple gives the rest back.
      const was = plus.until; plus.live = false; plus.renewing = false; plus.gone = was; if (plus.period) plus.period.to = Date.now(); await happens(l.p, "EXPIRATION", iso(Date.now() - 1000), { shop: APPLE, known: { refunded: true } });
      const change = { plan: "plus", e: { type: "PRODUCT_CHANGE", id: `c-${l.n}-${day}-${SEED}-${Date.now()}`, app_user_id: l.p.id, store: APPLE, environment: "PRODUCTION", product_id: "purify_plus", new_product_id: "purify_pro", entitlement_ids: ["plus"], purchased_at_ms: Math.round(plus.start), expiration_at_ms: Math.round(was), event_timestamp_ms: Date.now(), period_type: "NORMAL" } };
      const s = buys(l, "pro", APPLE, pick(l, [30, 90])); const paid = await word(l, "RENEWAL", s); out.push(...(chance(l, 0.5) ? [change, paid] : [paid, change])); l.said.push(`        (a step up inside the App Store, word of the change ${out[0] === change ? "before" : "after"} the payment)`);
    } else out.push(await word(l, "INITIAL_PURCHASE", buys(l, "pro", shop, pick(l, [30, 30, 30, 90, 365]), trial)));
  } else if (pro && !plus && !l.forever && chance(l, 0.008) && pro.shop !== APPLE) out.push(await word(l, "INITIAL_PURCHASE", buys(l, "plus", pick(l, SHOPS), len())));
  return out;
}

/** The website is told, and told again while it refuses. In `crossed` two plans' words go off together, and some come twice. */
const tellIt = async (w) => { for (let i = 0; i < 5; i += 1) { words += 1; const r = await tell(w.e); if (r.status === 200) return; refused += 1; await wait(100); } throw new Error(`${w.e.type} was never taken`); };
async function deliver(l, out) {
  if (GIFTS && LATE) { for (const w of out) if (l.waits.length || chance(l, LATE)) { l.waits.push({ w, day: day + 1 + Math.floor(l.r() * 2) }); l.said.push("        (that word comes a day or two later)"); } else await tellIt(w); return; }
  if (part !== "crossed" && !process.env.CROSS) { for (const w of out) await tellIt(w); return; }
  const lane = (kind) => out.filter((w) => w.plan === kind), run = async (ws) => { for (const w of ws) { await wait(l.r() * 40); await tellIt(w); } };
  await Promise.all([run(lane("plus")), run(lane("pro"))]); for (const kind of ["plus", "pro"]) { const w = lane(kind).at(-1); if (w && chance(l, 0.25)) { l.said.push(`        (word of ${kind} once more)`); await tellIt(w); } }
}

// ── What they have before the first day ──
await each(lives, async (l) => {
  if (part === "forever") { l.forever = l.n % 2 ? "life" : "good"; await sql(l.forever === "life" ? `select * from public.grant_plus_lifetime('${l.p.id}', 'cs_${l.p.id}', 'pi_${l.p.id}', 100, null, null)` : `insert into public.entitlements (user_id, is_supporter, plus_until, plus_source) values ('${l.p.id}', false, '2099-12-31', 'legacy')`); return; }
  const s = buys(l, "plus", pick(l, SHOPS), pick(l, [30, 90, 365, 365])); await tellIt(await word(l, "INITIAL_PURCHASE", s));
  if (part === "weeks") await sql(`insert into public.plus_weeks (offer, user_id, kind, days, had_row) values ('a-made-up-week', '${l.p.id}', 'kept', 7, true)`);
});

// ── Day after day ──
const oddly = {}; const seen = { pro: 0, both: 0, plus: 0, none: 0, oldDay: 0, wrongStore: 0, early: 0, begun: 0, told: 0, weekLonger: 0, cut: 0 }; const ends = [], shown = { evenings: 0 }; const settle = () => wait(part === "silent" ? 1100 : 900);
for (day = 1; day <= LAST; day += 1) {
  await later(1); await sql(`update public.plus_events set ${["created_at", "event_at", "purchased_at", "expires_at"].map((c) => `${c} = ${c} - interval '1 day'`).join(", ")}`);
  for (const l of lives) for (const s of l.subs) { s.until -= DAY; s.start -= DAY; if (s.gone) s.gone -= DAY; }
  if (GIFTS) { for (const l of lives) { for (const x of l.paid) { x.from -= DAY; x.to -= DAY; } for (const g of l.gifts) g.at -= DAY; for (const { w } of l.waits) for (const k of ["purchased_at_ms", "expiration_at_ms", "event_timestamp_ms"]) w.e[k] -= DAY; } await each(lives.filter((l) => !l.wrong), dawn); }
  let busy = false;
  await each(lives.filter((l) => ON || !l.wrong), async (l) => { const had = of(l, "pro"), out = await today(l); if (!out.length) return; busy = true; const over = had && !had.live; if (over) ends.push(l.n); if (part === "silent") await mood(l.p, over && chance(l, 0.7) ? "503" : "well"); try { await deliver(l, out); } catch (e) { l.wrong = String(e.message); } });
  if (busy) {
    await settle(); const now = await owned(); let more = false; // What the website turned off or gave back by itself: the stores send word of that too.
    await each(lives.filter((l) => ON || !l.wrong), async (l) => { const out = []; for (const s of l.subs) { if (!s.live) continue; const rc = (now[l.p.id] ?? []).find((x) => x.store === RC[s.shop] && x.pro === (s.kind === "pro")); if (rc?.refunded) { l.said.push("        (we gave it back)"); if (!of(l, "pro") && l.forever !== "life") l.wrong = `we gave back a ${s.kind} that is all they pay for`; out.push(...(await back(l, s))); } else if (s.renewing && rc && !rc.renewing) { s.renewing = false; l.said.push("        (we turned its renewal off)"); out.push(await word(l, "CANCELLATION", s, { more: { cancel_reason: "UNSUBSCRIBE" } })); } } if (out.length) { more = true; await deliver(l, out); } });
    if (more) await settle();
  }
  if (ON) continue;
  if (part === "stays") await emails();
  if (GIFTS) { await look(); await judge(day === LAST); continue; }
  const all = new Map((await rows("select user_id, plus_until, pro_until, plus_source, auto_renew from public.entitlements")).map((r) => [r.user_id, r])), week = part === "weeks" ? new Map((await rows("select user_id, starts_at, ends_at from public.plus_weeks")).map((w) => [w.user_id, w])) : new Map();
  for (const l of lives) { if (l.wrong) continue; const row = all.get(l.p.id), at = (x) => (x ? Date.parse(x) : 0), T = Date.now(), plus = of(l, "plus"), pro = of(l, "pro"), P = at(row?.plus_until), O = at(row?.pro_until), near = (a, b) => Math.abs(a - b) < CLOSE, unsure = (s) => s?.trouble !== undefined; const f = [];
    const w = week.get(l.p.id), inWeek = w?.starts_at && at(w.ends_at) > T; if (w?.starts_at && !l.week) { l.week = day; seen.begun += 1; if ((plus || pro) && !unsure(plus) && !unsure(pro)) { seen.early += 1; l.early = `the free week began on day ${day} beside a ${pro ? "Pro" : "Plus"} they pay for`; } }
    if (pro && !unsure(pro)) { seen[plus ? "both" : "pro"] += 1; if (!near(O, pro.until)) f.push(`Pro runs ${days(pro.until)} days, and the row says ${row?.pro_until ? days(O) : "none"}`); if (!l.forever && P > Math.max(pro.until, plus?.until ?? 0) + CLOSE && !unsure(plus)) { if (l.subs.some((s) => s.gone && near(s.gone, P))) seen.oldDay += 1; else f.push(`Plus is promised for ${days(P)} days, and nothing of theirs runs so long`); } if (row?.plus_source !== WORD[pro.shop]) seen.wrongStore += 1; }
    if (!pro && O > T + CLOSE) f.push(`no Pro runs, and the row says ${days(O)} days`);
    if (l.forever === "good" && l.subs.some((s) => s.kind === "plus")) { if (!l.cut) seen.cut += 1; l.cut = true; } // Plus of their own from here on: a store's word about Plus writes its day over the one for good (F-53).
    else if (l.forever) { if (new Date(P).getUTCFullYear() < 2099) f.push(`Plus ${l.forever === "life" ? "for life" : "given for good"} says ${row?.plus_until}`); if (!pro && row?.plus_source !== (l.forever === "life" ? "lifetime" : "legacy")) f.push(`its name is "${row?.plus_source}"`); }
    else if (!pro && plus && !unsure(plus)) { seen.plus += 1; if (inWeek && plus.until < at(w.ends_at) && near(P, at(w.ends_at))) seen.weekLonger += 1; else if (!near(P, plus.until)) f.push(`Plus is paid for ${days(plus.until)} days more, and the row says ${row?.plus_until ? days(P) : "none"}`); else if (row.plus_source !== WORD[plus.shop]) f.push(`Plus is ${NAME[plus.shop]}'s, and the row says "${row.plus_source}"`); else if (row.auto_renew !== plus.renewing) f.push(`renewal is ${plus.renewing ? "on" : "off"}, and the row says ${row.auto_renew}`); }
    else if (!pro && !plus) { seen.none += 1; if (P > T + CLOSE && !(inWeek && near(P, at(w.ends_at)))) f.push(`nothing of theirs runs, and the row gives Plus for ${days(P)} days`); }
    if (f.length) { if (part === "silent" && (await logged(l.p, "plus.after_pro_not_checked")).length) { seen.told += 1; l.wrong = "told"; } else l.wrong = `day ${day}: ${f.join("; ")}`; }
  }
}

if (ON) await giveBack();

/** Who lacks what they paid for, by the truth kept here; then the count and the statement, held against it. */
async function giveBack() {
  const here = (f) => readFileSync(process.env.SQLS ? `${process.env.SQLS}/${f.split("/").at(-1)}` : new URL(`../../${f}`, import.meta.url), "utf8"), read = async () => new Map((await rows("select user_id, plus_until, pro_until, plus_source, auto_renew from public.entitlements")).map((r) => [r.user_id, r]));
  const at = (x) => (x ? Date.parse(x) : 0), sure = (s) => (s && s.trouble === undefined ? s : null), HOUR = 3_600_000;
  const lacks = (l, row) => { const plus = sure(of(l, "plus")), pro = sure(of(l, "pro")), out = []; if (pro && at(row?.pro_until) < pro.until - HOUR) out.push("Pro"); if (plus && at(row?.plus_until) < plus.until - HOUR) out.push("Plus"); return out; };
  const more = (l, row) => { const top = Math.max(0, ...["plus", "pro"].map((k) => of(l, k)).filter(Boolean).map((s) => (s.trouble !== undefined ? Date.now() + 5 * DAY : s.until))), pro = of(l, "pro"), out = [], old = l.subs.some((s) => s.gone && Math.abs(s.gone - at(row?.plus_until)) < CLOSE); if (at(row?.plus_until) > Math.max(top, Date.now()) + CLOSE && !(old && pro)) out.push(`Plus for ${days(at(row.plus_until))} days, where ${days(top)} is all they have`); if (at(row?.pro_until) > Math.max(pro?.until ?? 0, Date.now()) + CLOSE) out.push(`Pro for ${days(at(row.pro_until))} days`); return out; };
  if (BARE) { await sql(`update public.plus_events set purchased_at = null where ('x' || substr(md5(event_id), 1, 6))::bit(24)::int % 100 < ${BARE * 100}`); note(`${await sql("select count(*) filter (where purchased_at is null) || ' of ' || count(*) from public.plus_events")} kept words name no start`); }
  const was = await read(), short = lives.filter((l) => lacks(l, was.get(l.p.id)).length), over = lives.filter((l) => more(l, was.get(l.p.id)).length); note(`after ${LAST} days on this tree ${short.length} of ${lives.length} lack something they have paid for, and ${over.length} hold more than that`);
  const tell12 = (await sql(here("gift-days/what-the-stores-say.sql").replace(/;\s*$/, ""))).split("\n").filter((x) => /does not hold|last days they did not have/.test(x)); const counted = (what) => tell12.filter((x) => x.includes(what)).reduce((n, x) => n + Number(x.split("|").at(-1)), 0); const lack = (k) => short.filter((l) => lacks(l, was.get(l.p.id)).includes(k)).length; for (const x of tell12) note(`  the count says: ${x}`);
  check(counted("a paid Plus that the row does not hold") <= lack("Plus") && counted("a paid Pro that the row does not hold") <= lack("Pro"), `the count finds ${counted("a paid Plus that the row does not hold")} without their Plus and ${counted("a paid Pro that the row does not hold")} without their Pro; by the truth it is ${lack("Plus")} and ${lack("Pro")}`);
  const lines = (await sql(here("pro-beside-plus/give-back.sql").replace(/;\s*$/, ""))).split("\n").filter(Boolean), now = await read(); const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), touched = lives.filter((l) => !same(was.get(l.p.id), now.get(l.p.id)));
  const still = short.filter((l) => lacks(l, now.get(l.p.id)).length), too = lives.filter((l) => more(l, now.get(l.p.id)).length && !over.includes(l)), fine = touched.filter((l) => !short.includes(l));
  check(!too.length, `the statement gives nobody a day more than they paid for: ${too.length} of ${touched.length} touched`); check(!fine.length, `it leaves alone everybody who lacked nothing: ${fine.length} of ${lives.length - short.length} were touched`); check(lines.length === touched.length, `it names each one it touched: ${lines.length} lines, ${touched.length} rows`);
  (BARE ? (ok, what) => note(what) : check)(!still.length, `it puts right ${short.length - still.length} of the ${short.length} who lacked something`); // A Pro that names no start is read by its word's day, so with BARE some may be passed by: never given too much. for (const l of [...too, ...fine, ...still].slice(0, SHOW)) note(`life ${l.n} of seed ${SEED}: lacks ${lacks(l, now.get(l.p.id)).join() || "nothing"}; ${more(l, now.get(l.p.id)).join("; ") || "nothing too much"}; the row ${JSON.stringify(now.get(l.p.id))}\n        ${l.said.slice(-12).join("\n        ")}`);
  const named = touched.filter((l) => { const r = now.get(l.p.id), pro = sure(of(l, "pro")), plus = sure(of(l, "plus")), s = pro ?? plus; return s && r.plus_source !== WORD[s.shop]; }); note(`the store on the row is not the one they pay in: ${named.length} of ${touched.length} touched (the same rows before: ${named.filter((l) => { const s = sure(of(l, "pro")) ?? sure(of(l, "plus")); return was.get(l.p.id)?.plus_source !== WORD[s.shop]; }).length})`);
  const twice = (await sql(here("pro-beside-plus/give-back.sql").replace(/;\s*$/, ""))).split("\n").filter(Boolean); check(!twice.length, `a second time it finds nobody: ${twice.length}`); end(); process.exit();
}

/** The day's own emails, and who had a reason to get one. A letter is remembered by the last day it speaks of, so that day moves too. */
async function emails() {
  await sql(`update public.email_sends set dedupe_key = '~' || left(dedupe_key, length(dedupe_key) - 10) || (right(dedupe_key, 10)::date - 1)::text where dedupe_key ~ '^(plus_ending|plus_ended|trial_ending):.*[0-9]{4}-[0-9]{2}-[0-9]{2}$'; update public.email_sends set dedupe_key = substr(dedupe_key, 2) where left(dedupe_key, 1) = '~'`);
  const r = await call("/api/cron/lifecycle", { method: "GET", headers: { "x-cron-secret": process.env.CRON_SECRET ?? "" }, timeout: 240_000 }); if (r.status !== 200) throw new Error(`the day's emails were answered ${r.status}: ${r.text.slice(0, 200)}`);
  const all = await mails(), fresh = all.slice(seen.mails ?? 0); seen.mails = all.length; const of2 = new Map(); for (const m of fresh) for (const to of [m.body.to].flat()) of2.set(to, [...(of2.get(to) ?? []), m.body]);
  const now = await rows("select user_id, plus_until, pro_until, auto_renew, billing_issue_at from public.entitlements"), by = new Map(now.map((x) => [x.user_id, x]));
  for (const l of lives) { if (l.wrong) continue; const row = by.get(l.p.id), plus = of(l, "plus"), pro = of(l, "pro"), top = pro ?? plus, T = Date.now(), calm = (s) => s && s.trouble === undefined; const say = (k, what) => { seen[k] = (seen[k] ?? 0) + 1; (l.odd ??= []).push(`day ${day}: ${what}`); (oddly[k] ??= []).push(l); };
    for (const m of of2.get(l.p.email) ?? []) {
      if (/tell us why/i.test(m.subject)) { seen.asks = (seen.asks ?? 0) + 1; const own = l.subs.filter((s) => s.off && day - s.off.day <= 3 && !s.off.asked); for (const s of own) s.off.asked = true; if (!own.length) say(day - (l.back ?? -9) <= 3 ? "askedBack" : "askedWrong", "asked why they leave, and they turned nothing off themselves"); }
      const told = m.subject.match(/^Your (Plus|Pro) ends in three days$/); if (told) { seen.tolds = (seen.tolds ?? 0) + 1; const s = told[1] === "Pro" ? pro : plus; if (s) s.told = true; if (!s || s.renewing || s.until - T > 3.2 * DAY) say("toldWrong", `told that ${told[1]} ends in three days, and ${s ? `it ${s.renewing ? "renews" : `runs ${days(s.until)} days`}` : "they have none"}`); }
    }
    // Asked within three days of turning off the highest plan they have; told in its last three days.
    if (top?.off && !top.off.trial && !top.off.asked && calm(top) && day - top.off.day === 3 && !top.renewing && !(pro && plus && top === plus)) say("notAsked", `not asked, three days after they turned off the ${top.kind} they have`);
    if (calm(top) && !top.renewing && top.until - T < DAY * 1.01 && !top.told && !(pro && plus && plus.until > pro.until)) say(l.subs.some((s) => s.gone && Math.abs(s.gone - Date.parse(row?.plus_until ?? 0)) < CLOSE) ? "notToldOld" : "notTold", `not told that ${top.kind} ends`);
    if (pro && calm(pro)) { seen.marks = (seen.marks ?? 0) + 1; if (row?.auto_renew !== pro.renewing) say(pro.until - T < DAY ? "markLastDay" : "markWrong", `Pro ${pro.renewing ? "renews" : "is off"}, and the row says ${row?.auto_renew}`); if (row?.billing_issue_at) say("cardWrong", "no card of Pro failed, and the row says that one did"); }
    if (!pro && plus && calm(plus) && row?.billing_issue_at) say("cardPlus", "their Plus is paid, and the row says that a card failed");
    if (!pro && plus && !calm(plus) && !row?.billing_issue_at) say("cardMissed", "the card of their Plus failed, and the row does not say so");
  }
}

// ── What came of it ──
if (part === "stays") {
  const K = { askedWrong: "asked why they leave, who turned nothing off", askedBack: "the same, but they had just had their money back for Pro, and the Plus beneath it is off", toldWrong: "told that a plan ends, which goes on", notAsked: "not asked, who turned their highest plan off", notTold: "not told that their plan ends", notToldOld: "the same, while the row holds the day of the Plus that Pro took the place of in the App Store", markWrong: "days on which the row was wrong about Pro's renewal", markLastDay: "the same, in Pro's last day", cardWrong: "days with a failed card on the row, and Pro is paid", cardPlus: "days with a failed card on the row, and their Plus is paid", cardMissed: "days on which a failed card of their Plus is not on the row" };
  check(!["askedWrong", "toldWrong", "notAsked", "notTold", "markWrong"].some((k) => seen[k]), `the day's emails, ${LAST} times: ${seen.asks ?? 0} times asked why they leave, ${seen.tolds ?? 0} times told that a plan ends, ${seen.marks ?? 0} days of a Pro`);
  for (const [k, what] of Object.entries(K)) if (seen[k]) { note(`  ${seen[k]} times: ${what}`); for (const l of [...new Set(oddly[k])].slice(0, SHOW)) note(`life ${l.n} of seed ${SEED}: ${l.odd.slice(0, 4).join("; ")}\n        ${l.said.slice(-16).join("\n        ")}`); }
}
const bad = lives.filter((l) => l.wrong && l.wrong !== "told"), firsts = {}; for (const l of bad) { const k = l.wrong.replace(/^day \d+: /, "").replace(/-?\d+(\.\d+)?/g, "n"); firsts[k] = (firsts[k] ?? 0) + 1; }
check(!bad.length, `${part}: ${N} lives of ${LAST} days, ${words} words sent (${refused} refused and sent again), ${ends.length} times a Pro was over: what they paid for stands on their row on every day, ${N - bad.length} of ${N}`);
for (const [k, n] of Object.entries(firsts).sort((a, b) => b[1] - a[1]).slice(0, 12)) note(`  ${n} times: ${k}`);
for (const l of bad.slice(0, SHOW)) note(`life ${l.n} of seed ${SEED}, ${l.wrong}\n        ${l.said.slice(-14).join("\n        ")}`);
note(`days looked at: Pro alone ${seen.pro}, Pro and Plus ${seen.both}, Plus alone ${seen.plus}, nothing ${seen.none}; under a Pro the row named another store ${seen.wrongStore} times, and held the day of a Plus that Pro had replaced ${seen.oldDay} times`);
if (part === "weeks") { const early = lives.filter((l) => l.early); note(`the free week began ${seen.begun} times, ${seen.early} of them beside something they pay for`); for (const l of early.slice(0, SHOW)) note(`life ${l.n}: ${l.early}\n        ${l.said.slice(-10).join("\n        ")}`); }
if (part === "forever") note(`they had Plus for good and stepped down from Pro to a Plus of the App Store, whose day stands in its place now (F-53): ${seen.cut}`);
if (part !== "silent") for (const l of lives) { const t = await logged(l.p, "plus.after_pro_not_checked"); if (t.length) note(`life ${l.n} of seed ${SEED}: RevenueCat was well, and he was told ${t.length} times that it could not say\n        ${l.said.slice(-12).join("\n        ")}`); }
if (part === "silent") note(`their row does not hold it, and his phone rang for them: ${seen.told} lives`);
const bells = {}; for (const b of await rung()) bells[b.body] = (bells[b.body] ?? 0) + 1; for (const [b, n] of Object.entries(bells)) note(`his phone, ${n} times: "${b}"`);
void claim; void gift; void took; end();

// ── Gifts besides (audit F-53) ──
/** In the morning: the words that were late, and for some a gift that they open. */
async function dawn(l) {
  for (const x of l.waits.filter((y) => y.day <= day)) { await tellIt(x.w); l.waits.splice(l.waits.indexOf(x), 1); l.said.push(`day ${day}: the late ${x.w.e.type.toLowerCase()} of ${x.w.plan} has come`); }
  if (!chance(l, OFTEN)) return; const g = { tier: chance(l, 0.7) ? "plus" : "pro", days: pick(l, [7, 30, 90, 365]) };
  g.id = await gift(l.p, g); const a = await claim(l.p, g.id); if (a.status !== 200) { l.wrong = `day ${day}: a gift could not be opened, ${a.status}`; return; } g.at = Date.now(); l.gifts.push(g); l.said.push(`day ${day}: opens a gift of ${g.days} days of ${g.tier}`);
}
/** Once a day the website goes over its members by itself, with the day's emails. */
async function look() { const a = await call("/api/cron/lifecycle", { method: "GET", headers: { "x-cron-secret": process.env.CRON_SECRET ?? "" }, timeout: 240_000 }); if (a.status !== 200) throw new Error(`the day's look was answered ${a.status}: ${a.text.slice(0, 200)}`); }
/** What is left of their gifts at a moment. Nobody says whether a given Plus also waits while a given Pro runs: `both` says that it does not. */
function leftOf(l, T, both) {
  const marks = [...new Set([...l.gifts.map((g) => g.at), ...l.paid.flatMap((x) => [x.from, x.to]), T])].filter((t) => t <= T).sort((a, b) => a - b); let plus = 0, pro = 0;
  for (let i = 0; i < marks.length; i += 1) {
    const from = marks[i], span = (marks[i + 1] ?? from) - from; for (const g of l.gifts) if (g.at === from) { if (g.tier === "pro") pro += g.days * DAY; else plus += g.days * DAY; }
    const paid = (kind) => l.paid.some((x) => (!kind || x.kind === kind) && x.from <= from && x.to > from), ran = paid("pro") ? 0 : Math.min(pro, span); pro -= ran; if (!paid()) plus -= Math.min(plus, both ? span : span - ran);
  }
  return { plus, pro };
}
async function judge(last) {
  if (last) { // Every plan is given back, so that nothing hides what is left.
    await each(lives.filter((l) => !l.wrong), async (l) => { for (const x of l.waits.splice(0)) await tellIt(x.w); for (const s of [...l.subs]) if (s.live) { l.said.push("        (the last evening)"); for (const w of await back(l, s)) await tellIt(w); delete s.trouble; } }); await wait(1500); await look();
  }
  const all = new Map((await rows("select user_id, plus_until, pro_until, plus_source, auto_renew from public.entitlements")).map((x) => [x.user_id, x])), at = (x) => (x ? Date.parse(x) : 0), HALF = 40 * 60_000;
  for (const l of lives) { // Pro carries Plus, so what they have of Plus is the later of the two days.
    if (l.wrong || l.waits.length) continue; const T = Date.now(), row = all.get(l.p.id), plus = of(l, "plus"), pro = of(l, "pro"), most = leftOf(l, T, false), least = leftOf(l, T, true), f = [];
    const runs = (kind) => Math.max(T, ...l.paid.filter((x) => x.kind === kind && x.from <= T).map((x) => x.to)), a = runs("plus"), b = runs("pro"), O = Math.max(T, at(row?.pro_until)), P = Math.max(O, at(row?.plus_until)), more = [plus, pro].some((s) => s?.trouble !== undefined) ? 5.1 * DAY : 0;
    const proEnd = b + most.pro, soon = Math.max(Math.max(a, b) + least.plus, proEnd), late = Math.max(a, b, proEnd) + most.plus, waits = plus?.renewing || pro?.renewing; // While a plan renews the row may name the store's own day alone: the gift waits.
    // Gone: nothing is paid for any more and days of theirs are missing, or they have nothing this very evening. Shown too early: a plan still runs, and the day on the row is not the last of theirs; its end sets that right, or it is gone then.
    const none = a === T && b === T, early = [], short = (is, day, what) => { if (is < day - HALF) (none || last || is <= T + HALF ? f : early).push(`${what} for ${days(is)} days, and theirs is ${days(day)}`); };
    short(P, waits ? Math.max(a, b) : soon, "Plus"); short(O, pro?.renewing ? b : proEnd, "Pro");
    if (P > late + more + HALF) { if (!l.gifts.length && l.subs.some((x) => x.gone && Math.abs(x.gone - P) < CLOSE)) seen.oldDay += 1; else f.push(`Plus for ${days(P)} days, and ${days(late)} is all they have`); } if (O > proEnd + more + HALF) f.push(`Pro for ${days(O)} days, and ${days(proEnd)} is all they have`);
    if (early.length) { shown.evenings += 1; if (!l.early) { l.early = `day ${day}: ${early.join("; ")}`; l.then = l.said.slice(-12); } } seen[none ? (most.plus + most.pro > HALF ? "giftAlone" : "nothing") : waits ? "waiting" : "after"] = (seen[none ? (most.plus + most.pro > HALF ? "giftAlone" : "nothing") : waits ? "waiting" : "after"] ?? 0) + 1;
    if (none && most.plus + most.pro > HALF && row?.auto_renew === true) oddly["a gift alone runs, and the row says that it renews"] = (oddly["a gift alone runs, and the row says that it renews"] ?? 0) + 1; if (none && most.plus + most.pro > HALF && row?.plus_source !== "gift") oddly[`a gift alone runs, and its name is "${row?.plus_source}"`] = (oddly[`a gift alone runs, and its name is "${row?.plus_source}"`] ?? 0) + 1;
    if (f.length) l.wrong = `day ${day}: ${f.join("; ")}`;
  }
  if (!last) return;
  const met = lives.filter((l) => l.gifts.length), bad = lives.filter((l) => l.wrong), opened = lives.reduce((k, l) => k + l.gifts.length, 0);
  check(!bad.length, `gifts: ${N} lives of ${LAST} days, ${met.length} of them opened ${opened} gifts, ${words} words sent (${refused} refused and sent again): ${lives.length - bad.length} of ${lives.length} had what was theirs every evening, and all that was left on the last`);
  note(`evenings looked at: ${Object.entries(seen).filter(([, v]) => v).map(([k, v]) => `${{ waiting: "a plan renews, the gift waits or there is none", after: "a plan that is off, and the gift after it", giftAlone: "a gift alone", nothing: "nothing", oldDay: "the day of a Plus that Pro replaced" }[k] ?? k} ${v}`).join(", ")}`);
  const soonShown = lives.filter((l) => l.early); note(`a day shown too early while a plan still runs, nothing missing yet: ${shown.evenings} evenings of ${soonShown.length} lives`); for (const l of soonShown.filter((x) => !x.wrong).slice(0, 3)) note(`life ${l.n} of seed ${SEED}, ${l.early}\n        ${l.then.join("\n        ")}`); for (const [k, v] of Object.entries(oddly)) note(`${v} times: ${k}`);
  for (const l of bad.slice(0, SHOW)) note(`life ${l.n} of seed ${SEED}: ${l.wrong}\n        ${l.said.slice(-14).join("\n        ")}`); const calls = {}; for (const x of await rung()) calls[x.body] = (calls[x.body] ?? 0) + 1; for (const [b, k] of Object.entries(calls)) note(`his phone, ${k} times: "${b.slice(0, 160)}"`); end(); process.exit();
}
