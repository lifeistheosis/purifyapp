// A gift's days, through the real doors (audit F-53): the store's webhook, the gift box, and the hourly look, on a
// database kept in memory (madeUpDatabase.ts). Around them stands a RevenueCat that answers in the shape of its own API
// reference. Every member is made up, and nothing leaves this machine.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { atOnce, MadeUpDatabase, type Row, type Verdict } from "./madeUpDatabase";
import { at, BEGINS, DAY, dice, HOUR, hourOf, life, MEMBER, post, standing, truth, type Event, type Life } from "./madeUpLives";

const SECRET = "a-secret-for-this-test-alone";
const world = vi.hoisted(() => ({
  db: null as unknown,
  after: [] as (() => unknown)[],
  mail: [] as { subject: string }[],
  owner: [] as { title: string; body: string }[],
}));
const database = () => world.db as MadeUpDatabase;

vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => world.db }));
vi.mock("@/lib/supabase/server", () => ({ createClientFromRequest: async () => ({ auth: { getUser: async () => ({ data: { user: { id: MEMBER } } }) } }) }));
vi.mock("@/lib/admin/access", () => ({ adminEmails: () => [], getAdminUser: async () => ({ id: "owner", email: "owner@example.com" }) }));
vi.mock("@/lib/admin/ownerAlert", () => ({ notifyOwner: async (a: { title: string; body: string }) => (world.owner.push(a), { sent: 1, failed: 0, noRecipients: false }) }));
vi.mock("@/lib/email/send", async (original) => ({ ...(await original<object>()), sendEmail: async (m: { subject: string }) => (world.mail.push(m), { ok: true }) }));
vi.mock("next/server", async (original) => ({ ...(await original<object>()), after: (job: () => unknown) => void world.after.push(job) }));

const { POST: webhook } = await import("@/app/api/billing/revenuecat/route");
const { POST: claim } = await import("@/app/api/gifts/claim/route");
const { countsFrom, COUNTS_FROM, lookAtGifts } = await import("../days.server");
const { __resetPlusEvents, plusEventRow } = await import("@/lib/billing/plusEvents");

/** What RevenueCat would list at this moment: each plan as the stores have left it. */
let stores: Life["told"] = [];
/** What it was asked to do. */
const did: string[] = [];
let silent = false;
async function revenuecat(input: unknown, init?: RequestInit): Promise<Response> {
  const url = new URL(String(input));
  if (url.hostname !== "api.revenuecat.com") throw new Error(`nothing leaves this machine: ${url.hostname}`);
  if (silent) throw new TypeError("fetch failed");
  if (init?.method === "POST") return did.push(url.pathname), Response.json({});
  const list = standing(stores.flatMap(({ event: e }) => (e.event_timestamp_ms > Date.now() ? [] : [e]))).map(({ last: e, paid, ends, failed, over }) => {
    const runs = !over && ends > Date.now();
    return {
      id: `${e.store} ${e.product_id}`,
      pro: (e.entitlement_ids as string[]).includes("pro"),
      store: String(e.store).toLowerCase(),
      product: String(e.product_id),
      // Its papers do not say whether the period of a plan in its days of grace ends with them, so both are tried.
      period: paid < ends && e.event_timestamp_ms % 2 ? paid : ends,
      ends,
      failed,
      runs,
      renews: !over && e.type !== "SUBSCRIPTION_PAUSED" && !(e.type === "CANCELLATION" && e.cancel_reason !== "BILLING_ERROR"),
      trial: e.period_type === "TRIAL",
      waits: runs && paid <= Date.now(),
    };
  });
  if (url.pathname.startsWith("/v2"))
    return Response.json({
      object: "list",
      next_page: null,
      items: list.map((s) => ({
        object: "subscription", id: s.id, customer_id: MEMBER, store: s.store, environment: "production", ownership: "purchased", pending_payment: false, pending_changes: null,
        status: !s.runs ? "expired" : s.waits ? "in_grace_period" : s.trial ? "trialing" : "active", gives_access: s.runs, current_period_ends_at: s.period, ends_at: s.ends, auto_renewal_status: s.renews && s.runs ? "will_renew" : "will_not_renew",
        entitlements: { object: "list", items: [{ object: "entitlement", id: s.pro ? "entl_pro" : "entl_plus", lookup_key: s.pro ? "pro" : "plus" }] },
      })),
    });
  const iso = (ms: number) => new Date(ms).toISOString();
  const pro = list.filter((s) => s.pro && s.runs).sort((a, b) => b.ends - a.ends)[0];
  return Response.json({
    subscriber: {
      entitlements: pro ? { pro: { product_identifier: pro.product, expires_date: iso(pro.ends) } } : {},
      subscriptions: Object.fromEntries(list.map((s) => [s.product, { store: s.store, expires_date: iso(s.ends), period_type: s.trial ? "trial" : "normal", is_sandbox: false, ownership_type: "PURCHASED", unsubscribe_detected_at: s.renews ? null : iso(Date.now()), refunded_at: null, billing_issues_detected_at: s.failed ? iso(Date.now()) : null, store_transaction_id: s.id }])),
    },
  });
}

const row = () => database().rows("entitlements")[0] as { plus_until: string | null; plus_source: string | null; pro_until: string | null; auto_renew: boolean | null; billing_issue_at: string | null } | undefined;
const json = (path: string, body: object, headers: Record<string, string> = {}) =>
  new Request(`https://purifyapp.net${path}`, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
/** Everything that was left for after the answer. */
const afterwards = async () => {
  while (world.after.length) await world.after.shift()?.();
};
const send = (event: object) => webhook(json("/api/billing/revenuecat", { event }, { authorization: SECRET }) as never);
/** One word of a store, and all that comes of it. */
async function deliver(event: object): Promise<number> {
  const { status } = await send(event);
  await afterwards();
  return status;
}
const open = async (id: string) => (await claim(json("/api/gifts/claim", { giftId: id }))).status;
const gift = (n: number) => `99999999-9999-4999-8999-${String(n).padStart(12, "0")}`;

const { fetch: realFetch } = globalThis;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  Object.assign(process.env, { REVENUECAT_WEBHOOK_SECRET: SECRET, REVENUECAT_V1_SECRET_KEY: "made-up", REVENUECAT_V2_SECRET_KEY: "made-up", REVENUECAT_PROJECT_ID: "made-up" });
  globalThis.fetch = revenuecat as typeof fetch;
  for (const say of ["log", "info", "warn", "error"] as const) vi.spyOn(console, say).mockImplementation(() => undefined);
  afresh();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  globalThis.fetch = realFetch;
  for (const k of ["REVENUECAT_WEBHOOK_SECRET", "REVENUECAT_V1_SECRET_KEY", "REVENUECAT_V2_SECRET_KEY", "REVENUECAT_PROJECT_ID", "GIFT_DAYS"]) delete process.env[k];
});
function afresh() {
  world.db = new MadeUpDatabase([MEMBER]);
  world.after.length = world.mail.length = world.owner.length = did.length = 0;
  stores = [];
  silent = false;
  __resetPlusEvents();
}

type Step = { at: number; what: "word" | "gift" | "look"; event?: Event; id?: string };
/** Lives a made-up life through the doors. What each hour finds on their row is written down. */
async function lived(made: Life, mail: Life["told"], seed: number, { looks = true } = {}) {
  afresh();
  stores = made.told;
  const db = database();
  made.gifts.forEach((g, i) => db.write("gifts", null, { id: gift(i), user_id: MEMBER, tier: g.tier, days: g.days }));
  const r = dice(seed ^ 0x2545f491);
  // The look comes every hour. What it can find is there after a plan's last day, and after a gift was opened, so that is when it is asked; and now and then besides, to see that it does no harm.
  const dues = looks ? [...new Set([...made.told.flatMap(({ event: e }) => (e.expiration_at_ms ? [Math.ceil((Number(e.expiration_at_ms) - BEGINS) / HOUR) + 1] : [])), ...made.gifts.map((g) => g.at + 1)])] : [];
  const steps: Step[] = [
    ...mail.map((x): Step => ({ at: x.at, what: "word", event: x.event })),
    ...made.gifts.map((g, i): Step => ({ at: g.at, what: "gift", id: gift(i) })),
    ...dues.map((h): Step => ({ at: h, what: "look" })),
    ...Array.from({ length: looks ? 12 : 0 }, (): Step => ({ at: r.int(0, made.end), what: "look" })),
  ].sort((a, b) => a.at - b.at);
  const rows: { at: number; row: Row }[] = [];
  for (const s of steps) {
    vi.setSystemTime(at(s.at));
    if (s.what === "word") expect(await deliver(s.event as Event)).toBe(200);
    else if (s.what === "gift") expect(await open(s.id as string)).toBe(200);
    else expect(await lookAtGifts(db as never, new Date())).toMatchObject({ ran: process.env.GIFT_DAYS !== "off" });
    if (row()) rows.push({ at: s.at, row: { ...(row() as Row) } });
  }
  return { rows, row: row() ?? { plus_until: null, pro_until: null } };
}

const LIVES = Number(process.env.LIVES ?? 90);
const FROM = Number(process.env.SEED ?? 1);
const seeds = (n = LIVES) => Array.from({ length: n }, (_, i) => FROM + i);
/** Until when they have Plus: Pro is Plus too. */
const plusTo = (on: Row | { plus_until: string | null; pro_until: string | null }) => Math.max(hourOf(on.plus_until as string | null), hourOf(on.pro_until as string | null));
const lastHour = (is: { plusEnds: number; proEnds: number }, on: { plus_until: string | null; pro_until: string | null }) => ({
  plus: is.plusEnds ? plusTo(on) - is.plusEnds : 0,
  pro: is.proEnds ? hourOf(on.pro_until) - is.proEnds : 0,
});
/** To which hour what was told gives them Plus, and Pro. */
function addUp(words: readonly Event[]) {
  const plans = standing(words).flatMap((p) => (p.before ? [p, p.before] : [p]));
  const last = (some: typeof plans) => Math.max(0, ...some.map((p) => (p.ends - BEGINS) / HOUR));
  return { plus: last(plans), pro: last(plans.filter((p) => (p.last.entitlement_ids as string[]).includes("pro"))) };
}
const wrongEnd = (seed: number, off: { plus: number; pro: number }) => (Math.abs(off.plus) > 1 || Math.abs(off.pro) > 1 ? [`life ${seed}: Plus off by ${off.plus} hours, Pro by ${off.pro}`] : []);

describe("made-up lives through the webhook, the gift box and the hourly look", () => {
  it("every gift is there to the last hour, though words are late, come twice and in any order", async () => {
    const wrong: string[] = [];
    for (const seed of seeds()) {
      const made = { ...life(seed), week: null };
      const { row: last } = await lived(made, post(made.told, seed), seed);
      const is = truth(made);
      // Two plans of one kind are over, and the word of the one that ended first came last: its day stands, an older one. Nobody has anything by it.
      const over = (h: number) => at(h) <= Date.now() && made.paid.some((p) => p.to === h);
      if (over(is.plusEnds) && over(plusTo(last))) continue;
      wrong.push(...wrongEnd(seed, lastHour(is, last)));
    }
    expect(wrong).toEqual([]);
  });

  it("told in time, nobody with days left is without Plus for longer than a look takes, and a gift alone is called a gift and never renews", async () => {
    const wrong: string[] = [];
    for (const seed of seeds()) {
      const made = { ...life(seed), week: null };
      const is = truth(made);
      const { rows, row: last } = await lived(made, post(made.told, seed, { late: 0, twice: 0 }), seed);
      wrong.push(...wrongEnd(seed, lastHour(is, last)));
      let without = 0;
      let j = -1;
      for (let h = 0; h < is.hours; h += 1) {
        while (rows[j + 1]?.at <= h) j += 1;
        if (is.holds[h] && !(j >= 0 && plusTo(rows[j].row) > h)) without += 1;
      }
      const ends = made.told.filter((x) => ["EXPIRATION", "RENEWAL", "BILLING_ISSUE", "TRANSFER"].includes(x.event.type)).length;
      if (without > 3 * ends + 3) wrong.push(`life ${seed}: ${without} hours with days left and without Plus, over ${ends} ends`);
      // Once every plan is over and only the gift is left, the row says so.
      // (Not where a plan went to another account: no word of it comes, and the look only ever adds days.)
      const lastPaid = made.told.some((x) => x.event.type === "TRANSFER") ? Infinity : Math.max(0, ...made.paid.map((p) => p.to));
      // A gift that is opened after the last word of all leaves what that one said of the renewal, as it always did: nobody is told by it.
      const lastWord = Math.max(0, ...made.told.map((x) => x.at));
      const untold = (h: number) => made.gifts.some((g) => g.at > lastWord && g.at <= h);
      for (const { at: h, row: on } of rows) if (h > lastPaid + 2 && is.plus[h] && (on.plus_source !== "gift" || (on.auto_renew && !untold(h)))) wrong.push(`life ${seed}: at hour ${h} a gift alone reads ${on.plus_source}, renews ${on.auto_renew}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe("made-up members without a gift", () => {
  it("one plan, told in time: their row is, after each word, what it was before the mend", async () => {
    let compared = 0;
    for (const seed of seeds(LIVES / 2)) {
      const made = { ...life(seed, { places: 1, gifts: 0 }), week: null };
      // Where a store ends the older of two products after they changed it, the newer one was cut short; and the old one's
      // day came back where it was the later one (F-73, F-79). Not any more.
      const events = made.told.map((x) => x.event);
      const longer = (e: Event) => e.replaces && events.some((c) => c.type === "PRODUCT_CHANGE" && c.product_id === e.replaces && Number(c.expiration_at_ms) > Number(e.expiration_at_ms) && Math.abs(c.event_timestamp_ms - e.event_timestamp_ms) < 60_000);
      if (events.some((e) => e.expiration_reason === "UNKNOWN" || longer(e))) continue;
      compared += 1;
      const mail = post(made.told, seed, { late: 0, twice: 0 });
      const rows = [];
      for (const is of ["", "off"]) {
        process.env.GIFT_DAYS = is;
        rows.push((await lived(made, mail, seed)).rows.map((x) => ({ ...x.row, id: null, created_at: null, updated_at: null })));
      }
      expect(rows[0], `life ${seed}`).toEqual(rows[1]);
    }
    expect(compared).toBeGreaterThan(LIVES / 4);
  });

  it("plans in one place, two or three, words late and twice: the longest of what still runs stands (F-62, F-63, F-69)", async () => {
    const wrong: string[] = [];
    for (const seed of seeds(LIVES / 2)) {
      const made = { ...life(seed, { places: 1 + (seed % 3), gifts: 0 }), week: null };
      const words: Event[] = [];
      afresh();
      stores = made.told;
      for (const x of post(made.told, seed)) {
        vi.setSystemTime(at(x.at));
        await deliver(x.event);
        words.push(x.event);
        const is = addUp(words);
        // RevenueCat is asked too, once a Pro is over, and it may know of a plan, or of an end, whose word is still on its way.
        const knows = addUp(made.told.flatMap(({ event }) => (event.event_timestamp_ms <= at(x.at) ? [event] : [])));
        const says = { plus: plusTo(row() ?? { plus_until: null, pro_until: null }), pro: hourOf(row()?.pro_until) };
        for (const tier of ["plus", "pro"] as const) {
          // A day that is over may be an older one: nobody has anything by it.
          const [has, least, most] = [says[tier], Math.min(is[tier], knows[tier]), Math.max(is[tier], knows[tier])].map((day) => Math.max(day, x.at));
          // Until a word says that their Pro is over, the Plus beneath it need not be exact: it is put right then (audit F-61).
          const proRuns = says.pro > x.at || (says.pro === x.at && x.event.type !== "EXPIRATION");
          if ((has < least || has > most) && !(tier === "plus" && proRuns)) wrong.push(`life ${seed}, at ${x.at / DAY} after ${x.event.type}: ${tier} to ${says[tier] / DAY}, and it is paid to ${is[tier] / DAY}`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe("words that cross", () => {
  it("up to five at once, whatever step of the one falls between two of another: as if one came after the other", async () => {
    let refused = 0;
    for (const seed of seeds()) {
      const made = { ...life(seed), week: null };
      const r = dice(seed ^ 0x9e3779b9);
      afresh();
      const opened = new Set<number>();
      for (let i = 0; i < made.told.length; ) {
        const some = made.told.slice(i, (i += r.int(1, 5)));
        vi.setSystemTime(at((some.at(-1) as Life["told"][number]).at));
        made.gifts.forEach((g, n) => {
          if (opened.has(n) || at(g.at) > Date.now() - 2 * 60_000) return;
          opened.add(n);
          database().write("gifts", null, { id: gift(n), user_id: MEMBER, tier: g.tier, days: g.days, claimed_at: new Date(at(g.at)).toISOString() });
        });
        const start = database();
        const states = [];
        const moved = some.some((x) => x.event.type === "TRANSFER");
        for (const crossing of [false, true]) {
          world.db = start.copy();
          const words = crossing && r.yes(0.3) ? [...some, ...some.slice(0, 2)] : some;
          const jobs: (() => Promise<{ status: number }>)[] = words.map((x) => () => send(x.event));
          // The hourly look can fall among them too, and the one before the day's emails.
          for (const often of [0.3, 0.3]) if (crossing && r.yes(often)) jobs.push(async () => (await lookAtGifts(database() as never, new Date()), { status: 200 }));
          if (!crossing) for (const job of jobs) await job();
          else {
            const answers = await atOnce(database(), r, jobs);
            for (const [n, { status }] of answers.entries()) {
              if (status === 200) continue;
              // Of so many in one instant, one can find the row changed each time it looks. It is refused, and RevenueCat sends it again.
              refused += 1;
              expect((await jobs[n]()).status).toBe(200);
            }
          }
          world.after.length = 0;
          // A plan that went to another account is counted at the next look, or by a word that saw it go.
          await lookAtGifts(database() as never, new Date());
          // That look only adds: whether the plan renews stays as it stood, unless a word saw it go.
          const { plus_until, pro_until, plus_source, auto_renew } = row() ?? {};
          states.push({ plus_until, pro_until, plus_source, auto_renew: moved ? "not asked" : auto_renew });
        }
        // Nor does it take a day: where a plan's move here comes in the instant of a word of it, that word may not have known of it, and the gift stands some days too long until the next one.
        const [one, other] = states;
        for (const day of ["plus_until", "pro_until"] as const) if (moved && hourOf(other[day]) > hourOf(one[day])) other[day] = one[day];
        // Without a gift it stays as it was: of two words in one instant the last to be written stands.
        if (made.gifts.some((g, n) => opened.has(n) && at(g.at) > Date.now() - g.days * 86_400_000)) expect(states[1], `life ${seed}, word ${i}`).toEqual(states[0]);
        world.db = start;
        for (const x of some) await send(x.event);
        world.after.length = 0;
      }
    }
    expect(refused).toBeLessThanOrEqual(Math.ceil(LIVES / 500));
  });

  it("a gift opened among them, or two: as if each had come after the other, never less for a moment, and its days once", async () => {
    const wrong: string[] = [];
    let refused = 0;
    for (const seed of seeds(Math.ceil(LIVES / 2))) {
      const made = { ...life(seed), week: null };
      const r = dice(seed ^ 0x2c1b3c6d);
      afresh();
      const waiting = made.gifts.map((g, n) => ({ ...g, n }));
      for (let i = 0; i < made.told.length; ) {
        const some = made.told.slice(i, (i += r.int(1, 2)));
        const now = at((some.at(-1) as Life["told"][number]).at);
        vi.setSystemTime(now);
        const taps = waiting.filter((g) => at(g.at) <= now).slice(0, 2);
        for (const g of taps) {
          waiting.splice(waiting.indexOf(g), 1);
          database().write("gifts", null, { id: gift(g.n), user_id: MEMBER, tier: g.tier, days: g.days });
        }
        const words = some.map((x) => () => send(x.event));
        const opens = taps.map((g) => () => tap(g.n));
        const jobs: (() => Promise<{ status: number }>)[] = [...words, ...opens];
        // A plan that went to another account is counted by a word that saw it go, or at the next look.
        if (taps.length && !some.some((x) => x.event.type === "TRANSFER")) {
          const start = database();
          const right: Stands[] = [];
          // Two words that cross before either has seen the gift are written as ever: the last of them stands, as if the other had not come yet.
          for (const told of some.length > 1 ? [some, ...some.map((x) => [x])] : [some]) {
            const paid = addUp([...made.told.slice(0, i - some.length), ...told].map((x) => x.event));
            for (const order of orders([...told.map((x) => words[some.indexOf(x)]), ...opens])) {
              world.db = start.copy();
              for (const job of order) expect((await job()).status).toBe(200);
              const is = stands();
              right.push(is);
              // Or the word knew already of a gift that waits for their plan to end, and its days then went on top. Once: not where the word had counted it.
              for (const some of orders(taps).flatMap((all) => all.map((_, n) => all.slice(0, n + 1))))
                if (some.every((g) => Math.abs(is[g.tier] - paid[g.tier]) < 0.001)) right.push(some.reduce((x, g) => onTop(x, g, (now - BEGINS) / HOUR), is));
            }
          }
          for (let n = 0; n < 4; n += 1) {
            world.db = start.copy();
            // In every other one an answer is lost on the way: of the marking, or of the days.
            let lose = n % 2 ? r.int(1, 4) : 0;
            database().before = ({ does }) => (does === "update" && (lose -= 1) === 0 ? "lost" : null);
            const answers = await atOnce(database(), r, jobs);
            works();
            for (const [k, { status }] of answers.entries()) {
              if (status === 200) continue;
              // Refused, a store's word comes again, and a gift that still waits is tapped again.
              refused += 1;
              expect((await jobs[k]()).status).toBe(200);
            }
            const is = stands();
            if (!right.some((x) => alike(x, is))) wrong.push(`life ${seed}, word ${i}, ${taps.map((g) => `${g.tier} ${g.days}`).join(" and ")} beside ${some.map((x) => x.event.type).join(" and ")}: ${JSON.stringify(is)}, and not ${right.map((x) => JSON.stringify(x)).filter((x, k, all) => all.indexOf(x) === k).join(" or ")}`);
          }
          world.db = start;
        }
        for (const job of jobs) await job();
        world.after.length = 0;
      }
    }
    expect(wrong).toEqual([]);
    expect(refused).toBeGreaterThan(0);
  });
});

type Stands = { plus: number; pro: number; name: unknown; renews: unknown };
const stands = (): Stands => {
  world.after.length = 0;
  const hour = (is: string | null | undefined) => (is ? hourOf(is) : 0);
  return { plus: hour(row()?.plus_until), pro: hour(row()?.pro_until), name: row()?.plus_source, renews: row()?.auto_renew };
};
/** A gift's days on top of what stands, as the box writes them. */
const onTop = (x: Stands, { tier, days }: { tier: string; days: number }, now: number): Stands => {
  const until = Math.max(now, x.pro, tier === "pro" ? 0 : x.plus) + days * 24;
  return { plus: Math.max(x.plus, until), pro: tier === "pro" ? until : x.pro, name: "gift", renews: x.renews };
};
/** The same to a few seconds: a gift begins with the second it is marked in, or with the moment its days are written. */
const alike = (a: Stands, b: Stands) => Math.abs(a.plus - b.plus) < 0.001 && Math.abs(a.pro - b.pro) < 0.001 && a.name === b.name && a.renews === b.renews;
const tap = (n: number) => claim(json("/api/gifts/claim", { giftId: gift(n) }));

describe("a gift opened in the very moment a store writes", () => {
  /** The word is there, whole, right ahead of the tap's own reading of the row it will write on: the gift is marked by then. */
  const amid = (job: () => Promise<unknown>) => {
    let marked = false;
    let once = false;
    database().before = async ({ table, does }) => {
      if (table === "gifts" && does === "update") marked = true;
      else if (marked && !once && table === "entitlements") {
        once = true;
        await job();
      }
      return null;
    };
  };

  it("a Pro that was given, as a year of Plus is bought: 90 days of Pro and not 180, which no later word of Plus would take back", async () => {
    given(1, { tier: "pro" });
    vi.setSystemTime(day(0));
    amid(() => tell("INITIAL_PURCHASE", 0, { to: 365 }));
    expect((await tap(1)).status).toBe(200);
    works();
    expect(says()).toEqual({ plus: 365, pro: 90, name: "google", renews: true });
    await tell("CANCELLATION", 40, { to: 365, cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ plus: 365, pro: 90 });
  });

  it("a plan that is renewed: the days go on top as ever, and the box names the last of them", async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    vi.setSystemTime(day(30));
    amid(() => tell("RENEWAL", 30, { from: 30, to: 60 }));
    const said = (await (await tap(1)).json()) as { ok: boolean; plusUntil: string };
    works();
    expect({ ok: said.ok, until: onDay(said.plusUntil) }).toEqual({ ok: true, until: 150 });
    await tell("RENEWAL", 60, { from: 60, to: 90 });
    await tell("EXPIRATION", 90, { from: 60, to: 90, expiration_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ plus: 180, name: "gift", renews: false });
  });

  it("a plan from before the words were kept, and a Pro bought beside it: the gift stands behind both, once", async () => {
    given(1);
    vi.setSystemTime(day(0));
    holds({ plus_until: iso(200), plus_source: "google", auto_renew: false });
    amid(() => tell("INITIAL_PURCHASE", 0, { tier: "pro", store: "RC_BILLING", to: 30 }));
    expect((await tap(1)).status).toBe(200);
    works();
    expect(says()).toMatchObject({ plus: 290, pro: 30 });
  });

  it("a plan that is refunded: the gift's days are there at once, and not when the look comes by", async () => {
    for (const tier of ["plus", "pro"] as const) {
      afresh();
      given(1, { tier });
      await tell("INITIAL_PURCHASE", 0);
      vi.setSystemTime(day(10));
      // The word has read that they have no gift, and is about to write.
      meanwhile("entitlements", "update", () => tap(1));
      await tell("EXPIRATION", 10, { to: 10, expiration_reason: "CUSTOMER_SUPPORT" });
      works();
      expect(says(), tier).toMatchObject({ plus: 100, pro: tier === "pro" ? 100 : null, name: "gift" });
    }
  });

  it("whether a gift was opened meanwhile cannot be read: the word is taken all the same, and the look puts the days back", async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    vi.setSystemTime(day(10));
    let written = false;
    database().before = async ({ table, does }) => {
      if (table === "entitlements" && does === "update" && !written) {
        written = true;
        works();
        await tap(1);
        fails("gifts", "read");
      }
      return null;
    };
    expect((await tell("EXPIRATION", 10, { to: 10, expiration_reason: "CUSTOMER_SUPPORT" })).status).toBe(200);
    works();
    expect(says()).toMatchObject({ plus: 10, name: "google" });
    await looks(10.1);
    expect(says()).toMatchObject({ plus: 100, name: "gift" });
  });

  it("what it comes to the second time cannot be written: the word is asked for again", async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    vi.setSystemTime(day(10));
    let n = 0;
    database().before = async ({ table, does }) => {
      if (table !== "entitlements" || does !== "update") return null;
      if ((n += 1) === 1) await tap(1);
      return n > 3 ? { message: "made-up failure" } : null;
    };
    const { event, status } = await tell("EXPIRATION", 10, { to: 10, expiration_reason: "CUSTOMER_SUPPORT" });
    expect(status).toBe(500);
    works();
    expect(says()).toMatchObject({ plus: 10 });
    expect(await deliver(event)).toBe(200);
    expect(says()).toMatchObject({ plus: 100, name: "gift" });
  });

  it("a Pro that is refunded, and a Plus beneath it that goes on: the row still says that it renews", async () => {
    await tell("INITIAL_PURCHASE", 0, { to: 365 });
    await tell("INITIAL_PURCHASE", 1, { tier: "pro", store: "RC_BILLING", from: 1, to: 31 });
    given(1);
    vi.setSystemTime(day(10));
    meanwhile("entitlements", "update", () => tap(1));
    await tell("EXPIRATION", 10, { tier: "pro", store: "RC_BILLING", from: 1, to: 10, expiration_reason: "CUSTOMER_SUPPORT" });
    works();
    expect(says()).toMatchObject({ plus: 365, pro: 10, name: "google", renews: true });
  });

  it("a Pro that ends, over a Plus that RevenueCat alone still knows of: that Plus is theirs from then on, and nobody has to be told", async () => {
    // Bought before the words were kept, and written over by the Pro, as it was until December 27.
    stores.push({ at: 0, event: word("INITIAL_PURCHASE", 0, { to: 300 }) });
    await tell("INITIAL_PURCHASE", 1, { tier: "pro", store: "RC_BILLING", from: 1, to: 10 });
    expect(says()).toMatchObject({ plus: 10, pro: 10 });
    given(1, { tier: "pro" });
    vi.setSystemTime(day(10));
    meanwhile("entitlements", "update", () => tap(1));
    await tell("EXPIRATION", 10, { tier: "pro", store: "RC_BILLING", from: 1, to: 10, expiration_reason: "UNSUBSCRIBE" });
    works();
    expect(says()).toMatchObject({ plus: 300, pro: 100, name: "google", renews: true });
    expect(world.owner).toEqual([]);
  });

  it("a Pro that is given back in the second it was bought is off the row, beside a gift of Plus", async () => {
    given(1);
    await opens(0);
    await tell("INITIAL_PURCHASE", 5, { tier: "pro", from: 5, to: 370 });
    expect(says()).toMatchObject({ pro: 370 });
    await tell("EXPIRATION", 5.0001, { tier: "pro", from: 5, to: 5, expiration_reason: "CUSTOMER_SUPPORT" });
    expect(says()).toMatchObject({ plus: 90, pro: 5, name: "gift", renews: false });
  });

  it("a Plus that he gave by hand, which no rule knows of: another gift opened in that moment, and both are there", async () => {
    given(1);
    given(2, { days: 30 });
    vi.setSystemTime(day(0));
    holds({ plus_until: iso(200), plus_source: "comp" });
    amid(() => tap(2));
    expect((await tap(1)).status).toBe(200);
    works();
    expect(says()).toMatchObject({ plus: 320, name: "gift" });
  });

  it("a row that changes each time it is looked at: it is asked three times, and then the days go on top of what stands", async () => {
    given(1);
    vi.setSystemTime(day(0));
    let looked = 0;
    database().before = async ({ table, does }) => {
      if (table !== "entitlements" || does !== "read") return null;
      if ((looked += 1) > 20) throw new Error("it is asked without end");
      database().write("entitlements", database().rows("entitlements")[0] ?? null, { user_id: MEMBER, plus_until: iso(looked), plus_source: "comp" });
      return null;
    };
    expect((await tap(1)).status).toBe(200);
    works();
    expect(says()).toMatchObject({ plus: looked + 90, name: "gift" });
  });

  it("where nobody can say whether they are there, the days are added as ever", async () => {
    // Nothing of theirs can be read but the row; the switch is off; he gives them Plus by hand in that moment.
    const none = { message: "made-up failure" };
    for (const how of ["unread", "off", "by hand"] as const) {
      afresh();
      if (how === "off") process.env.GIFT_DAYS = "off";
      given(1);
      vi.setSystemTime(day(0));
      const byHand = async () => void database().write("entitlements", null, { user_id: MEMBER, plus_until: iso(30), plus_source: "comp" });
      amid(how === "by hand" ? byHand : () => tell("INITIAL_PURCHASE", 0));
      const ahead = database().before;
      if (how === "unread") database().before = async (what) => (what.table === "plus_events" && what.does === "read" && row() ? none : ahead(what));
      expect((await tap(1)).status, how).toBe(200);
      works();
      expect(says(), how).toMatchObject({ plus: 120, name: "gift" });
      // With the switch off nobody counts a gift, so nobody is asked.
      if (how === "off") expect(database().asked.plus_weeks).toBeUndefined();
    }
  });
});

/** The days are counted from day 0. */
const day = (n: number) => at(n * DAY);
const iso = (n: number) => new Date(day(n)).toISOString();
let told = 0;
type Is = { tier?: "plus" | "pro"; store?: string; product_id?: string; from?: number; to?: number } & Record<string, unknown>;
/** A word of a store about a plan that is paid for from day `from` to day `to`. */
const word = (type: string, on: number, { tier = "plus", store = "PLAY_STORE", from = 0, to = 30, ...more }: Is = {}): Event => ({
  id: `word-${(told += 1)}`,
  type,
  app_user_id: MEMBER,
  store,
  environment: "PRODUCTION",
  product_id: `purify_${tier}_month`,
  entitlement_ids: tier === "pro" ? ["plus", "pro"] : ["plus"],
  period_type: "NORMAL",
  event_timestamp_ms: day(on),
  purchased_at_ms: day(from),
  expiration_at_ms: day(to),
  ...more,
});
/** It is that day, and the word comes. */
async function tell(type: string, on: number, is: Is = {}) {
  vi.setSystemTime(day(on));
  const event = word(type, Number(is.told ?? on), is);
  stores.push({ at: on * DAY, event });
  return { event, status: await deliver(event) };
}
const given = (n: number, { tier = "plus", days = 90, opened }: { tier?: string; days?: number; opened?: number } = {}) =>
  database().write("gifts", null, { id: gift(n), user_id: MEMBER, tier, days, claimed_at: opened === undefined ? null : iso(opened) });
const opens = async (on: number, n = 1) => {
  vi.setSystemTime(day(on));
  expect(await open(gift(n))).toBe(200);
};
const looks = (on: number) => {
  vi.setSystemTime(day(on));
  return lookAtGifts(database() as never, new Date());
};
/** The day a moment falls on, to a few seconds: the gift box marks a gift with a second of its own. */
const onDay = (is: string | null | undefined) => (is ? Math.round((hourOf(is) / DAY) * 1e4) / 1e4 : null);
const says = () => ({ plus: onDay(row()?.plus_until), pro: onDay(row()?.pro_until), name: row()?.plus_source, renews: row()?.auto_renew });
const holds = (is: Row) => database().write("entitlements", null, { user_id: MEMBER, ...is });
const fails = (table: string, does: string, answer: Verdict = { message: "made-up failure" }) => (database().before = (what) => (what.table === table && what.does === does ? answer : null));
const works = () => (database().before = () => null);
/** Something comes in right ahead of a statement: of the first of its kind, or of a later one. */
const meanwhile = (table: string, does: string, job: () => unknown, nth = 1) => {
  let n = 0;
  database().before = async (what) => {
    if (what.table !== table || what.does !== does || (n += 1) !== nth) return null;
    // Whatever was asked beside it is answered by then.
    await new Promise((r) => setImmediate(r));
    await job();
    return null;
  };
};
/** Another server has kept a word, and done nothing with it yet. */
const keeps = (type: string, on: number, is: Is = {}) => database().write("plus_events", null, plusEventRow(word(type, on, is), Date.now()) as unknown as Row);
const logged = (action: string) => database().rows("admin_activity_log").filter((r) => r.action === action);

describe("a member who pays and opens a gift", () => {
  it("has all of it after the last day they paid for, whatever the store says until then", async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    await opens(10);
    expect(says()).toEqual({ plus: 120, pro: null, name: "gift", renews: true });
    await tell("RENEWAL", 30, { from: 30, to: 60 });
    expect(says()).toEqual({ plus: 60, pro: null, name: "google", renews: true });
    await tell("CANCELLATION", 40, { from: 30, to: 60, cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toEqual({ plus: 150, pro: null, name: "gift", renews: false });
    await tell("EXPIRATION", 60, { from: 30, to: 60, expiration_reason: "UNSUBSCRIBE" });
    expect(says()).toEqual({ plus: 150, pro: null, name: "gift", renews: false });
    // Each row that it wrote is in the log, as it was and as it is.
    expect(logged("gift.days").map((x) => (x.detail as { word: string }).word)).toEqual(["RENEWAL", "CANCELLATION"]);
    expect(logged("gift.days")[1]).toMatchObject({ actor_email: "billing", entity_type: "entitlements", entity_id: MEMBER, detail: { was: { plus_source: "google" }, is: { plus_source: "gift" }, waits: false, left: { plus: 90, pro: 0 } } });
  });

  it("loses nothing to one failed card, and is still told of it once", async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    await opens(10);
    world.mail.length = 0;
    await tell("BILLING_ISSUE", 30);
    expect(says()).toEqual({ plus: 120, pro: null, name: "gift", renews: false });
    expect(onDay(row()?.billing_issue_at)).toBe(30);
    expect(world.mail.map((m) => m.subject)).toEqual(["Your Plus renewal did not go through"]);
    await tell("RENEWAL", 33, { from: 30, to: 60 });
    expect(says()).toEqual({ plus: 60, pro: null, name: "google", renews: true });
    expect(row()?.billing_issue_at).toBeNull();
  });

  it("with the switch off everything is as before: the gift is gone at the renewal, and each word is kept after the answer", async () => {
    process.env.GIFT_DAYS = "off";
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    await opens(10);
    vi.setSystemTime(day(30));
    expect((await send(word("RENEWAL", 30, { from: 30, to: 60 }))).status).toBe(200);
    expect(database().rows("plus_events")).toHaveLength(1);
    await afterwards();
    expect(database().rows("plus_events")).toHaveLength(2);
    expect(says()).toMatchObject({ plus: 60, name: "google" });
    expect(await looks(61)).toEqual({ ran: false });
    await tell("EXPIRATION", 61, { from: 30, to: 60 });
    expect(says()).toMatchObject({ plus: 60, name: "google" });
    // Switched on again, it is there: nothing of it was used.
    delete process.env.GIFT_DAYS;
    expect(await looks(62)).toMatchObject({ ran: true, added: 1 });
    expect(says()).toMatchObject({ plus: 150, name: "gift" });
  });
});

describe("what cannot be kept, read or written", () => {
  it("a word that is not kept is asked for again where a gift's days depend on it, and their access is written all the same", async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    await opens(10);
    fails("plus_events", "upsert");
    const { event, status } = await tell("RENEWAL", 30, { from: 30, to: 60 });
    expect(status).toBe(500);
    expect(says()).toMatchObject({ plus: 60, name: "google" });
    works();
    expect(await deliver(event)).toBe(200);
    expect(database().rows("plus_events")).toHaveLength(2);
    expect(says()).toMatchObject({ plus: 60, name: "google" });
    // For everybody else keeping it changes nothing that RevenueCat is told.
    afresh();
    fails("plus_events", "upsert");
    expect((await tell("INITIAL_PURCHASE", 0)).status).toBe(200);
    expect(says()).toMatchObject({ plus: 30, name: "google" });
  });

  it.each(["gifts", "plus_events", "entitlements", "plus_weeks", "plus_lifetime"])("%s cannot be read: the word is written as ever, and the next look puts the gift back", async (table) => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    await opens(10);
    await tell("RENEWAL", 30, { from: 30, to: 60 });
    let once = 0;
    // The rule's own reading of it fails. What the webhook reads by itself does not.
    database().before = (what) => (what.table === table && what.does === "read" && (once += 1) === 1 ? { message: "made-up failure" } : null);
    expect((await tell("CANCELLATION", 40, { from: 30, to: 60, cancel_reason: "UNSUBSCRIBE" })).status).toBe(200);
    expect(says()).toEqual({ plus: 60, pro: null, name: "google", renews: false });
    works();
    expect(await looks(40.04)).toMatchObject({ added: 1, failed: 0 });
    expect(says()).toEqual({ plus: 150, pro: null, name: "gift", renews: false });
  });

  it("the row is not written, or nobody hears that it was: RevenueCat sends the word again, and it comes out the same", async () => {
    for (const answer of [{ message: "made-up failure" }, "lost"] as const) {
      afresh();
      given(1);
      await tell("INITIAL_PURCHASE", 0);
      await opens(10);
      fails("entitlements", "update", answer);
      const { event, status } = await tell("CANCELLATION", 20, { cancel_reason: "UNSUBSCRIBE" });
      expect(status).toBe(500);
      works();
      expect(await deliver(event)).toBe(200);
      expect(says()).toEqual({ plus: 120, pro: null, name: "gift", renews: false });
    }
  });

  it("two tables that came later need not be there", async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    await opens(10);
    database().before = (what) => (["plus_weeks", "plus_lifetime"].includes(what.table) ? { code: "42P01", message: `relation "public.${what.table}" does not exist` } : null);
    expect((await tell("RENEWAL", 30, { from: 30, to: 60 })).status).toBe(200);
    expect(says()).toMatchObject({ plus: 60, name: "google" });
    expect((await tell("CANCELLATION", 40, { from: 30, to: 60 })).status).toBe(200);
    expect(says()).toMatchObject({ plus: 150, name: "gift" });
  });
});

describe("what comes in while a word is worked out", () => {
  const paysWithAGift = async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    await opens(10);
  };

  it("another word that was kept, and not written yet, is counted", async () => {
    await paysWithAGift();
    meanwhile("entitlements", "update", () => keeps("UNCANCELLATION", 20.0001));
    await tell("CANCELLATION", 20, { cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ plus: 30, name: "google", renews: true });
  });

  it("a row that another word has written since is not written over, for a moment even", async () => {
    await paysWithAGift();
    const renewed = word("RENEWAL", 30.0001, { from: 30, to: 60 });
    meanwhile("entitlements", "read", () => send(renewed), 2);
    await tell("BILLING_ISSUE", 30);
    expect(says()).toMatchObject({ plus: 60, name: "google", renews: true });
    expect(logged("gift.days").map((x) => (x.detail as { word: string }).word)).toEqual(["RENEWAL"]);
  });

  it.each(["entitlements", "gifts"])("a gift opened while %s are being read loses nothing", async (table) => {
    await paysWithAGift();
    given(2, { days: 30 });
    meanwhile(table, "read", () => open(gift(2)));
    await tell("CANCELLATION", 20, { cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ plus: 150, name: "gift" });
  });

  it("and after a Pro is over their row is still known as it stood before all of it", async () => {
    // A year on the website that only RevenueCat knows of. A given Pro was used up before the end of the paid one was told.
    stores = [{ at: 0, event: word("INITIAL_PURCHASE", -100, { store: "RC_BILLING", from: -100, to: 265, product_id: "purify_plus_year" }) }];
    given(1, { tier: "pro", days: 5 });
    await tell("INITIAL_PURCHASE", 0, { tier: "pro" });
    await opens(10);
    world.owner.length = 0;
    meanwhile("entitlements", "read", () => keeps("CANCELLATION", 29, { tier: "pro", cancel_reason: "UNSUBSCRIBE" }), 2);
    await tell("EXPIRATION", 36, { told: 30, tier: "pro" });
    expect(says()).toMatchObject({ plus: 265, pro: 35, name: "stripe", renews: true });
    expect(world.owner).toEqual([]);
  });
});

describe("what was given too much, before the word that crosses was known, is taken back by whoever gave it", () => {
  /** A given Pro behind a paid one that was turned off, and a Plus on the website. */
  const proIsOff = async () => {
    given(1, { tier: "pro", days: 365 });
    await tell("INITIAL_PURCHASE", 0, { tier: "pro" });
    await tell("INITIAL_PURCHASE", 1, { store: "RC_BILLING", from: 1, to: 31 });
    await opens(2);
    await tell("CANCELLATION", 3, { tier: "pro", cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ pro: 395 });
  };
  const plusIsOff = () => tell("CANCELLATION", 4, { store: "RC_BILLING", from: 1, to: 31, cancel_reason: "UNSUBSCRIBE" });
  const proIsOn = () => send(word("UNCANCELLATION", 4, { tier: "pro" }));
  /** Something else writes a day of Pro: he, by hand. */
  const byHand = (to: number) => database().write("entitlements", row() as Row, { pro_until: iso(to) });

  it("a word of Plus, where one of Pro came in between", async () => {
    await proIsOff();
    meanwhile("entitlements", "read", proIsOn);
    await plusIsOff();
    expect(says()).toEqual({ plus: 31, pro: 30, name: "google", renews: true });
  });

  it("but never below what stood there before", async () => {
    await proIsOff();
    meanwhile("entitlements", "read", async () => {
      await proIsOn();
      byHand(60);
    });
    await plusIsOff();
    expect(says()).toMatchObject({ plus: 31, pro: 60 });
  });

  it("nor what somebody else gave them in the meantime", async () => {
    await proIsOff();
    let step = 0;
    database().before = async (what) => {
      if (what.table !== "entitlements" || what.does !== "read" || step === 1) return null;
      await new Promise((r) => setImmediate(r));
      if (step === 0) {
        step = 1;
        await proIsOn();
        expect(says()).toMatchObject({ pro: 30 });
        step = 2;
      } else if (step === 2 && says().pro === 395) {
        // The word of Plus has given it too much. Before it looks again, he gives them a Pro by hand.
        step = 3;
        byHand(200);
      }
      return null;
    };
    expect(await plusIsOff()).toMatchObject({ status: 200 });
    expect(step).toBe(3);
    expect(says()).toMatchObject({ plus: 31, pro: 200 });
  });

  it("and what somebody else gave too much, and has taken back, is not put there again", async () => {
    // A given Pro that was opened and never written. The word of their Plus writes it, and looks again: renewal was turned off meanwhile.
    given(1, { tier: "pro", days: 90, opened: 2 });
    const steps = [() => undefined, () => keeps("CANCELLATION", 4, { from: 4, to: 34, cancel_reason: "UNSUBSCRIBE" }), () => byHand(200), () => byHand(92)];
    database().before = async (what) => {
      if (what.table !== "entitlements" || what.does !== "read") return null;
      await new Promise((r) => setImmediate(r));
      steps.shift()?.();
      return null;
    };
    await tell("INITIAL_PURCHASE", 4, { from: 4, to: 34 });
    expect(steps).toEqual([]);
    expect(says()).toEqual({ plus: 92, pro: 92, name: "gift", renews: false });
  });

  it("nor does it forget what it gave, where a word came in between that changes nothing", async () => {
    // The given Pro that was never written, again. Then the payment itself is told a second time by another name, and then they buy a Pro, whose word is kept and not yet worked out.
    given(1, { tier: "pro", days: 90, opened: 2 });
    const steps = [() => undefined, () => keeps("RENEWAL", 4, { from: 4, to: 34 }), () => undefined, () => keeps("INITIAL_PURCHASE", 4, { tier: "pro", from: 4, to: 34 })];
    const found: unknown[] = [];
    database().before = async (what) => {
      if (what.table !== "entitlements" || what.does !== "read") return null;
      await new Promise((r) => setImmediate(r));
      if (steps.length) found.push(says().pro);
      steps.shift()?.();
      return null;
    };
    await tell("INITIAL_PURCHASE", 4, { from: 4, to: 34 });
    expect(found).toEqual([null, null, 92, 92]);
    expect(says()).toEqual({ plus: 34, pro: 34, name: "google", renews: true });
  });

  /** A year of Pro on the website that was turned off, a month of it at Google's that goes on, and a given one that waits. What renews the month changes nothing on their row, so the row does not show that it came. */
  const twoPros = async () => {
    const year = { tier: "pro" as const, store: "RC_BILLING", to: 366, product_id: "purify_pro_year" };
    given(1, { tier: "pro", days: 7 });
    await tell("INITIAL_PURCHASE", 0, year);
    await tell("CANCELLATION", 1, { ...year, cancel_reason: "UNSUBSCRIBE" });
    await tell("INITIAL_PURCHASE", 2, { tier: "pro", from: 2, to: 32 });
    await tell("INITIAL_PURCHASE", 2, { from: 2, to: 32 });
    await opens(3);
    await tell("UNCANCELLATION", 4, { tier: "pro", from: 2, to: 32 });
    expect(says()).toEqual({ plus: 366, pro: 366, name: "stripe", renews: false });
  };
  const itRenews = () => send(word("RENEWAL", 32.01, { tier: "pro", from: 32, to: 62 }));

  it("a word of Plus, where the one of Pro found nothing to write", async () => {
    await twoPros();
    meanwhile("entitlements", "read", itRenews, 2);
    await tell("CANCELLATION", 32.01, { from: 2, to: 32, cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toEqual({ plus: 366, pro: 366, name: "stripe", renews: false });
  });

  it("and the hourly look", async () => {
    await twoPros();
    meanwhile("entitlements", "read", itRenews, 3);
    expect(await looks(32.01)).toMatchObject({ looked: 1, added: 1 });
    expect(says()).toEqual({ plus: 366, pro: 366, name: "stripe", renews: false });
    expect(logged("gift.days").slice(-2).map((x) => (x.detail as { is: unknown }).is)).toMatchObject([{ pro_until: iso(373), plus_source: "gift" }, { pro_until: iso(366), plus_source: "stripe" }]);
  });
});

it("the hourly look leaves the row its name where the day of Plus stays, so the word it crosses finds no older plan there", async () => {
  // A year that was given runs, and they buy a month of Pro. The look comes by in that moment, and only the day of Pro is later.
  given(1, { days: 365 });
  await opens(10);
  meanwhile("entitlements", "read", () => lookAtGifts(database() as never, new Date()));
  await tell("INITIAL_PURCHASE", 12, { tier: "pro", from: 12, to: 42 });
  expect(logged("gift.days")[0]).toMatchObject({ detail: { word: null, is: { pro_until: iso(42) } } });
  expect(says()).toEqual({ plus: 42, pro: 42, name: "google", renews: true });
});

describe("a plan that moves between two accounts", () => {
  const SOMEBODY_ELSE = "22222222-2222-4222-8222-222222222222";
  const move = (on: number, from: string[], to: string[]) => ({ id: `move-${on}`, type: "TRANSFER", store: "PLAY_STORE", environment: "PRODUCTION", transferred_from: from, transferred_to: to, event_timestamp_ms: day(on) });

  it("is kept for both, and the one who loses it has their gift after the day it was paid to", async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    await opens(10);
    await tell("RENEWAL", 30, { from: 30, to: 60 });
    vi.setSystemTime(day(40));
    expect(await deliver(move(40, [MEMBER, "$RCAnonymousID:1"], [SOMEBODY_ELSE]))).toBe(200);
    expect(database().rows("plus_events").slice(-2)).toMatchObject([
      { event_id: "move-40:from", user_id: MEMBER, type: "TRANSFER", reason: "TRANSFERRED_FROM", store: "PLAY_STORE", product_id: null, expires_at: null },
      { event_id: "move-40:to", user_id: SOMEBODY_ELSE, type: "TRANSFER", reason: "TRANSFERRED_TO" },
    ]);
    expect(await looks(40.04)).toMatchObject({ added: 1 });
    expect(says()).toEqual({ plus: 150, pro: null, name: "gift", renews: false });
  });

  it("says nothing of a free trial: what they have paid for Plus still comes off Plus for life, and a trial does not", async () => {
    const { memberCredit } = await import("@/lib/premium/lifetimeServer");
    for (const period_type of ["NORMAL", "TRIAL"]) {
      afresh();
      await tell("INITIAL_PURCHASE", 0, { period_type, product_id: "purify_plus_year", to: 366 });
      const before = await memberCredit(database() as never, MEMBER, new Date());
      vi.setSystemTime(day(1));
      await deliver(move(1, [SOMEBODY_ELSE], [MEMBER]));
      expect(await memberCredit(database() as never, MEMBER, new Date(day(0)))).toEqual(before);
      expect(before === null, period_type).toBe(period_type === "TRIAL");
    }
  });

  it("is asked for again when it cannot be kept: nothing else says that it moved", async () => {
    fails("plus_events", "upsert");
    expect(await deliver(move(5, [MEMBER], [SOMEBODY_ELSE]))).toBe(500);
    works();
    expect(await deliver(move(5, [MEMBER], [SOMEBODY_ELSE]))).toBe(200);
    expect(await deliver(move(5, [MEMBER], [SOMEBODY_ELSE]))).toBe(200);
    expect(database().rows("plus_events")).toHaveLength(2);
  });
});

describe("a word that comes late, for anybody (F-62, F-63)", () => {
  it("a failed card told after it was mended takes no day, no renewal and sends no email", async () => {
    await tell("INITIAL_PURCHASE", 0);
    await tell("RENEWAL", 32, { from: 30, to: 60 });
    world.mail.length = 0;
    await tell("BILLING_ISSUE", 33, { told: 30 });
    await tell("CANCELLATION", 33.01, { told: 30, cancel_reason: "BILLING_ERROR" });
    expect(says()).toEqual({ plus: 60, pro: null, name: "google", renews: true });
    expect(row()?.billing_issue_at).toBeNull();
    expect(world.mail).toEqual([]);
  });

  it("a purchase told after its refund does not give it back, and nobody is welcomed to it", async () => {
    await tell("EXPIRATION", 5, { to: 5, expiration_reason: "CUSTOMER_SUPPORT" });
    await tell("INITIAL_PURCHASE", 6, { told: 0 });
    expect(says()).toMatchObject({ plus: 5, name: "google" });
    expect(world.mail).toEqual([]);
  });
});

describe("a word about Pro that comes late", () => {
  const pro = { tier: "pro" } as const;

  it("a purchase told once it is over turns no Plus off, and he hears nothing of it", async () => {
    await tell("INITIAL_PURCHASE", 0, { store: "RC_BILLING", to: 366, product_id: "purify_plus_year" });
    await tell("EXPIRATION", 5, { ...pro, from: 1, to: 5, expiration_reason: "CUSTOMER_SUPPORT" });
    did.length = world.owner.length = 0;
    silent = true;
    await tell("INITIAL_PURCHASE", 6, { ...pro, told: 1, from: 1, to: 31 });
    expect(did).toEqual([]);
    expect(world.owner).toEqual([]);
  });

  it("an end told after its renewal leaves the Pro that runs on the row", async () => {
    await tell("INITIAL_PURCHASE", 0, { store: "RC_BILLING", to: 366, product_id: "purify_plus_year" });
    await tell("INITIAL_PURCHASE", 1, { ...pro, from: 1, to: 31 });
    await tell("RENEWAL", 32, { ...pro, from: 31, to: 61 });
    const is = says();
    expect(is).toMatchObject({ pro: 61, name: "google" });
    await tell("BILLING_ISSUE", 33, { ...pro, told: 31, from: 1, to: 31 });
    expect(says()).toEqual(is);
  });

  it("and an older period is not taken for the one the box goes by", async () => {
    await tell("RENEWAL", 30, { ...pro, from: 30, to: 60 });
    await tell("INITIAL_PURCHASE", 31, { ...pro, told: 0 });
    expect(onDay((row() as unknown as { pro_period_started_at: string }).pro_period_started_at)).toBe(30);
  });
});

describe("two plans of one kind in two stores (F-69)", () => {
  it("the end of the older one leaves the newer one's day, name and renewal", async () => {
    await tell("INITIAL_PURCHASE", 0);
    await tell("INITIAL_PURCHASE", 20, { store: "RC_BILLING", from: 20, to: 385, product_id: "purify_plus_year" });
    await tell("CANCELLATION", 21, { cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toEqual({ plus: 385, pro: null, name: "stripe", renews: true });
    await tell("EXPIRATION", 30, { expiration_reason: "UNSUBSCRIBE" });
    expect(says()).toEqual({ plus: 385, pro: null, name: "stripe", renews: true });
  });
});

describe("Plus that was given for good", () => {
  const GOOD = { plus_until: "2099-12-31T00:00:00.000Z", plus_source: "legacy" };

  it("is not touched by a word about Plus, and has its own name again after Pro", async () => {
    holds(GOOD);
    await tell("INITIAL_PURCHASE", 0);
    expect(row()).toMatchObject({ plus_until: "2099-12-31T00:00:00+00:00", plus_source: "legacy" });
    await tell("EXPIRATION", 30);
    expect(row()).toMatchObject({ plus_until: "2099-12-31T00:00:00+00:00", plus_source: "legacy" });
    await tell("INITIAL_PURCHASE", 40, { tier: "pro", from: 40, to: 70 });
    expect(says()).toMatchObject({ pro: 70, name: "google" });
    await tell("EXPIRATION", 70, { tier: "pro", from: 40, to: 70 });
    expect(row()).toMatchObject({ plus_until: "2099-12-31T00:00:00+00:00", plus_source: "legacy" });
  });

  it("beside it a given Pro waits behind a paid one", async () => {
    holds(GOOD);
    given(1, { tier: "pro", days: 20 });
    await tell("INITIAL_PURCHASE", 0, { tier: "pro" });
    await opens(10);
    await tell("RENEWAL", 30, { tier: "pro", from: 30, to: 60 });
    expect(says()).toMatchObject({ pro: 60, name: "google", renews: true });
    await tell("CANCELLATION", 40, { tier: "pro", from: 30, to: 60, cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ pro: 80, name: "gift", renews: false });
    expect(row()?.plus_until).toBe("2099-12-31T00:00:00+00:00");
  });
});

/** A word as a story tells it: what it is, and the day it happened on. */
type Said = readonly [type: string, on: number, is?: Is];
type Story = {
  /** Told as it happened. */
  inTime: readonly Said[];
  /** And these in every order they can land in, on day `late`. */
  words: readonly Said[];
  late: number;
  /** The plan that stands once they have landed, and whether it renews. */
  stands: Is & { to: number; renews?: boolean };
  /** Asked after each of them: what has landed by then, the last one at the end. */
  each?: (landed: readonly Event[], how: string) => void;
};

const SHOPS = [
  { store: "APP_STORE", name: "apple" },
  { store: "PLAY_STORE", name: "google" },
  { store: "RC_BILLING", name: "stripe" },
] as const;
const TIERS = ["plus", "pro"] as const;
const each = SHOPS.flatMap((shop) => TIERS.map((tier) => ({ ...shop, tier })));
const year = (tier: string) => ({ tier, product_id: `purify_${tier}_year` }) as Is;
const orders = <T,>(all: readonly T[]): T[][] => (all.length < 2 ? [[...all]] : all.flatMap((x, i) => orders(all.toSpliced(i, 1)).map((rest) => [x, ...rest])));
const BY_CARD = { cancel_reason: "BILLING_ERROR" };
const FAILED = "Your Plus renewal did not go through";

/**
 * Tells a story in every way it can reach us: each order of its late words, each of them once, and then all of them again
 * from the last to the first. Without a gift, and with ninety days of Plus that were opened on day 10. At the end the
 * plan stands by its own day and name, with no failed card, and the gift waits behind it, whole.
 */
async function everyWay({ inTime, words, late, stands: { renews = true, ...plan }, each: asked }: Story) {
  const name = SHOPS.find((s) => s.store === plan.store)?.name;
  for (const withGift of [false, true]) {
    for (const order of orders(words.map(([type, on, is]) => word(type, on, is)))) {
      for (const mail of [order, [...order, ...order.toReversed()]]) {
        afresh();
        if (withGift) given(1);
        for (const [type, on, is] of inTime) await tell(type, on, is);
        if (withGift) await opens(10);
        world.mail.length = world.owner.length = did.length = 0;
        // RevenueCat itself knows of each since it happened.
        for (const event of order) stores.push({ at: (event.event_timestamp_ms - BEGINS) / HOUR, event });
        const how = `${mail.map((e) => `${e.type}${e.cancel_reason ? ` ${e.cancel_reason}` : ""}`).join(", ")}${withGift ? ", beside a gift" : ""}`;
        for (const [i, event] of mail.entries()) {
          vi.setSystemTime(day(late) + i * 60_000);
          expect(await deliver(event), how).toBe(200);
          asked?.(mail.slice(0, i + 1), how);
        }
        const pro = plan.tier === "pro" ? plan.to : null;
        const on = { how, plus: plan.to, pro, name, renews: true, failed: null, owner: [], did: [] };
        const off = { ...on, renews: false, ...(withGift ? { plus: plan.to + 90, name: "gift" } : {}) };
        // A failed card that is told before it was mended, he hears of as ever. Nothing else.
        const is = () => ({ how, ...says(), failed: row()?.billing_issue_at, owner: world.owner.filter((x) => x.title !== "A renewal did not go through"), did });
        expect(is()).toEqual(renews ? on : off);
        if (renews) await tell("CANCELLATION", late + 1, { ...plan, cancel_reason: "UNSUBSCRIBE" });
        expect(is()).toEqual(off);
      }
    }
  }
}

describe("told in every order, late, and twice", () => {
  const paid = (landed: readonly Event[], ...types: string[]) => landed.some((e) => types.includes(e.type));

  it.each(each)("F-62, $store, $tier: a card that failed, and the payment that mended it", async ({ store, tier }) => {
    const plan = { store, tier } as Is;
    // The store may give them days of grace or none, and date the payment from the day it fell due or from the day it came.
    for (const [grace, from] of [[46, 30], [46, 33], [null, 33]] as const) {
      await everyWay({
        inTime: [["INITIAL_PURCHASE", 0, plan]],
        words: [
          ["BILLING_ISSUE", 30, { ...plan, grace_period_expiration_at_ms: grace && day(grace) }],
          ["CANCELLATION", 30, { ...plan, ...BY_CARD }],
          ["RENEWAL", 33, { ...plan, from, to: 60 }],
        ],
        late: 34,
        stands: { ...plan, from, to: 60 },
        each: (landed, how) => {
          if (paid(landed, "RENEWAL")) expect({ how, to: says()[tier], failed: row()?.billing_issue_at }).toEqual({ how, to: 60, failed: null });
          // A failure that we hear of after it was mended is not written to anybody.
          if (landed.at(-1)?.type === "BILLING_ISSUE" && !paid(landed.slice(0, -1), "BILLING_ISSUE")) expect({ how, sent: world.mail.filter((m) => m.subject === FAILED).length }).toEqual({ how, sent: paid(landed, "RENEWAL") ? 0 : 1 });
        },
      });
    }
  });

  it.each(each)("F-62, $store, $tier: a purchase, and the refund of it", async ({ store, tier }) => {
    for (const named of [5, 30]) {
      const plan = { store, tier } as Is;
      const words = [word("INITIAL_PURCHASE", 0, plan), word("CANCELLATION", 5, { ...plan, to: named, cancel_reason: "CUSTOMER_SUPPORT" }), word("EXPIRATION", 5, { ...plan, to: 5, expiration_reason: "CUSTOMER_SUPPORT" })];
      for (const withGift of [false, true]) {
        for (const order of orders(words)) {
          for (const mail of [order, [...order, ...order.toReversed()]]) {
            afresh();
            if (withGift) given(1);
            if (withGift) await opens(10);
            vi.setSystemTime(day(11));
            for (const event of mail) expect(await deliver(event)).toBe(200);
            const how = mail.map((e) => e.type).join(", ");
            expect({ how, ...says() }).toMatchObject(withGift ? { how, plus: 100, name: "gift", renews: false } : { how, plus: 5, pro: tier === "pro" ? 5 : null });
            // Nobody is welcomed to what we knew was over. A refund can name the month's last day, and then only its end says so.
            const knew = mail.slice(0, mail.findIndex((e) => e.type === "INITIAL_PURCHASE"));
            if (!withGift && knew.some((e) => e.type === "EXPIRATION" || e.expiration_at_ms === day(5))) expect({ how, mail: world.mail.map((m) => m.subject) }).toEqual({ how, mail: [] });
          }
        }
      }
    }
  });

  it.each(each)("F-63, $store, $tier: a renewal, and the renewal turned off after it, or off and on again", async ({ store, tier }) => {
    const plan = { store, tier, from: 30, to: 60 } as Is & { to: number };
    const words: Said[] = [["RENEWAL", 30, plan], ["CANCELLATION", 40, { ...plan, cancel_reason: "UNSUBSCRIBE" }]];
    const inTime: Said[] = [["INITIAL_PURCHASE", 0, { store, tier } as Is]];
    await everyWay({ inTime, words, late: 41, stands: { ...plan, renews: false } });
    await everyWay({ inTime, words: [...words, ["UNCANCELLATION", 41, plan]], late: 42, stands: plan });
  });

  it.each(TIERS.flatMap((tier) => [["PLAY_STORE", "RC_BILLING"], ["APP_STORE", "PLAY_STORE"], ["RC_BILLING", "APP_STORE"], ["PLAY_STORE", "PLAY_STORE"], ["RC_BILLING", "RC_BILLING"]].map(([older, newer]) => ({ tier, older, newer }))))(
    "F-69, $tier: a month in $older and a year in $newer: the end of the month, and the refund of it, leave the year",
    async ({ tier, older, newer }) => {
      const month = { store: older, tier } as Is;
      const stands = { store: newer, ...year(tier), from: 20, to: 386 };
      const inTime: Said[] = [["INITIAL_PURCHASE", 0, month]];
      const buys: Said = ["INITIAL_PURCHASE", 20, stands];
      const never = (landed: readonly Event[], how: string) => void (landed.some((e) => e.product_id === stands.product_id) && expect({ how, to: says()[tier] }).toEqual({ how, to: 386 }));
      await everyWay({ inTime, words: [buys, ["CANCELLATION", 21, { ...month, cancel_reason: "UNSUBSCRIBE" }], ["EXPIRATION", 30, { ...month, expiration_reason: "UNSUBSCRIBE" }]], late: 31, stands, each: never });
      for (const named of [25, 30]) await everyWay({ inTime, words: [buys, ["CANCELLATION", 25, { ...month, to: named, cancel_reason: "CUSTOMER_SUPPORT" }], ["EXPIRATION", 25, { ...month, to: 25, expiration_reason: "CUSTOMER_SUPPORT" }]], late: 26, stands, each: never });
    },
  );

  it.each(TIERS)("F-69, %s: the newer one's card fails beside a year that runs: the year stands, and no failed card is shown", async (tier) => {
    const stands = { store: "RC_BILLING", ...year(tier), from: 0, to: 366 };
    const month = { store: "PLAY_STORE", tier, from: 5, to: 35 } as Is;
    await everyWay({
      inTime: [["INITIAL_PURCHASE", 0, stands], ["INITIAL_PURCHASE", 5, month]],
      words: [["BILLING_ISSUE", 35, { ...month, grace_period_expiration_at_ms: day(38) }], ["CANCELLATION", 35, { ...month, ...BY_CARD }], ["EXPIRATION", 38, { ...month, expiration_reason: "BILLING_ERROR" }]],
      late: 39,
      stands,
      each: (_, how) => expect({ how, to: says()[tier], failed: row()?.billing_issue_at }).toEqual({ how, to: 366, failed: null }),
    });
  });

  /** A plan changed for another at once, on day `on`: the payment, the word of the change, and where it is told the end of the old one. */
  const changed = (store: string, on: number, old: Is, is: Is & { to: number }): Said[][] => {
    const plan = { store, from: on, ...is };
    const replaces = old.product_id ?? `purify_${old.tier ?? "plus"}_month`;
    if (store === "APP_STORE") return [[["RENEWAL", on, { ...plan, replaces }], ["PRODUCT_CHANGE", on, { store, ...old, new_product_id: plan.product_id }]]];
    // Elsewhere RevenueCat's papers leave open which of the two plans the change names, and whether the end of the old one is told.
    const pays: Said = ["INITIAL_PURCHASE", on, { ...plan, replaces }];
    const ends: Said = ["EXPIRATION", on, { store, ...old, to: Math.min(on, old.to ?? 30), expiration_reason: "UNKNOWN" }];
    return [[pays, ["PRODUCT_CHANGE", on, { store, ...old }]], [pays, ["PRODUCT_CHANGE", on, { store, ...old }], ends], [pays, ["PRODUCT_CHANGE", on, plan], ends]];
  };
  const isPaid = (stands: Is, tier: "plus" | "pro") => (landed: readonly Event[], how: string) =>
    void (landed.some((e) => ["RENEWAL", "INITIAL_PURCHASE"].includes(e.type) && e.product_id === stands.product_id) && expect({ how, least: Number(says()[tier]) >= Number(stands.to) }).toEqual({ how, least: true }));

  it.each(each)("F-79, $store, $tier: a month changed to a year at once", async ({ store, tier }) => {
    const stands = { store, ...year(tier), from: 10, to: 376 };
    for (const words of changed(store, 10, { tier } as Is, stands)) for (const late of [10.1, 12]) await everyWay({ inTime: [["INITIAL_PURCHASE", 0, { store, tier } as Is]], words, late, stands, each: isPaid(stands, tier) });
  });

  it.each(each)("F-79, $store, $tier: the same by somebody whose card has failed", async ({ store, tier }) => {
    const month = { store, tier } as Is;
    const stands = { store, ...year(tier), from: 35, to: 401 };
    for (const words of changed(store, 35, { tier } as Is, stands).slice(0, 1)) {
      await everyWay({ inTime: [["INITIAL_PURCHASE", 0, month]], words: [["BILLING_ISSUE", 30, { ...month, grace_period_expiration_at_ms: day(46) }], ["CANCELLATION", 30, { ...month, ...BY_CARD }], ...words], late: 36, stands, each: isPaid(stands, tier) });
    }
  });

  it.each(SHOPS)("F-79, $store: closed with the gifts' switch off too", async ({ store, name }) => {
    process.env.GIFT_DAYS = "off";
    const stands = { store, ...year("plus"), from: 10, to: 376 };
    for (const order of orders(changed(store, 10, {}, stands)[0])) {
      afresh();
      await tell("INITIAL_PURCHASE", 0, { store });
      for (const [type, , is] of order) await tell(type, 10, is);
      expect(says()).toEqual({ plus: 376, pro: null, name, renews: true });
    }
  });

  it("F-73, App Store: a year of Plus changed for a month of Pro", async () => {
    const stands = { store: "APP_STORE", tier: "pro" as const, product_id: "purify_pro_month", from: 10, to: 40 };
    const plus = { ...year("plus"), to: 366 };
    for (const words of changed("APP_STORE", 10, plus, stands)) await everyWay({ inTime: [["INITIAL_PURCHASE", 0, { store: "APP_STORE", ...plus }]], words, late: 11, stands, each: isPaid(stands, "pro") });
  });

  it.each(SHOPS.slice(1).flatMap((s) => TIERS.map((tier) => ({ ...s, tier }))))("F-73, $store, $tier: a year changed for a month at once", async ({ store, tier }) => {
    const stands = { store, tier, product_id: `purify_${tier}_month`, from: 10, to: 40 } as Is & { to: number };
    const old = { ...year(tier), to: 366 };
    for (const words of changed(store, 10, old, stands)) await everyWay({ inTime: [["INITIAL_PURCHASE", 0, { store, ...old }]], words, late: 11, stands, each: isPaid(stands, tier) });
  });
});

describe("what was there before the words were kept", () => {
  it("an older year: the gift opened on it waits whole, whichever word comes first", async () => {
    for (const [type, on, is, then] of [
      ["RENEWAL", 200, { from: 200, to: 565 }, { plus: 565, name: "google", renews: true }],
      ["CANCELLATION", 100, { from: -165, to: 200, cancel_reason: "UNSUBSCRIBE" }, { plus: 290, name: "gift", renews: false }],
      ["EXPIRATION", 200, { from: -165, to: 200 }, { plus: 290, name: "gift", renews: false }],
    ] as const) {
      afresh();
      holds({ plus_until: iso(200), plus_source: "google", auto_renew: true });
      given(1);
      await opens(10);
      expect(says()).toMatchObject({ plus: 290, name: "gift" });
      expect(await looks(50)).toMatchObject({ added: 0 });
      await tell(type, on, { ...is, product_id: "purify_plus_year" });
      expect(says(), type).toMatchObject(then);
    }
    // After the renewal all ninety days are still there.
    await tell("RENEWAL", 200, { from: 200, to: 565, product_id: "purify_plus_year" });
    await tell("CANCELLATION", 300, { from: 200, to: 565, product_id: "purify_plus_year", cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ plus: 655, name: "gift" });
  });

  it("a Plus that only RevenueCat knows of is theirs again after a Pro, and a gift is not cut by it", async () => {
    // Bought on the website before November 2026, for a year. The row has named Google Play's Pro since then.
    stores = [{ at: 0, event: word("INITIAL_PURCHASE", -100, { store: "RC_BILLING", from: -100, to: 265, product_id: "purify_plus_year" }) }];
    given(1, { days: 14 });
    await tell("INITIAL_PURCHASE", 0, { tier: "pro" });
    await opens(10);
    await tell("CANCELLATION", 20, { tier: "pro", cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ plus: 44, pro: 30, name: "gift" });
    await tell("EXPIRATION", 30, { tier: "pro" });
    expect(says()).toMatchObject({ plus: 265, pro: 30, name: "stripe", renews: true });
  });

  it("RevenueCat cannot say what is left after a Pro: he hears of it only when no word of a Plus of theirs was kept", async () => {
    for (const plusToo of [false, true]) {
      afresh();
      given(1, { days: 14 });
      if (plusToo) await tell("INITIAL_PURCHASE", 0, { store: "RC_BILLING", to: 366, product_id: "purify_plus_year" });
      await tell("INITIAL_PURCHASE", 1, { tier: "pro", from: 1, to: 31 });
      await opens(10);
      await tell("CANCELLATION", 20, { tier: "pro", from: 1, to: 31, cancel_reason: "UNSUBSCRIBE" });
      silent = true;
      world.owner.length = 0;
      await tell("EXPIRATION", 31, { tier: "pro", from: 1, to: 31 });
      expect(says()).toMatchObject(plusToo ? { plus: 366, pro: 31, name: "stripe", renews: true } : { plus: 45, pro: 31, name: "gift", renews: false });
      expect(world.owner).toHaveLength(plusToo ? 0 : 1);
    }
  });

  it("a gift that a store's word took before this counts stays lost until he has seen who lost one, and comes back from the day that the switch names", async () => {
    const since = (countsFrom() as number) - BEGINS;
    const before = (days: number) => since / 86_400_000 - days;
    for (const says53 of ["", new Date(day(before(30))).toISOString().slice(0, 10)]) {
      afresh();
      process.env.GIFT_DAYS = says53;
      given(1, { opened: before(20) });
      const lost = word("RENEWAL", before(10), { from: before(10), to: before(10) + 31 });
      vi.setSystemTime(day(before(10)));
      database().write("plus_events", null, { event_id: lost.id, user_id: MEMBER, type: "RENEWAL", store: "PLAY_STORE", environment: "PRODUCTION", product_id: "purify_plus_month", trial_conversion: null, reason: null, event_at: iso(before(10)), purchased_at: iso(before(10)), expires_at: iso(before(10) + 31) });
      holds({ plus_until: iso(before(10) + 31), plus_source: "google", auto_renew: true, updated_at: iso(before(10)) });
      await tell("CANCELLATION", 1 + since / 86_400_000, { from: before(10), to: before(10) + 31, cancel_reason: "UNSUBSCRIBE" });
      expect(says().plus, says53 || "not set").toBeCloseTo(before(10) + 31 + (says53 ? 90 : 0), 6);
      expect(says().name).toBe(says53 ? "gift" : "google");
    }
  });
});

describe("the switch", () => {
  it("is on when nobody sets it, off at a word, and takes a day that is not later than its own", () => {
    expect(countsFrom(undefined)).toBe(COUNTS_FROM);
    expect(countsFrom(" ")).toBe(COUNTS_FROM);
    for (const off of ["off", "OFF ", "0", "no", "false"]) expect(countsFrom(off)).toBeNull();
    expect(countsFrom("2026-12-01")).toBe(Date.UTC(2026, 11, 1));
    expect(countsFrom("2030-01-01")).toBe(COUNTS_FROM);
    expect(countsFrom("on")).toBe(COUNTS_FROM);
    expect(countsFrom("2026-13-45")).toBe(COUNTS_FROM);
  });
});

describe("a gift, and what the stores leave open", () => {
  it("a product that only the word itself can name keeps the gift", async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0, { product_id: "something_else" });
    await opens(10);
    await tell("RENEWAL", 30, { product_id: "something_else", from: 30, to: 60 });
    expect(says()).toMatchObject({ plus: 60, name: "google" });
    await tell("CANCELLATION", 40, { product_id: "something_else", from: 30, to: 60, cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ plus: 150, name: "gift" });
  });

  it("a gift that was the last they had stays on the row, though it is used up and an older end is told", async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    await opens(10);
    await tell("CANCELLATION", 20, { cancel_reason: "UNSUBSCRIBE" });
    await tell("EXPIRATION", 121, { told: 30, expiration_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ plus: 120, name: "gift" });
  });
});

describe("the hourly look", () => {
  it("a plan that ends without a word: what is left begins within the hour, and is given back when it was paid for after all", async () => {
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    await opens(10);
    await tell("RENEWAL", 30, { from: 30, to: 60 });
    expect(await looks(59.9)).toMatchObject({ added: 0 });
    // Ten minutes late is no end.
    expect(await looks(60.005)).toMatchObject({ added: 0 });
    expect(await looks(60.04)).toMatchObject({ looked: 1, added: 1, failed: 0 });
    expect(says()).toEqual({ plus: 150, pro: null, name: "gift", renews: false });
    expect(await looks(60.08)).toMatchObject({ added: 0 });
    await tell("RENEWAL", 63, { told: 60, from: 60, to: 90 });
    expect(says()).toEqual({ plus: 90, pro: null, name: "google", renews: true });
  });

  it("a gift that was opened and never written is written (F-54), and not while its own claim may be writing it", async () => {
    given(1, { opened: 10 });
    given(2, { opened: 12, tier: "pro", days: 7 });
    expect(await looks(12 + 1 / 1440)).toMatchObject({ added: 0 });
    expect(await looks(12.01)).toMatchObject({ added: 1 });
    expect(says()).toEqual({ plus: 107, pro: 19, name: "gift", renews: false });
  });

  it("it leaves a Plus that he gave by hand, a product that nobody can name, and whoever has all that is theirs", async () => {
    given(1, { opened: 10 });
    holds({ plus_until: iso(15), plus_source: "comp" });
    expect(await looks(12)).toMatchObject({ looked: 1, added: 0 });
    // Once his is over, what is left of the gift is theirs.
    expect(await looks(16)).toMatchObject({ added: 1 });
    expect(says()).toMatchObject({ plus: 100, name: "gift" });

    afresh();
    given(1, { opened: 10 });
    await tell("INITIAL_PURCHASE", 0, { product_id: "something_else" });
    expect(await looks(31)).toMatchObject({ added: 0 });
    // The word at hand says itself which plan it is, but the older one of that name cannot be placed.
    await tell("INITIAL_PURCHASE", 32, { from: 32, to: 62 });
    expect(says()).toMatchObject({ plus: 62, name: "google" });
  });

  it("a gift opened under Plus for life begins on the day that it was given back", async () => {
    database().write("plus_lifetime", null, { user_id: MEMBER, paid_at: iso(0), refunded_at: iso(5) });
    holds({ plus_until: iso(5), plus_source: "google" });
    given(1, { opened: 1 });
    expect(await looks(6)).toMatchObject({ added: 1 });
    expect(says()).toMatchObject({ plus: 95, name: "gift" });
  });

  it("nor is a waiting week begun beside a product that nobody can name", async () => {
    given(1, { days: 2, opened: 0 });
    await tell("INITIAL_PURCHASE", 5, { product_id: "something_else", from: 5, to: 35 });
    vi.setSystemTime(day(10));
    database().startPlusWeek("a-free-week", day(17));
    expect(await looks(39)).toMatchObject({ woken: 0 });
  });

  it("one member's failure stops nobody", async () => {
    const other = "33333333-3333-4333-8333-333333333333";
    given(1, { opened: 10 });
    database().write("gifts", null, { id: gift(2), user_id: other, tier: "plus", days: 30, claimed_at: iso(10) });
    let once = 0;
    database().before = (what) => (what.table === "entitlements" && what.does === "insert" && (once += 1) === 1 ? { message: "made-up failure" } : null);
    expect(await looks(11)).toMatchObject({ looked: 2, added: 1, failed: 1 });
    works();
    expect(await looks(11.04)).toMatchObject({ added: 1, failed: 0 });
    expect(database().rows("entitlements").map((x) => onDay(x.plus_until as string)).sort()).toEqual([100, 40]);
  });

  it("and before the day's emails, so that nobody with days left is told that they have none", async () => {
    const { runLifecycle } = await import("@/lib/email/lifecycle");
    given(1);
    await tell("INITIAL_PURCHASE", 0);
    await opens(10);
    await tell("RENEWAL", 30, { from: 30, to: 60 });
    world.mail.length = 0;
    vi.setSystemTime(day(61));
    await runLifecycle(database() as never, new Date());
    expect(says()).toMatchObject({ plus: 150, name: "gift" });
    expect(world.mail.map((m) => m.subject).filter((s) => /ended|ends/i.test(s))).toEqual([]);
  });
});

describe("a free week for everybody, beside a gift", () => {
  const week = (on: number) => {
    vi.setSystemTime(day(on));
    database().startPlusWeek("a-free-week", day(on + 7));
  };

  it("put on the end of a gift, it is so many days more of it, and no store takes them", async () => {
    given(1);
    await opens(0);
    week(10);
    expect(says()).toMatchObject({ plus: 97, name: "gift" });
    await tell("INITIAL_PURCHASE", 20, { from: 20, to: 50 });
    await tell("CANCELLATION", 21, { from: 20, to: 50, cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ plus: 127, name: "gift" });
  });

  it("a gift opened in it comes after it, and the week's own end leaves the gift", async () => {
    given(1, { days: 30 });
    week(0);
    expect(says()).toMatchObject({ plus: 7, name: "comp" });
    await opens(2);
    expect(says()).toMatchObject({ plus: 37, name: "gift" });
    expect(await looks(3)).toMatchObject({ added: 0 });
    vi.setSystemTime(day(7.01));
    database().endPlusWeeks();
    expect(says()).toMatchObject({ plus: 37, name: "gift" });
    await tell("INITIAL_PURCHASE", 10, { from: 10, to: 40 });
    await tell("CANCELLATION", 12, { from: 10, to: 40, cancel_reason: "UNSUBSCRIBE" });
    expect(says()).toMatchObject({ plus: 67, name: "gift" });
  });

  it("a gift that was marked in it and never written comes after it, or after the day it was ended on", async () => {
    given(1, { opened: 9 });
    week(8);
    expect(says()).toMatchObject({ plus: 15, name: "comp" });
    // The week's own name is not his hand.
    expect(await looks(11)).toMatchObject({ added: 1 });
    expect(says()).toMatchObject({ plus: 105, name: "gift" });

    afresh();
    given(1, { opened: 9 });
    week(8);
    vi.setSystemTime(day(10));
    database().write("plus_weeks", database().rows("plus_weeks")[0], { settled_at: iso(10) });
    database().write("entitlements", row() as unknown as Row, { plus_until: null, plus_source: null });
    expect(await looks(11)).toMatchObject({ added: 1 });
    expect(says()).toMatchObject({ plus: 100, name: "gift" });
  });

  it("where it waits for a plan to end, it waits for the gift as well, and then begins by itself", async () => {
    given(1, { days: 14 });
    await tell("INITIAL_PURCHASE", 0);
    await opens(5);
    await tell("UNCANCELLATION", 6);
    week(10);
    expect(database().rows("plus_weeks")).toMatchObject([{ kind: "kept", starts_at: null }]);
    await tell("CANCELLATION", 20, { cancel_reason: "UNSUBSCRIBE" });
    await tell("EXPIRATION", 30);
    expect(says()).toMatchObject({ plus: 44, name: "gift" });
    expect(await looks(43)).toMatchObject({ woken: 0 });
    // The gift is used up, and no store has anything more to say.
    expect(await looks(44.04)).toMatchObject({ woken: 1 });
    expect(says()).toMatchObject({ plus: 51.04, name: "comp", renews: null });
    expect(await looks(44.08)).toMatchObject({ woken: 0, added: 0 });
  });

  it("while a plan may still go on, it is not begun", async () => {
    given(1, { days: 2, opened: 0 });
    await tell("INITIAL_PURCHASE", 5, { from: 5, to: 35 });
    week(10);
    expect(database().rows("plus_weeks")).toMatchObject([{ kind: "kept" }]);
    expect(await looks(35.5)).toMatchObject({ woken: 0 });
    expect(await looks(37)).toMatchObject({ woken: 0 });
    expect(await looks(38.1)).toMatchObject({ woken: 1 });
  });
});
