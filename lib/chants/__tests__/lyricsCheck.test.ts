// The chants' words, one to one with the singing (2.0, the owner's word of
// 2026-11-29: "So ensure the words are 1-to-1. The lyrics are 1-to-1. for the
// chants", then "I'm saying just approve all. Don't worry about the permission
// slips. Approve all of them and just use it 1-to-1 and ship it through").
//
// Build 93 (2026-11-11) hid every line whose words no public-domain printing
// had as sung, or no speech model could confirm: 131 lines in seven versions,
// whose stretches then played with no words lit (his Psalm 117 Arabic report:
// "there a section between this transliteration that doesnt get read"). Now
// every line a recording sings is shown, in the words it sings, taken from a
// speech model's hearing of that line (Whisper large-v3) and settled line by
// line, never another printing's words laid over the singing; a line whose
// words a listener should settle says why (`unsure`), in the data alone.
//
// What a reader would notice if this broke: a stretch of singing with no line
// lit, or a line lit with words the singers do not sing. Each line's hearings
// and the words shown: docs/chants/lyrics-check.md, "Every line shown".

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { allChants, forPage } from "@/lib/chants/registry.server";
import { servedTiming, timingFile } from "@/lib/chants/timing.server";

const versions = allChants().flatMap((c) => c.variants.map((v, k) => ({ c, v, k, id: `${c.slug}/${v.id}` })));
const record = fs.readFileSync(path.join(process.cwd(), "docs/chants/lyrics-check.md"), "utf8");
const shownRecord = record.slice(record.indexOf("## Every line shown"));

/** The record's rows for one version: line number (from 1) to the words shown. */
function recordRows(id: string): Map<number, string> {
  const start = shownRecord.indexOf(`(\`${id}\`)`);
  if (start < 0) return new Map();
  const end = shownRecord.indexOf("\n### ", start + 1);
  const part = shownRecord.slice(start, end < 0 ? undefined : end);
  const rows = new Map<number, string>();
  for (const m of part.matchAll(/^\| (\d+) \| ([^|]+?) \|/gm)) rows.set(Number(m[1]), m[2].trim());
  return rows;
}

describe("the chants' words", () => {
  it("show every line each recording sings: none is hidden", () => {
    for (const { v, id } of versions) {
      expect(v.lines.flatMap((l, i) => (l.hidden ? [i] : [])), id).toEqual([]);
    }
  });

  it("are the words sung, never another printing's nearest wording laid over the singing", () => {
    for (const { v, id } of versions) {
      expect(v.lines.flatMap((l, i) => (l.nearest ? [i] : [])), id).toEqual([]);
    }
  });

  it("give the page and the timing the app is given every line, line for line, at its own time", () => {
    for (const { c, v, k, id } of versions) {
      const page = forPage(c).variants[k];
      expect(page.lines.map((l) => l.text), id).toEqual(v.lines.map((l) => l.text));
      for (const l of page.lines) expect("hidden" in l || "nearest" in l || "unsure" in l, id).toBe(false);
      if (!v.timing) continue;
      const file = `${v.id}.json`;
      const onDisk = timingFile(c.slug, file)!;
      const served = servedTiming(c.slug, file)!;
      expect(onDisk.lines).toHaveLength(v.lines.length);
      expect(served.lines.map((l) => l.text), id).toEqual(v.lines.map((l) => l.text));
      expect(served.lines.map((l) => l.at), id).toEqual(onDisk.lines.map((l) => l.at));
    }
  });

  it("are, line for line, the words the record says were heard and shown, for every line that played dark", () => {
    // 215 lines: the Paschal Canon's 137 (its 53 hymns, hidden, and the 84
    // lines sung between them that no line held: the refrain before each
    // troparion, the deacon's little litany after each ode with the choir's
    // answers, and the reading after the Ikos), the Arabic Prayer Rope
    // Anthem's 21, the Arabic Psalm 117's 18, and Psalm 135's 14 English,
    // 11 Greek, 10 Arabic and 4 Serbian.
    const counts: Record<string, number> = {
      "paschal-canon/en": 137,
      "prayer-rope-anthem/ar": 21,
      "psalm-117/ar": 18,
      "psalm-135/en": 14,
      "psalm-135/el": 11,
      "psalm-135/ar": 10,
      "psalm-135/sr": 4,
    };
    for (const [id, count] of Object.entries(counts)) {
      const rows = recordRows(id);
      expect(rows.size, id).toBe(count);
      const v = versions.find((x) => x.id === id)!.v;
      for (const [n, words] of rows) expect(v.lines[n - 1].text, `${id} line ${n}`).toBe(words);
    }
  });

  it("leave no stretch of the singing to a line that is not being sung: between two lines, only a breath", () => {
    // The lit line is the last one begun (lib/player/captions.ts, lineAt), so
    // a hidden line was never dark on screen: the line before it stayed lit
    // while it was sung, his "section ... that doesnt get read". Every line
    // now holds its own stretch, and what lies between two is a breath, under
    // two seconds, but for one stretch named here: after the Canon's hymn to
    // the Trinity, 5.6 s in which a speech model hears nothing sung (Whisper
    // large-v3, no prompt, voice detection off: one word, at 0.26).
    const QUIET = new Set(["paschal-canon/en: O Father Almighty, Word and Spirit"]);
    for (const { c, v, id } of versions) {
      if (!v.timing) continue;
      const lines = servedTiming(c.slug, `${v.id}.json`)!.lines;
      for (let i = 0; i + 1 < lines.length; i++) {
        const gap = lines[i + 1].at - lines[i].end;
        if (gap <= 2) continue;
        const named = `${id}: ${lines[i].text.split(",").slice(0, 2).join(",")}`;
        expect(QUIET.has(named), `${named}: ${gap.toFixed(1)} s with no line of its own`).toBe(true);
      }
    }
  });

  it("say why, in the data, a line's words want a listener", () => {
    for (const { v, id } of versions) {
      for (const l of v.lines) if (l.unsure) expect(l.unsure.length, `${id}: "${l.text}"`).toBeGreaterThan(20);
    }
  });
});
