import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * What sounds on a phone and what the bell alone keeps (lib/community/push.ts,
 * BELL_ONLY). Every notice is written to the bell; a like, a share and a new
 * follower stop there.
 */

const state = vi.hoisted(() => ({ written: [] as { kind: string }[], pushed: [] as { kind: string }[] }));

// After the response, as on the server: here at once.
vi.mock("next/server", () => ({ after: (fn: () => unknown) => void fn() }));
vi.mock("../push", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../push")>()),
  sendCommunityPushes: async (_admin: unknown, rows: { kind: string }[]) => void state.pushed.push(...rows),
}));

import { insertNotifications, type NotificationKind, type NotificationRow } from "../notify";

const admin = {
  from: (table: string) => ({
    insert: async (rows: { kind: string }[]) => {
      expect(table).toBe("community_notifications");
      state.written.push(...rows);
      return { error: null };
    },
  }),
} as never;

const notice = (kind: NotificationKind): NotificationRow => ({ user_id: "u1", kind, post_id: "p1", actor_name: "Maria", actor_handle: "maria.p" });
const EVERY: NotificationKind[] = ["reply", "mention", "follow", "name_day", "prayed", "gift", "question", "answer", "approved", "tagged", "like", "share"];

beforeEach(() => {
  state.written = [];
  state.pushed = [];
});

describe("insertNotifications", () => {
  it("writes every notice to the bell, and sounds for what someone said or gave, never for a follower, a like or a share", async () => {
    await insertNotifications(admin, EVERY.map(notice));
    expect(state.written.map((r) => r.kind)).toEqual(EVERY);
    expect(state.pushed.map((r) => r.kind)).toEqual(EVERY.filter((k) => !["follow", "like", "share"].includes(k)));
  });

  it("sends nothing when a new follower is all there is", async () => {
    await insertNotifications(admin, [notice("follow")]);
    expect(state.written).toHaveLength(1);
    expect(state.pushed).toEqual([]);
  });
});
