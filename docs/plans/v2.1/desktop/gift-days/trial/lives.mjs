// Made-up lives, today's code and the rule side by side, each held against a truth that is counted hour by hour
// (world.mjs, which has nothing in common with the rule).
//   node lives.mjs [lives] [words lost for ever] [lives to print]     ONCE=1: one plan in a life.
import { planDays } from "./rule.mjs";
import { DAY, life, mail, oracle, rng } from "./world.mjs";

const N = Number(process.argv[2] ?? 8000), LOST = Number(process.argv[3] ?? 0), show = Number(process.argv[4] ?? 0);
const NAME = { APP_STORE: "apple", PLAY_STORE: "google", RC_BILLING: "stripe" };
const max = (a, b) => Math.max(a ?? -Infinity, b ?? -Infinity);
/** Today's code: the store's word is written over the row, a gift onto it. */
export const today = (row, e) => ({ plus: e.end, pro: e.tier === "pro" ? e.end : row?.pro ?? null, source: NAME[e.store] });
export const claimToday = (row, c, now) => {
  if (c.tier !== "pro") return { plus: max(now, row?.plus) + c.days, pro: row?.pro ?? null, source: "gift" };
  const pro = max(now, row?.pro) + c.days; return { pro, plus: max(pro, row?.plus), source: "gift" };
};

function run(seed, mode) {
  const w = life(seed, { moves: LOST === 0, once: process.env.ONCE === "1" }), truth = oracle(w), post = mail(w.told, rng(seed ^ 0x5bd1e995), { lost: LOST });
  const steps = [...post, ...w.claims.map((c) => ({ at: c.at, c }))].sort((a, b) => a.at - b.at);
  const kept = new Map(), opened = [], rows = [], looks = []; let row = null;
  const write = (at, next) => { if (!row || next.plus !== row.plus || next.pro !== row.pro || next.source !== row.source) rows.push({ at, ...(row = next) }); };
  const rule = (now) => { const p = planDays({ gifts: opened, events: [...kept.values()] }, now); return p && { plus: p.plusUntil, pro: p.proUntil, source: NAME[p.source] ?? p.source, goesOn: p.goesOn }; };
  // The hourly look, at the moments it matters: a plan that should have gone on, and nobody told us how. It only adds.
  const look = (upTo) => { while (looks.length && looks[0] <= upTo) { const at = looks.shift(), p = rule(at); if (p && (p.plus > max(row?.plus) || max(p.pro) > max(row?.pro))) write(at, p); } };
  const put = (at) => { const p = rule(at); write(at, p); if (p.goesOn) { looks.push(p.plus + 2); looks.sort((a, b) => a - b); } };
  for (const s of steps) {
    if (mode === "the rule") look(s.at);
    if (s.c) { opened.push(s.c); if (mode === "the rule") put(s.at); else write(s.at, claimToday(row, s.c, s.at)); continue; }
    kept.set(s.e.id, s.e);
    if (s.e.type === "TRANSFER") continue;
    if (mode === "the rule" && opened.length) put(s.at); else write(s.at, today(row, s.e));
  }
  if (mode === "the rule") look(Infinity);
  // Hours that a gift should have given and the row did not, and hours with Plus that nobody owed them.
  const paid = new Uint8Array(truth.far); for (const p of w.paid) paid.fill(1, Math.max(0, p.from), Math.min(truth.far, p.to));
  const upTo = Math.max(truth.far, Math.min(Math.max(0, ...rows.map((x) => x.plus)), truth.far + 4000));
  let gone = 0, extra = 0, j = -1;
  for (let h = 0; h < upTo; h++) {
    while (rows[j + 1]?.at <= h) j++;
    const has = !!rows[j] && max(rows[j].plus, rows[j].pro) > h, should = h < truth.far && truth.has[h] === 1;
    if (should && !has && !paid[h]) gone++; if (has && !should) extra++;
  }
  const plus = (row?.plus ?? 0) - Math.max(truth.plusEnds, 0), pro = truth.proEnds > 0 ? (row?.pro ?? 0) - truth.proEnds : 0;
  return { w, truth, row, post, gone, extra, off: Math.abs(plus) > 1 ? plus : Math.abs(pro) > 1 ? pro : 0 };
}

const days = (h) => (h === null || h === undefined ? "-" : (h / DAY).toFixed(1));
if (process.argv[1]?.endsWith("lives.mjs")) for (const mode of ["today's code", "the rule"]) {
  let exact = 0, short = 0, over = 0, shortBy = 0, overBy = 0, gone = 0, extra = 0; const bad = [];
  for (let seed = 1; seed <= N; seed++) { const x = run(seed, mode); gone += x.gone; extra += x.extra; if (!x.off) { exact++; continue; } if (x.off < 0) { short++; shortBy -= x.off; } else { over++; overBy += x.off; } bad.push(seed); }
  console.log(`${mode}, ${N} lives, ${LOST} word(s) lost for ever in each: to the day in ${exact} (${(100 * exact / N).toFixed(2)}%); too short in ${short}, by ${days(shortBy / Math.max(1, short))} days each; too long in ${over}, by ${days(overBy / Math.max(1, over))} each. In a life, ${(gone / N).toFixed(1)} hours of a gift in which they had nothing, and ${(extra / N).toFixed(1)} hours too many`);
  if (mode === "the rule") for (const seed of bad.slice(0, show)) {
    const x = run(seed, mode), got = new Set(x.post.map((q) => q.e.id));
    console.log(`\nlife ${seed}: off by ${days(x.off)}; should end ${days(x.truth.plusEnds)}, Pro ${days(x.truth.proEnds)}; the row says ${days(x.row.plus)}, ${days(x.row.pro)}, ${x.row.source}`);
    for (const c of x.w.claims) console.log(`  a gift of ${c.tier}, ${days(c.days)} days, at ${days(c.at)}`);
    for (const e of x.w.told) console.log(`  ${got.has(e.id) ? "told" : "LOST"} ${e.type} ${e.reason ?? ""} ${e.store} ${e.tier ?? ""} ${days(e.start)} to ${days(e.end)}, at ${days(e.at)}, heard ${x.post.filter((q) => q.e.id === e.id).map((q) => days(q.at)).join(", ")}`);
  }
}
