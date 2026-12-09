// The pre-paint scripts' words are kept in the front door alone (2.1, the
// owner's yes of 2026-12-09 to docs/plans/v2.1/size.md, fix 1). Every inner
// page's payload carried the eight scripts of app/layout.tsx in full, where
// nothing runs them: 7.5 MB packed of an export that stood over its 85 MB
// ceiling. scripts/native-build.mjs empties them after the export
// (scripts/lib/prepaint-words.mjs); these hold the rules it keeps: only a
// pre-paint script's words go, byte for byte nothing else moves, and the
// front door is never touched.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { blankPrepaint, blankPrepaintIn, payloadRows } from "../../../scripts/lib/prepaint-words.mjs";

const ROOT = process.cwd();
const BOOT = "(function(){try{document.documentElement.dataset.x='1'}catch(e){}})()";
const LONG = `(function(){try{var a='ü';\nvar b="${"x".repeat(1200)}";}catch(e){}})()`;
const textRow = (id: string, text: string) => `${id}:T${Buffer.byteLength(text, "utf8").toString(16)},${text}`;
const script = (html: string, extra = '"suppressHydrationWarning":true,') =>
  `["$","script",null,{"nonce":"$undefined",${extra}"dangerouslySetInnerHTML":{"__html":${JSON.stringify(html)}}}]`;

/** A payload shaped as the export writes one: imports, a long script moved to a text row, the tree, the page. */
function payload({ ldJson = '{"@context":"https://schema.org","@type":"Person"}', shared = false, lastIsText = false } = {}) {
  const rows = [
    '1:"$Sreact.fragment"\n',
    '1d:I[552765,["/_next/static/chunks/a.js"],"AppFrame"]\n',
    ':HL["/_next/static/chunks/a.css","style"]\n',
    textRow("b3", LONG),
    `2:["$","html",null,{"lang":"en","children":[["$","head",null,{"children":[${script("$b3")},${script(BOOT)}]}]${shared ? ',["$","p",null,{"children":"$b3"}]' : ""}]}]\n`,
    `42:["$","div",null,{"children":[${script(ldJson, '"type":"application/ld+json",')},["$","p",null,{"children":${JSON.stringify(BOOT)}}]]}]\n`,
  ];
  if (lastIsText) rows.push(`4c:["$","script",null,{"suppressHydrationWarning":true,"dangerouslySetInnerHTML":{"__html":"$4d"}}]\n`, textRow("4d", LONG));
  return Buffer.from(rows.join(""), "utf8");
}

const made: string[] = [];
afterEach(() => {
  for (const dir of made.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe("a page payload's rows", () => {
  it("are read byte for byte, a text row by its length in bytes, newlines and all", () => {
    const buf = payload();
    const rows = payloadRows(buf);
    const text = rows.find((r: { id?: string }) => r.id === "b3");
    expect(text?.text?.toString("utf8")).toBe(LONG);
    const back = Buffer.concat(rows.map((r: { id?: string; text?: Buffer; line?: Buffer }) => (r.text ? Buffer.concat([Buffer.from(`${r.id}:T${r.text.length.toString(16)},`), r.text]) : r.line!)));
    expect(back.equals(buf)).toBe(true);
  });
});

describe("blankPrepaint", () => {
  it("empties a pre-paint script's inline words and the text row a long one points to", () => {
    const { buf, inline, texts, missed } = blankPrepaint(payload());
    const out = buf.toString("utf8");
    expect(inline).toBe(1);
    expect(texts).toBe(1);
    expect(missed).toEqual([]);
    expect(out).toContain("b3:T0,");
    expect(out).not.toContain(LONG);
    expect(out).toContain('"suppressHydrationWarning":true,"dangerouslySetInnerHTML":{"__html":""}');
    // The tags stay: the tree has the same scripts, only without their words.
    expect(out).toContain(script("$b3"));
  });

  it("touches nothing else: other scripts, the same words as text, and every other row", () => {
    const before = payload();
    const { buf } = blankPrepaint(before);
    const out = buf.toString("utf8");
    // The search engines' data is a script without suppressHydrationWarning.
    expect(out).toContain(script('{"@context":"https://schema.org","@type":"Person"}', '"type":"application/ld+json",'));
    // The same words as a paragraph's text are a reader's words, not a script's.
    expect(out).toContain(`["$","p",null,{"children":${JSON.stringify(BOOT)}}]`);
    const a = payloadRows(before);
    const b = payloadRows(buf);
    expect(b).toHaveLength(a.length);
    for (const i of [0, 1, 2, 5]) expect(b[i].line?.equals(a[i].line!)).toBe(true);
  });

  it("leaves a text row whole when anything else refers to it too", () => {
    const { buf, texts } = blankPrepaint(payload({ shared: true }));
    expect(texts).toBe(0);
    expect(buf.toString("utf8")).toContain(LONG);
  });

  it("never empties a payload's last row, which a reader waiting for zero bytes could not end", () => {
    const { buf, texts } = blankPrepaint(payload({ lastIsText: true }));
    expect(texts).toBe(1);
    expect(buf.toString("utf8").endsWith(textRow("4d", LONG))).toBe(true);
  });

  it("reads a row whose id begins with a letter as that row, not a prefix before another", () => {
    const html = `(function(){try{}catch(e){}})()${"y".repeat(1100)}`;
    const buf = Buffer.from(`${textRow("bc", html)}b4:${script("$bc")}\n5:["$","p",null,{}]\n`, "utf8");
    const { texts } = blankPrepaint(buf);
    expect(texts).toBe(1);
  });
});

describe("blankPrepaintIn, over an export", () => {
  it("rewrites every inner page and leaves the front door's own payload whole", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "prepaint-"));
    made.push(dir);
    const put = (file: string, buf: Buffer) => {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      fs.writeFileSync(path.join(dir, file), buf);
    };
    put("index.txt", payload());
    put("bible/john/1/index.txt", payload());
    put("saints/basil/index.txt", payload());
    put("_next/static/x/index.txt", payload());
    const done = blankPrepaintIn(dir);
    expect(done.pages).toBe(2);
    expect(done.missed).toEqual([]);
    expect(fs.readFileSync(path.join(dir, "index.txt")).equals(payload())).toBe(true);
    expect(fs.readFileSync(path.join(dir, "_next/static/x/index.txt")).equals(payload())).toBe(true);
    expect(fs.readFileSync(path.join(dir, "bible/john/1/index.txt"), "utf8")).not.toContain(LONG);
  });
});

describe("the build and the layout keep their side", () => {
  it("the native build runs the step after the export's prunes and before the weight", () => {
    const build = fs.readFileSync(path.join(ROOT, "scripts/native-build.mjs"), "utf8");
    const call = build.indexOf("blankPrepaintIn(path.join(ROOT, \"out\"))");
    expect(call).toBeGreaterThan(build.indexOf("pruneEmailPictures(path.join(ROOT, \"out\"));"));
    expect(call).toBeLessThan(build.indexOf("scripts/export-size.mjs out --guard"));
  });

  it("every inline script in the root layout is marked as a pre-paint script, so the step knows it", () => {
    const layout = fs.readFileSync(path.join(ROOT, "app/layout.tsx"), "utf8");
    const scripts = [...layout.matchAll(/<script\b[^>]*?dangerouslySetInnerHTML[^>]*?\/>/g)].map((m) => m[0]);
    expect(scripts.length).toBeGreaterThanOrEqual(8);
    for (const tag of scripts) expect(tag).toContain("suppressHydrationWarning");
  });
});
