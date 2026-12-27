// A gift is opened while other things happen to the same member's plan: tapped on two or three devices, another gift of
// theirs opened, a store's word or two landing, Plus for life bought. Every step that any of them takes on the member's
// row and gifts is held (bench.mjs), and let go one at a time in an order drawn by lot, some of them failing before they
// are done and some after. The route, the webhook, the database and its guards are the real ones.
//
// What a refused word or an unopened gift comes back as is then played too: the store sends it again, they tap again. In
// the end the row must be one that the same things leave when they come one after the other, each of them once. That is
// worked out here (does), apart from the website's code.
//
//   named     a gift is gone, and the site's log names it, to be put right by hand
//   wiped     its days were written, a store wrote over them (audit F-53), and the second try put them on what was left
//   PLAYS=600 SEED=1 FAULTS=2 node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> orders[:word of a member's kind] --built
//   PLAY=997 besides plays that one of the seed alone; FAULTS must be what it was
import { readFileSync } from "node:fs";
import { check, claim, claimedAt, daysFrom, end, faults, gift, go, happens, hold, next, note, person, plan, rung, person as made, phone, sql, store, tell, wait } from "./lib.mjs";

const only = process.argv[2], PLAYS = Number(process.env.PLAYS ?? 600), SEED = Number(process.env.SEED ?? 1), MOST = Number(process.env.FAULTS ?? 2), SHOW = Number(process.env.SHOW ?? 4), WIDE = Number(process.env.WIDE ?? 10);
const GOOGLE = "PLAY_STORE", APPLE = "APP_STORE", WEB = "RC_BILLING", WORD = { [GOOGLE]: "google", [APPLE]: "apple", [WEB]: "stripe" }, LIFE = 9e5, GOOD = daysFrom("2099-12-31T00:00:00Z"), STORES = Object.values(WORD);
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const each = async (todo, f, wide = WIDE) => { const q = [...todo]; await Promise.all(Array.from({ length: wide }, async () => { while (q.length) await f(q.shift()); })); };
await faults([]); const owner = await made("Owner Example", { email: "owner@example.com" }); await phone(owner);

// ── Who they are. `row`: what stands, in days from now; `pays`: what they pay a store for ──
const buys = (shop, until, pro = false) => async (p) => { await store(p, "INITIAL_PURCHASE", until, { shop, pro }); return [{ shop, until, pro }]; };
const WEEK = 4.7;
const WHO = {
  "nothing, in the free week": { make: async () => [], week: "running" },
  "12 days of Plus by Google": { make: buys(GOOGLE, 12) },
  "12 days of Plus by Google, a free week waits": { make: buys(GOOGLE, 12), week: "kept" },
  "300 days of Plus by the App Store": { make: buys(APPLE, 300) },
  "300 days of Plus by the web under 20 of Pro by Google": { make: async (p) => [...(await buys(WEB, 300)(p)), ...(await buys(GOOGLE, 20, true)(p))] },
  "12 days of Pro by the web": { make: buys(WEB, 12, true) },
  "300 days of Pro by Google": { make: buys(GOOGLE, 300, true) },
  "20 days of an earlier gift": { make: async (p) => { await claim(p, await gift(p, { days: 20 })); return []; } },
  "20 days of an earlier gift of Pro": { make: async (p) => { await claim(p, await gift(p, { tier: "pro", days: 20 })); return []; } },
  "Plus for life": { make: async (p) => { await sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`); return []; } },
  "Plus given for good": { make: async (p) => { await sql(`insert into public.entitlements (user_id, plus_until, plus_source) values ('${p.id}', '2099-12-31', 'legacy')`); return []; } },
  "a Plus that ended ten days ago": { make: async (p) => { await sql(`insert into public.entitlements (user_id, plus_until, plus_source, auto_renew) values ('${p.id}', now() - interval '10 days', 'google', false)`); return []; } },
  "nothing at all": { make: async () => [] },
};
const NAMES = Object.keys(WHO).filter((n) => !only || n.includes(only));

// ── What each thing does, one after the other: worked out here. Half an hour is no difference: the last ones play minutes after they were made ──
const near = (a, b, by = 0.02) => (a === null || b === null ? a === b : Math.abs(a - b) < by);
const start = (e) => ({ plus: e?.plus_until ? (new Date(e.plus_until).getUTCFullYear() >= 2900 ? LIFE : daysFrom(e.plus_until)) : null, pro: e?.pro_until ? daysFrom(e.pro_until) : null, src: e?.plus_source ?? null });
/** The guards of the table: Plus for life stays, and a free week stands in when both plans are over. */
const guard = (s, w) => { if (w.life) s.plus = LIFE; if (Math.max(s.plus ?? -1, s.pro ?? -1) < 0.04) { if (w.week === "running") { s.plus = WEEK; s.src = "comp"; } else if (w.week === "kept") { s.plus = 7; s.src = "comp"; w.week = "begun"; } else if (w.week === "begun") { s.plus = 7; s.src = "comp"; } } };
function does(s, op, w) {
  if (op.is === "life") w.life = true;
  else if (op.is === "gift" && op.tier === "plus") { s.plus = Math.max(0, s.plus ?? 0) + op.days; s.src = "gift"; }
  else if (op.is === "gift") { s.pro = Math.max(0, s.pro ?? 0) + op.days; s.plus = Math.max(s.plus ?? 0, s.pro); s.src = "gift"; }
  else if (!op.pro) { s.plus = op.until; s.src = WORD[op.shop]; }
  else {
    const good = (s.plus ?? 0) > 20_000, own = good || (s.plus !== null && STORES.includes(s.src) && !near(s.plus, s.pro)) ? s.plus : null, over = op.until < 0.01;
    if (own === null || (op.shop === APPLE && s.src === "apple" && s.pro === null) || (!over && op.until >= own)) { s.plus = op.until; s.src = WORD[op.shop]; } else if (!over) s.src = WORD[op.shop];
    s.pro = op.until;
    // Pro is over: what they still pay for of Plus is put back, unless RevenueCat may be behind (then it is left, and his phone rings). Both are right here.
    if (over && !good && !w.life && op.followed) { const paid = w.pays.filter((x) => !x.pro && x.until > 0).sort((a, b) => b.until - a.until)[0]; if (paid) { s.plus = Math.max(s.plus ?? 0, paid.until); s.src = WORD[paid.shop]; } else if (own !== null && (s.plus ?? 0) > 0) s.plus = op.until; }
  }
  guard(s, w);
}
const orders = (list) => (list.length < 2 ? [list] : list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((r) => [x, ...r])));
const both = (list) => { const i = list.findIndex((o) => o.is === "word" && o.pro && o.until < 0.01 && o.followed === undefined); return i < 0 ? [list] : [true, false].flatMap((followed) => both(list.map((o, k) => (k === i ? { ...o, followed } : o)))); };
/** What RevenueCat knows of them: all of it from the start, whichever word lands first (lib.mjs, happens). */
const knows = (ops, w) => ops.filter((o) => o.is === "word").at(-1)?.after ?? w.pays;
/** Every row that these things leave, in any order. */
const ends = (from, ops, w) => orders(ops).flatMap(both).map((list) => { const s = { ...from }, now = { week: w.week, life: from.plus === LIFE, pays: knows(ops, w) }; for (const op of list) does(s, op, now); return s; });
const like = (a, b) => near(Math.max(0, a.plus ?? 0) >= 20_000 ? 1 : Math.max(0, a.plus ?? 0), Math.max(0, b.plus ?? 0) >= 20_000 ? 1 : Math.max(0, b.plus ?? 0)) && near(Math.max(0, a.pro ?? 0), Math.max(0, b.pro ?? 0)) && (a.plus === LIFE) === (b.plus === LIFE);
const says = (s) => `plus ${s.plus === LIFE ? "for life" : s.plus === null ? "none" : s.plus > 20_000 ? "for good" : s.plus.toFixed(1)}, pro ${s.pro === null ? "none" : s.pro.toFixed(1)}, "${s.src}"`;

// ── One play ──
const tally = { good: 0, named: 0, wiped: 0, doubt: 0, bad: 0, steps: 0, faults: 0, refused: 0, waited: 0, told: 0, twice: 0 }; const wrong = []; const kinds = {};
const alone = (process.env.PLAY ?? "").split(",").filter(Boolean).map(Number); // PLAY=997,1013 plays those of the seed and no other
const plays = Array.from({ length: PLAYS }, (_, i) => { const r = dice(SEED * 100_003 + i); return { n: i, r, who: NAMES[Math.floor(r() * NAMES.length)] }; }).filter((x) => !alone.length || alone.includes(x.n));
await each(plays, async (x) => { x.p = await person("Reader Example"); x.pays = WHO[x.who].week === "running" ? [] : await WHO[x.who].make(x.p); }); await wait(1500);
await sql(`insert into public.plus_weeks (offer, user_id, kind, days, had_row) select 'a-week-that-waits', x::uuid, 'kept', 7, true from unnest(string_to_array('${plays.filter((x) => WHO[x.who].week === "kept").map((x) => x.p.id).join(",")}', ',')) x where x <> ''`);
await each(plays.filter((x) => WHO[x.who].week === "running"), async (x) => { await sql(`insert into public.plus_weeks (offer, user_id, kind, days, starts_at, ends_at, had_row) values ('a-week-that-runs', '${x.p.id}', 'running', 7, now(), now() + interval '${WEEK} days', false); insert into public.entitlements (user_id, is_supporter, plus_until, plus_source) select user_id, false, ends_at, 'comp' from public.plus_weeks where user_id = '${x.p.id}'`); });

async function play(x) {
  const { r, p, who } = x, chance = (c) => r() < c, pick = (a) => a[Math.floor(r() * a.length)], from = start(await plan(p)); x.log = [];
  // What comes together: a gift, tapped once or more; and one or two other things.
  const ops = [{ is: "gift", tier: pick(["plus", "plus", "pro"]), days: pick([30, 90, 365]) }], taps = pick([1, 1, 2, 2, 3]); let pays = x.pays;
  const word = async () => {
    const mine = pays.length && chance(0.6) ? pick(pays) : null, type = mine ? pick(["RENEWAL", "CANCELLATION", "EXPIRATION"]) : "INITIAL_PURCHASE", pro = mine ? mine.pro : chance(0.6), had = pays.find((y) => y.shop === APPLE && !y.pro);
    const shop = mine?.shop ?? pick(had ? [WEB, GOOGLE] : [WEB, GOOGLE, APPLE]), until = type === "RENEWAL" ? mine.until + 30 : type === "CANCELLATION" ? mine.until : type === "EXPIRATION" ? -0.0005 : pick([30, 365]);
    const e = await happens(p, type, until, { shop, pro, ...(type === "EXPIRATION" ? { known: { refunded: true }, more: { expiration_reason: "CUSTOMER_SUPPORT" } } : type === "CANCELLATION" ? { more: { cancel_reason: "UNSUBSCRIBE" } } : {}) });
    pays = [...pays.filter((y) => y !== mine), ...(type === "EXPIRATION" ? [] : [{ shop, until, pro }])];
    ops.push({ is: "word", shop, until, pro, e, after: pays, what: `${type.toLowerCase()} of ${pro ? "Pro" : "Plus"} by ${WORD[shop]}, ${until.toFixed(0)} days` });
  };
  const others = pick([1, 1, 2]); for (let i = 0; i < others; i += 1) { const k = r(); if (k < 0.62) await word(); else if (k < 0.92) ops.push({ is: "gift", tier: pick(["plus", "pro"]), days: pick([10, 30, 90]) }); else if (!ops.some((o) => o.is === "life") && from.plus !== LIFE) ops.push({ is: "life" }); }
  for (const o of ops) if (o.is === "gift") o.id = await gift(p, o);
  await hold(p); let over = 0; const jobs = []; const run = (what, f) => { jobs.push(what); void f().then((v) => { what.said = v; }, (e) => { what.said = { status: 599, text: String(e) }; }).finally(() => { over += 1; }); };
  for (let t = 0; t < taps; t += 1) run({ op: ops[0] }, () => claim(p, ops[0].id)); for (const o of ops.slice(1)) if (o.is === "gift") run({ op: o }, () => claim(p, o.id)); else if (o.is === "word") run({ op: o }, () => tell(o.e));
  const lifeAt = ops.find((o) => o.is === "life") ? Math.floor(r() * 12) : -1; let left = Math.floor(r() * (MOST + 1)), n = 0, idle = 0, first = true;
  while (idle < 2) {
    const list = await next(p, Math.max(1, jobs.length - over), first ? 400 : over === jobs.length ? 90 : 60); first = false;
    if (n === lifeAt) { await sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`); x.log.push("Plus for life is bought"); n += 1; continue; }
    if (!list.length) { if (over === jobs.length) idle += 1; continue; } idle = 0; n += 1;
    const w = pick(list), bad = left > 0 && chance(0.22), when = bad ? (w.method === "GET" || chance(0.5) ? "before" : "after") : undefined; if (bad) { left -= 1; tally.faults += 1; } tally.steps += 1;
    x.log.push(`${w.method} ${w.path.replace(/^\/rest\/v1\//, "").replace(/user_id=eq\.[0-9a-f-]{36}&?/, "").replace(/select=[^&]*&?/, "").slice(0, 150)} ${(w.body ?? "").slice(0, 170)}${when ? `   << ${when === "before" ? "FAILS" : "DONE, ITS ANSWER LOST"}` : ""}`);
    await go(p, w.n, when, when && chance(0.5) ? "500" : "drop");
  }
  if (n <= lifeAt) await sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`);
  await hold(p, false); x.mid = say(await plan(p));
  // Who is told "it is yours" has its days.
  for (const j of jobs) if (j.op.is === "gift" && j.said.status === 200 && !j.said.json.alreadyClaimed) { const day = daysFrom(j.op.tier === "pro" ? j.said.json.proUntil : j.said.json.plusUntil); if (!(day > j.op.days - 0.01)) { x.lie = `told until ${day?.toFixed(1)} days, for a gift of ${j.op.days}`; } }
  const odd = jobs.filter((j) => ![200, 500].includes(j.said.status)); if (odd.length) x.lie = `answered ${odd.map((j) => `${j.said.status} ${j.said.text?.slice(0, 80)}`).join()}`;
  // The store sends a refused word again; they tap an unopened gift again.
  for (const j of jobs) if (j.op.is === "word" && j.said.status !== 200) { tally.refused += 1; for (let i = 0; i < 4; i += 1) if ((await tell(j.op.e)).status === 200) break; x.log.push(`(${j.op.what}: sent again)`); await wait(500); }
  for (const o of ops) if (o.is === "gift" && !(await claimedAt(o.id))) { tally.waited += 1; const a = await claim(p, o.id); x.log.push(`(the gift of ${o.days} of ${o.tier} still waited, and is tapped again: ${a.status})`); }
  await wait(700); x.is = start(await plan(p)); x.from = from; x.ops = ops; x.taps = taps; x.left = ops.filter((o) => o.is === "gift").length; x.open = await Promise.all(ops.filter((o) => o.is === "gift").map((o) => claimedAt(o.id)));
}
const say = (e) => says(start(e));
await each(plays, async (x) => { try { await play(x); } catch (e) { x.lie = `the trial broke: ${String(e.stack ?? e).slice(0, 300)}`; await hold(x.p, false).catch(() => {}); } }); await wait(1500);

// ── What came of it ──
const log = readFileSync(`${process.env.LOGS}/site.txt`, "utf8").split("\n").filter((l) => l.includes("[gifts]"));
for (const x of plays) {
  const w = { week: WHO[x.who].week, pays: x.pays }, K = (kinds[x.who] ??= { of: 0, bad: 0 }); K.of += 1; if (!x.is) { tally.bad += 1; K.bad += 1; wrong.push(x); continue; }
  const named = (o) => log.some((l) => l.includes(o.id) && /stays as opened|could not be put back|may be marked/.test(l)), doubted = (o) => log.some((l) => l.includes(o.id) && /may be there/.test(l));
  if (x.open.some((c) => !c)) x.lie ??= "a gift could not be opened in the end"; const right = ends(x.from, x.ops, w); x.right = right;
  if (!x.lie && right.some((s) => like(s, x.is))) { tally.good += 1; continue; }
  // One gift written, written over by a store, and written again.
  const words = x.ops.some((o) => o.is === "word"); const again = words && x.ops.filter((o) => o.is === "gift").some((g) => orders([...x.ops, g]).flatMap(both).some((list) => { const s = { ...x.from }, now = { week: w.week, life: x.from.plus === LIFE, pays: knows(x.ops, w) }; let seen = 0, wiped = false; for (const op of list) { if (op === g && ++seen === 2 && !wiped) return false; const was = s[g.tier]; does(s, op, now); if (seen === 1 && op.is === "word" && (s[g.tier] ?? 0) < was) wiped = true; } return like(s, x.is); }));
  if (!x.lie && again) { tally.wiped += 1; continue; }
  const gone = x.ops.filter((o) => o.is === "gift" && ends(x.from, x.ops.filter((y) => y !== o), w).some((s) => like(s, x.is))); const lost = gone.find((o) => named(o) || doubted(o)) ?? gone[0]; // Of two gifts as long as each other either may be the one: the log says which.
  if (!x.lie && lost && named(lost)) { tally.named += 1; continue; }
  if (!x.lie && lost && doubted(lost)) { tally.doubt += 1; x.why = `the gift of ${lost.days} of ${lost.tier} is gone: it was taken as written already, and the log says "may be there"`; wrong.push(x); continue; }
  tally.bad += 1; K.bad += 1; x.why = lost ? `the gift of ${lost.days} of ${lost.tier} is gone, and nobody is told` : "none of the orders"; wrong.push(x);
}
check(!tally.bad, `${plays.length} plays, ${tally.steps} steps in an order drawn by lot, ${tally.faults} of them failing: ${plays.length - tally.bad} end as the same things would one after the other, each once (${tally.good}), or as the notes below say; ${tally.refused} words were refused and sent again, ${tally.waited} gifts still waited and were tapped again`);
note(`wiped by a store and written again (F-53): ${tally.wiped}; gone, and the log names it: ${tally.named}; gone in the doubt that "its days may be there", which the log names: ${tally.doubt}`);
for (const [k, v] of Object.entries(kinds)) note(`  ${v.of - v.bad} of ${v.of}: ${k}`);
for (const x of [...wrong.filter((y) => !y.why?.includes("may be there")), ...wrong.filter((y) => y.why?.includes("may be there"))].slice(0, SHOW)) note(`play ${x.n} of seed ${SEED}, ${x.who} (${x.from ? says(x.from) : "?"}): ${x.lie ?? x.why}\n        came together: ${(x.ops ?? []).map((o, i) => (o.is === "gift" ? `a gift of ${o.days} of ${o.tier}${i ? "" : `, tapped ${x.taps} times`}` : o.what ?? "Plus for life")).join(" + ")}\n        the row: ${x.is ? says(x.is) : "?"}; right would be ${[...new Set((x.right ?? []).map(says))].join(" or ")}\n        ${x.log.join("\n        ")}`);
const bells = {}; for (const b of await rung()) bells[b.body] = (bells[b.body] ?? 0) + 1; for (const [b, k] of Object.entries(bells)) note(`his phone, ${k} times: "${b.slice(0, 150)}"`);
end();
