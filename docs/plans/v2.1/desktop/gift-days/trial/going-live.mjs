// The day the mend goes live, somewhere in a made-up life. Until then today's code writes. The stores' words were kept
// only from some day before it, so an older plan is known by its row alone. A gift that a word took before that day is
// left alone (Edgar decides about it), and a free week falls in half of the lives.
//   node going-live.mjs [lives] [nolook]
import { claimToday, today } from "./lives.mjs";
import { planDays, word } from "./rule.mjs";
import { DAY, life, mail, oracle, rng } from "./world.mjs";

const N = Number(process.argv[2] ?? 8000), LOOK = process.argv[3] !== "nolook";
const NAME = { APP_STORE: "apple", PLAY_STORE: "google", RC_BILLING: "stripe" };
const max = (a, b) => Math.max(a ?? -Infinity, b ?? -Infinity);
let none = 0, exact = 0, short = 0, over = 0, shortBy = 0, overBy = 0, gifts = 0, before = 0;
for (let seed = 1; seed <= N; seed++) {
  const w = life(seed, { moves: false }), r = rng(seed ^ 0x1234567), post = mail(w.told, r), live = r.int(0, w.end), since = r.int(0, live);
  const week = r.yes(0.5) ? [{ start: r.int(0, w.end), end: 0 }] : []; for (const x of week) x.end = x.start + 7 * DAY;
  const steps = [...post, ...w.claims.map((c) => ({ at: c.at, c })), ...week.map((x) => ({ at: x.start, week: x }))].sort((a, b) => a.at - b.at);
  const kept = new Map(), heard = new Map(), opened = [], looks = [live + 1]; let row = null, renews = null;
  // Taken before the mend: a word of theirs came between its opening and that day. A word of Plus never takes a given Pro.
  const taken = (g) => [...heard.values()].some((k) => k.at > g.at && k.at < live && (g.tier === "plus" || k.e.tier === "pro"));
  const older = (now) => (row?.store && row.plus > now && ![...kept.values()].some((e) => e.store === row.store && e.start <= now && e.end > now)
    ? [{ type: renews === false ? "CANCELLATION" : "UNCANCELLATION", store: row.store, tier: row.pro === row.plus ? "pro" : "plus", start: -Infinity, end: row.plus, at: -Infinity }] : []);
  const rule = (now) => {
    const p = planDays({ gifts: opened.filter((g) => !taken(g)), events: [...kept.values(), ...older(now)], covered: week.filter((x) => x.start <= now) }, now);
    return p && { plus: p.plusUntil, pro: p.proUntil, source: NAME[p.source] ?? p.source, store: p.source === "gift" ? null : p.source, goesOn: p.goesOn };
  };
  const mark = (p) => { if (p.goesOn) { looks.push(p.plus + 2); looks.sort((a, b) => a - b); } };
  const look = (upTo) => { while (LOOK && looks.length && looks[0] <= upTo) { const p = rule(looks.shift()); if (p && (p.plus > max(row?.plus) || max(p.pro) > max(row?.pro))) row = p; } };
  for (const s of steps) {
    look(s.at);
    if (s.week) { // as the database gave it: a week more on a gift that runs, a week of its own to one with nothing; a payer's is the trigger's
      if (!(row && row.plus > s.at)) continue;
      week.length = 0; if (row.source === "gift") { const g = { at: s.at, tier: "plus", days: 7 * DAY }; w.claims.push(g); opened.push(g); row = { ...row, plus: row.plus + 7 * DAY }; }
    } else if (s.c) {
      opened.push(s.c);
      if (s.at < live) { row = claimToday(row, s.c, s.at); continue; }
      const p = rule(s.at), held = claimToday(row, s.c, s.at);
      if (!p.goesOn) row = { ...p, plus: row && row.source !== "gift" ? Math.max(p.plus, held.plus) : p.plus }; // never less than today's stacking
      else if (s.c.tier === "pro" && max(p.pro) > max(row?.pro)) row = p; // a given Pro runs at once beside a paid Plus; else nothing is written
      mark(p);
    } else {
      if (s.at >= since) kept.set(s.e.id, s.e);
      if (!heard.has(s.e.id)) heard.set(s.e.id, { e: s.e, at: s.at });
      const p = s.at >= live ? rule(s.at) : null, says = word(s.e); renews = says === "goes on" ? true : says === "over" ? false : renews;
      if (p) { row = p; mark(p); } else row = { ...today(row, s.e), store: s.e.store };
    }
  }
  look(Infinity);
  const counted = w.claims.filter((g) => !taken(g)); gifts += w.claims.length; before += w.claims.length - counted.length;
  if (!counted.length) { none++; continue; }
  const truth = oracle({ paid: [...w.paid, ...week.map((x) => ({ tier: "plus", from: x.start, to: x.end }))], claims: counted, end: w.end + 8 * DAY });
  const off = Math.max(row?.plus ?? 0, ...week.map((x) => (x.end >= truth.plusEnds ? x.end : 0))) - truth.plusEnds;
  if (Math.abs(off) <= 2) exact++; else if (off < 0) { short++; shortBy -= off; } else { over++; overBy += off; }
}
const days = (h, n) => (h / DAY / Math.max(1, n)).toFixed(1);
console.log(`${N} lives, the mend live in the middle of each${LOOK ? "" : ", without the hourly look"}. In ${none} no gift was left to count. Of the others, to the day in ${exact} (${(100 * exact / (N - none)).toFixed(2)}%); too short in ${short}, by ${days(shortBy, short)} days each; too long in ${over}, by ${days(overBy, over)} each. Of ${gifts} gifts, ${before} were taken before that day`);
