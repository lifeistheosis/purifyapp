import "server-only";

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { liveChants } from "@/lib/chants/registry.server";
import { COUNCILS } from "@/lib/councils/councils";
import { publishedEvents } from "@/lib/history/events";
import { SAINTS } from "@/lib/saints/saints";
import { studyPaths } from "@/lib/theology/studyPaths";

import PAGE_DATES from "@/data/seo/page-dates.json";

/**
 * When each page's words last changed, for the sitemap (2026-12-24).
 *
 * WHY. The sitemap gave every one of its 2,501 pages the moment of the last deploy, so each deploy told Google that the
 * whole site had changed. Google uses these dates only where they are "consistently and verifiably" true, so ours told it
 * nothing, and pages rewritten for 2.0 were still known to it as they stood in July (docs/plans/v2.1/search-console.md).
 *
 * HOW. A page made of words of its own (a saint, a work, a council, a document, an event, an entry of Theology, a chant)
 * has a print of those words, and data/seo/page-dates.json keeps each page's print with the day it was new. The same
 * print, the same day; another, or a page the file does not know yet, and the page changed with this deploy, so it is
 * today's. `node scripts/page-dates.mjs` writes the file again before a website round. A page with no words of its own
 * to print (a list, a screen drawn from the reader's day, a chapter of the Bible, which has not changed in a long time)
 * is given no date at all: none is better than one that is not true.
 */
export type PageWords = { path: string; words: string };

const file = (...at: string[]): string | null => {
  try {
    return fs.readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "data", ...at), "utf8");
  } catch {
    return null;
  }
};

/** Every page with words of its own, and those words. */
export function pagesWithWords(): PageWords[] {
  const pages: PageWords[] = [];
  const add = (at: string, words: string | null) => {
    if (words) pages.push({ path: at, words });
  };
  for (const s of SAINTS) {
    add(`/saints/${s.slug}`, JSON.stringify(s));
    for (const w of s.works) add(`/saints/${s.slug}/${w.slug}`, file("saints", s.slug, `${w.slug}.json`));
  }
  for (const c of COUNCILS) {
    add(`/councils/${c.slug}`, JSON.stringify(c));
    for (const d of c.documents) if (!d.href) add(`/councils/${c.slug}/${d.slug}`, file("councils", c.slug, `${d.slug}.json`));
  }
  for (const e of publishedEvents()) add(`/history/${e.slug}`, `${JSON.stringify(e)}${file("history", `${e.slug}.json`) ?? ""}`);
  for (const at of studyPaths()) {
    const [, section, entry] = at.split("/");
    if (entry) add(at, file(section, `${entry}.json`));
  }
  for (const c of liveChants()) add(`/chants/${c.slug}`, JSON.stringify(c));
  return pages;
}

/** A page's words in twelve letters: the same words, the same twelve. */
export const printOf = (words: string): string => createHash("sha256").update(words).digest("hex").slice(0, 12);

/** The day each such page's words were new, as a sitemap gives it; `today` for one changed since the file was written. */
export function pageDates(today: string, kept: Record<string, string[]> = PAGE_DATES.pages): Map<string, string> {
  return new Map(
    pagesWithWords().map(({ path: at, words }) => {
      const [print, day] = kept[at] ?? [];
      return [at, print === printOf(words) && day ? day : today];
    }),
  );
}
