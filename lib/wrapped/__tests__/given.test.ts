import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { givenIn } from "../given";

/** Each question is kept as it was asked, and answered by its table. */
function database(answers: Record<string, { count: number | null; error?: unknown }>) {
  const asked: Record<string, string[]> = {};
  const admin = {
    from: (table: string) => {
      const said = (asked[table] = [] as string[]);
      const q: Record<string, unknown> = {};
      for (const name of ["select", "eq", "gte", "lt"]) q[name] = (...args: unknown[]) => (said.push([name, ...args.map((a) => JSON.stringify(a))].join(" ")), q);
      q.then = (done: (v: unknown) => unknown) => Promise.resolve({ error: null, ...answers[table] }).then(done);
      return q;
    },
  };
  return { admin: admin as never, asked };
}

describe("what a reader gave others in 2026", () => {
  it("is three numbers of that year and of that reader alone, with no row read", async () => {
    const { admin, asked } = database({ community_responses: { count: 12 }, community_posts: { count: 3 }, community_post_replies: { count: 4 }, name_day_greetings: { count: 2 } });
    expect(await givenIn(admin, "u1")).toEqual({ amens: 12, words: 7, greetings: 2 });
    for (const [table, said] of Object.entries(asked)) {
      expect(said[0]).toContain('{"count":"exact","head":true}');
      expect(said).toContain(table === "name_day_greetings" ? 'eq "sender_id" "u1"' : 'eq "user_id" "u1"');
      if (table === "name_day_greetings") expect(said).toContain('eq "year" 2026');
      else expect(said).toEqual(expect.arrayContaining(['gte "created_at" "2026-01-01T00:00:00Z"', 'lt "created_at" "2027-01-01T00:00:00Z"']));
    }
    expect(asked.community_posts).toContain('eq "status" "visible"');
    expect(asked.community_responses).toContain('eq "kind" "amen"');
  });

  it("counts nothing where a table does not answer", async () => {
    const { admin } = database({ community_responses: { count: null, error: { message: "gone" } }, community_posts: { count: 1 }, community_post_replies: { count: null }, name_day_greetings: { count: null, error: { message: "gone" } } });
    expect(await givenIn(admin, "u1")).toEqual({ amens: 0, words: 1, greetings: 0 });
  });
});
