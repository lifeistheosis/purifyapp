import fs from "node:fs";
import path from "node:path";

import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { MOD_ACTIONS } from "../moderation";
import { MAX_PINNED } from "../pinning";
import { setPinned } from "../pinning.server";

/**
 * Pin and Unpin, for moderators and owners (his word, 2026-12-08: "add a pin
 * button for me (ensure only moderators and owners can have this)"). The rules
 * live once in lib/community/pinning.server.ts, for the team's console and the
 * moderators' menu alike; these hold them, and hold that a reader is never
 * shown the button nor let through the door.
 */

type Row = { id: string; status: string; pinned_at: string | null; pinned_by: string | null; feast_day: string | null };

/** Just enough of the client for setPinned: a count of other pins, and an update. */
function fakeDb(rows: Row[]) {
  const updates: { id: string; values: Partial<Row> }[] = [];
  const client = {
    from(table: string) {
      expect(table).toBe("community_posts");
      return {
        select(_cols: string, opts?: { count?: string; head?: boolean }) {
          expect(opts).toEqual({ count: "exact", head: true });
          let list = rows.filter((r) => r.pinned_at !== null);
          const q = {
            not: () => q,
            neq: (_c: string, id: string) => {
              list = list.filter((r) => r.id !== id);
              return q;
            },
            is: (_c: string, v: null) => {
              list = list.filter((r) => r.feast_day === v);
              return q;
            },
            then: (resolve: (v: { count: number; error: null }) => void) => resolve({ count: list.length, error: null }),
          };
          return q;
        },
        update(values: Partial<Row>) {
          const where: Record<string, string> = {};
          const done = () => {
            const hit = rows.filter((r) => Object.entries(where).every(([k, v]) => (r as Record<string, unknown>)[k] === v));
            for (const r of hit) {
              Object.assign(r, values);
              updates.push({ id: r.id, values });
            }
            return hit;
          };
          const q = {
            eq: (c: string, v: string) => {
              where[c] = v;
              return q;
            },
            select: () => Promise.resolve({ data: done().map((r) => ({ id: r.id })), error: null }),
            then: (resolve: (v: { error: null }) => void) => {
              done();
              resolve({ error: null });
            },
          };
          return q;
        },
      };
    },
  };
  return { db: client as unknown as SupabaseClient, rows, updates };
}

const row = (id: string, over: Partial<Row> = {}): Row => ({ id, status: "visible", pinned_at: null, pinned_by: null, feast_day: null, ...over });

describe("setPinned, the one rule for pins", () => {
  it("pins a visible post and keeps who decided", async () => {
    const { db, rows } = fakeDb([row("p1")]);
    expect(await setPinned(db, "p1", true, "mod@example.org", "2026-12-08T10:00:00Z")).toEqual({ ok: true });
    expect(rows[0]).toMatchObject({ pinned_at: "2026-12-08T10:00:00Z", pinned_by: "mod@example.org" });
  });

  it(`refuses a pin past ${MAX_PINNED}, and says so with a code the menu can word`, async () => {
    const others = Array.from({ length: MAX_PINNED }, (_, i) => row(`o${i}`, { pinned_at: "2026-12-01T00:00:00Z", pinned_by: "x" }));
    const { db, rows } = fakeDb([...others, row("p1")]);
    const res = await setPinned(db, "p1", true, "mod@example.org");
    expect(res).toMatchObject({ ok: false, status: 409, code: "pins_full" });
    expect(rows.at(-1)?.pinned_at).toBeNull();
  });

  it("does not count the day's feast thread, which pins itself", async () => {
    const others = Array.from({ length: MAX_PINNED - 1 }, (_, i) => row(`o${i}`, { pinned_at: "2026-12-01T00:00:00Z" }));
    const feast = row("feast", { pinned_at: "2026-12-08T00:00:00Z", feast_day: "2026-12-08" });
    const { db } = fakeDb([...others, feast, row("p1")]);
    expect(await setPinned(db, "p1", true, "mod@example.org")).toEqual({ ok: true });
  });

  it("will not put a removed post at the top", async () => {
    const { db, rows } = fakeDb([row("p1", { status: "removed" })]);
    expect(await setPinned(db, "p1", true, "mod@example.org")).toMatchObject({ ok: false, status: 404, code: "gone" });
    expect(rows[0].pinned_at).toBeNull();
  });

  it("unpins by clearing both the time and who pinned it", async () => {
    const { db, rows } = fakeDb([row("p1", { pinned_at: "2026-12-01T00:00:00Z", pinned_by: "owner@example.org" })]);
    expect(await setPinned(db, "p1", false, "mod@example.org")).toEqual({ ok: true });
    expect(rows[0]).toMatchObject({ pinned_at: null, pinned_by: null });
  });
});

describe("only moderators and owners", () => {
  const read = (p: string) => fs.readFileSync(path.resolve(__dirname, "../../..", p), "utf8");

  it("is a moderation action, so only a moderator's request reaches it", () => {
    expect(MOD_ACTIONS).toContain("pin_post");
    expect(MOD_ACTIONS).toContain("unpin_post");
    const route = read("app/api/community/moderation/route.ts");
    // The door: the moderator check comes before any action runs.
    const post = route.slice(route.indexOf("async function handlePOST"));
    expect(post.indexOf("await moderator(req)")).toBeGreaterThan(-1);
    expect(post.indexOf("await moderator(req)")).toBeLessThan(post.indexOf("runModAction("));
  });

  it("is in the menu for staff alone, never for the feast thread", () => {
    const menu = read("components/community/feed/doings.tsx").split("export function PostMenu(")[1];
    const at = menu.indexOf('"community.unpin"');
    expect(at).toBeGreaterThan(-1);
    expect(menu.match(/"community\.(?:un)?pin"/g)).toHaveLength(2);
    // The `if` it stands in, and whose word `staff` is: the server's, by the screen's own standing.
    expect(menu.slice(menu.lastIndexOf("if (", at), at)).toContain('if (staff && post.category !== "feast")');
    expect(menu).toContain("useContext(StandingContext)");
    expect(read("components/community/CommunityClient.tsx")).toContain("staff: moderator");
    // And nobody pins what its writer took down: a placeholder has no menu at all.
    const gone = menu.indexOf("post.removed_by_author) return null;");
    expect(gone).toBeGreaterThan(-1);
    expect(gone).toBeLessThan(at);
  });

  it("is asked of the moderation route, not of any route a reader can use", () => {
    const client = read("lib/community/client.ts");
    const fn = client.slice(client.indexOf("export async function pinCommunityPost"));
    expect(fn.slice(0, 600)).toContain('"/api/community/moderation"');
  });
});
