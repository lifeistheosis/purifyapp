import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * GET /api/community/notifications and the notices about prayer campaigns
 * (phase 4, 2026-11-10).
 *
 * What would go wrong if this broke: an app built before them (1.8, still on
 * readers' phones) is handed a notice it draws as "replied to your post", and
 * a tap opens a campaign's thread, which Community does not show; or it lights
 * an unread dot for a row it cannot see. Or a new inbox gets an update notice
 * with no campaign to open.
 */

const READER = "11111111-1111-4111-8111-111111111111";
const THREAD_POST = "22222222-2222-4222-8222-222222222222";
const CAMPAIGN = "33333333-3333-4333-8333-333333333333";

const state = vi.hoisted(() => ({
  rows: [] as Record<string, unknown>[],
  listFilters: [] as string[],
  unreadFilters: [] as string[],
  adminAsked: [] as string[][],
}));

vi.mock("@/lib/community/flags", () => ({ communityEnabled: () => true }));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => false, ipKey: () => "ip" }));
vi.mock("@/lib/supabase/server", () => ({
  createClientFromRequest: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: READER } } }) },
    from: (name: string) => {
      expect(name).toBe("community_notifications");
      return {
        // As the database answers: the filters first, whichever the route chains, then the newest, then the limit.
        select: (_cols: string, opts?: { count?: string; head?: boolean }) => {
          const passes = (r: Record<string, unknown>, filters: string[]) =>
            filters.every((filter) => {
              const neq = /^(\w+)\.neq\.(\w+)$/.exec(filter);
              if (neq) return r[neq[1]] !== neq[2];
              const notIn = /^(\w+)\.not\.in\.\((.*)\)$/.exec(filter);
              if (notIn) return !notIn[2].split(",").includes(String(r[notIn[1]]));
              if (filter === "target_kind.is.null,target_kind.neq.campaign") return r.target_kind == null || r.target_kind !== "campaign";
              throw new Error(`a filter the mock does not know: ${filter}`);
            });
          const told = opts?.head ? state.unreadFilters : state.listFilters;
          const asked = (filters: string[]): Record<string, unknown> => {
            const also = (filter: string) => {
              told.push(filter);
              return asked([...filters, filter]);
            };
            const drawn = () => state.rows.filter((r) => passes(r, filters));
            return {
              neq: (col: string, val: string) => also(`${col}.neq.${val}`),
              or: (filter: string) => also(filter),
              not: (col: string, op: string, val: string) => also(`${col}.not.${op}.${val}`),
              order: () => ({
                limit: async (n: number) => ({ data: drawn().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, n), error: null }),
              }),
              then: (resolve: (v: unknown) => unknown) => Promise.resolve({ count: drawn().filter((r) => !r.read_at).length, error: null }).then(resolve),
            };
          };
          return opts?.head ? { is: () => asked([]) } : asked([]);
        },
      };
    },
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (name: string) => {
      expect(name).toBe("community_posts");
      return {
        select: () => ({
          in: async (_col: string, ids: string[]) => {
            state.adminAsked.push(ids);
            return { data: ids.map((id) => ({ id, campaign_id: id === THREAD_POST ? CAMPAIGN : null })), error: null };
          },
        }),
      };
    },
  }),
}));

import { GET } from "@/app/api/community/notifications/route";

const reply = { id: "n1", kind: "reply", post_id: "p1", reply_id: "r1", actor_name: "Anna", excerpt: "A reply", read_at: null, created_at: "2026-11-10T20:00:00Z", target_kind: null };
const update = { id: "n2", kind: "reply", post_id: THREAD_POST, reply_id: "u1", actor_name: "Purify", excerpt: null, read_at: null, created_at: "2026-11-10T21:00:00Z", target_kind: "campaign" };
const approved = { id: "n3", kind: "approved", post_id: null, reply_id: null, actor_name: "Purify", excerpt: "For my mother", read_at: null, created_at: "2026-11-10T22:00:00Z", target_kind: "campaign" };
const care = { id: "n4", kind: "care", post_id: null, reply_id: null, actor_name: "Purify", excerpt: null, read_at: null, created_at: "2026-11-10T23:00:00Z", target_kind: null };

const get = async (query: string) => {
  const res = await GET(new Request(`https://purifyapp.net/api/community/notifications${query}`));
  return (await res.json()) as { notifications: Record<string, unknown>[]; unread: number };
};

beforeEach(() => {
  state.rows = [care, approved, update, reply];
  state.listFilters = [];
  state.unreadFilters = [];
  state.adminAsked = [];
});

describe("the notices 1.9 added: a prayer campaign's and the care note", () => {
  it("are never handed to an inbox that does not ask for them, nor counted in its unread", async () => {
    const body = await get("");
    expect(body.notifications.map((n) => n.id)).toEqual(["n1"]);
    expect(body.unread).toBe(1);
    expect(state.unreadFilters).toEqual(["kind.neq.tagged", "kind.not.in.(like,share)", "kind.neq.care", "target_kind.is.null,target_kind.neq.campaign"]);
    expect(state.adminAsked).toEqual([]);
  });

  it("are not handed on the old name of the question either", async () => {
    const body = await get("?campaigns=1");
    expect(body.notifications.map((n) => n.id)).toEqual(["n1"]);
  });

  it("are handed to the inbox that asks, the update with its campaign, and counted", async () => {
    const body = await get("?inbox=2");
    expect(body.notifications.map((n) => n.id)).toEqual(["n4", "n3", "n2", "n1"]);
    expect(body.notifications.find((n) => n.id === "n2")?.campaign_id).toBe(CAMPAIGN);
    // The approval names no post, so it has no campaign to read; it opens Your campaigns.
    expect(body.notifications.find((n) => n.id === "n3")?.campaign_id).toBeNull();
    // Every other notice is untouched.
    expect(body.notifications.find((n) => n.id === "n1")).not.toHaveProperty("campaign_id");
    expect(body.unread).toBe(4);
    // A 1.9 or 2.0 inbox: only the notices 2.1 added are left out (below).
    expect(state.unreadFilters).toEqual(["kind.neq.tagged", "kind.not.in.(like,share)"]);
  });

  it("asks the service role only for the posts this reader's own notices name", async () => {
    await get("?inbox=2");
    expect(state.adminAsked).toEqual([[THREAD_POST]]);
  });
});

// 2.1, his word of 2026-12-11: a post he tags tells its author Purify took it into
// account (lib/community/notify.ts, notifyOfTag). The 1.9 and 2.0 apps would draw
// a "tagged" row as "replied to your post", so only an inbox asking with 3 gets one.
describe("the notice that Purify took a post into account (2.1)", () => {
  const tagged = { id: "n5", kind: "tagged", post_id: "p9", reply_id: null, actor_name: "Purify", excerpt: "Please add a saint", read_at: null, created_at: "2026-12-11T02:00:00Z", target_kind: null };
  beforeEach(() => {
    state.rows = [tagged, care, approved, update, reply];
  });

  it("is never handed to the 1.9 and 2.0 apps, nor counted in their unread", async () => {
    const body = await get("?inbox=2");
    expect(body.notifications.map((n) => n.id)).toEqual(["n4", "n3", "n2", "n1"]);
    expect(body.unread).toBe(4);
  });

  it("is never handed to an older app either", async () => {
    const body = await get("");
    expect(body.notifications.map((n) => n.id)).toEqual(["n1"]);
    expect(body.unread).toBe(1);
  });

  it("is handed to the inbox that asks with 3, and counted", async () => {
    const body = await get("?inbox=3");
    expect(body.notifications.map((n) => n.id)).toEqual(["n5", "n4", "n3", "n2", "n1"]);
    expect(body.unread).toBe(5);
    expect(state.unreadFilters).toEqual(["kind.not.in.(like,share)"]);
  });
});

// 2.1, the bell's revamp (his word of 2026-12-18: "When someone likes, shares, comments"): a like and a share. An
// app before it names a row it does not know "replied to your post" (build 113 said "Maria replied to your post" of
// a like), so only an inbox asking with 4 gets one.
describe("likes and shares (2.1, the bell's revamp)", () => {
  const like = { id: "n6", kind: "like", post_id: "p1", reply_id: null, actor_name: "Maria", excerpt: null, read_at: null, created_at: "2026-12-18T09:00:00Z", target_kind: null };
  const share = { id: "n7", kind: "share", post_id: "p1", reply_id: null, actor_name: "Sophia", excerpt: null, read_at: null, created_at: "2026-12-18T08:00:00Z", target_kind: null };
  beforeEach(() => {
    state.rows = [like, share, reply];
  });

  it("are never handed to an app that asks with 3 or less, nor counted in its unread", async () => {
    for (const q of ["", "?inbox=2", "?inbox=3"]) {
      state.unreadFilters = [];
      const body = await get(q);
      expect(body.notifications.map((n) => n.id), q).toEqual(["n1"]);
      expect(body.unread, q).toBe(1);
    }
  });

  it("are handed to the inbox that asks with 4, and counted", async () => {
    const body = await get("?inbox=4");
    expect(body.notifications.map((n) => n.id)).toEqual(["n6", "n7", "n1"]);
    expect(body.unread).toBe(3);
    expect(state.unreadFilters).toEqual([]);
  });
});

// Live from 2.1's website, for the apps already in readers' hands (docs/plans/v2.1/apps-routes.md, fault 2): the list
// took the newest fifty and then left out what the app cannot draw, while the count left it out of the whole table. A
// reader whose posts gather many likes was told of three notices, opened an empty bell, and the three were marked read.
describe("many likes on top of what an older app can draw", () => {
  const like = (n: number) => ({ id: `like-${n}`, kind: "like", post_id: "p1", reply_id: null, actor_name: "Maria", excerpt: null, read_at: null, created_at: `2026-12-20T10:${String(n).padStart(2, "0")}:00Z`, target_kind: null });
  const old = (n: number) => ({ ...reply, id: `reply-${n}`, created_at: `2026-12-19T10:0${n}:00Z` });
  const three = [old(3), old(2), old(1)];

  it.each([60, 48])("%i of them never hide the others: what the bell counts, it shows", async (likes) => {
    state.rows = [...Array.from({ length: likes }, (_, i) => like(i)), ...three];
    for (const q of ["", "?inbox=2", "?inbox=3"]) {
      const body = await get(q);
      expect(body.notifications.map((n) => n.id), q).toEqual(["reply-3", "reply-2", "reply-1"]);
      expect(body.unread, q).toBe(3);
    }
  });

  it("asks the list and the count the same question", async () => {
    for (const q of ["", "?inbox=2", "?inbox=3", "?inbox=4"]) {
      state.listFilters = [];
      state.unreadFilters = [];
      await get(q);
      expect(state.listFilters, q).toEqual(state.unreadFilters);
    }
  });

  it("still hands the newest fifty and no more", async () => {
    state.rows = Array.from({ length: 60 }, (_, i) => ({ ...reply, id: `r${i}`, created_at: `2026-12-20T11:${String(i).padStart(2, "0")}:00Z` }));
    const body = await get("?inbox=2");
    expect(body.notifications).toHaveLength(50);
    expect(body.notifications[0].id).toBe("r59");
    expect(body.unread).toBe(60);
  });
});
