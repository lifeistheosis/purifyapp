// The feed through its own route, after a quiet while: the last one at once and the new one behind
// it, and never a post that was taken down meanwhile (lib/community/feedMemo.ts, 2027-01-01).

import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { dropHeldFeeds } from "@/lib/community/feedMemo";
import { runModAction } from "@/lib/community/moderation";
import { setPinned } from "@/lib/community/pinning.server";
import { cappedApi } from "@/lib/supabase/__tests__/cappedApi";

type Row = Record<string, unknown>;

const state = vi.hoisted(() => ({ admin: null as unknown, held: null as Promise<void> | null }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => state.admin }));
vi.mock("@/lib/supabase/server", () => ({
  createClientFromRequest: async () => ({ auth: { getUser: async () => ({ data: { user: null }, error: null }) } }),
}));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => false, ipKey: () => "203.0.113.9" }));
vi.mock("@/lib/community/adminStanding", () => ({ requestStanding: async () => "reader", standingOf: async () => "reader" }));
// The database as slow as it is after a quiet while: what the list needs of its writers waits for `held`.
vi.mock("@/lib/community/authorStatus", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/community/authorStatus")>();
  return {
    ...real,
    authorsNow: async (...a: Parameters<typeof real.authorsNow>) => {
      await state.held;
      return real.authorsNow(...a);
    },
  };
});

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const WRITER = "99999999-9999-4999-8999-999999999999";
const MOD = { id: "88888888-8888-4888-8888-888888888888", name: "A moderator", email: null } as unknown as Parameters<typeof runModAction>[1];

const post = (id: string, title: string): Row => ({
  id,
  title,
  user_id: WRITER,
  kind: "discussion",
  body: "A word.",
  author_name: "A reader",
  status: "visible",
  group_id: null,
  reply_count: 0,
  like_count: 0,
  created_at: "2027-01-05T12:00:00.000Z",
  pinned_at: null,
  category: null,
  feast_day: null,
  feast_slug: null,
  feast_calendar: "new",
});

let posts: Row[];
const admin = () => state.admin as SupabaseClient;

/** The feed's titles, or "waits" when the answer hangs on the database. */
async function feed(say: (p: Row) => unknown = (p) => p.title): Promise<unknown> {
  const { GET } = await import("@/app/api/community/posts/route");
  const answer = GET(new Request("https://purifyapp.net/api/community/posts?feasts=both"))
    .then((res) => res.json() as Promise<{ posts: Row[] }>)
    .then((j) => j.posts.map(say));
  return Promise.race([answer, new Promise((ok) => setTimeout(() => ok("waits"), 250))]);
}
/** Lets what runs behind an answer come to its end. */
const settle = () => new Promise((ok) => setTimeout(ok, 50));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2027-01-05T17:00:00Z"));
  process.env.NEXT_PUBLIC_COMMUNITY_ENABLED = "1";
  state.held = null;
  posts = [post(A, "First"), post(B, "Second")];
  const empty = ["community_post_replies", "community_text_holds", "community_notifications", "community_blocks", "community_mutes", "community_reports", "community_mod_log", "prayer_campaign_group_members", "user_badges", "prayer_campaigns"];
  state.admin = cappedApi({ community_posts: posts, profiles: [], ...Object.fromEntries(empty.map((t) => [t, []])) }).client;
  dropHeldFeeds();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("the feed after a quiet while", () => {
  it("does not make the next reader wait for the database, and has the new one ready for the ask after", async () => {
    expect(await feed()).toEqual(["First", "Second"]);
    vi.setSystemTime(new Date("2027-01-05T17:20:00Z"));
    // Changed where the server is not told of it, and the database slow to answer.
    posts[0].title = "First, by another hand";
    let wake = () => {};
    state.held = new Promise((ok) => (wake = ok));
    expect(await feed()).toEqual(["First", "Second"]);
    wake();
    await settle();
    expect(await feed()).toEqual(["First, by another hand", "Second"]);
  });

  it("is without a post the moment a moderator takes it down", async () => {
    expect(await feed()).toEqual(["First", "Second"]);
    expect(await runModAction(admin(), MOD, "remove_post", A)).toEqual({ ok: true });
    expect(await feed()).toEqual(["Second"]);
  });

  it("does not bring it back from a read that had seen it", async () => {
    expect(await feed()).toEqual(["First", "Second"]);
    vi.setSystemTime(new Date("2027-01-05T17:20:00Z"));
    let wake = () => {};
    state.held = new Promise((ok) => (wake = ok));
    // Asked for now: the read behind this answer has the post in hand and waits.
    expect(await feed()).toEqual(["First", "Second"]);
    expect(await runModAction(admin(), MOD, "remove_post", A)).toEqual({ ok: true });
    wake();
    await settle();
    expect(await feed()).toEqual(["Second"]);
  });

  it("has a pin at once", async () => {
    const pinned = (p: Row) => Boolean(p.pinned_at);
    expect(await feed(pinned)).toEqual([false, false]);
    expect((await setPinned(admin(), B, true, "a moderator")).ok).toBe(true);
    expect(await feed(pinned)).toEqual([false, true]);
  });
});
