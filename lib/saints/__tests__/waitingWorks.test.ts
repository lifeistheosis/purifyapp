// A work that waits for a priest's word (lib/saints/waitingWorks.ts): in a build for Ven's own phone alone. What would go wrong
// without this file: a reader opens a text nobody has answered for, or Ven opens the saint to show it to his priest and finds
// nothing there.

import fs from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { ENTRIES } from "@/lib/reading/entries";
import { SAINTS, type Saint } from "@/lib/saints/saints";
import { WAITING_WORKS } from "@/lib/saints/waitingWorks";
import { LIFE_QUOTES } from "@/lib/saints/lifeQuotes";

const keys = (saints: readonly Saint[]) => saints.flatMap((s) => s.works.map((w) => `${s.slug}/${w.slug}`));
const waiting = [...WAITING_WORKS].sort();

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("a work that waits for a priest's word", () => {
  it("is nowhere a reader looks: on no saint's page, not in the reading room, and quoted in no life", () => {
    expect(keys(SAINTS).filter((k) => waiting.includes(k as (typeof waiting)[number]))).toEqual([]);
    expect(Object.keys(ENTRIES).filter((k) => waiting.includes(k as (typeof waiting)[number]))).toEqual([]);
    const quoted = Object.values(LIFE_QUOTES).flat().flatMap((q) => (q.cite.kind === "work" ? [`${q.cite.saint}/${q.cite.work}`] : []));
    expect(quoted.filter((k) => waiting.includes(k as (typeof waiting)[number]))).toEqual([]);
  });

  it("is in the build for Ven's own phone, on its saint's page and in the reading room, its text and its count with it", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_TEST_BUILD", "1");
    const his = keys((await import("@/lib/saints/saints")).SAINTS);
    const readers = keys(SAINTS);
    expect(his.filter((k) => !readers.includes(k)).sort()).toEqual(waiting);
    expect(readers.filter((k) => !his.includes(k))).toEqual([]);
    const room = Object.keys((await import("@/lib/reading/entries")).ENTRIES);
    expect(room.filter((k) => !(k in ENTRIES)).sort()).toEqual(waiting);
    const stats = JSON.parse(fs.readFileSync("data/reading/stats.json", "utf8"));
    for (const key of waiting) {
      expect(fs.existsSync(`data/saints/${key}.json`), key).toBe(true);
      expect(stats[key]?.minutes, key).toBeGreaterThan(0);
    }
  });

  it("has its question to the priest written down", () => {
    const queue = fs.readFileSync("docs/editorial-standards.md", "utf8");
    for (const key of waiting) expect(queue, key).toContain(`\`data/saints/${key}.json\``);
  });
});
