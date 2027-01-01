import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Nothing a browser loads asks for a part of node.
 *
 * A part that runs in the browser may read a small rule out of a file that also needs node's crypto. The build does not
 * refuse that: it brings a copy of node's crypto along, 440 KB of script, for a page that never calls it. Today's
 * Catechism and the two pages of the gift did so until January 2027. Every file a "use client" part reaches is read
 * here, by its imports. The mend is to give the browser's part of a rule a file of its own (lib/gifts/season.ts,
 * lib/catechism/theDay.ts).
 */
const SHELVES = ["app", "components", "lib"];
const NODE = /^(node:.+|crypto|fs|path|os|zlib|stream|http|https|buffer|util|child_process)$/;

const files: string[] = [];
const collect = (dir: string) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const at = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "__tests__" && e.name !== "node_modules") collect(at);
    } else if (/\.tsx?$/.test(e.name) && !/\.(test|d)\.tsx?$/.test(e.name)) files.push(at.split(path.sep).join("/"));
  }
};
SHELVES.forEach(collect);
const known = new Set(files);
const text = new Map(files.map((f) => [f, fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")]));
const says = (f: string, what: string) => new RegExp(`^\\s*["']${what}["']`).test(text.get(f)!);

/** What a file brings with it: its imports, now or later, less the ones that are only types. */
function brings(f: string): string[] {
  const out: string[] = [];
  const t = text.get(f)!;
  for (const m of t.matchAll(/(?:^|\n)\s*(?:import|export)\s+(type\s+)?([^;'"]*?\bfrom\s*)?["']([^"']+)["']/g)) {
    const names = /^\{([\s\S]*)\}\s*from/.exec(m[2] ?? "")?.[1].split(",").map((n) => n.trim()).filter(Boolean);
    if (!m[1] && !(names?.length && names.every((n) => n.startsWith("type ")))) out.push(m[3]);
  }
  for (const m of t.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g)) out.push(m[1]);
  return out;
}

function found(from: string, name: string): string | null {
  const at = name.startsWith("@/") ? name.slice(2) : name.startsWith(".") ? path.posix.join(path.posix.dirname(from), name) : null;
  return at === null ? null : ([at, `${at}.ts`, `${at}.tsx`, `${at}/index.ts`, `${at}/index.tsx`].find((f) => known.has(f)) ?? null);
}

/** Every file reached from these, and each way that ends at a part of node, from the part that asks back to the page's. */
function reach(start: readonly string[]): { reached: number; ways: string[] } {
  const by = new Map<string, string | null>(start.map((f) => [f, null]));
  const line = [...start];
  const ways: string[] = [];
  for (let f = line.shift(); f !== undefined; f = line.shift()) {
    // What the server does for a page is asked for, not carried along.
    if (says(f, "use server")) continue;
    for (const name of brings(f)) {
      if (NODE.test(name)) {
        const way = [name];
        for (let at: string | null | undefined = f; at; at = by.get(at)) way.push(at);
        ways.push(way.join(" <- "));
        continue;
      }
      const next = found(f, name);
      if (next && !by.has(next)) {
        by.set(next, f);
        line.push(next);
      }
    }
  }
  return { reached: by.size, ways };
}

describe("what a browser loads", () => {
  it("asks for no part of node", () => {
    const { reached, ways } = reach(files.filter((f) => says(f, "use client")));
    // It did read the app, and not a handful of files.
    expect(reached).toBeGreaterThan(1500);
    expect(ways).toEqual([]);
  });

  it("would be seen: the two files that do need it, asked from", () => {
    expect(reach(["lib/catechism/window.ts"]).ways).toEqual(["node:crypto <- lib/catechism/select.ts <- lib/catechism/window.ts"]);
    expect(reach(["lib/gifts/card.ts"]).ways).toEqual(["node:crypto <- lib/gifts/card.ts"]);
  });
});
