import { beforeEach, describe, expect, it, vi } from "vitest";

import { fakeDb, type Answer, type Handlers } from "./fakeDb";

/**
 * /api/admin/stats?part=live, run for real with the session and the database stood in for (his word, 2026-12-14:
 * "do the faster refresh and merge the live lists"). Live and the Map view's Now ask it every five seconds for who is
 * here: it reads the live sessions and their pages and nothing else, where the whole read also ran seven more (five
 * counts and the saints' bumps twice). And it fails out loud: a read that fails answers 502, so the screen keeps what
 * it had and says it is not updated, where a 200 with no one in it read as an empty site.
 */

const state = vi.hoisted(() => ({
  admin: { email: "owner@example.com" } as { email: string } | null,
  db: null as unknown,
}));

vi.mock("@/lib/admin/access", () => ({ getAdminUser: async () => state.admin }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => state.db }));
vi.mock("@/lib/admin/pageNames", () => ({ pageNamer: async () => (path: string | null) => (path === "/" ? "The front page" : null) }));
vi.mock("@/lib/saints/saints", () => ({ getSaint: () => null }));

import { GET } from "@/app/api/admin/stats/route";

const recent = (secondsAgo: number) => new Date(Date.now() - secondsAgo * 1000).toISOString();
const reader = {
  session_id: "s1",
  city: "Chicago",
  region: "Illinois",
  country: "United States",
  country_code: "US",
  lat: 41.88,
  lng: -87.63,
  last_seen: recent(10),
  first_seen: recent(600),
  referrer: null,
  user_agent: null,
};

function standIn(over: Partial<Record<"sessions" | "pages", Answer>> = {}) {
  const handlers: Handlers = {
    analytics_sessions: (call) => (call.head ? { count: 3 } : (over.sessions ?? { data: [reader] })),
    analytics_pageviews: (call) => (call.head ? { count: 9 } : (over.pages ?? { data: [{ session_id: "s1", path: "/", ts: recent(20) }] })),
  };
  const db = fakeDb(handlers);
  state.db = db;
  return db;
}

const ask = (query = "?part=live") => GET(new Request(`https://purifyapp.net/api/admin/stats${query}`));

beforeEach(() => {
  state.admin = { email: "owner@example.com" };
});

describe("/api/admin/stats?part=live", () => {
  it("answers no one but an admin", async () => {
    state.admin = null;
    standIn();
    expect((await ask()).status).toBe(403);
  });

  it("reads who is here and their pages, and nothing else", async () => {
    const db = standIn();
    const res = await ask();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const body = (await res.json()) as Record<string, unknown> & { sessions: { id: string; path: string; title: string }[] };
    expect(Object.keys(body).sort()).toEqual(["generatedAt", "liveCount", "sessions"]);
    expect(body.liveCount).toBe(1);
    expect(body.sessions[0]).toMatchObject({ id: "s1", path: "/", title: "The front page" });
    expect(db.calls.map((c) => c.table)).toEqual(["analytics_sessions", "analytics_pageviews"]);
  });

  it("reads one table when no one is here", async () => {
    const db = standIn({ sessions: { data: [] } });
    const body = (await (await ask()).json()) as { liveCount: number; sessions: unknown[] };
    expect(body).toMatchObject({ liveCount: 0, sessions: [] });
    expect(db.calls.map((c) => c.table)).toEqual(["analytics_sessions"]);
  });

  it("answers 502 when who is here could not be read, never an empty site", async () => {
    standIn({ sessions: { error: { message: "permission denied" } } });
    const res = await ask();
    expect(res.status).toBe(502);
    expect(await res.json()).not.toHaveProperty("sessions");
  });

  it("answers 502 when the pages they are on could not be read", async () => {
    standIn({ pages: { error: { message: "statement timeout" } } });
    const res = await ask();
    expect(res.status).toBe(502);
    expect(await res.json()).not.toHaveProperty("sessions");
  });
});

describe("/api/admin/stats, the whole read", () => {
  it("still counts the day for Overview and Home, as before", async () => {
    const db = standIn();
    const res = await ask("");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { liveCount: number; today: Record<string, number> };
    expect(body.liveCount).toBe(1);
    expect(body.today).toMatchObject({ visitors: 3, views: 9 });
    expect(db.calls.length).toBe(9);
  });

  it("keeps saying a failed live read as a dash, not a 502", async () => {
    standIn({ sessions: { error: { message: "permission denied" } } });
    const res = await ask("");
    expect(res.status).toBe(200);
    expect(((await res.json()) as { liveCount: number | null }).liveCount).toBeNull();
  });
});
