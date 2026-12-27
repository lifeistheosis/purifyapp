// A made-up reader's life, hour by hour: what they buy, what they are given, what the store does and what it tells us.
// What is TRUE is kept apart from what is TOLD, so the rule can be held against the truth. Whole hours, so that the truth
// can be counted by walking every hour (oracle.mjs), with nothing in common with the rule.
export const DAY = 24;
export function rng(seed) { let a = seed >>> 0; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return { f, int: (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)), yes: (p) => f() < p, of: (l) => l[Math.floor(f() * l.length)] }; }

const EPOCH = Date.UTC(2026, 10, 5, 0);
/** So many months later, the same day and hour, or the month's last day. */
export function months(h, n) { const d = new Date(EPOCH + h * 3_600_000); const day = d.getUTCDate(); const m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1, d.getUTCHours())); const last = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 0)).getUTCDate(); m.setUTCDate(Math.min(day, last)); return Math.round((m.getTime() - EPOCH) / 3_600_000); }
const STORES = ["APP_STORE", "PLAY_STORE", "RC_BILLING"];
export function life(seed, { gifts = [1, 3], days = [120, 420], noGift = false, moves = true, once = false } = {}) {
  const r = rng(seed); const told = []; const paid = []; const claims = []; let id = 0;
  const stop = r.int(...days) * DAY; let t = 0; let sub = null; const had = new Set();
  const len = (kind, from) => (kind === "trial" ? 7 * DAY : months(from, kind === "year" ? 12 : 1) - from);
  const tell = (type, s, at, more = {}) => told.push({ id: ++id, type, store: s.store, tier: s.tier, start: s.start, end: s.end, at, ...more });
  const pays = (tier, from, to, store) => paid.push({ tier, from, to, store });
  // The gifts, at any time.
  if (!noGift) for (let i = r.int(...gifts); i > 0; i--) claims.push({ at: r.int(1, stop - 1), tier: r.yes(0.7) ? "plus" : "pro", days: r.of([7, 14, 30, 90, 365]) * DAY });
  const begin = (at, how) => {
    const store = r.of(STORES), tier = r.yes(0.7) ? "plus" : "pro", kind = !had.size && r.yes(0.4) ? "trial" : r.yes(0.2) ? "year" : "month";
    if (how === "transfer") { const start = at - r.int(1, 20) * DAY; sub = { store, tier, kind: "month", start, end: start + len("month", start), renew: true, from: at }; if (sub.end <= at) sub.end = at + 5 * DAY; pays(tier, at, sub.end, store); told.push({ id: ++id, type: "TRANSFER", store, at }); }
    else { sub = { store, tier, kind, start: at, end: at + len(kind, at), renew: true }; pays(tier, at, sub.end, store); tell(store === "APP_STORE" && had.has(store + tier) && r.yes(0.5) ? "RENEWAL" : "INITIAL_PURCHASE", sub, at, kind === "trial" ? { trial: true } : {}); }
    had.add(store + tier);
  };
  while (t < stop) {
    if (!sub) { t += r.int(0, 40) * DAY + r.int(1, 23); if (t >= stop || (once && had.size)) break; begin(t, moves && r.yes(0.08) ? "transfer" : "buy"); continue; }
    // Before this period ends, perhaps something.
    if (r.yes(0.45) && sub.end - t > 2 * DAY) {
      const at = r.int(t + 3, sub.end - 30); t = at; const s = sub; const what = r.of(["off", "off", "off", "on", "on", "refund", "up", "down", "pause", "away", "off and on"]);
      if (what === "off" && s.renew) { s.renew = false; tell("CANCELLATION", s, at, { reason: "UNSUBSCRIBE" }); }
      else if (what === "on" && !s.renew && !s.pause) { s.renew = true; tell("UNCANCELLATION", s, at); }
      else if (what === "off and on" && s.renew) { tell("CANCELLATION", s, at, { reason: "UNSUBSCRIBE" }); tell("UNCANCELLATION", s, at + 1); t = at + 1; }
      else if (what === "refund") { const full = s.end; paid.at(-1).to = at; s.end = at; if (r.yes(0.5)) tell("CANCELLATION", { ...s, end: r.yes(0.5) ? full : at }, at, { reason: "CUSTOMER_SUPPORT" }); tell("EXPIRATION", s, at, { reason: "CUSTOMER_SUPPORT" }); sub = null; }
      else if (what === "up" && s.tier === "plus" && s.renew) { const old = { ...s }; paid.at(-1).to = Math.min(paid.at(-1).to, at); tell("PRODUCT_CHANGE", old, at); s.tier = "pro"; s.kind = "month"; s.start = at; s.end = at + len("month", at); pays("pro", at, s.end, s.store); tell(s.store === "PLAY_STORE" ? "INITIAL_PURCHASE" : "RENEWAL", s, at); if (s.store === "PLAY_STORE" && r.yes(0.5)) tell("EXPIRATION", { ...old, end: at }, at, { reason: "UNKNOWN" }); had.add(s.store + "pro"); }
      else if (what === "down" && s.tier === "pro" && s.renew) { s.next = "plus"; tell("PRODUCT_CHANGE", s, at); }
      else if (what === "pause" && s.store === "PLAY_STORE" && s.renew) { s.pause = true; tell("SUBSCRIPTION_PAUSED", s, at); }
      else if (what === "away" && moves && s.from === undefined) { told.push({ id: ++id, type: "TRANSFER", away: true, store: s.store, at }); sub = null; t = s.end; } // moved to another account: we are never told again, and their row stands to the end of what was paid
      continue;
    }
    // The period ends.
    const s = sub, end = s.end; t = end;
    if (s.pause) { tell("EXPIRATION", s, end + r.int(0, 1), { reason: "SUBSCRIPTION_PAUSED" }); s.pause = false; const back = end + r.int(5, 60) * DAY; if (r.yes(0.6) && back < stop) { s.start = back; s.end = back + len("month", back); pays(s.tier, back, s.end, s.store); tell("RENEWAL", s, back); t = back; } else sub = null; continue; }
    if (!s.renew) { tell("EXPIRATION", s, end + r.int(0, 2), { reason: "UNSUBSCRIBE" }); sub = null; continue; }
    s.from = undefined; if (r.yes(0.82)) { const first = s.kind === "trial"; if (s.next) { s.tier = s.next; s.next = null; } if (s.kind === "trial") s.kind = r.yes(0.2) ? "year" : "month"; s.start = end; s.end = end + len(s.kind, end); pays(s.tier, end, s.end, s.store); tell("RENEWAL", s, end + (s.store === "APP_STORE" ? -r.int(0, 20) : r.int(0, 2)), first ? { trialPaid: true } : {}); continue; }
    // The card fails.
    s.next = null; tell("BILLING_ISSUE", s, end); tell("CANCELLATION", s, end, { reason: "BILLING_ERROR" });
    if (r.yes(0.6)) { // the store waits for them
      const until = end + r.int(3, 16) * DAY;
      if (r.yes(0.6)) { const back = r.int(end + 1, until - 1); const old = { ...s }; if (s.kind === "trial") s.kind = "month"; s.end = end + len(s.kind, end); s.start = r.yes(0.5) ? back : end; pays(s.tier, end, s.end, s.store); tell("RENEWAL", s, back); t = back; void old; }
      else { tell("EXPIRATION", s, until, { reason: "BILLING_ERROR" }); sub = null; t = until; }
    } else {
      tell("EXPIRATION", s, end, { reason: "BILLING_ERROR" }); const back = end + r.int(1, 58) * DAY;
      if (r.yes(0.4) && back < stop) { if (s.kind === "trial") s.kind = "month"; s.start = back; s.end = back + len(s.kind, back); pays(s.tier, back, s.end, s.store); tell("RENEWAL", s, back); t = back; } else sub = null;
    }
  }
  // At the end they leave: whatever still runs is turned off and ends, so that every day given has to be spent.
  if (sub) { const s = sub; const at = Math.max(t, Math.min(s.end - 1, t + 1)); if (s.renew || s.pause) tell("CANCELLATION", s, at, { reason: "UNSUBSCRIBE" }); tell("EXPIRATION", s, s.end + 1, { reason: "UNSUBSCRIBE" }); t = s.end; }
  return { told, paid: paid.filter((p) => p.to > p.from), claims, end: Math.max(stop, t) };
}

/** The truth, counted by walking every hour: until when they should have had Plus and Pro, and in which hours. */
export function oracle({ paid, claims, end }) {
  const far = Math.max(end, ...claims.map((c) => c.at)) + claims.reduce((n, c) => n + c.days, 0) + 2;
  const pro = new Uint8Array(far), any = new Uint8Array(far);
  for (const p of paid) for (let h = Math.max(0, p.from); h < Math.min(far, p.to); h++) { any[h] = 1; if (p.tier === "pro") pro[h] = 1; }
  let left = { plus: 0, pro: 0 }, plusEnds = -1, proEnds = -1; const has = new Uint8Array(far), hasPro = new Uint8Array(far); const at = new Map();
  for (const c of claims) at.set(c.at, [...(at.get(c.at) ?? []), c]);
  for (let h = 0; h < far; h++) {
    for (const c of at.get(h) ?? []) left[c.tier] += c.days;
    let p = pro[h], a = any[h] || p;
    if (!p && left.pro > 0) { left.pro--; p = a = 1; }
    if (!a && left.plus > 0) { left.plus--; a = 1; }
    if (a) { has[h] = 1; plusEnds = h + 1; } if (p) { hasPro[h] = 1; proEnds = h + 1; }
  }
  return { plusEnds, proEnds, has, hasPro, far, left };
}

/** How the store's words reach us: a little late, very late, twice, in any order, or never. */
export function mail(told, r, { late = 0.12, twice = 0.2, lost = 0 } = {}) {
  let list = told.map((e) => ({ e, at: e.at + (r.yes(late) ? r.int(2, 120) : 0) }));
  for (let i = 0; i < lost && list.length; i++) list.splice(Math.floor(r.f() * list.length), 1);
  for (const x of [...list]) if (r.yes(twice)) list.push({ e: x.e, at: x.at + r.int(0, 60) });
  return list.sort((a, b) => a.at - b.at);
}
