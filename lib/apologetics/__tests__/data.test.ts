// Apologetics' own folder (2.0): every answer is one file in data/apologetics,
// listed by lib/apologetics/topics.ts with no list kept by hand. This holds
// the folder's shape; quotes.test.ts holds every quotation to its words.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { APOLOGETICS_GROUP_LABEL, APOLOGETICS_GROUP_ORDER, APOLOGETICS_TOPICS, apologeticsByGroup } from "@/lib/apologetics/topics";

const DIR = path.resolve(__dirname, "..", "..", "..", "data", "apologetics");
const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json"));
const DASH = String.fromCharCode(0x2014);
type Answer = {
  slug: string;
  title: string;
  group: string;
  summary: string;
  order: number;
  curatedOn?: string;
  review?: { status: string };
  essay: { text?: string; items?: string[] }[];
  florilegium: { text: string; gloss?: string; source?: string; cite?: { kind: string } }[];
  related?: string[];
};
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Answer;

describe("data/apologetics", () => {
  it("lists every answer file on the page, under a group with a heading", () => {
    expect(new Set(APOLOGETICS_TOPICS.map((t) => `${t.slug}.json`))).toEqual(new Set(files));
    for (const g of APOLOGETICS_GROUP_ORDER) {
      expect(APOLOGETICS_GROUP_LABEL[g].en.trim().length, g).toBeGreaterThan(0);
      expect(apologeticsByGroup(g).length, `${g} has no answer`).toBeGreaterThan(0);
    }
  });

  for (const f of files) {
    it(`${f}: named by its slug, in a known group, its links real`, () => {
      const a = read(f);
      expect(`${a.slug}.json`).toBe(f);
      expect(APOLOGETICS_GROUP_ORDER as string[]).toContain(a.group);
      expect(typeof a.order).toBe("number");
      for (const r of a.related ?? []) expect(files.includes(`${r}.json`), r).toBe(true);
    });
  }

  it("marks every answer written from 2.0 for a priest, gives each quotation the page it was read on, and shows no em dash in our words", () => {
    for (const f of files) {
      const a = read(f);
      if ((a.curatedOn ?? "") < "2026-12-05") continue;
      expect(a.review?.status, f).toBe("awaiting-clergy-review");
      for (const q of a.florilegium) expect(q.source ?? "", f).toMatch(/^https:\/\//);
      const ours = [a.title, a.summary, ...a.essay.flatMap((b) => [b.text ?? "", ...(b.items ?? [])]), ...a.florilegium.map((q) => q.gloss ?? "")].join("\n");
      expect(ours.includes(DASH), f).toBe(false);
    }
  });
});
