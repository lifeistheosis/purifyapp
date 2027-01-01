// Prints for-a-priest.md, the ten questions on the bishops of twelve Churches, on one sheet of paper,
// in the look of the other papers for his priest (docs/plans/update-notes/prayers/for-a-priest.mjs).
//
//   node docs/plans/theology/lines/for-a-priest.mjs [out.pdf]
//
// Every word is the one in the .md. It stops if a question, a recommendation or a box is not where it expects it.

import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Straight marks of quotation as a printer sets them. */
const set = (s) => esc(s).replace(/(^|[\s(])"/g, "$1“").replace(/"/g, "”").replace(/'/g, "’").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");

const [lead, ...blocks] = readFileSync(join(HERE, "for-a-priest.md"), "utf8").replace(/^# .*\n/, "").trim().split(/\n\n/);
const QUESTIONS = blocks.map((block) => {
  const [first, second, ...more] = block.split("\n");
  const head = first.match(/^\*\*(\d+\. [^*]+)\*\* (.+)$/);
  const cut = second?.indexOf("☐") ?? -1;
  if (!head || cut < 0 || more.length || !second.startsWith("We recommend **")) throw new Error(`Not a question: ${first.slice(0, 60)}`);
  const boxes = second.slice(cut).split("☐").map((b) => b.replace(/[:_\s]+$/, "").trim()).filter(Boolean);
  if (boxes.length < 2) throw new Error(`No boxes: ${head[1]}`);
  // Four stand two by two: all and none above, each man alone below.
  if (boxes.length === 4) boxes.splice(1, 0, boxes.pop());
  return { name: head[1], ask: head[2], ours: second.slice(0, cut).trim(), boxes };
});
if (QUESTIONS.length !== 10) throw new Error(`${QUESTIONS.length} questions, not ten`);

const CROSS = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 176">${readFileSync(join(ROOT, "components/ui/PurifyMark.tsx"), "utf8").match(/<rect[^>]*\/>/g).join("").replace(/\s+/g, " ")}</svg>`)}`;
const face = (file) => `data:font/woff2;base64,${readFileSync(join(ROOT, "app/fonts/google", file)).toString("base64")}`;

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>The bishops of twelve Churches: ten questions for a priest</title><style>
@font-face { font-family: "DM Sans"; font-weight: 100 1000; src: url(${face("dmsans-v17-rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2")}) format("woff2"); }
@font-face { font-family: "DM Sans"; font-weight: 100 1000; unicode-range: U+0100-02FF, U+1E00-1EFF; src: url(${face("dmsans-v17-rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu6-K6z9mXgjU0.woff2")}) format("woff2"); }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "DM Sans", sans-serif; font-size: 8.9pt; line-height: 1.27; color: #000; }
header { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 4mm; align-items: center; padding-block-end: 2.4mm; border-block-end: 0.5mm solid #000; }
.mark { grid-row: 1 / span 2; width: 6mm; height: 10.7mm; background: url("${CROSS}") center / contain no-repeat; print-color-adjust: exact; }
h1 { font-size: 19pt; line-height: 1.1; font-weight: 700; }
header p { font-size: 9.6pt; line-height: 1.33; }
b { font-weight: 700; }
ol { list-style: none; }
li { display: grid; grid-template-columns: minmax(0, 1fr) 44mm; column-gap: 5mm; padding-block: 1.3mm; break-inside: avoid; }
li + li { border-block-start: 0.2mm solid #999; }
li p { text-wrap: pretty; }
.boxes { display: grid; grid-template-columns: 20mm minmax(0, 1fr); align-content: start; gap: 1.2mm 1.5mm; line-height: 4.4mm; }
.box { display: inline-flex; align-items: center; gap: 1.6mm; white-space: nowrap; }
.box::before { content: ""; flex: none; width: 3.9mm; height: 3.9mm; border: 0.3mm solid #000; }
.rule { grid-column: 1 / -1; height: 4.6mm; border-block-end: 0.25mm solid #666; }
</style></head><body>
<header><span class="mark"></span><h1>The bishops of twelve Churches</h1><p>${set(lead)}</p></header>
<ol>${QUESTIONS.map((q) => `<li><div><p><b>${set(q.name)}</b> ${set(q.ask)}</p><p>${set(q.ours)}</p></div><div class="boxes">${q.boxes.map((b) => `<span class="box">${set(b)}</span>`).join("")}<span class="rule"></span></div></li>`).join("")}</ol>
</body></html>`;

const out = resolve(process.argv[2] ?? join(HERE, "for-a-priest.pdf"));
const page = join(tmpdir(), `bishops-${process.pid}.html`);
writeFileSync(page, html);
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const tab = await browser.newPage();
await tab.goto(`file://${page}`);
await tab.evaluate(() => document.fonts.ready);
const pdf = await tab.pdf({ path: out, format: "Letter", margin: { top: "8.5mm", bottom: "8.5mm", left: "11mm", right: "11mm" } });
await browser.close();
const sides = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
if (sides !== 1) throw new Error(`${sides} sides, and it should be one`);
console.log(`${out}: one side, ${QUESTIONS.length} questions`);
