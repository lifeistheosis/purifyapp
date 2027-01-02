import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { AKATHISTS_HREF } from "@/lib/prayers/akathists";
import { bookSeason, prayerBook } from "@/lib/prayers/book";
import { bookPlates } from "@/lib/prayers/plates";
import { RULES } from "@/lib/prayers/rules";
import { TRIP } from "@/lib/prayers/trip";
import { LESSON_COUNT, WAYS } from "@/lib/prayers/ways";
import { LESSONS } from "@/lib/prayers/learning";

/**
 * The prayer book and the four ways to pray on Prayers (2.1, N25). Until then the Evening prayers stood on the page twice
 * (at its head and under Pray now), the book was four chapters opened one at a time, and its prayers stood by category.
 */

const day = (iso: string) => new Date(`${iso}T12:00:00Z`);
const rows = prayerBook().flatMap((g) => g.rows);

/** A WebP's own width and height, lossy or not. */
function webp(file: string): { width: number; height: number } {
  const b = fs.readFileSync(path.join(process.cwd(), "public", file));
  const kind = b.toString("latin1", 12, 16);
  if (kind === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  if (kind === "VP8L") return { width: (b.readUInt32LE(21) & 0x3fff) + 1, height: ((b.readUInt32LE(21) >> 14) & 0x3fff) + 1 };
  return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
}

describe("the prayer book", () => {
  it("is six groups, by when a prayer is needed", () => {
    expect(prayerBook().map((g) => [g.id, g.rows.map((r) => r.id)])).toEqual([
      ["heart", ["lords-prayer", "creed"]],
      ["day", ["upon-waking", "before-meals", "after-meals", "before-sleep"]],
      ["need", ["repentance", "protection"]],
      ["others", ["names", "departed"]],
      ["communion", ["pre-communion", "thanksgiving"]],
      ["year", ["lent-ephrem", "akathist", "pascha"]],
    ]);
  });

  it("has every prayer we have the words of once on the page: at its head, among the ways, or in the book", () => {
    const page = [...TRIP.map((p) => `/prayers/${p.id}`), ...WAYS.map((w) => w.href), ...rows.map((r) => r.href)];
    expect(new Set(page).size).toBe(page.length);
    for (const rule of RULES) {
      // The five Hours are one way, the Jesus Prayer is its rope's, and a reader's own names are their rule's page.
      const at = rule.href.startsWith("/prayers/hours/") ? "/prayers/hours" : rule.id === "jesus-prayer" ? "/prayers/prayer-rope" : rule.id === "intercessory" ? "/prayers/personal#names" : rule.href;
      expect(page.includes(at), rule.id).toBe(!rule.planned);
    }
    expect(page).toContain(AKATHISTS_HREF);
  });

  it("puts the year first in Great Lent and in the forty days of Pascha, its own prayer at the head, and loses none", () => {
    // Pascha is May 2 in 2027: Clean Monday March 15, Great Wednesday April 28, the leave-taking June 9.
    const seasons = { "2027-03-14": null, "2027-03-15": "lent", "2027-04-28": "lent", "2027-04-29": null, "2027-05-01": null, "2027-05-02": "pascha", "2027-06-09": "pascha", "2027-06-10": null };
    for (const [iso, season] of Object.entries(seasons)) expect(bookSeason(day(iso)), iso).toBe(season);
    // A reader who keeps the Western Pascha, March 28.
    expect(bookSeason(day("2027-02-08"), "western")).toBe("lent");
    expect(bookSeason(day("2027-03-28"), "western")).toBe("pascha");
    for (const [season, first] of [["lent", "lent-ephrem"], ["pascha", "pascha"]] as const) {
      const book = prayerBook(season);
      expect(book[0].id).toBe("year");
      expect(book[0].rows[0].id).toBe(first);
      expect(book.flatMap((g) => g.rows.map((r) => r.id)).sort()).toEqual(rows.map((r) => r.id).sort());
    }
  });

  it("stands each prayer under an icon its words call for, with the reason, and no icon twice", () => {
    const paired = new Map(bookPlates());
    for (const row of rows) {
      expect(paired.get(row.id)?.length, row.id).toBeGreaterThan(8);
      expect(webp(row.plate), row.plate).toEqual({ width: 144, height: 144 });
    }
    expect(paired.size).toBe(rows.length);
    expect(new Set(rows.map((r) => fs.readFileSync(path.join(process.cwd(), "public", r.plate)).toString("base64"))).size).toBe(rows.length);
  });
});

describe("the four ways to pray", () => {
  it("are four pages, each with a picture of its own, all of one size", () => {
    expect(WAYS.map((w) => w.href)).toEqual(["/prayers/learning", "/prayers/prayer-rope", "/chants", "/prayers/hours"]);
    for (const way of WAYS) {
      expect(webp(way.picture), way.picture).toEqual({ width: 660, height: 528 });
      expect(fs.existsSync(path.join(process.cwd(), "app/(app)", way.href, "page.tsx")), way.href).toBe(true);
    }
  });

  it("count the lessons there are", () => {
    expect(LESSON_COUNT).toBe(LESSONS.length);
  });
});
