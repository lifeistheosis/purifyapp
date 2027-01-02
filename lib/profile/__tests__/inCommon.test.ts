import { beforeEach, describe, expect, it, vi } from "vitest";

/** The people a viewer and a profile both follow stand on the profile's page, and on no private one. The route answers so too. */

const state = vi.hoisted(() => ({ isPrivate: false }));
const VIEWER = "11111111-1111-4111-8111-111111111111", MARIA = "22222222-2222-4222-8222-222222222222", ANNA = "33333333-3333-4333-8333-333333333333";

type Row = Record<string, unknown>;
const tables = (): Record<string, Row[]> => ({
  profiles: [
    { id: MARIA, handle: "maria", display_name: "Maria", patron_saint: null, profile_private: state.isPrivate },
    { id: ANNA, handle: "anna", display_name: "Anna", avatar_url: null },
  ],
  community_follows: [VIEWER, MARIA].map((follower_id) => ({ follower_id, followee_id: ANNA })),
});

vi.mock("@/lib/community/flags", () => ({ communityEnabled: () => true }));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => false, ipKey: () => "test" }));
vi.mock("@/lib/supabase/server", () => ({ createClientFromRequest: async () => ({ auth: { getUser: async () => ({ data: { user: { id: VIEWER } } }) } }) }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      const asked: [string, unknown[]][] = [];
      const rows = () => (tables()[table] ?? []).filter((r) => asked.every(([col, values]) => values.includes(r[col])));
      const q: Record<string, unknown> = {};
      for (const m of ["select", "is", "order", "limit"]) q[m] = () => q;
      q.eq = (col: string, v: unknown) => (asked.push([col, [v]]), q);
      q.in = (col: string, vs: unknown[]) => (asked.push([col, vs]), q);
      q.maybeSingle = async () => ({ data: rows()[0] ?? null, error: null });
      q.then = (ok: (v: unknown) => unknown, bad: (e: unknown) => unknown) => Promise.resolve({ data: rows(), error: null }).then(ok, bad);
      return q;
    },
    auth: { admin: { getUserById: async (id: string) => ({ data: { user: { id, user_metadata: { display_name: id === ANNA ? "Anna" : "Maria" } } } }) } },
  }),
}));

import { GET } from "@/app/api/community/relation/route";

const inCommon = async () =>
  ((await (await GET(new Request("https://purifyapp.net/api/community/relation?h=maria"))).json()) as { relation: { mutuals: { handle: string }[] } }).relation.mutuals.map((m) => m.handle);

describe("the people in common", () => {
  beforeEach(() => void (state.isPrivate = false));

  it("are told of a profile that shows them", async () => {
    expect(await inCommon()).toEqual(["anna"]);
  });

  it("are not told of a private one, as its page does not", async () => {
    state.isPrivate = true;
    expect(await inCommon()).toEqual([]);
  });
});
