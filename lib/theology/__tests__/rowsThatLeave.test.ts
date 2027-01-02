// Updates 90 (2026-11-15), item 3: the reduced presses. A row lights as it is pressed, and with motion reduced the page a
// row opens cuts in about 60ms, so the light stood for 2 frames and was gone: a flash (Gate 3c, "Marcionism"). Every row
// is the one row now (app/pieces.css, .ui-row), which keeps a link still by itself: lib/theology/__tests__/
// heresiesPress.test.ts holds the rule. Held here: no list draws a row of its own that would have to remember it.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const walk = (dir: string): string[] =>
  readdirSync(join(ROOT, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    return statSync(join(ROOT, rel)).isDirectory() ? (name === "__tests__" ? [] : walk(rel)) : rel.endsWith(".tsx") ? [rel] : [];
  });
const files = [...walk("app"), ...walk("components")].map((file) => ({ file, src: readFileSync(join(ROOT, file), "utf8") }));

describe("a row that opens a page keeps still as it is pressed with motion reduced", () => {
  it("is the one row, in the study lists and everywhere", () => {
    expect(files.filter(({ src }) => /\btheology-row\b/.test(src)).map(({ file }) => file)).toEqual([]);
    expect(files.filter(({ src }) => /\bui-row\b/.test(src)).length).toBeGreaterThanOrEqual(40);
  });

  it("lights nothing of its own as it is pressed", () => {
    const own = files.flatMap(({ file, src }) =>
      [...src.matchAll(/["`]([^"`\n]*\bui-row\b[^"`\n]*)["`]/g)].filter((m) => /(?:^|\s)(?:hover|active):bg-/.test(m[1])).map((m) => `${file}: ${m[1].slice(0, 80)}`),
    );
    expect(own).toEqual([]);
  });
});
