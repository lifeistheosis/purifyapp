// The day each page last changed, as the sitemap tells Google (2026-12-24, lib/seo/pageWords.server.ts). Until then every
// page was given the moment of the last deploy, 2,501 pages "changed" at once, and Google, which uses these dates only
// where they hold, learned nothing from them: pages rewritten for 2.0 were still known to it as they stood in July.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import PAGE_DATES from "@/data/seo/page-dates.json";
import { pageDates, pagesWithWords, printOf } from "@/lib/seo/pageWords.server";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const today = new Date().toISOString().slice(0, 10);

describe("a page's day", () => {
  const [page] = pagesWithWords();

  it("is kept while its words are the same, and is today's when they are not", () => {
    expect(pageDates("2027-01-05", { [page.path]: [printOf(page.words), "2026-11-11"] }).get(page.path)).toBe("2026-11-11");
    expect(pageDates("2027-01-05", { [page.path]: ["other words!", "2026-11-11"] }).get(page.path)).toBe("2027-01-05");
    expect(pageDates("2027-01-05", {}).get(page.path)).toBe("2027-01-05");
  });

  it("is kept in the file with a print of the words, and is never a day to come", () => {
    const rows = Object.entries(PAGE_DATES.pages);
    expect(rows.length).toBeGreaterThan(700);
    expect(rows.filter(([, [print, day]]) => !/^[0-9a-f]{12}$/.test(print) || !DAY.test(day) || day > today)).toEqual([]);
  });
});

describe("the sitemap's dates", async () => {
  const entries = await sitemap();
  const dated = new Map(entries.map((e) => [new URL(e.url).pathname, e.lastModified]));

  it("are each page's own, over many days, and never the moment of the deploy", () => {
    const days = [...dated.values()].filter(Boolean) as string[];
    expect(days.filter((d) => !DAY.test(d))).toEqual([]);
    expect(days.length).toBeGreaterThan(700);
    expect(new Set(days).size).toBeGreaterThan(20);
    for (const { path: at } of pagesWithWords()) expect(dated.get(at), at).toMatch(DAY);
  });

  it("are left out where there is none to tell: a list, a screen of the day, a chapter of the Bible", () => {
    for (const at of ["/", "/calendar", "/saints", "/bible/john/3", "/pricing"]) {
      expect(dated.has(at), at).toBe(true);
      expect(dated.get(at), at).toBeUndefined();
    }
  });

  it("are asked for by a push to the website", () => {
    const guard = read("scripts/push-guard.mjs");
    expect(guard).toContain("if (!datesStand(updates, root)) return 1;");
    expect(guard).toMatch(/function datesStand[\s\S]*page-dates\.mjs[\s\S]*MAIN_REF[\s\S]*"--check"/);
  });
});
