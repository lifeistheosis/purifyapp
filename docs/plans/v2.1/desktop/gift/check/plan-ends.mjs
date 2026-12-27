// F-61: one plan ends, and another that is paid for runs on. Every word is sent to the webhook as RevenueCat sends it.
//
//   ends      they pay for Plus in one store and for a shorter Pro in another; the Pro ends in each way it can. They keep
//             Plus to the day they paid for, under its own store's name. With RevenueCat well, and with it silent.
//   nothing   the Pro ends, and what stands beside it gives them nothing: nothing may be given.
//   same      a Plus ends beside a longer Plus in another store, and a Pro beside a longer Pro.
//   cross     the Pro ends, RevenueCat answers a second late with what it knew when it was asked, and in that second
//             something newer lands: a renewal, a new Pro, a gift, Plus for life. The newer one must stand.
//   week      a free week that waits for the end of a paid plan: it must go on waiting.
//   mail      what our daily emails would say of the row that is left.
//
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> plan-ends[:part] --built
import { randomUUID } from "node:crypto"; import { existsSync } from "node:fs"; import { registerHooks } from "node:module"; import { resolve } from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
import { check, claim, end, fault, faults, gift, happens, mood, note, person, phone, plan, rows, rung, sql, tell, took, wait, wrote } from "./lib.mjs";

const part = process.argv[2], doing = (p) => !part || part === p, DAY = 864e5; await faults([]); const owner = await person("Owner Example", { email: "owner@example.com" }); await phone(owner);
const WEB = "RC_BILLING", GOOGLE = "PLAY_STORE", APPLE = "APP_STORE", WORD = { [GOOGLE]: "google", [APPLE]: "apple", [WEB]: "stripe" }, NAME = { [GOOGLE]: "Google Play", [APPLE]: "the App Store", [WEB]: "the website" };
const days = (iso) => (iso ? (new Date(iso).getUTCFullYear() >= 2900 ? "for life" : Math.round((Date.parse(iso) - Date.now()) / DAY)) : "none"), over = (iso) => !iso || Date.parse(iso) <= Date.now() + 60_000, list = (a) => a.join(", ") || "nothing";
const many = async (jobs, at, go) => { const q = [...jobs]; await Promise.all(Array.from({ length: at }, async () => { while (q.length) { const j = q.shift(); try { await go(j); } catch (e) { j.wrong = [`threw: ${String(e).split("\n")[0].slice(0, 200)}`]; } } })); };
/** Sent, and sent again for as long as it is refused, as RevenueCat does. */
const send = async (e, tries = 4) => { const said = []; for (let i = 0; i < tries; i += 1) { const r = await tell(e); said.push(r.status); if (r.status === 200) break; await wait(200); } return said; };
const buys = async (p, shop, until, pro = false, how = {}) => send(await happens(p, "INITIAL_PURCHASE", until, { shop, pro, ...how }));
const TRIAL = { known: { status: "trialing" }, more: { period_type: "TRIAL" } };
/** How a Pro ends: the words the store sends, one after the other. The last is the end. */
const ENDS = {
  "turned off, then over": async (p, shop) => { await send(await happens(p, "CANCELLATION", 10, { shop, pro: true, more: { cancel_reason: "UNSUBSCRIBE" } })); return happens(p, "EXPIRATION", -0.005, { shop, pro: true, more: { expiration_reason: "UNSUBSCRIBE" } }); },
  "a failed card, then over": async (p, shop) => { await send(await happens(p, "BILLING_ISSUE", 0.2, { shop, pro: true, known: { status: "in_grace_period" } })); return happens(p, "EXPIRATION", -0.005, { shop, pro: true, known: { status: "active" }, more: { expiration_reason: "BILLING_ERROR" } }); },
  "given back by the store": async (p, shop) => { await send(await happens(p, "CANCELLATION", -0.005, { shop, pro: true, known: { refunded: true }, more: { cancel_reason: "CUSTOMER_SUPPORT" } })); return happens(p, "EXPIRATION", -0.005, { shop, pro: true, known: { refunded: true }, more: { expiration_reason: "CUSTOMER_SUPPORT" } }); },
  "a free week they do not go on with": async (p, shop) => { await send(await happens(p, "CANCELLATION", 5, { shop, pro: true, ...TRIAL, more: { period_type: "TRIAL", cancel_reason: "UNSUBSCRIBE" } })); return happens(p, "EXPIRATION", -0.005, { shop, pro: true, known: { status: "active" }, more: { period_type: "TRIAL", expiration_reason: "UNSUBSCRIBE" } }); },
};
const begins = async (p, a, b, how) => { await buys(p, a, 300); const t = how === "a free week they do not go on with"; await buys(p, b, t ? 7 : 30, true, t ? TRIAL : {}); await wait(1500); };

if (doing("ends")) {
  const moods = ["well", "names by number", "a second late", "503", "slow", "hangs up", "an empty list", "no names"]; const pairs = [WEB, GOOGLE, APPLE].flatMap((a) => [WEB, GOOGLE, APPLE].filter((b) => b !== a || a !== APPLE).map((b) => [a, b])); // In the App Store Pro takes the place of Plus: there is no pair.
  const jobs = []; for (const [a, b] of pairs) for (const how of Object.keys(ENDS)) for (const m of moods) jobs.push({ a, b, how, m });
  await many(jobs, 8, async (j) => {
    const p = await person("Reader Example"); await begins(p, j.a, j.b, j.how); if (j.m !== "well") await mood(p, j.m); const before = (await took(p)).length; const last = await ENDS[j.how](p, j.b); j.said = await send(last); await wait(j.m === "slow" ? 11_000 : 2_500);
    const row = await plan(p); j.kept = days(row.plus_until) === 300 && row.plus_source === WORD[j.a]; j.row = `Plus ${days(row.plus_until)} days of "${row.plus_source}", Pro ${over(row.pro_until) ? "over" : days(row.pro_until)}`; j.wrong = [];
    if (!over(row.pro_until)) j.wrong.push(`Pro is not over: ${days(row.pro_until)}`); if (!j.kept && !over(row.plus_until)) j.wrong.push(`a day nobody said: ${j.row}`); const did = (await took(p)).slice(before); if (did.length) j.wrong.push(`the end asked RevenueCat for ${list(did)}`); j.mail = await wrote(p); j.p = p;
    if (!j.kept) { await mood(p, "well"); await send({ ...last, id: last.id }); await wait(2_500); const again = await plan(p); j.later = days(again.plus_until) === 300 && again.plus_source === WORD[j.a]; } // The same word once more, when it can say.
  });
  const bells = (await rung()).map((b) => b.body); for (const m of moods) { const of = jobs.filter((j) => j.m === m), kept = of.filter((j) => j.kept).length, bad = of.filter((j) => j.wrong.length); const could = ["well", "names by number", "a second late"].includes(m); const line = `RevenueCat ${m === "well" ? "well" : `answers: ${m}`}, a Pro ends in 4 ways, in 8 pairs of stores: ${kept} of ${of.length} keep the Plus they paid for, to its day and by its store`;
    if (could) check(kept === of.length && !bad.length, `${line}${kept < of.length ? `. Not: ${of.filter((j) => !j.kept).slice(0, 3).map((j) => `Plus ${NAME[j.a]}, Pro ${NAME[j.b]}, ${j.how}: ${j.row} (answered ${j.said.join()})`).join(" | ")}` : ""}${bad.length ? `. Amiss: ${bad.slice(0, 3).map((j) => j.wrong.join("; ")).join(" | ")}` : ""}`);
    else { check(!bad.length, `${line}; nothing is made up${bad.length ? `. Amiss: ${bad.slice(0, 3).map((j) => j.wrong.join("; ")).join(" | ")}` : ""}`); note(`  the end was answered ${[...new Set(of.map((j) => j.said.join()))].join(" or ")}; the same word again, once it can say: ${of.filter((j) => j.later).length} of ${of.filter((j) => !j.kept).length} are put right`); } }
  const by = {}; for (const b of bells) by[b] = (by[b] ?? 0) + 1; for (const [b, n] of Object.entries(by)) note(`his phone, ${n} times: "${b}"`); const mails_ = {}; for (const j of jobs) for (const s of j.mail) mails_[s] = (mails_[s] ?? 0) + 1; note(`they were written: ${Object.entries(mails_).map(([s, n]) => `"${s}" ${n}`).join(", ")}`);
}

if (doing("nothing")) {
  const beside = {
    "nothing else": async () => {}, "a Plus that was given back": async (p) => { await buys(p, WEB, 300); await happens(p, "CANCELLATION", 300, { shop: WEB, known: { refunded: true } }); }, "a Plus that is over": async (p) => { await buys(p, WEB, 3); await happens(p, "EXPIRATION", -3, { shop: WEB }); },
    "a Plus whose card fails, with no access": async (p) => { await buys(p, WEB, 3); await happens(p, "BILLING_ISSUE", -0.5, { shop: WEB, known: { status: "in_billing_retry", renewal: "will_renew" } }); }, "a Plus bought with test money": async (p) => { await happens(p, "INITIAL_PURCHASE", 300, { shop: WEB, known: { environment: "sandbox" } }); }, "a second Pro that is over": async (p) => { await happens(p, "INITIAL_PURCHASE", -2, { shop: WEB, pro: true }); },
  };
  const jobs = []; for (const what of Object.keys(beside)) for (const how of Object.keys(ENDS)) for (const m of ["well", "503"]) jobs.push({ what, how, m }); const rings = async () => (await rung()).filter((b) => !/payment failed/.test(b.body)).length, was = await rings();
  await many(jobs.filter((j) => j.m === "well"), 6, async (j) => { const p = await person("Reader Example"); await beside[j.what](p); const t = /free week/.test(j.how); await buys(p, GOOGLE, t ? 7 : 30, true, t ? TRIAL : {}); await wait(1500); j.said = await send(await ENDS[j.how](p, GOOGLE)); await wait(2500); const row = await plan(p); j.wrong = over(row.plus_until) && over(row.pro_until) ? [] : [`they hold Plus ${days(row.plus_until)}, Pro ${days(row.pro_until)}`]; });
  const well = (await rings()) - was; await many(jobs.filter((j) => j.m === "503"), 6, async (j) => { const p = await person("Reader Example"); await beside[j.what](p); const t = /free week/.test(j.how); await buys(p, GOOGLE, t ? 7 : 30, true, t ? TRIAL : {}); await wait(1500); await mood(p, "503"); j.said = await send(await ENDS[j.how](p, GOOGLE)); await wait(2500); const row = await plan(p); j.wrong = over(row.plus_until) && over(row.pro_until) ? [] : [`they hold Plus ${days(row.plus_until)}, Pro ${days(row.pro_until)}`]; });
  for (const what of Object.keys(beside)) { const of = jobs.filter((j) => j.what === what), bad = of.filter((j) => j.wrong.length); check(!bad.length, `beside ${what}, a Pro ends in 4 ways: nothing is given, ${of.length - bad.length} of ${of.length}${bad.length ? `. Not: ${bad.slice(0, 3).map((j) => `${j.how}, RevenueCat ${j.m}: ${j.wrong.join("; ")}`).join(" | ")}` : ""}`); }
  check(!well, `his phone when RevenueCat is well and there is nothing else: ${well} times`); note(`his phone when it is silent, for ${jobs.length / 2} members whose Pro ended: ${(await rings()) - was - well} times`); note(`answered: well ${[...new Set(jobs.filter((j) => j.m === "well").map((j) => j.said.join()))].join(" or ")}; silent ${[...new Set(jobs.filter((j) => j.m === "503").map((j) => j.said.join()))].join(" or ")}`);
}

if (doing("same")) {
  for (const pro of [false, true]) for (const [a, b] of [[WEB, GOOGLE], [APPLE, WEB], [GOOGLE, APPLE]]) { const p = await person("Reader Example"), what = pro ? "Pro" : "Plus"; await buys(p, b, 20, pro); await buys(p, a, 300, pro); await wait(1500);
    await send(await happens(p, "CANCELLATION", 12, { shop: b, pro, more: { cancel_reason: "UNSUBSCRIBE" } })); await wait(1500); const off = await plan(p); await send(await happens(p, "EXPIRATION", -0.005, { shop: b, pro, more: { expiration_reason: "UNSUBSCRIBE" } })); await wait(2500); const row = await plan(p);
    check(days(row.plus_until) === 300 && (!pro || days(row.pro_until) === 300), `they moved their ${what} from ${NAME[b]} to ${NAME[a]} (300 days); the old one is turned off, and ends: they hold ${what} ${days(pro ? off.pro_until : off.plus_until)} days in between and ${days(pro ? row.pro_until : row.plus_until)} after`); }
}

if (doing("cross")) {
  const newer = {
    "their Plus renews": [async (p) => send(await happens(p, "RENEWAL", 365, { shop: APPLE })), (r) => days(r.plus_until) === 365 && r.plus_source === "apple", "Plus 365 of apple"],
    "they buy Pro again in another store": [async (p) => buys(p, WEB, 365, true), (r) => days(r.pro_until) === 365 && days(r.plus_until) === 365, "Pro and Plus 365"],
    "their Plus is given back": [async (p) => { await send(await happens(p, "CANCELLATION", -0.001, { shop: APPLE, known: { refunded: true }, more: { cancel_reason: "CUSTOMER_SUPPORT" } })); }, (r) => over(r.plus_until), "nothing"],
    "they buy Plus for life": [async (p) => sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`), (r) => days(r.plus_until) === "for life", "Plus for life"],
    "they open a gift of 90 days": [async (p) => { const g = await gift(p, { days: 90 }); await claim(p, g); }, (r) => typeof days(r.plus_until) === "number" && days(r.plus_until) >= 90, "at least the 90 days"],
  };
  const jobs = []; for (const what of Object.keys(newer)) for (const gap of [0, 60, 150, 300, 600, 900, 1100, 1500]) for (const n of [1, 2]) jobs.push({ what, gap, n });
  await many(jobs, 6, async (j) => { const p = await person("Reader Example"); await buys(p, APPLE, 40); await buys(p, GOOGLE, 7, true); await wait(1500); await mood(p, "a second late"); const last = await happens(p, "EXPIRATION", -0.005, { shop: GOOGLE, pro: true, more: { expiration_reason: "UNSUBSCRIBE" } }); const [go, right, want] = newer[j.what];
    const a = send(last); if (j.gap) await wait(j.gap); await Promise.all([a, go(p)]); await wait(3_000); const row = await plan(p); j.wrong = right(row) ? [] : [`${j.gap} ms after it: Plus ${days(row.plus_until)} of "${row.plus_source}", Pro ${days(row.pro_until)}, where ${want} is right`]; });
  for (const what of Object.keys(newer)) { const of = jobs.filter((j) => j.what === what), bad = of.filter((j) => j.wrong.length); check(!bad.length, `their Pro ends, and up to a second and a half later ${what}: the newer one stands ${of.length - bad.length} times of ${of.length}${bad.length ? `. Not: ${bad.slice(0, 4).map((j) => j.wrong.join("; ")).join(" | ")}` : ""}`); }
  // The word of the end comes late: refused, and sent again after the Plus renewed.
  for (const gap of ["the end is sent again after their Plus renewed", "the end comes twice in one instant"]) { const p = await person("Reader Example"); await buys(p, APPLE, 40); await buys(p, GOOGLE, 7, true); await wait(1500); const last = await happens(p, "EXPIRATION", -0.005, { shop: GOOGLE, pro: true, more: { expiration_reason: "UNSUBSCRIBE" } }); if (/twice/.test(gap)) await Promise.all([tell(last), tell(last)]); else { await tell(last); await wait(1500); await send(await happens(p, "RENEWAL", 365, { shop: APPLE })); await wait(500); await tell(last); } await wait(2500); const row = await plan(p), want = /twice/.test(gap) ? 40 : 365; check(days(row.plus_until) === want && row.plus_source === "apple" && over(row.pro_until), `${gap}: Plus ${days(row.plus_until)} of "${row.plus_source}", where ${want} is right`); }
}

if (doing("week")) {
  for (const m of ["well", "a second late", "503"]) for (const [a, b] of [[APPLE, GOOGLE], [WEB, APPLE]]) { const p = await person("Reader Example"); await begins(p, a, b, "turned off, then over"); await sql(`insert into public.plus_weeks (offer, user_id, kind, days, had_row) values ('trial-week', '${p.id}', 'kept', 7, true)`); if (m !== "well") await mood(p, m); await send(await ENDS["turned off, then over"](p, b)); await wait(3_000);
    const [w] = await rows(`select starts_at, ends_at from public.plus_weeks where user_id = '${p.id}'`), row = await plan(p); const say = `they pay for Plus ${NAME[a]} (300 days) and a free week waits; their Pro ${NAME[b]} ends, RevenueCat ${m === "well" ? "well" : m}: the week ${w.starts_at ? "HAS BEGUN" : "waits still"}, Plus ${days(row.plus_until)} of "${row.plus_source}"`; if (m === "503") note(say); else check(!w.starts_at && days(row.plus_until) === 300 && row.plus_source === WORD[a], say); }
}

if (doing("mail")) {
  const tree = process.env.TREE; registerHooks({ resolve(spec, ctx, next) { if (spec === "server-only") return { url: "data:text/javascript,export {};", shortCircuit: true }; const mine = ctx.parentURL?.startsWith("file:") && fileURLToPath(ctx.parentURL).startsWith(`${tree}/`); const path = mine && spec.startsWith("@/") ? resolve(tree, spec.slice(2)) : mine && spec.startsWith(".") ? resolve(fileURLToPath(ctx.parentURL), "..", spec) : null; if (path && !existsSync(path) && existsSync(`${path}.ts`)) return { url: pathToFileURL(`${path}.ts`).href, shortCircuit: true, format: "module-typescript" }; return next(spec, ctx); } });
  const { planLifecycle } = await import(pathToFileURL(`${tree}/lib/email/lifecyclePlan.ts`).href); for (const how of Object.keys(ENDS)) { const p = await person("Reader Example"); await begins(p, WEB, GOOGLE, how); await send(await ENDS[how](p, GOOGLE)); await wait(2_500); const row = { user_id: p.id, ...(await plan(p)) }; let kinds; try { kinds = planLifecycle({ rows: [row], openDrops: [], claimedBy: new Map(), now: new Date() }).filter?.((e) => e.userId === p.id).map((e) => e.kind); } catch (e) { kinds = [`could not be asked: ${String(e).slice(0, 80)}`]; } check(Array.isArray(kinds) && !kinds.length, `${how}: our daily emails would send ${list(kinds ?? ["?"])} to one whose Plus runs on`); }
}
void randomUUID; void fault; end();
