// Gate 3c, group 9 (Updates 86, 2026-11-15): with motion reduced, a tap on
// "Marcionism" on /heresies/ flashed a box 150 by 30px for 2 frames (3 of 4,
// on the export of f637f7b8a). The row lit white as it was pressed, and with motion reduced the page
// it opens comes in at once, so the light, drawn on the tap, stood for two
// frames and was gone. The heresies' rows that open another page now keep
// still as they are pressed when motion is reduced; the keyboard's chosen row
// still lights, and with motion on nothing changes.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const RULE = ':where([data-motion="reduce"]) a.ui-row:active:not(:focus-visible) {\n  background: none;\n }';

describe("a row that opens a page does not flash as it is pressed with motion reduced", () => {
  const pieces = read("app/pieces.css");

  it("the list's rows and the councils' rows on an error's page are the one row", () => {
    expect(read("app/(app)/heresies/page.tsx")).toContain('className="ui-row relative"');
    expect(read("app/(app)/heresies/[slug]/page.tsx")).toContain('const ROW = "ui-row";');
  });

  it("with motion reduced a row that is a link keeps still as it is pressed, and only then", () => {
    expect(pieces).toContain(RULE);
    // A row that is a button changes its own page, so it stays lit its whole press.
    expect(pieces).not.toMatch(/data-motion="reduce"\]\) (?:button|:is\([^)]*button[^)]*\))\.ui-row:active/);
  });

  it("outweighs the rule that lights a pressed row, and comes after it", () => {
    const lit = pieces.indexOf(":is(button, a, summary).ui-row:active {");
    expect(lit).toBeGreaterThan(-1);
    // (classes and the like, elements): :where() weighs nothing, :is() and :not() as their heaviest argument.
    // ":is(button, a, summary).ui-row:active" is (2, 1); "a.ui-row:active:not(:focus-visible)" is (3, 1).
    expect(pieces.indexOf(RULE)).toBeGreaterThan(lit);
    // And the stylesheet, which stands over every piece, lights no row of its own.
    expect(read("app/globals.css")).not.toMatch(/\.ui-row[^{,]*:(?:active|hover)/);
  });
});
