// Doctrine's own folder (2.0): every study is one file in data/theology,
// listed by lib/theology/topics.ts with no list kept by hand. This holds the
// folder's shape; quotes.test.ts holds every quotation to its words.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { THEOLOGY_SUBJECTS } from "@/lib/theology/subjects";
import { THEOLOGY_GROUPS, THEOLOGY_TOPICS } from "@/lib/theology/topics";

const DIR = path.resolve(__dirname, "..", "..", "..", "data", "theology");
const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json"));
const DASH = String.fromCharCode(0x2014);
type Study = {
  slug: string;
  title: string;
  group: string;
  summary: string;
  order: number;
  subject?: string;
  curatedOn?: string;
  review?: { status: string; drafted: string };
  essay: { kind: string; text?: string; items?: string[] }[];
  florilegium: { text: string; gloss?: string; source?: string; cite?: { kind: string } }[];
  related?: string[];
};
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Study;

describe("data/theology", () => {
  it("lists every study file in the hub, in each file's order", () => {
    expect(new Set(THEOLOGY_TOPICS.map((t) => `${t.slug}.json`))).toEqual(new Set(files));
    const orders = THEOLOGY_TOPICS.map((t) => read(`${t.slug}.json`).order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });

  for (const f of files) {
    it(`${f}: named by its slug, a known group and subject, its links real`, () => {
      const s = read(f);
      expect(`${s.slug}.json`).toBe(f);
      expect(THEOLOGY_GROUPS as readonly string[]).toContain(s.group);
      expect(typeof s.order).toBe("number");
      if (s.subject) expect(THEOLOGY_SUBJECTS.some((x) => x.id === s.subject), s.subject).toBe(true);
      for (const r of s.related ?? []) expect(files.includes(`${r}.json`), r).toBe(true);
      expect(s.essay.length).toBeGreaterThan(0);
    });
  }

  it("marks every study written from 2.0 for a priest, cites each of its quotations, and shows no em dash in our words", () => {
    for (const f of files) {
      const s = read(f);
      if ((s.curatedOn ?? "") < "2026-12-05") continue;
      expect(s.review?.status, f).toBe("awaiting-clergy-review");
      expect(s.subject, f).toBeTruthy();
      for (const q of s.florilegium) {
        // From the library, or (2.1, the canon of Scripture) from a work the app does not carry, named by
        // its edition and place and read word for word on its page at ccel.org.
        expect(["work", "text"], f).toContain(q.cite?.kind);
        expect(q.source ?? "", f).toMatch(/^https:\/\//);
      }
      const ours = [s.title, s.summary, ...s.essay.flatMap((b) => [b.text ?? "", ...(b.items ?? [])]), ...s.florilegium.map((q) => q.gloss ?? "")].join("\n");
      expect(ours.includes(DASH), f).toBe(false);
    }
  });
});
