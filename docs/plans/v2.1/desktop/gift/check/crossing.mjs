// Two things at once, while a gift is being opened. Each step of the opening is tried twice since the mends, so one tap
// can take long, and the box lets go after twenty seconds: then the reader taps again, or has it open on a second device.
//   taps    a second tap in the same instant, or in the middle of a slow step, for every step and every way it can end.
//           Afterwards they must hold what they had and the gift's days once: never lost, never twice.
//   before  a gift they opened before, its days running or long over, and each step fails again: nothing may change.
//   twice   the one order that could pay twice: the second tap fails for good between the first one's two steps.
//   store   a store's word that lands while a gift of Plus is opened: what they have just paid for must still stand.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> crossing[:part] [--built]
import { check, claim, claimedAt, daysFrom, end, fault, faults, gift, happens, note, person, plan, say, sql, store, tell, wait } from "./lib.mjs";

const PART = process.argv[2]; const on = (p) => !PART || PART === p;
const life = (p) => sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`);
const HOLDS = {
  "with nothing": { tier: "plus", make: async () => 0 },
  "who pays by Google": { tier: "plus", make: async (p) => { await store(p, "INITIAL_PURCHASE", 12); return 12; } },
  "with Plus for life, given Pro": { tier: "pro", make: async (p) => { await life(p); return 0; } },
};
const STEP = { "reading the plan": { method: "GET", path: "^/rest/v1/entitlements$" }, "reading the gift": { method: "GET", path: "^/rest/v1/gifts$" }, "marking it": { path: "claim_gift" }, "writing the days": { path: "upsert_entitlement" } };
const T = 900;
const WAY = {
  "is slow": { ms: T }, "is done, its answer slow": { late: T }, "is slow, then fails once": { ms: T, when: "before", how: "500" }, "is slow, and its answer is lost": { ms: T, when: "after", how: "drop" },
  "is done, and its answer is lost later": { late: T, when: "after", how: "drop" }, "is slow, then fails both times": { ms: T, when: "before", how: "500", times: 2 }, "is done, and both answers are lost later": { late: T, when: "after", how: "drop", times: 2 },
};
const near = (a, b) => Math.abs(a - b) < 0.02;
const all = async (list, one, wide = 6) => { const out = []; const queue = list.map((x, i) => [x, i]); await Promise.all(Array.from({ length: wide }, async () => { while (queue.length) { const [x, i] = queue.shift(); out[i] = await one(x).catch((e) => ({ bad: `threw: ${e.message}` })); } })); return out; };

if (on("taps")) {
  await faults([]);
  const todo = Object.keys(HOLDS).flatMap((who) => Object.keys(STEP).flatMap((step) => Object.keys(WAY).flatMap((way) => [0, 350].map((after) => ({ who, step, way, after })))));
  const got = await all(todo, async ({ who, step, way, after }) => {
    const { tier, make } = HOLDS[who]; const until = tier === "pro" ? "pro_until" : "plus_until"; const said = tier === "pro" ? "proUntil" : "plusUntil"; const holds = async (p) => daysFrom((await plan(p))?.[until]) ?? 0;
    const p = await person("Reader Example"); const had = await make(p); const g = await gift(p, { tier, days: 90 });
    await fault({ times: 1, ...STEP[step], ...WAY[way], about: p.id });
    const [a, b] = await Promise.all([claim(p, g), wait(after).then(() => claim(p, g))]);
    const mid = await holds(p); const marked = Boolean(await claimedAt(g)); await fault({ ...STEP[step], ...WAY[way], times: 0, about: p.id });
    const paid = near(mid, had + 90); const none = near(mid, had);
    const c = await claim(p, g); await claim(p, g); const row = await plan(p); const is = await holds(p);
    // A day said with a yes is the gift's own day, or the box opened on something else.
    const wrong = [a, b, c].filter((r) => r.status === 200 && r.json?.[said] && !near(daysFrom(r.json[said]), had + 90)).length;
    const bad = !near(is, had + 90) || c.status !== 200 ? `they end with ${is.toFixed(1)} and not ${had + 90}` : paid && !marked ? "days written, and the gift waits still: the next tap pays again" : none && marked ? "marked, and no days" : !paid && !none ? `in between they hold ${mid.toFixed(1)}` : tier === "pro" && new Date(row.plus_until).getUTCFullYear() < 2900 ? "Plus for life is gone" : null;
    return { bad, wrong, say: `${a.status} and ${b.status}, then ${paid ? "paid" : "still waiting"}; the third ${c.status}; at the end ${is.toFixed(1)}` };
  }, 8);
  for (const who of Object.keys(HOLDS)) for (const step of Object.keys(STEP)) {
    const mine = todo.map((x, i) => [x, got[i]]).filter(([x]) => x.who === who && x.step === step); const bad = mine.filter(([, r]) => r.bad);
    check(!bad.length, `a reader ${who}, ${step} goes wrong in 7 ways, with a second tap at once or in the middle: ${mine.length - bad.length} of ${mine.length} end with the days, once${bad.length ? `. Not: ${bad.slice(0, 3).map(([x, r]) => `"${x.way}", ${x.after ? "in the middle" : "at once"}: ${r.bad} (${r.say})`).join("; ")}` : ""}`);
  }
  const old = todo.map((x, i) => [x, got[i]]).filter(([, r]) => r.wrong);
  note(`a yes with a day that is not the gift's: ${old.length} of ${todo.length}${old.length ? ` (${[...new Set(old.map(([x]) => `${x.step} ${x.way}, ${x.after ? "in the middle" : "at once"}`))].slice(0, 6).join("; ")}); all for a reader ${[...new Set(old.map(([x]) => x.who))].join(", ")}` : ""}`);
}

if (on("before")) {
  await faults([]);
  const PAST = { "its days still running": async () => {}, "its days long over": (p) => sql(`update public.entitlements set plus_until = now() - interval '3 days', pro_until = case when pro_until is null then null else now() - interval '3 days' end where user_id = '${p.id}'`) };
  const FAIL = { "marking it fails once": { path: "claim_gift", when: "before", how: "500" }, "marking it gives no answer once": { path: "claim_gift", when: "after", how: "drop" }, "marking it fails twice": { path: "claim_gift", when: "before", how: "500", times: 2 }, "marking it gives no answer twice": { path: "claim_gift", when: "after", how: "drop", times: 2 }, "the gift cannot be read": { method: "GET", path: "^/rest/v1/gifts$", when: "before", how: "500" }, "the plan cannot be read": { method: "GET", path: "^/rest/v1/entitlements$", when: "before", how: "500" }, "nothing fails": null };
  const todo = Object.keys(PAST).flatMap((past) => Object.keys(FAIL).flatMap((f) => ["plus", "pro"].map((tier) => ({ past, f, tier }))));
  const got = await all(todo, async ({ past, f, tier }) => {
    const p = await person("Reader Example"); const g = await gift(p, { tier, days: 90 }); await claim(p, g); await PAST[past](p); const was = JSON.stringify(await plan(p)); const at = await claimedAt(g);
    if (FAIL[f]) await fault({ times: 1, ...FAIL[f], about: p.id }); const a = await claim(p, g); await faults([]); const b = await claim(p, g);
    const same = JSON.stringify(await plan(p)) === was && (await claimedAt(g)) === at; return { bad: same ? null : `${a.status} and ${b.status}; it was ${was}, it is ${JSON.stringify(await plan(p))}, the gift ${(await claimedAt(g)) ? "opened" : "WAITS AGAIN"}` };
  }, 1);
  for (const past of Object.keys(PAST)) { const mine = todo.map((x, i) => [x, got[i]]).filter(([x]) => x.past === past); const bad = mine.filter(([, r]) => r.bad); check(!bad.length, `a gift opened before, ${past}, tapped again with 7 things going wrong, Plus and Pro: ${mine.length - bad.length} of ${mine.length} leave everything as it was${bad.length ? `. Not: ${bad.slice(0, 2).map(([x, r]) => `${x.tier}, ${x.f}: ${r.bad}`).join("; ")}` : ""}`); }
}

if (on("twice")) {
  await faults([]);
  const p = await person("Reader Example"); const g = await gift(p, { days: 90 }); const MARK = { path: "claim_gift", when: "before", how: "500", about: p.id };
  await fault({ ...MARK, ms: 1200, times: 1 }); await fault({ path: "upsert_entitlement", ms: 3000, times: 1, about: p.id });
  const second = claim(p, g); await wait(250); const first = claim(p, g); await wait(500); await fault({ ...MARK, times: 1 });
  const [b, a] = await Promise.all([second, first]); const mid = say(await plan(p)); const waits = !(await claimedAt(g)); const c = await claim(p, g);
  check(near(daysFrom((await plan(p))?.plus_until) ?? 0, 90), `two taps cross, one fails for good between the other's two steps: ${a.status} and ${b.status}, they hold ${mid}, the gift ${waits ? "waits still" : "is marked"}; the next tap ${c.status}, and they hold ${say(await plan(p))}`);
}

if (on("store")) {
  await faults([]);
  // They have just paid for Pro, and open a gift of Plus as the store's word lands.
  const one = await person("Reader Example"); const g1 = await gift(one, { days: 30 }); const t0 = Date.now(); await claim(one, g1); const takes = Date.now() - t0;
  const at = [0, 10, 20, 30, 45, 60, 80, 110, 150, 220]; const lost = new Map(at.map((d) => [d, 0])); const TRIES = 8;
  for (const d of at) await all(Array.from({ length: TRIES }), async () => {
    const p = await person("Reader Example"); const g = await gift(p, { days: 30 }); const e = await happens(p, "INITIAL_PURCHASE", 365, { pro: true });
    await Promise.all([claim(p, g), wait(d).then(() => tell(e))]); if (!(await plan(p))?.pro_until) lost.set(d, lost.get(d) + 1);
  }, 1);
  const sum = [...lost.values()].reduce((x, y) => x + y, 0);
  check(!sum, `Pro just paid for, as a gift of Plus is opened (one opening takes ${takes} ms here): lost ${sum} of ${at.length * TRIES}${sum ? `; by how long after the tap the store's word came: ${[...lost].map(([d, n]) => `${d} ms ${n} of ${TRIES}`).join(", ")}` : ""}`);
}
end();
