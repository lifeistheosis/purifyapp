// Foundations' own folder (2.0): every question is one file in data/topics,
// read by lib/topics/topics.ts with no list kept by hand. This holds the
// folder's shape: each citation opens a real paragraph of the library, in
// its author's own words, and what is ours is marked for a priest.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { THEOLOGY_SUBJECTS } from "@/lib/theology/subjects";
import type { Topic } from "@/lib/topics/topics";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const DIR = path.join(ROOT, "data", "topics");
const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json"));
const DASH = String.fromCharCode(0x2014);
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Topic;
type Section = { n: number; voice?: string; paragraphs: unknown[] };
const sections = (saint: string, work: string) =>
  (JSON.parse(fs.readFileSync(path.join(ROOT, "data", "saints", saint, `${work}.json`), "utf8")) as { sections: Section[] }).sections;

describe("data/topics", () => {
  for (const f of files) {
    it(`${f}: named by its slug, with a definition and citations that open`, () => {
      const t = read(f);
      expect(`${t.slug}.json`).toBe(f);
      expect(t.title.trim().length).toBeGreaterThan(0);
      expect(t.definition.length).toBeGreaterThan(80);
      expect(t.citations.length).toBeGreaterThan(0);
      if (t.subject) expect(THEOLOGY_SUBJECTS.some((s) => s.id === t.subject), t.subject).toBe(true);
      for (const c of t.citations) {
        expect(["affirms", "refutes"]).toContain(c.stance);
        const s = sections(c.saintSlug, c.workSlug).find((x) => x.n === c.sectionN);
        expect(s, `${c.saintSlug}/${c.workSlug} s${c.sectionN}`).toBeTruthy();
        if (typeof c.paragraphIndex === "number") expect(c.paragraphIndex, `${c.workSlug} s${c.sectionN}`).toBeLessThan(s!.paragraphs.length);
      }
    });
  }

  it("marks every question written from 2.0 for a priest, files it under a subject, and points each citation at a paragraph in its author's voice", () => {
    for (const f of files) {
      const t = read(f);
      if ((t.curatedOn ?? "") < "2026-12-05") continue;
      expect(t.review?.status, f).toBe("awaiting-clergy-review");
      expect(t.subject, f).toBeTruthy();
      for (const c of t.citations) {
        expect(typeof c.paragraphIndex, `${f}: ${c.workSlug}`).toBe("number");
        const s = sections(c.saintSlug, c.workSlug).find((x) => x.n === c.sectionN)!;
        expect(s.voice ?? "", `${f}: ${c.workSlug} s${c.sectionN}`).not.toBe("editorial");
      }
      const ours = [t.title, t.definition, t.tradition ?? "", ...t.citations.map((c) => c.gloss ?? "")].join("\n");
      expect(ours.includes(DASH), f).toBe(false);
    }
  });
});
