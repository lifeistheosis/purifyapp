// Where each verse of the app stands in a downloaded Bible, for Compare (1.9,
// the sheet's 14; his yes of 2026-11-09: "the Copenhagen maps, credited, the
// map file shared alike"). scripts/bibles/compare-map.mjs places them; this
// holds the files to what it makes, and the well-known places to where they
// are, each read in both texts when it was set here.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { BIBLES, placeBible } from "../../../scripts/bibles/compare-map.mjs";

type Run = [number, number, number, number] | [number, number, number, number, number];
type MapFile = { bible: string; license: string; credit: string; books: Record<string, Record<string, Run[]>> };

const read = (id: string) => JSON.parse(fs.readFileSync(path.join("data/bibles/maps", `${id}.json`), "utf8")) as MapFile;

/** Where the app's verse stands in the Bible, as "c:v" or "c:v-w", or null where it is not placed. */
function place(map: MapFile, book: string, chapter: number, verse: number): string | null {
  for (const r of map.books[book]?.[String(chapter)] ?? []) {
    if (verse < r[0] || verse > r[1]) continue;
    return r.length === 5 ? `${r[2]}:${r[3]}-${r[4]}` : `${r[2]}:${r[3] + (verse - r[0])}`;
  }
  return null;
}

describe("the verse maps for Compare", () => {
  it("are what the script makes from the texts and the Copenhagen mappings, and nothing else", () => {
    for (const { id, target, sameEdition } of BIBLES as { id: string; target: string; sameEdition: boolean }[]) {
      const { books } = placeBible(id, target, sameEdition) as unknown as { books: MapFile["books"] };
      expect(read(id).books, id).toEqual(books);
    }
  });

  it("are credited and shared under the Copenhagen Alliance's licence", () => {
    for (const { id } of BIBLES as { id: string }[]) {
      const map = read(id);
      expect(map.bible).toBe(id);
      expect(map.license).toBe("CC BY-SA 4.0");
      expect(map.credit).toContain("Copenhagen Alliance");
      expect(map.credit).toContain("CC BY-SA 4.0");
    }
    // Their files are kept as they came, at the commit the README names.
    const readme = fs.readFileSync("data/bibles/copenhagen/README.md", "utf8");
    expect(readme).toContain("519af776ab65d89a51e37f750779250f940459ef");
    for (const f of ["eng.json", "lxx.json", "rso.json", "LICENSE.md"]) {
      const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join("data/bibles/copenhagen", f))).digest("hex");
      expect(readme, f).toContain(`\`${f}\` sha256 \`${hash}\``);
    }
  });

  it("point only at verses the Bible has", () => {
    for (const { id } of BIBLES as { id: string }[]) {
      const map = read(id);
      for (const [book, chapters] of Object.entries(map.books)) {
        const file = JSON.parse(fs.readFileSync(path.join("public/bibles", id, `${book}.json`), "utf8")) as { chapters: [number, string][][] };
        const has = new Set(file.chapters.flatMap((c, i) => (c ?? []).map(([v]) => `${i + 1}:${v}`)));
        for (const runs of Object.values(chapters))
          for (const r of runs) {
            const last = r.length === 5 ? r[4] : r[3] + (r[1] - r[0]);
            for (let v = r[3]; v <= last; v++) expect(has.has(`${r[2]}:${v}`), `${id} ${book} ${r[2]}:${v}`).toBe(true);
          }
      }
    }
  });

  it("place the well-known verses in the Synodal where it prints them", () => {
    const ru = read("ru-synodal");
    // The psalms one ahead of the English, their titles counted as verses.
    expect(place(ru, "psalms", 50, 1)).toBe("50:3");
    expect(place(ru, "psalms", 3, 1)).toBe("3:2");
    expect(place(ru, "psalms", 22, 1)).toBe("22:1");
    // The Septuagint's Jeremiah in the Hebrew's order.
    expect(place(ru, "jeremiah", 38, 31)).toBe("31:31");
    expect(place(ru, "jeremiah", 26, 18)).toBe("46:18");
    expect(place(ru, "daniel", 4, 7)).toBe("4:4");
    expect(place(ru, "numbers", 26, 16)).toBe("26:20");
    // One verse of the app in two of the Synodal's.
    expect(place(ru, "3-john", 1, 14)).toBe("1:14-15");
    expect(place(ru, "1-samuel", 20, 42)).toBe("20:42-43");
    // The doxology where the Synodal sets it.
    expect(place(ru, "romans", 16, 25)).toBe("14:24");
    // Left out where the texts say the standard is wrong: Daniel 6, which the
    // Copenhagen "rso" numbers as the Hebrew and this file as the English, and
    // 3 Maccabees, which it numbers as the Greek and this file does not.
    expect(ru.books.daniel?.["6"]).toBeUndefined();
    expect(ru.books["3-maccabees"]).toBeUndefined();
  });

  it("place the well-known verses in the Greek, Brenton's own edition in the app's order", () => {
    const grc = read("grc-lxx-patriarchal");
    // Malachi's last chapter is the Greek's 3:19-24, its last three verses in the Septuagint's order.
    expect(place(grc, "malachi", 4, 1)).toBe("3:19");
    expect(place(grc, "malachi", 4, 4)).toBe("3:22");
    expect(place(grc, "malachi", 4, 6)).toBe("3:24");
    // Joel in four chapters.
    expect(place(grc, "joel", 2, 28)).toBe("3:1");
    expect(place(grc, "joel", 3, 1)).toBe("4:1");
    expect(place(grc, "psalms", 50, 1)).toBe("50:3");
    expect(place(grc, "zechariah", 2, 5)).toBe("2:9");
    expect(place(grc, "isaiah", 64, 2)).toBe("64:1");
    expect(place(grc, "numbers", 16, 41)).toBe("17:6");
    expect(place(grc, "romans", 16, 25)).toBe("14:24");
    expect(place(grc, "3-john", 1, 14)).toBe("1:14-15");
  });

  it("place the well-known verses in the Bibles of the Hebrew canon, numbered as the English Bibles are", () => {
    const [sr, ar, es] = ["sr-danicic-karadzic", "ar-van-dyck", "es-reina-valera-1909"].map(read);
    for (const map of [sr, ar, es]) {
      // The psalms one ahead of the app's, their titles apart from verse 1.
      expect(place(map, "psalms", 50, 1), map.bible).toBe("51:1");
      expect(place(map, "psalms", 22, 1), map.bible).toBe("23:1");
      // The Septuagint's Psalm 113:9, "Not unto us", is their 115:1.
      expect(place(map, "psalms", 113, 9), map.bible).toBe("115:1");
      // The Septuagint's Jeremiah in the Hebrew's order, and Malachi's last verses in theirs.
      expect(place(map, "jeremiah", 39, 1), map.bible).toBe("32:1");
      expect(place(map, "malachi", 4, 5), map.bible).toBe("4:6");
      expect(place(map, "malachi", 4, 6), map.bible).toBe("4:4");
      expect(place(map, "romans", 16, 25), map.bible).toBe("16:25");
      // The app's Esther is the Septuagint's, with its additions: not theirs.
      expect(map.books.esther, map.bible).toBeUndefined();
    }
    // Each where its own edition turns: the app's Numbers 13:1 and Jonah 2:1
    // are the English Bibles' 12:16 and 1:17, as the Van Dyck numbers them,
    // and the Serbian sets Jonah's as the Hebrew does.
    expect(place(ar, "numbers", 13, 1)).toBe("12:16");
    expect(place(ar, "jonah", 2, 1)).toBe("1:17");
    expect(place(sr, "jonah", 2, 1)).toBe("2:1");
    expect(place(sr, "3-john", 1, 14)).toBe("1:14-15");
    expect(place(ar, "3-john", 1, 14)).toBe("1:14-15");
    expect(place(es, "3-john", 1, 14)).toBe("1:14");
    // The Reina-Valera's Numbers 13 begins a verse early, as the Hebrew does,
    // and not as the English standard says: left out rather than shown wrong.
    expect(es.books.numbers?.["13"]).toBeUndefined();
  });

  it("place nearly all of the New Testament, numbered alike in every Bible", () => {
    for (const { id } of BIBLES as { id: string }[]) {
      const map = read(id);
      for (const book of ["matthew", "mark", "luke", "john", "acts", "romans", "hebrews", "revelation"]) {
        const dir = path.join("data/bible", book);
        const total = fs.readdirSync(dir).filter((f) => /^\d+\.json$/.test(f)).length;
        let verses = 0;
        let placed = 0;
        for (let c = 1; c <= total; c++) {
          const n = (JSON.parse(fs.readFileSync(path.join(dir, `${c}.json`), "utf8")) as { verses: unknown[] }).verses.length;
          verses += n;
          for (const r of map.books[book]?.[String(c)] ?? []) placed += r[1] - r[0] + 1;
        }
        expect(placed / verses, `${id} ${book}`).toBeGreaterThan(0.97);
      }
    }
  });

  // Found by the side chat that set the Greek beside the WEB (2026-11-29): the WEB's
  // Genesis 5:31 and Psalm 13:5 stood twice in Compare, and the same turns of the
  // numbering in the other Bibles. The script's READ_BY_WORDS sets each, read in both texts.
  it("give no verse of a Bible to two of the app's, but where that one verse holds both", () => {
    // The Hebrew's Psalm 13:6 is "But I trust in your loving kindness ... I will sing to the LORD": Brenton's 12:5 and 12:6.
    const oneHoldsBoth = new Set(["he-wlc psalms 13:6"]);
    for (const { id } of [...(BIBLES as { id: string }[]), { id: "he-wlc" }]) {
      for (const [book, chapters] of Object.entries(read(id).books)) {
        const holder = new Map<string, string>();
        for (const [c, runs] of Object.entries(chapters))
          for (const r of runs)
            for (let v = r[0]; v <= r[1]; v++) {
              const at = r.length === 5 ? [r[3], r[4]] : [r[3] + (v - r[0]), r[3] + (v - r[0])];
              for (let w = at[0]; w <= at[1]; w++) {
                const key = `${id} ${book} ${r[2]}:${w}`;
                if (holder.has(key) && !oneHoldsBoth.has(key)) expect.fail(`${key}: the app's ${holder.get(key)} and ${c}:${v}`);
                holder.set(key, `${c}:${v}`);
              }
            }
      }
    }
  });

  it("place the turns read by their words where the words are", () => {
    const web = read("en-web");
    expect(place(web, "genesis", 5, 31)).toBe("5:31");
    // "And Noe was five hundred years old ... And it came to pass when men began": 5:32 and 6:1, across the chapter.
    expect(place(web, "genesis", 6, 1)).toBeNull();
    expect(place(web, "genesis", 6, 2)).toBe("6:2");
    expect(place(web, "psalms", 12, 5)).toBe("13:5");
    expect(place(web, "psalms", 12, 6)).toBe("13:6");
    expect(place(web, "isaiah", 64, 1)).toBe("64:1");
    expect(place(web, "isaiah", 64, 2)).toBe("64:2");
    for (const id of ["ar-van-dyck", "es-reina-valera-1909", "pt-almeida-1911", "sr-danicic-karadzic"]) {
      expect(place(read(id), "genesis", 6, 1), id).toBeNull();
      expect(place(read(id), "psalms", 12, 6), id).toBe("13:6");
      expect(place(read(id), "isaiah", 64, 1), id).toBe("64:1");
    }
    expect(place(read("ru-synodal"), "isaiah", 64, 1)).toBe("64:1");
    const greek = read("grc-lxx-patriarchal");
    expect(place(greek, "genesis", 3, 1)).toBeNull();
    expect(place(greek, "psalms", 12, 1)).toBe("12:1");
    expect(place(greek, "psalms", 12, 6)).toBe("12:6");
    expect(place(greek, "1-samuel", 20, 42)).toBeNull();
    expect(place(greek, "1-samuel", 21, 1)).toBe("21:2");
    expect(place(greek, "isaiah", 64, 2)).toBe("64:1");
    expect(place(greek, "isaiah", 64, 3)).toBe("64:2");
  });
});
