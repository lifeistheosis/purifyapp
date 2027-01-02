// A shade takes no touch (the checker of build 124, 2027-01-02).
//
// On Your rule the tabs Morning and Evening answered no finger on their upper
// half. The shade over the head's picture (.rule-head-shade) ends below the
// head's words, where the picture has melted away and nothing of it is seen,
// and it lay over the tabs there. The picture under it would have done the
// same. So every empty layer that only tints what it covers, and a head's
// picture that the page's words are drawn up over, lets the finger through.
//
// This reads every screen and finds the next one.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const css = fs.readFileSync(path.join(ROOT, "app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** The classes whose own rule lays them over everything in their box, and those whose rule takes no touch. */
const covers = new Set<string>();
const lets = new Set<string>();
for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const over = /position:\s*(absolute|fixed)/.test(body) && /(?<![-\w])inset:/.test(body);
  const none = /pointer-events:\s*none/.test(body);
  if (!over && !none) continue;
  for (const one of selectors.split(",")) {
    const name = /^\s*\.([\w-]+)\s*$/.exec(one)?.[1];
    if (name && over) covers.add(name);
    if (name && none) lets.add(name);
  }
}

function files(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const at = `${dir}/${e.name}`;
    if (e.isDirectory()) return e.name === "__tests__" || at === "components/admin" ? [] : files(at);
    return e.name.endsWith(".tsx") ? [at] : [];
  });
}

/** An empty box nobody is told of: what it does is only seen. One that answers a touch itself is no shade. */
function shades(src: string): { line: number; classes: string[] }[] {
  const found = [];
  for (const m of src.matchAll(/<(?:div|span)\b((?:[^<>]|=>)*?)\/>/g)) {
    const props = m[1];
    if (!/\baria-hidden\b/.test(props) || /\bon[A-Z]\w+=/.test(props)) continue;
    const classes = [...props.matchAll(/["'`]([^"'`]*)["'`]/g)].flatMap((c) => c[1].split(/\s+/)).filter(Boolean);
    found.push({ line: src.slice(0, m.index).split("\n").length, classes });
  }
  return found;
}

function covering(classes: string[]): boolean {
  if (classes.some((c) => covers.has(c))) return true;
  if (!classes.some((c) => c === "absolute" || c === "fixed")) return false;
  if (classes.some((c) => c === "inset-0" || /^-inset-\d/.test(c))) return true;
  // A band across its box, a hairline aside.
  return classes.includes("inset-x-0") && !classes.some((c) => /^h-(px|0\.5|\[[0-3](\.\d+)?px\])$/.test(c)) && !classes.some((c) => /^border/.test(c));
}

describe("a layer that only tints what it covers", () => {
  it("lets the finger through, on every screen", () => {
    const all = ["components", "app"].flatMap(files);
    const taking: string[] = [];
    let seen = 0;
    for (const f of all) {
      for (const { line, classes } of shades(fs.readFileSync(path.join(ROOT, f), "utf8"))) {
        if (!covering(classes)) continue;
        seen++;
        if (!classes.includes("pointer-events-none") && !classes.some((c) => lets.has(c))) taking.push(`${f}:${line} ${classes.join(" ").slice(0, 80)}`);
      }
    }
    // The reading finds them at all.
    expect(seen).toBeGreaterThan(40);
    expect(taking).toEqual([]);
  });

  it("nor does a head's picture that the page's words are drawn up over", () => {
    for (const [words, picture, where] of [
      ["rule-head-words", "rule-head-picture", ["components/prayers/mine/RuleHead.tsx"]],
      ["cover-head-words", "cover-head-picture", ["components/plans/PlanHead.tsx", "components/reading/CollectionView.tsx"]],
    ] as const) {
      expect(css, words).toMatch(new RegExp(`\\.${words} \\{\\s*margin-top: -`));
      for (const f of where) {
        const line = new RegExp(`className="[^"]*\\b${picture}\\b[^"]*"`).exec(fs.readFileSync(path.join(ROOT, f), "utf8"))?.[0];
        expect(line, f).toContain("pointer-events-none");
      }
    }
  });
});
