// Every life that is listed in lib/saints/lifeSources.ts (St. Xenia's for 1.9; January's seven with N52, "biography updated
// (if needed)"), held to what the page promises under it: each paragraph names the books its facts are read from.
//
// What a reader would notice if this broke: a life with nothing to say where it comes from, or a list of books under it that
// belongs to another paragraph, because one was added above and the rows did not move with it.

import fs from "node:fs";

import { describe, expect, it } from "vitest";

import { LIFE_QUOTES } from "../lifeQuotes";
import { LIFE_SOURCE_BOOKS, LIFE_SOURCES, type LifeSourceKey, lifeSourcesOf } from "../lifeSources";
import { SAINTS } from "../saints";

const EM_DASH = String.fromCharCode(0x2014);
const listed = Object.keys(LIFE_SOURCES);
const saintOf = (slug: string) => SAINTS.find((s) => s.slug === slug)!;

describe("a life of ours that names its books", () => {
  it("is on its saint's page, with a row of books for each paragraph", () => {
    expect(listed.length).toBeGreaterThanOrEqual(8);
    for (const slug of listed) {
      const saint = saintOf(slug);
      expect(saint, slug).toBeDefined();
      expect(saint.life.length, slug).toBeGreaterThan(0);
      expect(LIFE_SOURCES[slug], `${slug}: a row of books for each paragraph`).toHaveLength(saint.life.length);
      LIFE_SOURCES[slug].forEach((row, i) => {
        expect(row.length, `${slug}, paragraph ${i + 1} names no book`).toBeGreaterThan(0);
        for (const key of row) expect(LIFE_SOURCE_BOOKS[key], `${slug}, paragraph ${i + 1}: ${key}`).toBeDefined();
      });
      // The line "Source" under the entry is for a page that tells no life of ours (lib/saints/month.ts).
      expect(saint.entrySource, slug).toBeUndefined();
      expect([saint.shortBio, ...saint.life].join("\n"), slug).not.toContain(EM_DASH);
    }
  });

  it("lists them under the life in the order it first leans on them, each named in full, and none that no life uses", () => {
    for (const [key, book] of Object.entries(LIFE_SOURCE_BOOKS)) {
      expect(book.name.trim().length, key).toBeGreaterThan(10);
      expect(book.at, key).toMatch(/^https:\/\//);
      expect(book.name, key).not.toContain(EM_DASH);
    }
    const used = new Set(Object.values(LIFE_SOURCES).flat(2));
    expect(Object.keys(LIFE_SOURCE_BOOKS).filter((k) => !used.has(k as LifeSourceKey))).toEqual([]);
    for (const slug of listed) expect(lifeSourcesOf(slug), slug).toEqual([...new Set(LIFE_SOURCES[slug].flat())].map((k) => LIFE_SOURCE_BOOKS[k].name));
    expect(lifeSourcesOf("john-cassian")).toEqual([]);
    const page = fs.readFileSync("components/saints/SaintLife.tsx", "utf8");
    expect(page).toContain("lifeSourcesOf(saint.slug)");
    expect(page).toContain('<T k="study.history.sources" />');
  });

  it("quotes only what a free text carries: whatever stands in quotation marks has its place beside it", () => {
    for (const slug of listed) {
      const places = (LIFE_QUOTES[slug] ?? []).map((q) => q.words);
      const quoted = [...saintOf(slug).life.join("\n").matchAll(/“([^”]+)”/g)].map((m) => m[1]);
      expect(quoted.filter((words) => !places.includes(words)), slug).toEqual([]);
      for (const words of places) expect(saintOf(slug).life.join("\n"), slug).toContain(words);
    }
  });
});
