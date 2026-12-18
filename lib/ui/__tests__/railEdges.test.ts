// A row that settles on its items opens at its own edge. A sideways row bleeds to the screen's edge
// (-mx-5) and pads its first item back in (px-5); when it also snaps, the browser takes the first
// item's start as the place to settle, and with no scroll padding that place is 21px into the row, so
// the row opened already scrolled, its first item flush against the screen's edge. Found on the Saints
// page's kinds on 2026-12-18 (scrollLeft 21 on load, at 390 and at 1280), drawing the page in three
// layers for the owner; the chants' rows (components/chants/ChantRow.tsx) had the same recipe. Every
// other row of the house already paired the two (px-5 scroll-px-5), as components/ui/ScrollRail.tsx's
// users do.
//
// So every row that snaps, whether a class list with snap-x or a ScrollRail given `snap`, carries for
// each padding it has (px-5, md:px-8) the scroll padding of the same size at the same breakpoint.

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const ROOTS = ["app", "components"];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "__tests__") continue;
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) walk(file, out);
    else if (name.endsWith(".tsx")) out.push(file);
  }
  return out;
}

/** The opening tag that starts at `from`: up to its first `>` outside a string, a brace or a comment. */
function openingTag(src: string, from: number): string {
  let depth = 0;
  let quote: string | null = null;
  for (let i = from; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "`") quote = c;
    else if (c === "/" && src[i + 1] === "/") i = src.indexOf("\n", i);
    else if (c === "{") depth++;
    else if (c === "}") depth--;
    else if (c === ">" && depth === 0) return src.slice(from, i + 1);
  }
  return src.slice(from);
}

/** The paddings in a class list that no scroll padding of the same size and breakpoint matches. */
export function unmatchedPaddings(classes: string): string[] {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const have = new Set(tokens);
  const out: string[] = [];
  for (const token of tokens) {
    const m = /^((?:[a-z0-9]+:)*)px-(.+)$/.exec(token);
    if (!m || m[2] === "0") continue;
    if (!have.has(`${m[1]}scroll-px-${m[2]}`)) out.push(token);
  }
  return out;
}

type Row = { file: string; text: string };

/** Every snapping row in app/ and components/: its class lists, as written. */
function snappingRows(): Row[] {
  const rows: Row[] = [];
  for (const file of ROOTS.flatMap((r) => walk(path.join(ROOT, r)))) {
    const src = readFileSync(file, "utf8");
    const rel = path.relative(ROOT, file);
    for (const m of src.matchAll(/"([^"\n]*\bsnap-x\b[^"\n]*)"/g)) rows.push({ file: rel, text: m[1] });
    for (const m of src.matchAll(/<ScrollRail\b/g)) {
      const tag = openingTag(src, m.index ?? 0);
      if (!/\ssnap(?=[\s/>])/.test(tag)) continue;
      const lists = [...tag.matchAll(/"([^"\n]*)"/g)].map((x) => x[1]).filter((x) => /(^|\s)([a-z0-9]+:)*px-/.test(x));
      for (const text of lists) rows.push({ file: rel, text });
    }
  }
  return rows;
}

describe("rows that snap open at their own edge", () => {
  it("knows a padding with no scroll padding beside it", () => {
    expect(unmatchedPaddings("-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1")).toEqual(["px-5"]);
    expect(unmatchedPaddings("gap-3 px-5")).toEqual(["px-5"]);
    expect(unmatchedPaddings("gap-3 px-5 scroll-px-5 md:px-8")).toEqual(["md:px-8"]);
    expect(unmatchedPaddings("gap-2.5 px-5 scroll-px-5 pb-7 md:px-8 md:scroll-px-8")).toEqual([]);
    expect(unmatchedPaddings("snap-x px-5 scroll-px-5 md:px-0 md:scroll-px-0")).toEqual([]);
    expect(unmatchedPaddings("snap-x gap-4 pb-2")).toEqual([]);
  });

  it("finds the house's rows, so it is not passing on none", () => {
    const rows = snappingRows();
    const files = new Set(rows.map((r) => r.file));
    expect(files.size, [...files].join("\n")).toBeGreaterThanOrEqual(8);
    expect(files).toContain(path.join("components", "saints", "SaintsBrowser.tsx"));
    expect(files).toContain(path.join("components", "chants", "ChantRow.tsx"));
  });

  it("pairs every padding of a snapping row with its scroll padding", () => {
    const bad = snappingRows()
      .map((r) => ({ ...r, missing: unmatchedPaddings(r.text) }))
      .filter((r) => r.missing.length > 0)
      .map((r) => `${r.file}: ${r.missing.join(", ")} in "${r.text}"`);
    expect(bad, bad.join("\n")).toEqual([]);
  });
});
