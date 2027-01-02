// Made-up members, hour by hour: what they buy and are given, what the stores do, and what RevenueCat tells us of it.
// What is true is kept apart from what is told, and is counted by walking every hour. So the rule (../days.ts) and the
// webhook are held against something that has nothing in common with them.
//
// In the App Store our plans are one group: a member has one at a time. In Google Play and on the website Plus and Pro
// are bought apart, and run side by side.
//
// RevenueCat is made to speak as its papers say it does ("Event Flows", "Event Types and Fields", "How grace periods
// work"). A failed card is told in two words, and either can be the first. The day to which the store still gives them
// what they pay for stands on one of them alone. Whatever is said in those days names the month that was paid, over by
// then, the end too, or that names their last one: the papers leave it open, so both are tried. A change of plan at once
// is told beside the payment for the new one, before it or after it. It names the old plan and its last day; outside the
// App Store the papers leave open whether it is the new one's, and both are tried there as well.

export const HOUR = 3_600_000;
export const DAY = 24;
/** Hour 0. After the mend's own day (COUNTS_FROM), so that every gift counts. */
export const BEGINS = Date.UTC(2027, 1, 1);
const MEMBER = "11111111-1111-4111-8111-111111111111";
const SOMEBODY_ELSE = "22222222-2222-4222-8222-222222222222";

export type Tier = "plus" | "pro";
export type Event = Record<string, unknown> & { id: string; type: string; store: string; event_timestamp_ms: number };
type Told = { at: number; event: Event };
/** Theirs by a store: paid for, or given by it while it tries a failed card again. */
type Paid = { tier: Tier; from: number; to: number };
export type Opened = { id: string; at: number; tier: Tier; days: number };
type Span = { from: number; to: number };
/** `quiet`: time that was paid for, and that nobody could know of until later: a plan that came from another account. */
export type Life = { told: Told[]; paid: Paid[]; quiet: Span[]; gifts: Opened[]; week: Span | null; end: number };

export function dice(seed: number) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { int: (from: number, to: number) => from + Math.floor(f() * (to - from + 1)), yes: (p: number) => f() < p, of: <T>(list: readonly T[]) => list[Math.floor(f() * list.length)] };
}
type Dice = ReturnType<typeof dice>;

/** So many months later: the same day and hour, or the month's last day. */
function months(h: number, n: number): number {
  const d = new Date(BEGINS + h * HOUR);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0)).getUTCDate();
  return Math.round((Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, Math.min(d.getUTCDate(), last), d.getUTCHours()) - BEGINS) / HOUR);
}

type Shop = "APP_STORE" | "PLAY_STORE" | "RC_BILLING";
/** Where a member buys: the App Store sells them one plan at a time, the others each kind by itself. */
const PLACES: readonly { store: Shop; tier: Tier | null }[] = [
  { store: "APP_STORE", tier: null },
  { store: "PLAY_STORE", tier: "plus" },
  { store: "RC_BILLING", tier: "plus" },
  { store: "PLAY_STORE", tier: "pro" },
  { store: "RC_BILLING", tier: "pro" },
];

type Kind = { tier: Tier; each: "month" | "year" };
type Sub = Kind & { trial: boolean; from: number; to: number; renews: boolean; pauses: boolean; /** What it is from its next payment on. */ becomes: Kind | null; /** Since when it is theirs, until its first word comes. */ untold: number | null };

function plansAt(place: (typeof PLACES)[number], life: Life, stop: number, r: Dice, moves: boolean) {
  const { store } = place;
  let t = r.int(0, 60) * DAY;
  let sub: Sub | null = null;
  let had = false;
  const product = (s: Kind) => `purify_${s.tier}_${s.each}`;
  const otherLength = (s: Kind): Kind => ({ tier: s.tier, each: s.each === "year" ? "month" : "year" });
  const next = (s: Sub, from: number) => months(from, s.each === "year" ? 12 : 1);
  const tell = (type: string, s: Sub, at: number, more: Record<string, unknown> = {}) => {
    if (s.untold !== null) life.quiet.push({ from: s.untold, to: at });
    s.untold = null;
    life.told.push({
      at,
      event: {
        id: `${store}-${place.tier ?? "one"}-${life.told.length}`,
        type,
        app_user_id: MEMBER,
        store,
        environment: "PRODUCTION",
        product_id: product(s),
        entitlement_ids: s.tier === "pro" ? ["plus", "pro"] : ["plus"],
        period_type: s.trial ? "TRIAL" : "NORMAL",
        event_timestamp_ms: BEGINS + at * HOUR,
        purchased_at_ms: BEGINS + s.from * HOUR,
        expiration_at_ms: BEGINS + s.to * HOUR,
        ...more,
      },
    });
  };
  const moved = (at: number, from: string, to: string) =>
    life.told.push({ at, event: { id: `${store}-moved-${life.told.length}`, type: "TRANSFER", store, environment: "PRODUCTION", transferred_from: [from], transferred_to: [to], event_timestamp_ms: BEGINS + at * HOUR } });
  const pays = (s: Sub, from = s.from) => life.paid.push({ tier: s.tier, from, to: s.to });
  const cut = (at: number) => {
    const last = life.paid.at(-1) as Paid;
    last.to = Math.min(last.to, at);
  };
  /** The new plan takes the place of the old one at once. The word of it is told beside the payment, and lands before it or after it. */
  const swap = (s: Sub, kind: Kind, at: number) => {
    const old = { ...s };
    cut(at);
    Object.assign(s, kind, { trial: false, becomes: null, from: at });
    s.to = next(s, at);
    pays(s);
    const apple = store === "APP_STORE";
    const names = !apple && r.yes(0.4) ? s : old;
    const change = () => tell("PRODUCT_CHANGE", names, at, { ...(apple ? { new_product_id: product(s) } : {}), event_timestamp_ms: BEGINS + at * HOUR + r.int(-40, 40) * 1000 });
    // `replaces` is for the made-up RevenueCat alone: the real one does not say it.
    const payment = () => tell(apple ? "RENEWAL" : "INITIAL_PURCHASE", s, at, { replaces: product(old) });
    for (const say of r.yes(0.5) ? [change, payment] : [payment, change]) say();
    // Nobody could know which plan was given up, where no word names it: then its end is always told.
    if (!apple && (names === s || r.yes(0.5))) tell("EXPIRATION", { ...old, to: at }, at, { expiration_reason: "UNKNOWN" });
  };
  /** Another plan from the next payment on. The one they have stays until then. */
  const changeLater = (s: Sub, kind: Kind, at: number) => {
    s.becomes = kind;
    tell("PRODUCT_CHANGE", s, at, { new_product_id: product(kind) });
  };

  while (t < stop) {
    if (!sub) {
      t += r.int(0, 40) * DAY + r.int(1, 23);
      if (t >= stop) break;
      const s: Sub = { tier: place.tier ?? (r.yes(0.7) ? "plus" : "pro"), each: r.yes(0.25) ? "year" : "month", trial: false, from: t, to: 0, renews: true, pauses: false, becomes: null, untold: null };
      if (moves && r.yes(0.1)) {
        // A plan of theirs comes here from another account, in the middle of its time.
        s.from = t - r.int(1, 20) * DAY;
        s.to = Math.max(next(s, s.from), t + 5 * DAY);
        s.untold = t;
        pays(s, t);
        moved(t, SOMEBODY_ELSE, MEMBER);
      } else {
        s.trial = !had && r.yes(0.4);
        s.to = s.trial ? t + 7 * DAY : next(s, t);
        pays(s);
        // RevenueCat may call it a renewal when they had been a member before.
        tell(had && r.yes(0.5) ? "RENEWAL" : "INITIAL_PURCHASE", s, t);
      }
      had = true;
      sub = s;
      continue;
    }
    const s: Sub = sub;

    // Something may happen before this period is over.
    if (r.yes(0.45) && s.to - t > 3 * DAY) {
      const at = (t = r.int(t + 3, s.to - 30));
      const what = r.of(["off", "off", "off", "on", "on", "off and on", "refund", "up", "down", "pause", "away", "other length"]);
      if (what === "off" && s.renews) {
        s.renews = s.pauses = false;
        tell("CANCELLATION", s, at, { cancel_reason: "UNSUBSCRIBE" });
      } else if (what === "on" && !s.renews) {
        s.renews = true;
        tell("UNCANCELLATION", s, at);
      } else if (what === "off and on" && s.renews && !s.pauses) {
        tell("CANCELLATION", s, at, { cancel_reason: "UNSUBSCRIBE" });
        tell("UNCANCELLATION", s, (t = at + 1));
      } else if (what === "refund") {
        const paidTo = s.to;
        cut(at);
        s.to = at;
        if (r.yes(0.5)) tell("CANCELLATION", { ...s, to: r.yes(0.5) ? paidTo : at }, at, { cancel_reason: "CUSTOMER_SUPPORT" });
        tell("EXPIRATION", s, at, { expiration_reason: "CUSTOMER_SUPPORT" });
        sub = null;
      } else if (what === "up" && store === "APP_STORE" && s.tier === "plus" && s.renews) swap(s, { tier: "pro", each: "month" }, at);
      else if (what === "other length" && s.renews && !s.pauses) {
        // In the App Store a shorter one waits for the next payment, and a longer one may.
        if (store === "APP_STORE" ? s.each === "month" && r.yes(0.6) : r.yes(0.7)) swap(s, otherLength(s), at);
        else changeLater(s, otherLength(s), at);
      } else if (what === "down" && store === "APP_STORE" && s.tier === "pro" && s.renews) changeLater(s, { tier: "plus", each: s.each }, at);
      else if (what === "pause" && store === "PLAY_STORE" && s.renews && !s.trial) {
        s.pauses = true;
        tell("SUBSCRIPTION_PAUSED", s, at);
      } else if (what === "away" && moves && s.untold === null) {
        // It goes to another account. We are never told of it again, and they keep it here to the day it was paid to.
        moved(at, MEMBER, SOMEBODY_ELSE);
        sub = null;
        t = s.to;
      }
      continue;
    }

    // The period is over.
    const end = (t = s.to);
    if (s.pauses) {
      s.pauses = false;
      tell("EXPIRATION", s, end + r.int(0, 1), { expiration_reason: "SUBSCRIPTION_PAUSED" });
      const back = end + r.int(5, 60) * DAY;
      if (r.yes(0.6) && back < stop) {
        Object.assign(s, { from: back, to: next(s, back) });
        pays(s);
        tell("RENEWAL", s, (t = back));
      } else sub = null;
      continue;
    }
    if (!s.renews) {
      tell("EXPIRATION", s, end + r.int(0, 2), { expiration_reason: "UNSUBSCRIBE" });
      sub = null;
      continue;
    }
    const conversion = s.trial ? { is_trial_conversion: true } : {};
    if (r.yes(0.8)) {
      Object.assign(s, s.becomes ?? {}, { trial: false, becomes: null, from: end });
      s.to = next(s, end);
      pays(s);
      // Apple charges up to a day early.
      tell("RENEWAL", s, end + (store === "APP_STORE" ? -r.int(0, 20) : r.int(0, 2)), conversion);
      continue;
    }
    // The card fails. Nobody steps down from Pro in these days: what is left then is a story of its own (daysWebhook.test.ts).
    if (s.becomes && s.becomes.tier !== s.tier) s.becomes = null;
    const grace = r.yes(0.7) ? r.of([3, 7, 16, 28]) * DAY : 0;
    const until = end + grace;
    const two = [() => tell("BILLING_ISSUE", s, end, { grace_period_expiration_at_ms: grace ? BEGINS + until * HOUR : null }), () => tell("CANCELLATION", s, end, { cancel_reason: "BILLING_ERROR" })];
    for (const say of r.yes(0.5) ? two : two.reverse()) say();
    s.trial = false;
    if (grace) {
      // The store waits for them, and they have what they pay for to the last of those days.
      life.paid.push({ tier: s.tier, from: end, to: until });
      let now = r.int(end + 1, until - 40);
      const does = r.of(["nothing", "nothing", "off", "off and on", "another plan", "pays for another"]);
      if (does === "pays for another") {
        swap(s, store === "APP_STORE" && s.tier === "plus" && r.yes(0.5) ? { tier: "pro", each: "month" } : otherLength(s), (t = now));
        continue;
      }
      if (does === "another plan") changeLater(s, otherLength(s), now);
      if (does.startsWith("off")) tell("CANCELLATION", s, now, { cancel_reason: "UNSUBSCRIBE" });
      if (does === "off and on") tell("UNCANCELLATION", s, (now += 1));
      s.renews = does !== "off";
      if (s.renews && r.yes(0.6)) {
        // Mended in time: nothing of theirs was unpaid.
        const back = r.int(now + 1, until - 1);
        cut(back);
        Object.assign(s, s.becomes ?? {}, { becomes: null });
        s.to = next(s, end);
        pays({ ...s, from: end });
        s.from = r.yes(0.5) ? back : end;
        tell("RENEWAL", s, (t = back), conversion);
      } else {
        // Given up when they are over, or sooner.
        t = r.yes(0.6) ? until : r.int(now + 1, until);
        cut(t);
        tell("EXPIRATION", { ...s, to: r.yes(0.5) ? end : t }, t + (t === until ? r.int(0, 2) : 0), { expiration_reason: s.renews ? "BILLING_ERROR" : "UNSUBSCRIBE" });
        sub = null;
      }
    } else {
      tell("EXPIRATION", s, end, { expiration_reason: "BILLING_ERROR" });
      const back = end + r.int(1, 58) * DAY;
      if (r.yes(0.4) && back < stop) {
        Object.assign(s, { becomes: null, from: back, to: next(s, back) });
        pays(s);
        tell("RENEWAL", s, (t = back));
      } else sub = null;
    }
  }

  // In the end they leave: what still runs is turned off and ends, so that every day given has to be used.
  if (sub) {
    const s: Sub = sub;
    if (s.renews) tell("CANCELLATION", s, Math.max(t, Math.min(s.to - 1, t + 1)), { cancel_reason: "UNSUBSCRIBE" });
    tell("EXPIRATION", s, s.to + 1, { expiration_reason: "UNSUBSCRIBE" });
  }
}

/** One made-up member. `places`: in how many places they buy. */
export function life(seed: number, { places, gifts = 3 }: { places?: number; gifts?: number } = {}): Life {
  const r = dice(seed);
  const stop = r.int(120, 420) * DAY;
  const made: Life = { told: [], paid: [], quiet: [], gifts: [], week: null, end: stop };
  for (let i = gifts && r.int(1, gifts); i > 0; i -= 1) made.gifts.push({ id: `gift-${i}`, at: r.int(1, stop - 1), tier: r.yes(0.7) ? "plus" : "pro", days: r.of([7, 14, 30, 90, 365]) });
  if (r.yes(0.4)) {
    const from = r.int(1, stop - 8 * DAY);
    made.week = { from, to: from + 7 * DAY };
  }
  const left = [...PLACES];
  const many = places ?? r.of([1, 1, 1, 2, 2, 3]);
  for (let i = 0; i < many; i += 1) plansAt(left.splice(r.int(0, left.length - 1), 1)[0], made, stop, r, many === 1);
  made.told.sort((a, b) => a.at - b.at);
  made.paid = made.paid.filter((p) => p.to > p.from);
  made.end = Math.max(stop, ...made.told.map((x) => x.at), ...made.paid.map((p) => p.to));
  return made;
}

/** A plan as some words of its store have left it. Times in milliseconds. `before`: the one they have in the App Store until this one begins, charged up to a day ahead. */
export type Stands = { last: Event; /** To when it was paid. */ paid: number; /** To when it is theirs. */ ends: number; failed: boolean; over: boolean; before: Stands | null };

/** What some words of the stores add up to, worked out the short way: each plan by the newest word of it that names a day. */
export function standing(words: readonly Event[]): Stands[] {
  const plans = new Map<string, Stands>();
  const key = (e: Event, product = e.product_id) => (e.store === "APP_STORE" ? "app" : `${e.store} ${product}`);
  const order = (e: Event) => Number(e.type === "EXPIRATION");
  const told = words.filter((e) => e.type !== "TRANSFER").sort((a, b) => a.event_timestamp_ms - b.event_timestamp_ms || order(a) - order(b));
  /** Whether both are told: that this payment took the place of a plan, and that this change gave it up. */
  const changed = (payment: Event, change: Event) => change.type === "PRODUCT_CHANGE" && change.store === payment.store && change.product_id === payment.replaces && Math.abs(change.event_timestamp_ms - payment.event_timestamp_ms) < 60_000;
  for (const e of told) {
    const was = plans.get(key(e));
    // A change says nothing new of the plan they leave, nor does it bring it back. But it can be the first word of one that came from another account.
    const heardOf = was && Number(was.last.purchased_at_ms) >= Number(e.purchased_at_ms);
    // The end of an older period can be told after the plan was bought again: it ends nothing of the new one.
    if (e.type === "EXPIRATION" && was && Number(was.last.purchased_at_ms) > Number(e.purchased_at_ms)) continue;
    if (e.type === "PRODUCT_CHANGE" && (heardOf || told.some((x) => changed(x, e)))) continue;
    const named = Number(e.expiration_at_ms);
    const over = e.type === "EXPIRATION";
    const byCard = e.cancel_reason === "BILLING_ERROR";
    // In the days of grace the store's own day stands, whatever is said of what comes next.
    const ofWhatIsNext = e.type === "UNCANCELLATION" || (e.type === "CANCELLATION" && e.cancel_reason !== "CUSTOMER_SUPPORT");
    const stays = was && (byCard || (ofWhatIsNext && named <= e.event_timestamp_ms));
    const ends = stays ? was.ends : over && was?.failed ? Math.min(e.event_timestamp_ms, Math.max(named, was.ends)) : Math.max(named, Number(e.grace_period_expiration_at_ms ?? 0));
    const pays = e.type === "RENEWAL" || e.type === "INITIAL_PURCHASE";
    const before = was && e.store === "APP_STORE" && Number(e.purchased_at_ms) > e.event_timestamp_ms ? { ...was, ends: Math.min(was.ends, Number(e.purchased_at_ms)), before: null } : null;
    plans.set(key(e), { last: e, paid: named, ends, over, failed: byCard || e.type === "BILLING_ISSUE" || (!pays && !!was?.failed), before });
    if (e.store === "APP_STORE" || !pays) continue;
    if (e.replaces && told.some((x) => changed(e, x))) plans.delete(key(e, e.replaces));
    // Changed from the next payment on: this is that payment, and it can be late by the days of grace.
    for (const c of told) {
      const left = c.type === "PRODUCT_CHANGE" && c.store === e.store && c.new_product_id === e.product_id && c.product_id !== e.product_id ? plans.get(key(c)) : undefined;
      if (left && Number(e.purchased_at_ms) >= left.paid && Number(e.purchased_at_ms) <= left.ends) plans.delete(key(c));
    }
  }
  return [...plans.values()];
}

/** How the words reach us: most in time, some a little or a lot late, some twice, and so in any order. */
export function post(told: readonly Told[], seed: number, { late = 0.12, twice = 0.2 } = {}): Told[] {
  const r = dice(seed ^ 0x5bd1e995);
  const list = told.map(({ at, event }) => ({ event, at: at + (r.yes(late) ? r.int(2, 120) : 0) }));
  for (const x of [...list]) if (r.yes(twice)) list.push({ event: x.event, at: x.at + r.int(0, 60) });
  return list.sort((a, b) => a.at - b.at);
}

/** The truth, counted by walking every hour: in which they should have Plus, and Pro, and in which a gift of theirs has days left, as far as anybody could know. */
export function truth({ paid, quiet, gifts, week, end }: Life) {
  const hours = Math.max(end, ...gifts.map((g) => g.at)) + gifts.reduce((n, g) => n + g.days * DAY, 0) + 2;
  const plus = new Uint8Array(hours);
  const pro = new Uint8Array(hours);
  const free = new Uint8Array(hours);
  if (week) free.fill(1, week.from, week.to);
  for (const p of paid) {
    plus.fill(1, p.from, p.to);
    if (p.tier === "pro") pro.fill(1, p.from, p.to);
  }
  const holds = new Uint8Array(hours);
  const left = { plus: 0, pro: 0 };
  for (let h = 0; h < hours; h += 1) {
    for (const g of gifts) if (g.at === h) left[g.tier] += g.days * DAY;
    if (left.plus + left.pro > 0) holds[h] = 1;
    if (!pro[h] && left.pro > 0) {
      left.pro -= 1;
      plus[h] = pro[h] = 1;
    }
    if (!plus[h] && !free[h] && left.plus > 0) {
      left.plus -= 1;
      plus[h] = 1;
    }
    if (free[h]) plus[h] = 1;
  }
  for (const q of quiet) holds.fill(0, q.from, q.to + 1);
  return { hours, plus, pro, holds, plusEnds: plus.lastIndexOf(1) + 1, proEnds: pro.lastIndexOf(1) + 1 };
}

export const at = (h: number) => BEGINS + h * HOUR;
export const hourOf = (day: string | null | undefined) => (day ? (Date.parse(day) - BEGINS) / HOUR : -Infinity);
export { MEMBER };
