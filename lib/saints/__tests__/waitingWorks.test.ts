// A work that waits for a priest's word (lib/saints/waitingWorks.ts): in a build for Ven's own phone alone. What would go wrong
// without this file: a reader opens a text nobody has answered for, or Ven opens the saint to show it to his priest and finds
// nothing there.

import fs from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { findQuote } from "@/lib/quotes/find";
import { allCards } from "@/lib/reading/cards";
import { SAINTS, type Saint } from "@/lib/saints/saints";
import { WAITING_WORKS } from "@/lib/saints/waitingWorks";
import { LIFE_QUOTES } from "@/lib/saints/lifeQuotes";

const keys = (saints: readonly Saint[]) => saints.flatMap((s) => s.works.map((w) => `${s.slug}/${w.slug}`));
const waiting = [...WAITING_WORKS].sort();
/** A line of the book itself: the first words of its first whole paragraph (a letter opens with a line of address, "Gregory to Leander, &c."). */
const firstWords = (key: string) =>
  (JSON.parse(fs.readFileSync(`data/saints/${key}.json`, "utf8")).sections[0].paragraphs as string[]).map((p) => p.split(" ")).find((w) => w.length >= 12)!.slice(0, 30).join(" ");

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("a work that waits for a priest's word", () => {
  it("is nowhere a reader looks: on no saint's page, not in the reading room, found by no line of it, and quoted in no life", () => {
    expect(keys(SAINTS).filter((k) => waiting.includes(k as (typeof waiting)[number]))).toEqual([]);
    expect(allCards(true).map((c) => c.key).filter((k) => waiting.includes(k as (typeof waiting)[number]))).toEqual([]);
    for (const key of waiting) expect(findQuote(firstWords(key)).filter((f) => f.cite.href.startsWith(`/saints/${key}`)), key).toEqual([]);
    const quoted = Object.values(LIFE_QUOTES).flat().flatMap((q) => (q.cite.kind === "work" ? [`${q.cite.saint}/${q.cite.work}`] : []));
    expect(quoted.filter((k) => waiting.includes(k as (typeof waiting)[number]))).toEqual([]);
  });

  it("is in the build for Ven's own phone, on its saint's page, in the reading room and found by its words, its text and its count with it", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_TEST_BUILD", "1");
    const his = keys((await import("@/lib/saints/saints")).SAINTS);
    const readers = keys(SAINTS);
    expect(his.filter((k) => !readers.includes(k)).sort()).toEqual(waiting);
    expect(readers.filter((k) => !his.includes(k))).toEqual([]);
    const room = (await import("@/lib/reading/cards")).allCards(true).map((c) => c.key);
    const readersRoom = allCards(true).map((c) => c.key);
    expect(room.filter((k) => !readersRoom.includes(k)).sort()).toEqual(waiting);
    const find = (await import("@/lib/quotes/find")).findQuote;
    for (const key of waiting) expect(find(firstWords(key))[0]?.cite.href, key).toMatch(new RegExp(`^/saints/${key}#`));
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
