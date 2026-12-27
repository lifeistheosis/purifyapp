import { beforeEach, describe, expect, it, vi } from "vitest";

import { DROPS } from "@/lib/drop/current";
import manifest from "@/data/library/new.json";
import baseline from "@/data/release/content-baseline.json";
import roadmap from "@/data/release/roadmap.json";
import type { NextUpdate } from "@/lib/admin/strategy";

// The counter's route (app/api/admin/next-update): his alone, in the admin (his word, 2026-12-09).

const admin = vi.hoisted(() => ({ user: null as { email: string } | null }));
vi.mock("@/lib/admin/access", () => ({ getAdminUser: async () => admin.user }));

const { GET } = await import("@/app/api/admin/next-update/route");

describe("the next update's counter", () => {
  beforeEach(() => {
    admin.user = null;
  });

  it("answers no one but an admin", async () => {
    expect((await GET()).status).toBe(403);
  });

  it("counts the update after the last store build, by kind, with its parts", async () => {
    admin.user = { email: "owner@example.com" };
    const body = (await (await GET()).json()) as NextUpdate;
    expect(body.shipped).toBe(baseline.version);
    expect(body.version).toBe("2.1");
    expect(body.progress.map((p) => [p.kind, p.min, p.aim])).toEqual([
      ["saints", 10, 20],
      ["chants", 2, null],
      ["history", 2, null],
      ["prayers", 2, null],
    ]);
    for (const p of body.progress) expect(p.added).toBeGreaterThanOrEqual(0);
    expect(body.items.map((i) => i.name)).toEqual(roadmap.items.map((i) => i.name));
    // The drop's own day, once he has set one (node scripts/herald.mjs day).
    expect(body.day).toBe(DROPS["2.1"]?.day ?? null);
  });

  // Ten saints are on the website before 2.1's day and are not 2.1's (data/release/ahead.json): forty here beside the
  // note's thirty would be two counts of one update.
  it("counts what the note and the marks count", async () => {
    admin.user = { email: "owner@example.com" };
    const body = (await (await GET()).json()) as NextUpdate;
    if (body.version !== manifest.release) return;
    const added = Object.fromEntries(body.progress.map((p) => [p.kind, p.added]));
    expect([added.saints, added.chants, added.history]).toEqual([manifest.sections.saints.length, manifest.sections.chants.length, manifest.sections.history.length]);
  });
});
