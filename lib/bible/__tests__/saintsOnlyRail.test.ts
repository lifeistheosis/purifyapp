// Only saints the Orthodox Church venerates speak in the Bible's commentary
// (the rule of 2026-11-17; his word of 2026-12-01, "for eastern orthodox
// canonical saints"). The Golden Chain on Luke and John was ingested without
// the rule's list and brought 837 notes of Origen, Alcuin, Eusebius and the
// Gloss back into the rail; nothing read the shipped notes against the list.
// This does, so no ingest can do it again. Each case fails on the data and
// the scripts before the mend.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { inRail, VENERATED } from "../commentaryVoices";

const ROOT = process.cwd();
const DIR = path.join(ROOT, "data/bible/commentary");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");

type Note = { author: string };

function voices(): Map<string, string[]> {
  const where = new Map<string, string[]>();
  for (const book of fs.readdirSync(DIR)) {
    const dir = path.join(DIR, book);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith(".json")) continue;
      const doc = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as Record<string, Note[]>;
      for (const [verse, notes] of Object.entries(doc)) {
        for (const n of notes) {
          const at = `${book} ${file.replace(".json", "")}:${verse}`;
          where.set(n.author, [...(where.get(n.author) ?? []), at]);
        }
      }
    }
  }
  return where;
}

describe("the commentary's voices", () => {
  const all = voices();

  it("are saints the Orthodox Church venerates, every one", () => {
    const outside = [...all.entries()].filter(([author]) => !inRail(author)).map(([author, at]) => `${author} (${at.length}: ${at.slice(0, 3).join(", ")})`);
    expect(outside).toEqual([]);
  });

  it("keep the saints of the calendar the Golden Chain quotes on Luke and John", () => {
    for (const saint of ["St. Isidore of Pelusium", "St. Epiphanius of Salamis", "St. Dionysius of Alexandria"]) {
      expect(VENERATED.has(saint)).toBe(true);
      expect(all.has(saint)).toBe(true);
    }
    // Named as his own page names him (lib/saints/nameIndex.generated.ts).
    expect(all.has("St. Epiphanius of Cyprus")).toBe(false);
  });

  it("are one list, read by every hand that writes the rail", () => {
    expect(read("scripts/apply-eo-saints-only.mjs")).toMatch(/import\("\.\.\/lib\/bible\/commentaryVoices\.ts"\)/);
    expect(read("scripts/audit-author-veneration.mjs")).toMatch(/import\("\.\.\/lib\/bible\/commentaryVoices\.ts"\)/);
    const catena = read("scripts/ingest-catena-aurea.mjs");
    expect(catena).toMatch(/import\("\.\.\/lib\/bible\/commentaryVoices\.ts"\)/);
    expect(catena).toMatch(/skipping = Boolean\(vol\.skipAuthors\?\.includes\(mapped\)\) \|\| !inRail\(mapped\);/);
  });
});
