import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * A quiet night: nothing that other readers do sounds from ten at night to
 * seven in the morning on a device's own clock, and what came meanwhile is
 * told once, when the night ends.
 *
 * Each test lives through its hours: notices are written as the routes write
 * them (lib/community/notify.ts), and the ten-minute run comes every ten
 * minutes (lib/push/deliver.ts). Only the database, the clock and the three
 * push services are made up.
 */

type Row = Record<string, unknown>;
const s = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  reads: [] as string[],
  broken: null as string | null,
  claims: new Map<string, number>(),
  /** Everything that reached a device: its name, what it said, and how the service was told to keep it. */
  told: [] as { to: string; at: string; title: string; url: string; keep: unknown }[],
}));

vi.mock("next/server", () => ({ after: (fn: () => unknown) => void fn() }));
const note = (to: string, title: string, url: string, keep: unknown) => s.told.push({ to, at: new Date().toISOString().slice(0, 16), title, url, keep });
vi.mock("../providers/webpush", () => ({
  webPushConfigured: () => true,
  webPushProblem: () => null,
  webPushClient: async () => ({
    sendNotification: async (sub: { endpoint: string }, payload: string, o: { TTL?: number }) => {
      const p = JSON.parse(payload) as { title: string; url: string; kind: string };
      note(sub.endpoint, p.title, p.url, { ttl: o.TTL, tag: p.kind });
    },
  }),
}));
const phone = async (token: string, msg: { title: string; url: string }, keep: unknown) => (note(token, msg.title, msg.url, keep), { ok: true });
vi.mock("../providers/apns", () => ({ apnsConfigured: () => true, sendApns: (...a: [string, { title: string; url: string }, unknown]) => phone(...a) }));
vi.mock("../providers/fcm", () => ({ fcmConfigured: () => true, sendFcm: (...a: [string, { title: string; url: string }, unknown]) => phone(...a) }));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => false }));

import { insertNotifications, type NotificationKind } from "@/lib/community/notify";
import { deliverRemindersOnce } from "../deliver";
import { isNight, nightEnds } from "../schedule";

/** The made-up database: enough of a query for what these modules ask, a row's own time and id given on insert. */
let ids = 0;
const db = {
  from(table: string) {
    let rows = () => s.tables[table] ?? [];
    const keep = (test: (r: Row) => boolean) => {
      const before = rows;
      rows = () => before().filter(test);
      return q;
    };
    const q: Record<string, unknown> = {
      select: () => (s.reads.push(table), q),
      order: () => q,
      limit: () => q,
      update: () => q,
      eq: (c: string, v: unknown) => keep((r) => r[c] === v),
      in: (c: string, v: unknown[]) => keep((r) => v.includes(r[c])),
      is: (c: string, v: unknown) => keep((r) => (r[c] ?? null) === v),
      gte: (c: string, v: string) => keep((r) => String(r[c]) >= v),
      range: (from: number, to: number) => {
        const before = rows;
        rows = () => before().slice(from, to + 1);
        return q;
      },
      insert: async (some: Row[]) => {
        for (const r of some) (s.tables[table] ??= []).push({ id: `n${String(++ids).padStart(4, "0")}`, created_at: new Date().toISOString(), read_at: null, ...r });
        return { error: null };
      },
      then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
        Promise.resolve(s.broken === table ? { data: null, error: { message: `${table} is not there` } } : { data: rows(), error: null }).then(resolve, reject),
    };
    return q;
  },
  async rpc(_fn: string, a: { p_key: string; p_max: number }) {
    const n = (s.claims.get(a.p_key) ?? 0) + 1;
    s.claims.set(a.p_key, n);
    return { data: n > a.p_max, error: null };
  },
} as never;

const NEW_YORK = "America/New_York"; // five hours behind UTC in January
const ATHENS = "Europe/Athens"; // two ahead

const reader = (id: string, o: Row = {}) => (s.tables.profiles ??= []).push({ id, push_community: true, preferred_language: "en", ...o });
const phoneOf = (id: string, timezone: string, o: Row = {}) =>
  (s.tables.device_push_tokens ??= []).push({ token: `${id}'s phone`, platform: "ios", user_id: id, morning_time: null, evening_time: null, timezone, ...o });
const browserOf = (id: string, timezone: string, o: Row = {}) =>
  (s.tables.push_subscriptions ??= []).push({ endpoint: `${id}'s browser`, p256dh: "p", auth: "a", user_id: id, morning_time: null, evening_time: null, timezone, ...o });

/** Someone does something that concerns the reader, at that moment. */
const does = (kind: NotificationKind, to: string, post: string | null = "p1", by = "maria.p") => () =>
  insertNotifications(db, [{ user_id: to, kind, post_id: post, actor_name: "Maria", actor_handle: by }]);

/**
 * Live from one moment to another (UTC), the run coming every ten minutes and
 * the events at theirs. `lost` are the runs that never came.
 */
async function live(from: string, to: string, events: Record<string, () => unknown> = {}, lost: string[] = []) {
  const at = (t: string) => new Date(`${t}:00Z`).getTime();
  const happens = Object.entries(events).map(([t, fn]) => ({ t: at(t), fn })).sort((a, b) => a.t - b.t);
  for (let step = at(from); step < at(to); step += 600_000) {
    vi.setSystemTime(step + 4_000);
    if (!lost.some((l) => at(l) === step)) await deliverRemindersOnce(db, new Date());
    for (const e of happens.filter((h) => h.t >= step && h.t < step + 600_000)) {
      vi.setSystemTime(Math.max(e.t, step + 5_000));
      await e.fn();
      // What was sent after the response has gone by now.
      await new Promise<void>((done) => setImmediate(done));
    }
  }
}
const heard = (who?: string) => s.told.filter((t) => !who || t.to === who).map((t) => `${t.at.slice(11)} ${t.title}`);

beforeEach(() => {
  Object.assign(s, { tables: {}, reads: [], broken: null, claims: new Map(), told: [] });
  vi.useFakeTimers({ toFake: ["Date"] });
});
afterEach(() => void vi.useRealTimers());

describe("a night in New York, ten to seven (03:00 to 12:00 UTC)", () => {
  beforeEach(() => {
    reader("anna");
    phoneOf("anna", NEW_YORK);
  });

  it("is quiet, and one line in the morning says that something came", async () => {
    await live("2027-01-10T02:00", "2027-01-11T13:00", {
      "2027-01-10T02:59": does("reply", "anna", "p1"),
      "2027-01-10T03:00": does("reply", "anna", "p2"),
      "2027-01-10T08:30": does("mention", "anna", "p3"),
      "2027-01-10T11:59": does("name_day", "anna", null),
      "2027-01-10T12:01": does("reply", "anna", "p4"),
    });
    // 9:59 in the evening sounds; the night does not; seven says it once; 7:01 sounds again; and the next morning is silent.
    expect(heard()).toEqual(["02:59 Someone replied to your post", "12:00 Something came for you overnight", "12:01 Someone replied to your post"]);
    expect(s.told[1]).toMatchObject({ url: "/community#conversations", keep: { ttlSeconds: 86_400, tag: "community:night" } });
    // The bell had each of them at once.
    expect(s.tables.community_notifications).toHaveLength(5);
  });

  it("tells a single thing by its own notice, which opens it", async () => {
    await live("2027-01-10T02:00", "2027-01-10T14:00", { "2027-01-10T04:00": does("answer", "anna", "p7") });
    expect(s.told).toEqual([{ to: "anna's phone", at: "2027-01-10T12:00", title: "Someone answered your question", url: "/community#post-p7", keep: {} }]);
  });

  it("does not tell in the morning what sounded in the evening", async () => {
    await live("2027-01-10T02:00", "2027-01-10T14:00", { "2027-01-10T02:30": does("reply", "anna") });
    expect(heard()).toEqual(["02:30 Someone replied to your post"]);
  });

  it("counts three answers under one post as one thing", async () => {
    const answers = { "2027-01-10T04:00": does("reply", "anna", "p7", "a"), "2027-01-10T05:00": does("reply", "anna", "p7", "b"), "2027-01-10T06:00": does("reply", "anna", "p7", "c") };
    await live("2027-01-10T02:00", "2027-01-10T14:00", answers);
    expect(heard()).toEqual(["12:00 Someone replied to your post"]);
  });

  it("tells a gift by itself: it waits in the account, not in Community", async () => {
    await live("2027-01-10T02:00", "2027-01-10T14:00", { "2027-01-10T04:00": does("gift", "anna", null), "2027-01-10T05:00": does("reply", "anna"), "2027-01-10T06:00": does("mention", "anna", "p2") });
    expect(s.told.map((t) => `${t.title} ${t.url}`)).toEqual(["Someone gave you Purify Plus /account", "Something came for you overnight /community#conversations"]);
  });

  it("says nothing of what was read in the night, of a follower or a like, or to a reader who turned it off", async () => {
    const read = () => s.tables.community_notifications.forEach((r) => (r.read_at = new Date().toISOString()));
    await live("2027-01-10T02:00", "2027-01-10T14:00", { "2027-01-10T04:00": does("reply", "anna"), "2027-01-10T04:20": read, "2027-01-10T05:00": does("follow", "anna", null), "2027-01-10T06:00": does("like", "anna") });
    expect(heard()).toEqual([]);
    await live("2027-01-11T02:00", "2027-01-11T14:00", { "2027-01-11T04:00": does("reply", "anna"), "2027-01-11T11:00": () => (s.tables.profiles[0].push_community = false) });
    expect(heard()).toEqual([]);
  });

  it("leaves the reader's own prayers at their hours, and at seven the prayer comes first", async () => {
    Object.assign(s.tables.device_push_tokens[0], { morning_time: "07:00", evening_time: "22:30" });
    await live("2027-01-10T02:00", "2027-01-10T14:00", { "2027-01-10T04:00": does("reply", "anna") });
    expect(heard()).toEqual(["03:30 Evening prayer", "12:00 Morning prayer", "12:00 Someone replied to your post"]);
  });

  it("tells it once: a second run in the step adds nothing, and a run that never came is made up for", async () => {
    await live("2027-01-10T02:00", "2027-01-10T14:00", { "2027-01-10T04:00": does("reply", "anna"), "2027-01-10T12:03": () => deliverRemindersOnce(db, new Date()) });
    expect(heard()).toEqual(["12:00 Someone replied to your post"]);
    s.told = [];
    await live("2027-01-11T02:00", "2027-01-11T14:00", { "2027-01-11T04:00": does("reply", "anna", "p9") }, ["2027-01-11T12:00"]);
    expect(heard()).toEqual(["12:10 Someone replied to your post"]);
  });

  it("speaks the reader's language", async () => {
    s.tables.profiles[0].preferred_language = "el";
    await live("2027-01-10T02:00", "2027-01-10T14:00", { "2027-01-10T04:00": does("reply", "anna", "p1"), "2027-01-10T05:00": does("reply", "anna", "p2") });
    expect(heard()).toEqual(["12:00 Κάτι ήρθε για εσάς μέσα στη νύχτα"]);
  });

  it("asks the database for it in the one step where a night ends, and the prayers go on when it cannot answer", async () => {
    await live("2027-01-10T02:00", "2027-01-11T02:00", { "2027-01-10T04:00": does("reply", "anna") });
    expect(s.reads.filter((t) => t === "community_notifications")).toHaveLength(1);
    s.broken = "community_notifications";
    s.told = [];
    Object.assign(s.tables.device_push_tokens[0], { morning_time: "07:00" });
    vi.setSystemTime(new Date("2027-01-12T12:00:04Z"));
    const run = await deliverRemindersOnce(db, new Date());
    expect(run.claimed && run.errors).toEqual(["after the night: community_notifications is not there"]);
    expect(heard()).toEqual(["12:00 Morning prayer"]);
  });
});

describe("each device by its own clock", () => {
  it("lets one sound while the other sleeps, and tells the other in its own morning", async () => {
    reader("ben");
    phoneOf("ben", NEW_YORK);
    browserOf("ben", ATHENS);
    await live("2027-01-10T00:00", "2027-01-10T14:00", {
      // Eight in the evening in New York, three in the night in Athens.
      "2027-01-10T01:00": does("reply", "ben", "p1"),
      // Eleven at night in New York, six in the morning in Athens.
      "2027-01-10T04:00": does("reply", "ben", "p2"),
    });
    expect(heard("ben's phone")).toEqual(["01:00 Someone replied to your post", "12:00 Someone replied to your post"]);
    expect(heard("ben's browser")).toEqual(["05:00 Something came for you overnight"]);
    expect(s.told.find((t) => t.to === "ben's browser")!.keep).toEqual({ ttl: 86_400, tag: "community:night" });
  });

  it("keeps no night for a device that never said where it is", async () => {
    reader("carl");
    phoneOf("carl", "UTC");
    browserOf("carl", "Nowhere/At_All");
    await live("2027-01-10T00:00", "2027-01-10T14:00", { "2027-01-10T03:00": does("reply", "carl") });
    expect(s.told.map((t) => `${t.to} ${t.at.slice(11)}`)).toEqual(["carl's browser 03:00", "carl's phone 03:00"]);
  });
});

describe("the night's clock", () => {
  it("begins at ten and ends at seven, to the minute", () => {
    const at = (hm: string, zone: string) => isNight(new Date(`2027-01-10T${hm}:00Z`), zone);
    expect([at("02:59", NEW_YORK), at("03:00", NEW_YORK), at("11:59", NEW_YORK), at("12:00", NEW_YORK)]).toEqual([false, true, true, false]);
    expect([null, "", "UTC", "Etc/UTC", "GMT", "Nowhere/At_All"].map((z) => isNight(new Date("2027-01-10T03:00:00Z"), z))).toEqual(Array(6).fill(false));
  });

  // The clocks change inside the night, twice a year: New York, Athens, and Lord Howe Island, which moves half an hour. Nepal never does, and keeps three quarters of an hour.
  it.each([
    [NEW_YORK, "2027-03-12", "2027-11-05"],
    [ATHENS, "2027-03-26", "2027-10-29"],
    ["Australia/Lord_Howe", "2027-04-02", "2027-10-01"],
    ["Asia/Kathmandu", "2027-03-26", "2027-10-29"],
  ])("ends once a day in %s, also when the clocks change", (zone, ...weeks) => {
    for (const first of weeks) {
      const from = new Date(`${first}T00:00:00Z`).getTime();
      const ends: string[] = [];
      for (let t = from; t < from + 5 * 86_400_000; t += 600_000) {
        if (nightEnds(new Date(t + 4_000), zone)) ends.push(new Intl.DateTimeFormat("en-GB", { timeZone: zone, dateStyle: "short", timeStyle: "short" }).format(t));
      }
      expect(new Set(ends.map((e) => e.slice(0, 10))).size, ends.join()).toBe(5);
      expect(ends).toHaveLength(5);
      for (const e of ends) expect(e.slice(-5), e).toMatch(/^0(6:5|7:0)/);
    }
  });

  it("holds the longest night of the year, and tells it once", async () => {
    reader("dora");
    phoneOf("dora", NEW_YORK);
    // November 7, 2027: one o'clock comes twice, so ten in the evening is ten hours before seven.
    await live("2027-11-07T00:00", "2027-11-07T16:00", { "2027-11-07T02:00": does("reply", "dora", "p1") });
    expect(heard()).toEqual(["12:00 Someone replied to your post"]);
    expect(isNight(new Date("2027-11-07T01:59:00Z"), NEW_YORK)).toBe(false);
  });
});
