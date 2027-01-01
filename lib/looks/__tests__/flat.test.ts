// A piece is seen by its ground (docs/plans/update-notes/system/system.md, part 5): nothing that lies on a
// page has a shadow, a glow or a light inside it, in any look. What floats over a page has one shadow, the same
// for every one of them: --shadow-float. A line round a thing (no blur) is an edge, and stays.

import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const files: string[] = [];
const walk = (dir: string) => {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = `${dir}/${f.name}`;
    if (f.isDirectory()) {
      if (!/^(admin|owner|__tests__|node_modules)$/.test(f.name)) walk(p);
    } else if (/\.(tsx|css)$/.test(f.name)) files.push(p);
  }
};
walk("app");
walk("components");
const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8").replace(/\r\n/g, "\n").replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));

/** The shadows of a list, split at the commas that stand in no bracket. */
const layers = (v: string) => {
  const out = [""];
  let depth = 0;
  for (const c of v) {
    if (c === "(") depth++;
    if (c === ")") depth--;
    if (c === "," && depth === 0) out.push("");
    else out[out.length - 1] += c;
  }
  return out.map((l) => l.trim());
};
/** An edge: no offset and no blur, however wide. */
const edge = (layer: string) => /^(?:inset )?0(?:px)? 0(?:px)? 0(?:px)?(?: [\d.]+px)? |^(?:inset )?0(?:px)? 0(?:px)? 0(?:px)? [\d.]+px/.test(layer);
/** A highlight's ink reaching past its words on their own line, unblurred (components/journal/PageBlocks.tsx): ink, and no shadow. */
const ink = (layer: string) => /^-?\d+px 0 0 var\(--hl-verse\)$/.test(layer);
const allowed = (v: string) => /^(none|inherit|initial)\b/.test(v) || v === "var(--shadow-float)" || layers(v).every((l) => edge(l) || ink(l));

/** Drawn things and readers' own, which are not pieces of a page: a profile's Plus look and its marks, the card and
 *  the box of a gift, the shop's box, the first opening, the page that sells Plus, and the top bar's Plus mark. */
const DRAWN =
  /\.pfx|verified-badge|profile-medal|eikon-|\.gift|giftbox|\.ob-|\.plus-try|\.paywall|\.premium-pill|\.book-leaf-shadow|\.launch-glow|\[data-held\]|\.tour-ring|\.notify-lit|print-part/;
const DRAWN_FILES = /marketing\/(front|storeBits|HeroChristIcon)|shop\/EikonMarks|premium\/|billing\//;

describe("nothing on a page has a shadow", () => {
  it("one shadow is named, and only one", () => {
    const css = read("app/globals.css");
    expect(css.match(/^ --shadow-[\w-]+:.*$/gm)).toEqual([" --shadow-float: 0 8px 32px rgb(0 0 0 / 0.3);"]);
  });

  it("in the stylesheets every shadow is that one, or an edge", () => {
    const found: string[] = [];
    for (const f of files.filter((x) => x.endsWith(".css"))) {
      const css = read(f);
      for (const m of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
        const name = m[1].replace(/\s+/g, " ").trim();
        if (DRAWN.test(name) || /^(from|to|[\d.]+%)/.test(name)) continue;
        for (const s of m[2].matchAll(/(?:(?<![-\w])box-shadow|--tw-shadow):\s*([^;]+);?/g)) {
          const v = s[1].replace(/\s+/g, " ").replace(/ ?!important/, "").trim();
          if (!allowed(v)) found.push(`${f}: ${name}: ${v}`);
        }
      }
    }
    expect(found).toEqual([]);
  });

  it("and in the components", () => {
    const found: string[] = [];
    for (const f of files.filter((x) => x.endsWith(".tsx") && !DRAWN_FILES.test(x))) {
      for (const m of read(f).matchAll(/(?<![\w-])(?:inset-)?shadow-(\[[^\]\s]+\]|(?:sm|md|lg|xl|2xl|inner|raise|pop|overlay|panel|card)\b)/g)) {
        const v = m[1].startsWith("[") ? m[1].slice(1, -1).replace(/_/g, " ") : m[1];
        if (!m[1].startsWith("[") || !allowed(v)) found.push(`${f}: ${m[0]}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("no word and no mark glows", () => {
    // The words of a chant light up as they are sung: the song's own, not a piece of the page.
    const SUNG = /data-sung|player\/LiveCaptions/;
    const light = /\b0 0 [\d.]+px (?:rgba?\(\s*255[, ]+255[, ]+255|color-mix\(in srgb, var\(--color-paper\))/;
    const found: string[] = [];
    for (const f of files.filter((x) => !DRAWN_FILES.test(x) && !SUNG.test(x))) {
      const src = read(f);
      if (f.endsWith(".css")) {
        for (const m of src.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
          const name = m[1].replace(/\s+/g, " ").trim();
          if (DRAWN.test(name) || SUNG.test(name) || /^(from|to|[\d.]+%)/.test(name)) continue;
          for (const s of m[2].matchAll(/(?<![-\w])(?:text-shadow|filter):\s*([^;]+);/g)) if (light.test(s[1].replace(/\s+/g, " "))) found.push(`${f}: ${name}`);
        }
      } else for (const m of src.matchAll(/(?:text-shadow:|drop-shadow\()([^\]\s]+)/g)) if (light.test(m[1].replace(/_/g, " "))) found.push(`${f}: ${m[0]}`);
    }
    expect(found).toEqual([]);
  });
});
