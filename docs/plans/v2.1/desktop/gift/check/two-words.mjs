// The mend of F-60 (docs/plans/v2.1/desktop/pro-beside-plus/after-check.md), tried on what it changed.
//
//   cross    two words of a store about one member, in every order, with each step of the write slow, refused or its
//            answer lost, for a member with a row and for one without. What the website refuses is sent again, as
//            RevenueCat does. A word about Plus may never touch the day of Pro, the day and the source of Plus come
//            from one and the same word, and the supporter's mark stays.
//   trial    a free trial of Plus beside a higher plan, in each store, with RevenueCat well, silent, or not yet knowing
//            of it; its word once, twice in one instant, and again later.
//   unread   Plus for life that cannot be read when a word about their old Plus comes.
//   ahead    a Pro that is charged for its next period already, and one whose next period is another product's.
//
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> two-words[:cross|trial|unread|ahead] --built
// On a tree without the mend, "cross" shows the fault and the others show what it did before.
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { check, end, fault, faults, happens, logged, mails, mood, note, person, phone, plan, rung, sql, stands, tell, took, wait, wrote } from "./lib.mjs";

const part = process.argv[2]; const DAY = 864e5; const doing = (p) => !part || part === p;
const owner = await person("Owner Example", { email: "owner@example.com" }); await phone(owner); await faults([]);
const MENDED = existsSync(`${process.env.TREE}/lib/billing/webhookGrant.ts`) && /writeGrant/.test(readFileSync(`${process.env.TREE}/lib/billing/webhookGrant.ts`, "utf8"));
const days = (iso) => (iso ? (new Date(iso).getUTCFullYear() >= 2900 ? "for life" : Math.round((Date.parse(iso) - Date.now()) / DAY)) : "none"); const list = (a) => a.join(", ") || "nothing";
const WEB = "RC_BILLING", GOOGLE = "PLAY_STORE", APPLE = "APP_STORE"; const WORD = { [GOOGLE]: "google", [APPLE]: "apple", [WEB]: "stripe" }; const NAME = { [GOOGLE]: "Google Play", [APPLE]: "the App Store", [WEB]: "the website" };
const life = (p) => sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`);
const events = async (p) => Number(await sql(`select count(*) from (select 1 from public.plus_events where user_id = '${p.id}') x`));
const many = async (jobs, at, go) => { const q = [...jobs]; await Promise.all(Array.from({ length: at }, async () => { while (q.length) await go(q.shift()); })); };
/** Sent, and sent again a moment later for as long as it is not taken, as RevenueCat does. */
const send = async (e, tries = 4) => { const said = []; for (let i = 0; i < tries; i += 1) { const r = await tell(e); said.push(r.status); if (r.status === 200) break; await wait(150); } return said; };

if (doing("cross")) {
  // What each word says: its kind, the days, the shop. The two of a pair are of different days, so that the row tells whose it holds.
  const plus = (type, until, shop = APPLE) => ({ type, until, shop, pro: false }), pro = (type, until, shop = APPLE) => ({ type, until, shop, pro: true });
  const pairs = {
    "a step up: word of the change, and the payment for Pro": [plus("PRODUCT_CHANGE", 15), pro("RENEWAL", 365)],
    "Plus renews, and they buy Pro in another store": [plus("RENEWAL", 30, GOOGLE), pro("INITIAL_PURCHASE", 365, WEB)],
    "Plus ends, and they buy Pro": [plus("EXPIRATION", -0.2, GOOGLE), pro("INITIAL_PURCHASE", 365, APPLE)],
    "Plus fails to renew, and their Pro renews": [plus("BILLING_ISSUE", 3, GOOGLE), pro("RENEWAL", 365, APPLE)],
    "Plus renews, and their Pro is given back": [plus("RENEWAL", 30, GOOGLE), pro("EXPIRATION", -0.2, APPLE)],
    "Plus is turned off in one store and renews in another": [plus("CANCELLATION", 12, GOOGLE), plus("RENEWAL", 30, APPLE)],
  };
  const write = MENDED ? { method: "PATCH", path: "/rest/v1/entitlements$" } : { method: "POST", path: "/rpc/upsert_entitlement$" }, make = { method: "POST", path: "/rest/v1/entitlements$" };
  const troubles = {
    "nothing goes wrong": [], "the write is slow": [{ ...write, ms: 250, times: 1 }], "the write is done, its answer slow": [{ ...write, late: 250, times: 1 }], "the write is refused once": [{ ...write, when: "before", how: "500", times: 1 }], "the write is done, its answer lost": [{ ...write, when: "after", how: "drop", times: 1 }],
    ...(MENDED ? { "making the row is slow": [{ ...make, ms: 250, times: 1 }], "the row is made, the answer slow": [{ ...make, late: 250, times: 1 }], "making it is refused once": [{ ...make, when: "before", how: "500", times: 1 }], "the row is made, the answer lost": [{ ...make, when: "after", how: "drop", times: 1 }], "making it is never allowed": [{ ...make, when: "before", how: "403" }], "making it is never allowed, and the function is slow": [{ ...make, when: "before", how: "403" }, { method: "POST", path: "/rpc/upsert_entitlement$", ms: 250, times: 1 }] } : {}),
  };
  const jobs = []; for (const had of [true, false]) for (const [pair, [a, b]] of Object.entries(pairs)) for (const [trouble, f] of Object.entries(troubles)) for (const [order, gap] of [["together", 0], ["the first ahead", 40], ["the second ahead", -40], ["the first well ahead", 130], ["the second well ahead", -130]]) jobs.push({ had, pair, a, b, trouble, f, order, gap });
  await many(jobs, 8, async (j) => {
    const p = await person("Reader Example"); if (j.had) await sql(`insert into public.entitlements (user_id, is_supporter, plus_until, plus_source, pro_until, auto_renew) values ('${p.id}', true, now() + interval '15 days', 'apple', ${/their Pro/.test(j.pair) ? "now() + interval '1 hour'" : "null"}, true)`);
    const [a, b] = [await happens(p, j.a.type, j.a.until, { shop: j.a.shop, pro: j.a.pro }), await happens(p, j.b.type, j.b.until, { shop: j.b.shop, pro: j.b.pro })];
    for (const f of j.f) await fault({ ...f, about: p.id });
    j.said = await Promise.all([(async () => { if (j.gap < 0) await wait(-j.gap); return send(a); })(), (async () => { if (j.gap > 0) await wait(j.gap); return send(b); })()]);
    await wait(400); const row = await plan(p); j.row = row; const wrong = [];
    if (!row) wrong.push("no row"); else {
      const from = [j.a, j.b].filter((w) => days(row.plus_until) === Math.round(w.until) && row.plus_source === WORD[w.shop]); const word = [j.a, j.b].find((w) => w.pro);
      if (!from.length) wrong.push(`Plus is ${days(row.plus_until)} days of "${row.plus_source}", which neither word said`);
      const want = word ? Math.round(word.until) : "none"; if (days(row.pro_until) !== want) wrong.push(`Pro is ${days(row.pro_until)} days and the store said ${want}`);
      if (row.is_supporter !== j.had) wrong.push(`the supporter's mark is ${row.is_supporter}`);
    }
    if (j.said.some((s) => s.at(-1) !== 200)) wrong.push(`never taken: ${j.said.map((s) => s.join()).join(" / ")}`);
    if ((await events(p)) !== 2) wrong.push(`${await events(p)} words are kept of 2`);
    j.wrong = wrong;
  });
  await faults([]);
  for (const had of [true, false]) note(`${had ? "with a row" : "their first plan"}, wrong by what went amiss: ${Object.keys(troubles).map((t) => { const of = jobs.filter((j) => j.had === had && j.trouble === t); return `${t} ${of.filter((j) => j.wrong.length).length} of ${of.length}`; }).join("; ")}`);
  for (const had of [true, false]) for (const pair of Object.keys(pairs)) { const of = jobs.filter((j) => j.had === had && j.pair === pair); const bad = of.filter((j) => j.wrong.length); check(!bad.length, `${had ? "with a row" : "their first plan"}: ${pair}: ${of.length - bad.length} of ${of.length} leave what the two words say${bad.length ? `. Not: ${bad.slice(0, 4).map((j) => `${j.trouble}, ${j.order}: ${j.wrong.join("; ")} (answered ${j.said.map((s) => s.join()).join(" / ")})`).join(" | ")}` : ""}`); }
}

if (doing("trial")) {
  const NEW = "About your free trial of Plus", ACTIVE = "Your Purify membership is active", NOT_CHECKED = "plus.charge_not_checked";
  const other = { [WEB]: APPLE, [GOOGLE]: APPLE, [APPLE]: WEB };
  const plans = {
    "they pay for Pro": async (p, shop) => { await stands(p, { source: WORD[other[shop]], plus: 200, pro: 200 }); await happens(p, "INITIAL_PURCHASE", 200, { shop: other[shop], pro: true }); },
    "they pay for Pro in that same store": async (p, shop) => { await stands(p, { source: WORD[shop], plus: 200, pro: 200 }); await happens(p, "INITIAL_PURCHASE", 200, { shop, pro: true }); },
    "they have Plus for life": async (p) => life(p),
    "Pro was given to them": async (p) => stands(p, { source: "gift", plus: 90, pro: 90 }),
    "their Pro is on a free trial too": async (p, shop) => { await stands(p, { source: WORD[other[shop]], plus: 7, pro: 7 }); await happens(p, "INITIAL_PURCHASE", 7, { shop: other[shop], pro: true, known: { status: "trialing" }, more: { period_type: "TRIAL" } }); },
  };
  const moods = ["well", "503", "it does not know of the trial yet", "it will not turn it off"], sent = ["once", "twice in one instant", "again two seconds later, and once more"];
  const jobs = []; for (const shop of [WEB, GOOGLE, APPLE]) for (const plan_ of Object.keys(plans)) for (const m of moods) for (const s of sent) jobs.push({ shop, plan_, m, s });
  await many(jobs, 6, async (j) => {
    const p = await person("Reader Example"); await plans[j.plan_](p, j.shop); const before = await plan(p);
    const how = { shop: j.shop, known: { status: "trialing" }, more: { period_type: "TRIAL" } };
    const e = j.m === "it does not know of the trial yet" ? { type: "INITIAL_PURCHASE", id: randomUUID(), app_user_id: p.id, store: j.shop, environment: "PRODUCTION", product_id: "purify_plus", entitlement_ids: ["plus"], purchased_at_ms: Date.now(), expiration_at_ms: Date.now() + 7 * DAY, event_timestamp_ms: Date.now(), period_type: "TRIAL" } : await happens(p, "INITIAL_PURCHASE", 7, how);
    if (j.m === "503") await mood(p, "503"); if (j.m === "it will not turn it off") await mood(p, "ends nothing");
    if (j.s === "twice in one instant") await Promise.all([tell(e), tell(e)]); else { await tell(e); if (j.s !== "once") for (let i = 0; i < 2; i += 1) { await wait(2000); await tell(e); } }
    await wait(2500); const [asked, mail, row] = [await took(p), await wrote(p), await plan(p)]; const checked = (await logged(p, NOT_CHECKED)).length, off = await logged(p, "plus.trial_off"), charged = (await logged(p, "plus.double_charge")).length; Object.assign(j, { asked, mail, off, checked }); const w = [];
    const covers = /^they /.test(j.plan_); const knows = j.plan_ === "they have Plus for life" || j.m !== "503"; // who covers it is known without RevenueCat only for life
    if (days(row.pro_until) !== days(before?.pro_until ?? null)) w.push(`Pro was ${days(before?.pro_until ?? null)} days and is ${days(row.pro_until)}`);
    if (mail.some((s) => /charge/i.test(s)) || charged) w.push(`nothing was charged, and they are written "${list(mail)}"`);
    if (covers && knows) {
      const tries = ["well", "it will not turn it off"].includes(j.m) && j.shop !== APPLE, stop = tries; const mine = asked.filter((t) => t.startsWith("cancel")); const id = j.plan_ === "they have Plus for life" ? 0 : 1;
      // What they read is what happened: turned off, theirs to cancel, or still to be turned off by us (and then his phone has rung).
      const text = (await mails()).filter((m) => [m.body.to].flat().includes(p.email)).map((m) => m.body.text).join("\n"); const words = j.m === "well" && j.shop !== APPLE ? "We have turned it off, so it will not charge you." : j.shop === WEB ? "We will turn it off, so it will not charge you." : `Please cancel it in ${NAME[j.shop]} before the trial ends`;
      if (!text.replace(/\s+/g, " ").includes(words)) { if (j.s === "twice in one instant") j.late = text.match(/We will turn it off|Please cancel it in [A-Z][a-z]+ [A-Z][a-z]+/)?.[0] ?? "nothing of the kind"; else w.push(`they do not read "${words}"`); } if (!/Nothing was charged\./.test(text)) w.push("they do not read that nothing was charged");
      if (stop ? !mine.length || mine.some((t) => !t.startsWith(`cancel ${j.shop === WEB ? "sub_" : "GPA."}${id}`)) || asked.length !== mine.length : asked.length) w.push(`RevenueCat was asked for ${list(asked)}`);
      if (list(mail) !== NEW) w.push(`they are written "${list(mail)}"`);
    } else {
      if (asked.length) w.push(`RevenueCat was asked for ${list(asked)}`); if (mail.includes(NEW)) w.push(`they are written "${list(mail)}"`); if (list(mail) !== ACTIVE) w.push(`they are written "${list(mail)}", not that Plus is active`);
      const nobody = j.m === "503" || (j.m === "it does not know of the trial yet" && j.plan_ === "Pro was given to them"); // silent, or it shows nothing at all of them: that is no answer either
      if (checked !== (nobody ? (j.s === "twice in one instant" ? Math.max(1, Math.min(2, checked)) : 1) : 0)) w.push(`he was told ${checked} times that nobody could check`);
    }
    j.wrong = w;
  });
  for (const plan_ of Object.keys(plans)) for (const shop of [WEB, GOOGLE, APPLE]) { const of = jobs.filter((j) => j.plan_ === plan_ && j.shop === shop); const bad = of.filter((j) => j.wrong.length); check(!bad.length, `${plan_}, and they begin a free trial of Plus ${shop === WEB ? "on" : "in"} ${NAME[shop]}: ${of.length - bad.length} of ${of.length} right${bad.length ? `. Not: ${bad.slice(0, 5).map((j) => `RevenueCat ${j.m === "503" ? "silent" : j.m}, the word ${j.s}: ${j.wrong.join("; ")}`).join(" | ")}` : ""}`); }
  const late = jobs.filter((j) => j.late); note(`one word sent twice in one instant: ${late.length} of ${jobs.filter((j) => j.m === "well" && j.s === "twice in one instant" && j.shop !== APPLE && /^they /.test(j.plan_)).length} times the second finds the trial off already and is the one that writes, so they read "${[...new Set(late.map((j) => j.late))].join('" or "')}" of a trial that is off`);
  const bells = await rung(); const by = {}; for (const b of bells) by[b.body] = (by[b.body] ?? 0) + 1; for (const [b, n] of Object.entries(by)) note(`his phone, ${n} times: "${b}"`);
}

if (doing("unread")) {
  const table = { method: "GET", path: "/rest/v1/plus_lifetime$", when: "before", how: "500" };
  const kinds = { "an old Plus renews": ["RENEWAL", 30, {}], "a free trial of Plus begins": ["INITIAL_PURCHASE", 7, { known: { status: "trialing" }, more: { period_type: "TRIAL" } }], "the card of an old Plus fails": ["BILLING_ISSUE", 0.1, {}], "an old Plus is turned off": ["CANCELLATION", 12, {}], "an old Plus ends": ["EXPIRATION", -0.1, {}], "Pro is bought": ["INITIAL_PURCHASE", 365, { pro: true }] };
  for (const who of ["for life", "with Plus alone"]) for (const [what, [type, until, how]] of Object.entries(kinds)) for (const often of ["once", "always"]) {
    const p = await person("Reader Example"); await stands(p, { source: "google", plus: 0.1 }); if (who === "for life") await life(p);
    const e = await happens(p, type, until, { shop: GOOGLE, ...how }); await fault({ ...table, about: p.id, ...(often === "once" ? { times: 1 } : {}) });
    const first = await tell(e); await wait(900); const then = { asked: await took(p), mail: await wrote(p), row: await plan(p) }; const more = []; if (first.status !== 200) for (let i = 0; i < 2; i += 1) { const r = await tell(e); more.push(r.status); if (r.status === 200) break; } await wait(2200);
    const row = await plan(p), asked = await took(p), mail = await wrote(p), kept = await events(p); await faults([]);
    const right = who === "for life" ? "for life" : Math.round(until); const w = []; if (days(row.plus_until) !== right) w.push(`Plus is ${days(row.plus_until)}, and ${right} is right`); if (how.pro && days(row.pro_until) !== 365) w.push(`Pro is ${days(row.pro_until)}`); if (kept !== 1) w.push(`the word is kept ${kept} times`);
    if (first.status !== 200 && (then.asked.length || then.mail.length)) w.push(`refused, and yet asked for ${list(then.asked)} and written ${list(then.mail)}`);
    console.log(`said  ${who}, their table cannot be read ${often}, ${what}: answered ${[first.status, ...more].join(", ")}; RevenueCat asked for ${list(asked)}; written ${list(mail)}`); check(!w.length, `...${w.join("; ") || "and the row is right, the word is kept once, and nothing was done before it was known"}`);
  }
}

if (doing("ahead")) {
  const next = Date.now() + 30 * DAY; const BACK = "We refunded a charge for Plus you already have";
  const cases = {
    "their Pro is charged for its next month, five hours before this one ends": [{ renewal: "has_already_renewed", nextUntil: next }, "back"],
    "the same, and the next month is Plus's": [{ renewal: "has_already_renewed", nextUntil: next, changes: "purify_plus" }, "told"],
    "the same, and it was a free trial until now": [{ status: "trialing", renewal: "has_already_renewed", nextUntil: next }, "back"],
    "their Pro ends in five hours, and is set to renew": [{}, "nothing"],
    "their Pro ends in five hours, and is turned off": [{ renewing: false }, "nothing"],
    "their Pro is a free trial that ends in five hours": [{ status: "trialing" }, "nothing"],
    "their Pro ends in five hours, in its days of grace after": [{ status: "in_grace_period", nextUntil: Date.now() + 3 * DAY }, "told"],
  };
  await many(Object.entries(cases), 4, async ([what, [known, want]]) => {
    const p = await person("Reader Example"); await stands(p, { source: "stripe", plus: 30, pro: 30 }); await happens(p, "RENEWAL", 0.1, { shop: WEB }); await happens(p, "INITIAL_PURCHASE", 0.2, { shop: APPLE, pro: true, known });
    await tell(await happens(p, "RENEWAL", 30, { shop: WEB })); await wait(2500); const asked = await took(p), mail = await wrote(p), told = (await logged(p, "plus.charge_not_checked")).length;
    const is = asked.length || mail.includes(BACK) ? "back" : told ? "told" : "nothing"; check(is === want, `${what}; more of Pro is on the row, and their Plus renews: ${{ back: "it is given back", told: "nothing is touched, and he is told", nothing: "nothing is touched, and nobody is told" }[is]}${is === want ? "" : `, where "${want}" is right`} (asked for ${list(asked)}; written ${list(mail)})`);
  });
}
end();
