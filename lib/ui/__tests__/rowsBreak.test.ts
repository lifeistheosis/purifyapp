// A row's words break, and never run off the screen (the checker of 126, 2027-01-02).
//
// In a row (.ui-row, app/pieces.css) nothing gives way but its words, and the sheet knows them by `ui-words` or `flex-1`.
// "In Orthodox history" on a council's page had neither: a long event stood on one line and ran past the screen's edge.
// This reads every row that is written whole where it stands, and finds the next one.

import fs from "node:fs";
import path from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();

function files(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const at = `${dir}/${e.name}`;
    if (e.isDirectory()) return e.name === "__tests__" || at === "components/admin" ? [] : files(at);
    return e.name.endsWith(".tsx") ? [at] : [];
  });
}

const classOf = (el: ts.JsxOpeningLikeElement) => {
  const a = el.attributes.properties.find((p) => p.name?.getText() === "className");
  return a && ts.isJsxAttribute(a) ? (a.initializer?.getText() ?? "") : "";
};
const has = (classes: string, name: string) => new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(classes);

/** What stands in a row: whether its words are known, and whether all of it is written here. */
function inside(row: ts.JsxElement): { words: boolean; whole: boolean; text: boolean } {
  const out = { words: false, whole: true, text: false };
  const expression = (e: ts.Expression): void => {
    if (ts.isJsxElement(e) || ts.isJsxSelfClosingElement(e) || ts.isJsxFragment(e)) child(e);
    else if (ts.isParenthesizedExpression(e)) expression(e.expression);
    else if (ts.isConditionalExpression(e)) [e.whenTrue, e.whenFalse].forEach(expression);
    else if (ts.isBinaryExpression(e)) expression(e.right);
    else if (e.kind !== ts.SyntaxKind.NullKeyword) out.whole = false;
  };
  const child = (k: ts.Node): void => {
    if (ts.isJsxFragment(k)) k.children.forEach(child);
    else if (ts.isJsxExpression(k)) {
      if (k.expression) expression(k.expression);
    }
    else if (ts.isJsxElement(k) || ts.isJsxSelfClosingElement(k)) {
      const open = ts.isJsxElement(k) ? k.openingElement : k;
      if (has(classOf(open), "ui-words") || has(classOf(open), "flex-1")) out.words = true;
      // A part with its own file says its own classes: a mark beside the words, or the words.
      else if (/^[A-Z]/.test(open.tagName.getText()) && ts.isJsxSelfClosingElement(k) && /^(Words|Said|RowInside|PersonInside)$/.test(open.tagName.getText())) out.whole = false;
      else if (ts.isJsxElement(k) && /^[a-z]/.test(open.tagName.getText()) && open.tagName.getText() !== "svg") out.text = true;
    }
  };
  row.children.forEach(child);
  return out;
}

describe("a row's words", () => {
  it("are the part that gives way, in every row written whole where it stands", () => {
    const stiff: string[] = [];
    let seen = 0;
    for (const f of ["components", "app"].flatMap(files)) {
      const src = fs.readFileSync(path.join(ROOT, f), "utf8");
      if (!/\bui-row\b/.test(src)) continue;
      const file = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      const visit = (x: ts.Node): void => {
        if (ts.isJsxElement(x) && has(classOf(x.openingElement), "ui-row")) {
          seen++;
          const { words, whole, text } = inside(x);
          if (!words && whole && text) stiff.push(`${f}:${file.getLineAndCharacterOfPosition(x.getStart()).line + 1}`);
        }
        ts.forEachChild(x, visit);
      };
      visit(file);
    }
    // The reading finds them at all.
    expect(seen).toBeGreaterThan(80);
    expect(stiff).toEqual([]);
  });
});
