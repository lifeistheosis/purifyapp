// Point 2: nobody loses what they had. Every kind of holder there is, each made as production makes it (the store's own
// webhook, the free week's own SQL, Plus for life's own function), opens a gift; then each step of the opening fails, one
// at a time, and they tap again. What they hold is said to a tenth of a day.
//
//   run.mjs <the tree> keeps:table, keeps:after, or keeps:fails (opened-and-written.mjs is the plainer telling of that part)
import fs from "node:fs";
import { check, claim, claimedAt, daysFrom, end, faults, gift, left, later, note, person, plan, rows, say, sql, store } from "./lib.mjs";

const part = process.argv[2] ?? "table";
const TREE = process.env.TREE;
const near = (iso, days) => Math.abs(daysFrom(iso) - days) < 0.03;
await faults([]);

const BEFORE = { // accounts that were there when the free week began
  "nothing, in the free week": async () => {},
  "a plan that ended yesterday, in the free week": async (p) => { await store(p, "EXPIRATION", -1); },
  "pays by the website (Stripe)": async (p) => { await store(p, "INITIAL_PURCHASE", 12, { shop: "RC_BILLING" }); },
  "pays by Apple": async (p) => { await store(p, "INITIAL_PURCHASE", 12, { shop: "APP_STORE" }); },
  "pays by Google": async (p) => { await store(p, "INITIAL_PURCHASE", 12, { shop: "PLAY_STORE" }); },
  "a trial at Apple": async (p) => { await store(p, "INITIAL_PURCHASE", 5, { shop: "APP_STORE", period: "TRIAL" }); },
  "pays by Google, renewal turned off": async (p) => { await store(p, "INITIAL_PURCHASE", 12); await store(p, "CANCELLATION", 12); },
  "pays for Pro by Google": async (p) => { await store(p, "INITIAL_PURCHASE", 12, { pro: true }); },
  "an earlier gift, 20 days left": async (p) => { const g = await gift(p, { days: 20 }); const r = await claim(p, g); if (r.status !== 200) throw new Error("the earlier gift"); },
  "Plus given by him, 40 days left": async (p) => { await sql(`select public.upsert_entitlement('${p.id}', false, now() + interval '40 days', 'comp', null)`); },
  "Plus for life": async (p) => { await sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`); },
  "a supporter of the first days": async (p) => { await sql(`select public.upsert_entitlement('${p.id}', true, null, 'legacy', null)`); },
};
const NEW = { // accounts made after it began
  "a new account, nothing": async () => {},
  "a new account, its plan ended yesterday": async (p) => { await store(p, "INITIAL_PURCHASE", -1); await store(p, "EXPIRATION", -1); },
};
const WEEK = fs.readFileSync(`${TREE}/supabase/migrations/20261225191335_start_christmas_week.sql`, "utf8");
/** A fresh offer for this run's people, by the very line of the migration, so each run has its own free week. */
async function startWeek() {
  const offer = `check-${Date.now().toString(36)}`;
  await sql(`update public.plus_weeks set settled_at = now() where kind = 'running' and settled_at is null`); // an earlier run's
  const line = WEEK.match(/start_plus_week\('christmas-2026', ('[^']+')\)/)[1];
  return { offer, said: await sql(`select row_to_json(x) from public.start_plus_week('${offer}', ${line}) x`) };
}
async function people(times) {
  const all = [];
  for (const [kind, make] of Object.entries(BEFORE)) for (let i = 0; i < times; i++) { const p = await person("Reader Example"); await make(p); all.push({ kind, p, i }); }
  const w = await startWeek();
  for (const [kind, make] of Object.entries(NEW)) for (let i = 0; i < times; i++) { const p = await person("Reader Example"); await make(p); all.push({ kind, p, i }); }
  return { all, w };
}
/** Until when they had it, or now. */
const had = (e, tier) => Math.max(0, daysFrom(tier === "pro" ? e?.pro_until : e?.plus_until) ?? 0);

if (part === "table") {
  const { all, w } = await people(2);
  note(`the free week began: ${w.said}`);
  for (const { kind, p, i } of all) {
    const tier = i ? "pro" : "plus"; const was = await plan(p); const g = await gift(p, { tier, days: 90 });
    const r = await claim(p, g); const is = await plan(p); const life = is && new Date(is.plus_until).getUTCFullYear() >= 2900;
    const want = had(was, tier) + 90; const dates = tier === "pro" ? near(is.pro_until, want) && (life || daysFrom(is.plus_until) >= Math.max(want, had(was, "plus")) - 0.03) : (life ? new Date(was.plus_until).getUTCFullYear() >= 2900 : near(is.plus_until, want)) && (was?.pro_until ?? null) === (is.pro_until ?? null);
    check(r.status === 200 && dates && is.is_supporter === (was?.is_supporter ?? false) && is.auto_renew === (was?.auto_renew ?? null) && Date.parse(tier === "pro" ? r.json.proUntil : r.json.plusUntil) === Date.parse(life && tier === "plus" ? r.json.plusUntil : tier === "pro" ? is.pro_until : is.plus_until), `${kind}, given 90 days of ${tier}: ${say(was)}  ->  ${say(is)}${life && tier === "plus" ? `   (told: ${r.json.plusUntil})` : ""}`);
  }
}

if (part === "fails") {
  // Each step of the opening, failing once: what they hold, what they are told, and what a second tap does.
  const STEPS = {
    "the sign-in cannot be read": { method: "GET", path: "^/auth/v1/user$", when: "before", how: "500", times: 9 },
    "the limit cannot be read": { path: "rate_limit_hit", when: "before", how: "500", times: 9 },
    "the plan cannot be read": { method: "GET", path: "^/rest/v1/entitlements$", when: "before", how: "500", times: 9 },
    "the plan's answer is lost": { method: "GET", path: "^/rest/v1/entitlements$", when: "after", how: "drop", times: 9 },
    "marking it opened fails": { path: "claim_gift", when: "before", how: "500", times: 9 },
    "marked opened, the answer lost": { path: "claim_gift", when: "after", how: "drop", times: 9 },
    "writing the days fails": { path: "upsert_entitlement", when: "before", how: "500", times: 9 },
    "the days written, the answer lost": { path: "upsert_entitlement", when: "after", how: "drop", times: 9 },
  };
  const kinds = ["nothing, in the free week", "pays by Google", "Plus for life", "an earlier gift, 20 days left", "a new account, nothing"];
  const names = Object.keys(STEPS);
  const { all } = await people(names.length);
  for (const kind of kinds) {
    const mine = all.filter((x) => x.kind === kind);
    for (let k = 0; k < names.length; k++) {
      const { p } = mine[k]; const was = await plan(p); const g = await gift(p, { days: 90 });
      await faults([STEPS[names[k]]]); const first = await claim(p, g); await faults([]);
      const mid = await plan(p); const opened = !!(await claimedAt(g)); const again = await claim(p, g); const is = await plan(p); const life = kind === "Plus for life";
      const got = life || near(is?.plus_until, had(was, "plus") + 90); const kept = life ? left(is?.plus_until) === "for life" : (daysFrom(is?.plus_until) ?? 0) >= had(was, "plus") - 0.03;
      const told = again.json?.plusUntil ? `opens, "until ${again.json.plusUntil.slice(0, 10)}"` : again.status === 200 ? "ties itself again (no day)" : `${again.status}`;
      check(kept && got, `${kind}; ${names[k]}: first ${first.status}, ${opened ? "opened" : "still waits"}, ${say(mid)}; second tap ${again.status}${again.json?.alreadyClaimed ? " alreadyClaimed" : ""}, ${told}; then ${say(is)}${kept ? "" : "  THEIR OWN TIME IS SHORTER"}${got ? "" : "  THE GIFT'S 90 DAYS ARE LOST"}`);
    }
  }
}

if (part === "after") {
  // What comes later: the week's end, each way it can end, and every event of a store.
  const lines = [];
  const open = async (p, o = {}) => { const g = await gift(p, o); const r = await claim(p, g); if (r.status !== 200) throw new Error(`claim ${r.status}`); return plan(p); };
  { // the free week ends by itself, and by the way back
    const { all, w } = await people(2);
    const mine = (k) => all.filter((x) => x.kind === k).map((x) => x.p);
    const [a, b] = mine("nothing, in the free week"); const [c] = mine("a plan that ended yesterday, in the free week"); const [d, d2] = mine("pays by Google");
    const wasA = await open(a); const wasC = await open(c); const hold = await gift(b);
    const row = await rows(`select ends_at from public.plus_weeks where user_id = '${a.id}' and offer = '${w.offer}'`); const toEnd = daysFrom(row[0].ends_at) + 0.02;
    await later(toEnd.toFixed(4)); await sql("select public.end_plus_weeks()");
    const [ea, eb, ec] = [await plan(a), await plan(b), await plan(c)];
    check(near(ea?.plus_until, daysFrom(wasA.plus_until) - 0) || near(ea?.plus_until, 90 - 0.02), `the week ended; they had opened a gift in it: ${say(ea)} (the gift's 90 days begin where the week ended)`);
    check(eb === null, `the week ended; their gift still waits unopened: ${say(eb)}, back as they were`);
    check(near(ec?.plus_until, 90 - 0.02), `the same for one whose plan had ended before the week: ${say(ec)}`);
    const r = await claim(b, hold); check(r.status === 200 && near((await plan(b)).plus_until, 90), `opened after the week: ${say(await plan(b))}, counted from that day`);
    const m = await plan(d2); note(`a member who pays, with no gift, the same day: ${say(m)}`);
    void d;
  }
  { const { all, w } = await people(1); const a = all.find((x) => x.kind === "nothing, in the free week").p; const was = await open(a); await sql(`select public.end_plus_weeks('${w.offer}')`); const e = await plan(a); check(e && e.plus_until === was.plus_until, `the way back run during the week, a gift already opened: ${say(e)} (nothing is taken from it)`); }
  // Each event of a store after a gift of 90 days was opened, by whoever had 12 days to the next renewal.
  const EVENTS = {
    "RENEWAL (30 days more)": ["RENEWAL", 42], "RENEWAL (a year more)": ["RENEWAL", 377], "CANCELLATION (renewal turned off)": ["CANCELLATION", 12], "UNCANCELLATION": ["UNCANCELLATION", 12],
    "BILLING_ISSUE (the card failed)": ["BILLING_ISSUE", 12], "PRODUCT_CHANGE": ["PRODUCT_CHANGE", 12], "EXPIRATION (at the plan's own end)": ["EXPIRATION", -0.01],
  };
  for (const [name, [type, until]] of Object.entries(EVENTS)) {
    const p = await person("Payer Example"); await store(p, "INITIAL_PURCHASE", 12); const was = await open(p); await store(p, type, until); const is = await plan(p);
    lines.push([`a member pays by Google with 12 days left, opens 90 days of Plus (${left(was.plus_until)}), then ${name}`, was, is]);
  }
  for (const [name, period, until] of [["buys Plus by the month", "NORMAL", 30], ["starts a free trial of 7 days", "TRIAL", 7]]) {
    const p = await person("Buyer Example"); const was = await open(p); await store(p, "INITIAL_PURCHASE", until, { period }); const is = await plan(p);
    lines.push([`a reader with nothing opens 90 days of Plus (${left(was.plus_until)}), then ${name}`, was, is]);
    if (period === "TRIAL") { await store(p, "CANCELLATION", 7, { period }); await store(p, "EXPIRATION", -0.01, { period }); lines.push([`   and lets that trial end`, was, await plan(p)]); }
  }
  for (const [what, was, is] of lines) { const lost = Math.max(0, (daysFrom(was.plus_until) ?? 0) - Math.max(0, daysFrom(is?.plus_until) ?? 0)); note(`${what}: ${say(is)}${lost > 0.1 ? `   -> ${lost.toFixed(1)} days they had are gone` : "   -> nothing is lost"}`); }
}
end();
