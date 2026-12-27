// A gift is marked as opened, and its days are written, in two steps (F-54). Here each step of the opening fails once, for
// five kinds of reader, and then they tap again, as the box asks them to. Afterwards they must hold what they had AND the
// gift's days, and the box must never open on a day that is not theirs.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> opened-and-written
import { check, claim, claimedAt, daysFrom, end, fault, faults, gift, person, plan, say, sql, store } from "./lib.mjs";

const HOLDS = {
  "a reader in the free week": async (p) => { await sql(`select public.upsert_entitlement('${p.id}', false, now() + interval '6 days', 'comp', null)`); return 6; },
  "one who pays by Google": async (p) => { await store(p, "INITIAL_PURCHASE", 12); return 12; },
  "one with an earlier gift": async (p) => { await claim(p, await gift(p, { days: 20 })); return 20; },
  "one with Plus for life": async (p) => { await sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`); return Infinity; },
  "a reader with nothing": async () => 0,
};
// `when`: before the step is done, or after it is done and its answer is lost on the way.
const STEPS = {
  "the plan cannot be read": { path: "^/rest/v1/entitlements$", when: "before", how: "500" },
  "the plan's answer is lost": { path: "^/rest/v1/entitlements$", when: "after", how: "drop" },
  "marking it opened fails": { path: "claim_gift", when: "before", how: "500" },
  "it is marked, and that answer is lost": { path: "claim_gift", when: "after", how: "drop" },
  "writing the days fails once": { path: "upsert_entitlement", when: "before", how: "500" },
  "writing the days fails, however often it is tried": { path: "upsert_entitlement", when: "before", how: "500", times: 9 },
  "the days are written, and that answer is lost": { path: "upsert_entitlement", when: "after", how: "drop" },
};
await faults([]); const todo = Object.entries(HOLDS).flatMap(([who, make]) => Object.entries(STEPS).map(([step, f]) => ({ who, make, step, f })));
const one = async ({ who, make, step, f }) => {
  const p = await person("Reader Example"); const had = await make(p); const g = await gift(p, { days: 90 });
  await fault({ times: 1, ...f, about: p.id }); const first = await claim(p, g); const marked = Boolean(await claimedAt(g)); await fault({ ...f, times: 0, about: p.id }); // whatever is left of it is taken away
  const again = await claim(p, g); const is = await plan(p); const life = had === Infinity; const holds = life ? new Date(is?.plus_until).getUTCFullYear() >= 2900 : Math.abs((daysFrom(is?.plus_until) ?? 0) - had - 90) < 0.05;
  const told = again.json?.plusUntil; const card = again.status !== 200 ? `is refused (${again.status})` : told ? `opens on ${told.slice(0, 10)}` : "is tied again, with no day"; const honest = !told || (life ? new Date(told).getUTCFullYear() >= 2090 : Date.parse(told) - Date.parse(is?.plus_until ?? 0) < 60_000); // for life the box says "No expiry"
  return [holds && honest && again.status === 200 && Boolean(told), `${who}; ${step}: the first tap ${first.status}, the gift ${marked ? "is marked as opened" : "still waits"}; the second ${card}; they hold ${say(is)}${holds ? "" : ", AND THE GIFT'S 90 DAYS ARE LOST"}`];
};
const out = new Map(); const queue = [...todo]; await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) { const x = queue.shift(); out.set(x, await one(x).catch((e) => [false, `${x.who}; ${x.step}: ${String(e).split("\n")[0]}`])); } }));
for (const x of todo) check(...out.get(x));
end();
