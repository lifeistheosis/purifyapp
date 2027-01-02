import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { READING_THEMES } from "@/lib/reader/readingModes";
import { floorOf, weekOf } from "@/lib/wrapped/floor";
import { DRAWINGS, EARLIER_DRAWINGS } from "@/scripts/theme-pictures.mjs";

/**
 * The looks' pictures (1.9): public/themes/.
 *
 * A look is a palette and one sign, at the end of a page and at a chapter's
 * head. The stylesheets name each picture by its address, and nothing in a
 * build checks an address in a stylesheet: a file renamed, or left out of a
 * commit, is a look with a hole where its picture was, on a reader's phone
 * and nowhere else.
 *
 * What this holds: every address the stylesheet names is a file; every file
 * is named by the stylesheet (nothing ships unused); every file has a row in
 * docs/licensing/THEME_PICTURES.md and every row a file (an image ships only
 * if its source is recorded); every drawing on disk is exactly what
 * scripts/theme-pictures.mjs draws today, so the script really is how they
 * are made; and the whole folder stays small.
 *
 * What it does not hold: how a picture looks. That was done by eye, on a
 * phone's screen, in its look.
 */

const ROOT = process.cwd();
const DIR = path.join(ROOT, "public", "themes");
const FILES = fs.readdirSync(DIR).sort();
/** What the browser is given: the looks' own file, written from lib/looks/roles.json, and the two others. */
const SHEETS = ["looks.css", "pieces.css", "globals.css"].map((name) => ({ name, css: fs.readFileSync(path.join(ROOT, "app", name), "utf8").replace(/\/\*[\s\S]*?\*\//g, "") }));
const CSS = SHEETS.map((s) => s.css).join("\n");
const NAMED = [...CSS.matchAll(/url\("\/themes\/([^"]+)"\)/g)].map((m) => m[1]);
const RECORD = fs.readFileSync(path.join(ROOT, "docs", "licensing", "THEME_PICTURES.md"), "utf8");
const ROWS = [...RECORD.matchAll(/^\| `([^`]+)` \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/gm)].map((m) => ({
  file: m[1],
  look: m[2].trim(),
  what: m[3].trim(),
  source: m[4].trim(),
  licence: m[5].trim(),
}));

describe("the looks' pictures", () => {
  it("every address the stylesheet names is a file, and every file is named", () => {
    expect(NAMED.length).toBeGreaterThan(0);
    for (const name of NAMED) expect(FILES, `url("/themes/${name}") has no file`).toContain(name);
    for (const file of FILES) expect(NAMED, `${file} ships and nothing draws it`).toContain(file);
    // Night sky's stars are the one picture behind a page. Every other stands in its look's own block, which costs
    // nothing until the look is worn or its tile is shown.
    expect([...SHEETS[1].css.matchAll(/url\("\/themes\/([^"]+)"\)/g)].every((m) => m[1] === "nightsky-stars.svg")).toBe(true);
    expect(SHEETS[2].css).not.toContain("/themes/");
    // The three plants have no file here: they are the quote pictures' own plates.
    for (const plate of ["rose-centifolia", "rose-regalis", "lavender", "olive"]) expect(SHEETS[0].css).toContain(`/share/flowers/${plate}.webp`);
  });

  it("no look reaches for a picture by an address typed anywhere else", () => {
    const sources = (dir: string): string[] =>
      fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
        const rel = path.join(dir, e.name);
        if (e.isDirectory()) return e.name === "__tests__" || e.name === "node_modules" ? [] : sources(rel);
        return /\.(tsx?|css)$/.test(e.name) ? [rel] : [];
      });
    const elsewhere = [...sources("app"), ...sources("components"), ...sources("lib")]
      .filter((f) => f !== path.join("app", "looks.css") && f !== path.join("app", "pieces.css"))
      .filter((f) => fs.readFileSync(path.join(ROOT, f), "utf8").includes("/themes/"));
    expect(elsewhere).toEqual([]);
  });

  it("each is recorded in docs/licensing/THEME_PICTURES.md, and each row is a file", () => {
    expect(ROWS.map((r) => r.file).sort()).toEqual(FILES);
    for (const row of ROWS) {
      expect(row.what.length, row.file).toBeGreaterThan(10);
      expect(row.licence, row.file).toMatch(/^(Purify's own|Public domain)$/);
      // What is made from a plate of a book names the book and its year, and the plate is kept beside this record.
      const plate = { "athos.webp": [/Riley.*1887/, "riley-1887-monastery-of-st-paul.jpg"], "forest-cone.webp": [/Plate 54.*Köhler/, "kohler-medizinal-pflanzen-54-abies-alba.jpg"] }[row.file] as [RegExp, string] | undefined;
      if (plate) {
        expect(row.licence, row.file).toBe("Public domain");
        expect(row.source, row.file).toMatch(plate[0]);
        expect(fs.existsSync(path.join(ROOT, "docs", "licensing", "plates", plate[1])), row.file).toBe(true);
      }
    }
  });

  it("the ten that left the apps are kept, each with its size and its source, for the Vault", () => {
    const dir = path.join(ROOT, "docs", "plans", "update-notes", "system", "kept");
    const note = fs.readFileSync(path.join(dir, "README.md"), "utf8");
    const kept = fs.readdirSync(dir).filter((f) => f !== "README.md").sort();
    expect(kept).toEqual(["blush-room.webp", "dawn-room.webp", "forest.webp", "lavender-head.webp", "lavender-room.webp", "linen-rule.svg", "olive-head.webp", "olive-room.webp", "rose-head.webp", "rose-room.webp"]);
    for (const f of kept) {
      expect(FILES, f).not.toContain(f);
      const size = fs.statSync(path.join(dir, f)).size.toLocaleString("en-US");
      expect(note.split("\n").find((line) => line.startsWith(`| \`${f}\` |`)), f).toContain(`| ${size} |`);
    }
  });

  it("each row names a look the app has", () => {
    const names = new Set(READING_THEMES.filter((t) => t.look).map((t) => t.label));
    for (const row of ROWS) expect(names.has(row.look), `${row.file}: ${row.look}`).toBe(true);
  });

  it("the land looks' first drawings are kept where the apps do not carry them, as the script draws them", () => {
    const kept = EARLIER_DRAWINGS as Record<string, { dir: string; file: string; draw: () => { svg: string } }>;
    expect(Object.keys(kept).sort()).toEqual(["athos", "forest", "jordan"]);
    for (const [id, { dir, file, draw }] of Object.entries(kept)) {
      expect(path.relative(ROOT, dir).startsWith(path.join("docs", "1.9-build", "kept")), id).toBe(true);
      expect(fs.readFileSync(path.join(dir, file), "utf8"), id).toBe(`${draw().svg}\n`);
      expect(FILES, id).not.toContain(`${id}.svg`);
    }
  });

  it("Jordan has no picture: its color is the look (Desert, the other, came out of the app)", () => {
    const block = /\[data-look="jordan"\][^{]*\{([^}]*)\}/.exec(SHEETS[0].css)?.[1] ?? "";
    expect(block).toMatch(/--page: #[0-9a-f]{6};/);
    expect(block).not.toContain("url(");
  });

  it("every drawing on disk is what the script draws, to the letter", () => {
    // 2026 Marble's two are drawn by the app itself, which also lays a reader's own floor (lib/wrapped/floor.ts, N85).
    const marble = { "marble-2026.svg": floorOf(null), "marble-week.svg": weekOf() };
    const drawn = [...Object.keys(DRAWINGS), ...Object.keys(marble)].sort();
    expect(drawn).toEqual(FILES.filter((f) => f.endsWith(".svg")));
    for (const [file, draw] of Object.entries(DRAWINGS as Record<string, () => { svg: string }>)) {
      expect(fs.readFileSync(path.join(DIR, file), "utf8"), file).toBe(`${draw().svg}\n`);
    }
    for (const [file, svg] of Object.entries(marble)) expect(fs.readFileSync(path.join(DIR, file), "utf8") === svg, file).toBe(true);
  });

  it("a drawing is shapes and gradients only: no picture inside it, no script, no font, nothing fetched", () => {
    for (const file of FILES.filter((f) => f.endsWith(".svg"))) {
      const text = fs.readFileSync(path.join(DIR, file), "utf8");
      expect(text, file).not.toMatch(/<image|<script|<foreignObject|<text|font-family|href=|url\((?!#)/);
    }
  });

  it("the three made from plates are WebP, and the folder stays under a quarter of a megabyte", () => {
    const painted = FILES.filter((f) => f.endsWith(".webp"));
    // Each is made from a plate of a book (2026-11-13): the Holy Mountain's and Forest's; and 2026 Christmas's garland
    // (2.0) from two, Redouté's holly and Forest's fir.
    expect(painted).toEqual(["athos.webp", "christmas-2026.webp", "forest-cone.webp"]);
    for (const file of painted) {
      const head = fs.readFileSync(path.join(DIR, file)).subarray(0, 12);
      expect(head.subarray(0, 4).toString("latin1"), file).toBe("RIFF");
      expect(head.subarray(8, 12).toString("latin1"), file).toBe("WEBP");
    }
    expect(FILES.filter((f) => !/\.(svg|webp)$/.test(f))).toEqual([]);
    const bytes = FILES.reduce((sum, f) => sum + fs.statSync(path.join(DIR, f)).size, 0);
    expect(bytes).toBeLessThan(256 * 1024);
    // No one picture is heavy enough to be felt when its look is first worn.
    for (const f of FILES) expect(fs.statSync(path.join(DIR, f)).size, f).toBeLessThan(100 * 1024);
  });
});
