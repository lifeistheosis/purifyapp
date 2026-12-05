// The heresies' own folder (2.0): every heresy is one file in data/heresies,
// read by lib/heresies/load.ts, and adding one is adding a file. This holds
// the folder's shape; heresies.test.ts holds its links, conciliar.test.ts the
// councils' words letter for letter.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { HERESIES } from "@/lib/heresies/heresies";
import { allHeresyFiles, centuryOf, heresyFileSchema } from "@/lib/heresies/load";
import { THEOLOGY_SUBJECTS } from "@/lib/theology/subjects";

const DIR = path.resolve(__dirname, "..", "..", "..", "data", "heresies");
const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json"));
const DASH = String.fromCharCode(0x2014);

describe("data/heresies", () => {
  it("holds every heresy the archive shows, and nothing else", () => {
    expect(files.length).toBe(HERESIES.length);
    expect(new Set(HERESIES.map((h) => `${h.slug}.json`))).toEqual(new Set(files));
  });

  for (const file of files) {
    it(`${file}: fits the shape, named by its slug`, () => {
      const raw = JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8")) as { slug: string };
      const parsed = heresyFileSchema.safeParse(raw);
      expect(parsed.success, parsed.success ? "" : JSON.stringify(parsed.error.issues[0])).toBe(true);
      expect(`${raw.slug}.json`).toBe(file);
    });
  }

  it("orders the archive by century, then by each file's order", () => {
    const all = allHeresyFiles();
    for (let i = 1; i < all.length; i++) {
      const a = all[i - 1];
      const b = all[i];
      expect(centuryOf(a.era) < centuryOf(b.era) || (centuryOf(a.era) === centuryOf(b.era) && a.order <= b.order), `${a.slug} before ${b.slug}`).toBe(true);
    }
  });

  it("marks our words for a priest on every entry curated from 1.8 on, and nowhere shows an em dash", () => {
    for (const h of allHeresyFiles()) {
      if ((h.curatedOn ?? "") >= "2026-10-21") expect(h.review?.status, h.slug).toBe("awaiting-clergy-review");
      const shown = [h.name, h.era, h.heresiarch, h.shortBio, h.definition, h.response, ...(h.alsoCalled ?? []), ...h.refutedBy.map((c) => c.gloss ?? ""), ...h.condemnations.map((c) => c.label)].join("\n");
      expect(shown.includes(DASH), h.slug).toBe(false);
    }
  });

  it("files a new heresy under a subject on Theology's map, or the 1.8 map lists it", () => {
    const listed = new Set(THEOLOGY_SUBJECTS.flatMap((s) => s.heresies));
    for (const h of allHeresyFiles()) expect(listed.has(h.slug) || Boolean(h.subject), h.slug).toBe(true);
  });
});
