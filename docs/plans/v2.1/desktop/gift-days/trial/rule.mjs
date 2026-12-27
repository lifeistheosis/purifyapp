// The rule of F-53 as a pure function: from what is kept (the opened gifts, the store's words, time that costs nobody
// anything) to what a member's row should say. It never asks what the row said before, so a word that comes twice, late
// or out of order changes nothing in the end. Times are hours, as numbers. A sketch for the builder, not the app's code.
//
//   A gift's day is used only on a day that nobody paid for.

const NEW = new Set(["INITIAL_PURCHASE", "NON_RENEWING_PURCHASE"]);

/** What a word of the store says of the plan: it goes on, its card failed, it is over. Null leaves what was said. */
export function word(e) {
  switch (e.type) {
    case "TRANSFER": return e.away ? "over" : "goes on";
    case "INITIAL_PURCHASE": case "RENEWAL": case "UNCANCELLATION": case "PRODUCT_CHANGE": return e.store === "PROMOTIONAL" ? "over" : "goes on";
    case "CANCELLATION": return e.reason === "BILLING_ERROR" ? "failed" : "over";
    case "BILLING_ISSUE": return "failed";
    case "EXPIRATION": case "SUBSCRIPTION_PAUSED": case "NON_RENEWING_PURCHASE": return "over";
    default: return null;
  }
}
/** Of words told in the same instant, the end is the last. */
const rank = (e) => (e.type === "EXPIRATION" ? 3 : e.type === "CANCELLATION" ? 2 : e.type === "BILLING_ISSUE" ? 1 : 0);

/** The periods that were paid for, as each store last told them. */
export function periods(events, near = 1 / 60) {
  const stores = new Map();
  for (const e of events) stores.set(e.store, [...(stores.get(e.store) ?? []), e]);
  const out = [];
  for (const [store, words] of stores) {
    words.sort((a, b) => a.at - b.at || rank(a) - rank(b));
    const told = [];
    let from = -Infinity;
    for (const e of words) {
      if (e.type === "TRANSFER") {
        // Moved to another account: it is over here, and stands to the day it was paid to. Moved here: it is theirs from now.
        if (e.away) { const now = told.reduce((m, p) => (!m || p.start >= m.start ? p : m), null); if (now) now.word = "over"; }
        else { from = e.at; told.push({ store, tier: null, start: e.at, end: e.at, word: "goes on", fresh: true }); }
        continue;
      }
      const start = Math.max(from, e.start ?? -Infinity), end = Math.max(start, e.end), says = word(e);
      // The newest word names the end: a refund, or a step up or down, cuts what an older word had promised.
      for (const p of told) if (p.tier === e.tier && (p.start <= start + near || p.start < end - 1) && p.end > end) p.end = Math.max(p.start, end);
      let p = told.find((x) => x.tier === e.tier && Math.abs(x.start - start) <= near);
      if (p) { p.end = Math.max(p.start, end); p.word = says ?? p.word; }
      else told.push((p = { store, tier: e.tier, start, end, word: says ?? "goes on", fresh: NEW.has(e.type) }));
      if (e.type === "RENEWAL") p.renews = e.trialPaid ? start - 7 * 24 : start - (end - start);
    }
    told.sort((a, b) => a.start - b.start || a.end - b.end);
    // A store runs one plan of ours at a time: a later period takes the place of what was left of the one before.
    told.forEach((p, i) => { const next = told[i + 1]; if (next && p.end > next.start) p.end = Math.max(p.start, next.start); });
    // A renewal is never the first: the period it renews was paid for too, though we were not told of it.
    if (told[0]?.renews !== undefined) told.unshift({ store, tier: told[0].tier, start: told[0].renews, end: told[0].start, word: "goes on" });
    // Nor is a hole between two periods free, unless the store had said that it was over, or what follows is a new purchase:
    // then a word was lost, or a failed card was mended in time.
    let last = null;
    for (const p of told) {
      if (last && p.start > last.end && last.word !== "over" && !p.fresh) out.push({ store, tier: p.tier, start: last.end, end: p.start, word: "hole" });
      if (p.tier && p.end > p.start) out.push(p);
      if (!last || p.end >= last.end) last = p;
    }
  }
  return out;
}

/**
 * What the row should say, or null where no gift counts: there today's code writes, as it does now.
 * `gifts`: { at, tier, days }, opened. `events`: { type, store, tier, start, end, at, reason }. `covered`: time that is
 * theirs without a plan or a gift (the free week, Plus for life).
 */
export function planDays({ gifts, events, covered = [] }, now, { slack = 1 } = {}) {
  if (!gifts.length) return null;
  const told = periods(events);
  const pro = told.filter((p) => p.tier === "pro"), any = [...told, ...covered];
  const on = (list, t) => list.some((p) => p.start <= t && t < p.end);

  // Walk the days. A given Pro is used where nobody pays for Pro; a given Plus where nothing is paid, given or covered.
  const marks = [...new Set([...gifts.map((g) => g.at), ...any.flatMap((p) => [p.start, p.end])])].filter(Number.isFinite).sort((a, b) => a - b);
  const left = { plus: 0, pro: 0 };
  let proEnds = -Infinity, plusEnds = -Infinity;
  marks.forEach((mark, i) => {
    const next = marks[i + 1] ?? Infinity;
    let t = mark;
    for (const g of gifts) if (g.at === mark) left[g.tier] += g.days;
    if (left.pro > 0 && !on(pro, t)) { const u = Math.min(left.pro, next - t); left.pro -= u; proEnds = t + u; if (u === next - t) return; t += u; }
    if (left.plus > 0 && !on(any, t)) { const u = Math.min(left.plus, next - t); left.plus -= u; plusEnds = t + u; }
  });

  const last = (list) => list.reduce((m, p) => Math.max(m, p.end), -Infinity);
  const newest = (list) => [...list].sort((a, b) => b.end - a.end)[0]?.store ?? null;
  // While a plan goes on, the row is the store's own day and name, as today, and what is left of the gifts waits.
  const ahead = told.filter((p) => p.word === "goes on" && p.end + slack > now), aheadPro = ahead.filter((p) => p.tier === "pro");
  const proUntil = aheadPro.length ? last(aheadPro) : Math.max(last(pro), proEnds);
  const plusUntil = ahead.length ? last(ahead) : Math.max(last(told), plusEnds, proUntil);
  const given = !ahead.length && plusUntil > last(told);
  return { plusUntil, proUntil: Number.isFinite(proUntil) ? proUntil : null, source: given ? "gift" : (newest(ahead) ?? newest(told) ?? "gift"), goesOn: ahead.length > 0 };
}
