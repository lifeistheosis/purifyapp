// The saint of the day by the reader's calendar, and gone from the feed when the day ends (2.0).
// His word of 2026-12-05: "it's going to be calendar specific to the user that selected the
// calendar that they have ... For Purify and for mods and developers, allow them to see both", and
// "can you automatically delete the saint of the day when it goes on to the next day?", then, on
// hiding it rather than deleting it, "yeah hide it off the feed". With his crucial rule of
// 2026-11-29: the builds already in readers' hands (1.9) keep being sent what they were sent.

import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { commemorationsOn, shiftForStyle } from "@/lib/calendar/orthodox";
import { dropHeldFeeds } from "@/lib/community/feedMemo";
import { communityDay, feastThreadText } from "@/lib/community/feastText";
import { cappedApi } from "@/lib/supabase/__tests__/cappedApi";

type Row = Record<string, unknown>;

const state = vi.hoisted(() => ({ admin: null as unknown }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => state.admin }));
vi.mock("@/lib/supabase/server", () => ({
  createClientFromRequest: async () => ({ auth: { getUser: async () => ({ data: { user: null }, error: null }) } }),
}));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => false, ipKey: () => "203.0.113.9" }));
vi.mock("@/lib/community/adminStanding", () => ({ requestStanding: async () => "reader" }));
vi.mock("@/lib/profile/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/profile/server")>()),
  identity: async () => ({ name: "Purify", avatar: null }),
}));

const PURIFY = "99999999-9999-4999-8999-999999999999";
const P_ORD = "11111111-1111-4111-8111-111111111111";
const P_NEW = "22222222-2222-4222-8222-222222222222";
const P_OLD = "33333333-3333-4333-8333-333333333333";
const P_PAST = "44444444-4444-4444-8444-444444444444";

const COLUMN_ABSENT = { code: "42703", message: "column community_posts.feast_calendar does not exist" };

function tablesWith(posts: Row[]): Record<string, Row[]> {
  return {
    community_posts: posts,
    community_post_replies: [],
    community_text_holds: [],
    community_notifications: [],
    community_blocks: [],
    community_mutes: [],
    community_reports: [],
    community_mod_log: [],
    prayer_campaign_group_members: [],
    user_badges: [],
    profiles: [{ id: PURIFY, handle: "purify", display_name: "Purify" }],
    prayer_campaigns: [],
  };
}

const row = (o: Row): Row => ({
  user_id: PURIFY,
  kind: "discussion",
  body: "Share a thought.",
  author_name: "Purify",
  status: "visible",
  group_id: null,
  reply_count: 0,
  like_count: 0,
  created_at: new Date(Date.now() - 3600_000).toISOString(),
  pinned_at: null,
  category: null,
  feast_day: null,
  feast_slug: null,
  // As every row reads once 20261205011818_feast_calendar.sql has run: the column's default.
  feast_calendar: "new",
  ...o,
});

async function feed(qs = ""): Promise<Row[]> {
  const { GET } = await import("@/app/api/community/posts/route");
  const res = await GET(new Request(`https://purifyapp.net/api/community/posts${qs}`));
  return ((await res.json()) as { posts: Row[] }).posts;
}

beforeEach(() => {
  process.env.NEXT_PUBLIC_COMMUNITY_ENABLED = "1";
  dropHeldFeeds();
});

describe("the feed's saint of the day", () => {
  const today = communityDay(new Date());
  const world = (withOld = true, fail?: (r: { table: string; n: number }) => unknown) => {
    const posts = [
      row({ id: P_ORD, title: "Keeping the fast" }),
      row({ id: P_NEW, title: "Today we remember St Sabbas the Sanctified", category: "feast", feast_day: today, feast_slug: "sabbas-the-sanctified", pinned_at: new Date().toISOString() }),
      ...(withOld
        ? [row({ id: P_OLD, title: "Today we remember the Apostle Philemon", category: "feast", feast_day: today, feast_calendar: "old", pinned_at: new Date().toISOString() })]
        : []),
      row({ id: P_PAST, title: "Today we remember St Nicholas", category: "feast", feast_day: "2020-01-01", feast_slug: "nicholas" }),
    ];
    const { client } = cappedApi(tablesWith(posts), {}, fail ? { fail: fail as never } : {});
    state.admin = client as SupabaseClient;
  };
  const ids = (posts: Row[]) => new Set(posts.map((p) => p.id));

  it("sends a build that does not ask (1.9) today's New Calendar thread alone, and never yesterday's", async () => {
    world();
    const posts = await feed();
    expect(ids(posts)).toEqual(new Set([P_ORD, P_NEW]));
    expect(posts.find((p) => p.id === P_NEW)?.feast_calendar).toBe("new");
    expect(posts.find((p) => p.id === P_ORD)?.feast_calendar).toBeNull();
  });

  it("sends the app that asks (2.0) both calendars' threads for today, each marked, and never yesterday's", async () => {
    world();
    const posts = await feed("?feasts=both");
    expect(ids(posts)).toEqual(new Set([P_ORD, P_NEW, P_OLD]));
    expect(posts.find((p) => p.id === P_OLD)?.feast_calendar).toBe("old");
  });

  it("never hands the older builds' answer the other calendar's thread from the server's memo", async () => {
    world();
    expect(ids(await feed("?feasts=both")).has(P_OLD)).toBe(true);
    expect(ids(await feed()).has(P_OLD)).toBe(false);
  });

  it("still opens yesterday's thread for a notice about it: it is off the feed, not deleted", async () => {
    world();
    const posts = await feed(`?post=${P_PAST}`);
    expect(posts.map((p) => p.id)).toEqual([P_PAST]);
  });

  it("keeps working, and keeps yesterday's off, before the calendar's column exists", async () => {
    // The first read names feast_calendar and is refused; the next reads without it.
    world(false, ({ table, n }) => (table === "community_posts" && n === 1 ? COLUMN_ABSENT : null));
    const posts = await feed();
    expect(ids(posts)).toEqual(new Set([P_ORD, P_NEW]));
  });
});

describe("opening the day's threads", () => {
  const expectedTitle = (day: string, calendar: "new" | "old") => {
    const [y, m, d] = day.split("-").map(Number);
    const all = commemorationsOn(shiftForStyle(new Date(Date.UTC(y, m - 1, d, 12)), calendar));
    return feastThreadText(all.find((c) => c.kind === "feast") ?? all[0]).title;
  };

  it("opens one thread for each calendar, each by its own reckoning and pinned, and lets yesterday's go", async () => {
    const t = tablesWith([row({ id: P_PAST, title: "Yesterday", category: "feast", feast_day: "2026-12-04", pinned_at: "2026-12-04T05:00:00.000Z" })]);
    state.admin = cappedApi(t).client;
    const { ensureFeastThread } = await import("@/lib/community/feast");
    await ensureFeastThread(state.admin as SupabaseClient, new Date("2026-12-05T17:00:00Z"));
    const opened = t.community_posts.filter((p) => p.feast_day === "2026-12-05");
    expect(opened).toHaveLength(2);
    const oldOne = opened.find((p) => p.feast_calendar === "old");
    const newOne = opened.find((p) => p.feast_calendar !== "old");
    expect(newOne?.title).toBe(expectedTitle("2026-12-05", "new"));
    expect(oldOne?.title).toBe(expectedTitle("2026-12-05", "old"));
    expect(oldOne?.title).not.toBe(newOne?.title);
    // The New Calendar's is written as it always was: the column's default names it.
    expect(newOne).not.toHaveProperty("feast_calendar");
    for (const p of opened) expect(p.pinned_at).toBeTruthy();
    expect(t.community_posts.find((p) => p.id === P_PAST)?.pinned_at).toBeNull();
  });

  it("opens the New Calendar's alone, as before, while the database has no column for the other", async () => {
    const t = tablesWith([]);
    // Read 1 asks whether today has a thread; read 2 asks for the Old Calendar's, naming the column.
    state.admin = cappedApi(t, {}, { fail: (({ table, n }: { table: string; n: number }) => (table === "community_posts" && n === 2 ? COLUMN_ABSENT : null)) as never }).client;
    const { ensureFeastThread } = await import("@/lib/community/feast");
    await ensureFeastThread(state.admin as SupabaseClient, new Date("2026-12-06T17:00:00Z"));
    const opened = t.community_posts.filter((p) => p.feast_day === "2026-12-06");
    expect(opened).toHaveLength(1);
    expect(opened[0].title).toBe(expectedTitle("2026-12-06", "new"));
  });
});
