// Lent's fasting days for a priest: one side of paper, a row for each, with a box to tick and a line to write on.
//
//   node docs/plans/update-notes/prayers/lent-fasts.mjs [<out.pdf>]
//
// Every word comes from lent-fasts.json: what our calendar says, what we would show, and the books' own words with their
// links. A quotation that is not in its `quotes` under the book it names stops the script. Made from the kit
// (docs/brand/design-kit.md), in the look of the other paper for a priest in this folder. It holds no name.

import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const { sources, quotes, days, line } = JSON.parse(readFileSync(join(HERE, "lent-fasts.json"), "utf8"));

/* ---------- The books' words are theirs ---------- */

const bare = (s) => s.toLowerCase().replace(/[‘’']/g, "'").replace(/[“”„]/g, "").replace(/[-–—]/g, " ").replace(/\s+/g, " ").trim();
const held = Object.fromEntries(Object.keys(sources).map((k) => [k, bare(quotes.filter((q) => q.s === k).map((q) => `${q.en ?? ""} ${q.say}`).join(" | "))]));
let checked = 0;
for (const d of days) {
  // A quotation belongs to the last book named before it.
  for (const m of d.books.matchAll(/“([^”]+)”/g)) {
    const named = [...d.books.slice(0, m.index).matchAll(/\[([a-z0-9]+)/g)].map((x) => x[1]).at(-1);
    if (!named || !held[named].includes(bare(m[1]).replace(/[.,]$/, ""))) throw new Error(`${d.day}: “${m[1]}” is not in the words of ${named}`);
    checked += 1;
  }
}

/* ---------- The page ---------- */

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\bSt (?=\p{Lu})/gu, "St\u00a0");
/** A book's name, linked to its page: [goa], or [goa|other words]. It takes a capital where a sentence begins. */
const words = (s) => {
  const text = esc(s);
  return text.replace(/\[([a-z0-9]+)(?:\|([^\]]+))?\]/g, (_, k, t, at) => {
    if (!sources[k]) throw new Error(`no source named ${k}`);
    const name = t || sources[k].short;
    const starts = at === 0 || /[.”] $/.test(text.slice(0, at));
    const shown = starts ? name[0].toUpperCase() + name.slice(1) : name.replace(/^The /, "the ");
    return `<a href="${esc(sources[k].url)}">${esc(shown)}</a>`;
  });
};
const box = (s) => `<span class="box">${esc(s)}</span>`;
const row = (d, i) => `
<tr><td class="day"><h2>${i + 1}. ${esc(d.day)}</h2><p>${esc(d.when)}</p></td>
<td class="books">${words(d.books)}</td>
<td class="ours"><p>${esc(d.would)}</p><div class="answer">${box("Yes")}${box("No")}</div>${d.also ? `<div class="answer"><b>${esc(d.also)}</b>${box("Yes")}${box("No")}</div>` : ""}<span class="rule"></span></td></tr>`;

const CROSS = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 176">${readFileSync(join(ROOT, "components/ui/PurifyMark.tsx"), "utf8").match(/<rect[^>]*\/>/g).join("").replace(/\s+/g, " ")}</svg>`)}`;
const face = (file) => `data:font/woff2;base64,${readFileSync(join(ROOT, "app/fonts/google", file)).toString("base64")}`;

const CSS = `
@font-face { font-family: "DM Sans"; font-weight: 100 1000; src: url(${face("dmsans-v17-rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2")}) format("woff2"); }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "DM Sans", sans-serif; font-size: 8.5pt; line-height: 1.28; color: #000; }
header { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 3.5mm; align-items: center; padding-block-end: 1.8mm; }
header b { font-weight: 650; }
.mark { grid-row: 1 / span 2; width: 5.4mm; height: 9.6mm; background: url("${CROSS}") center / contain no-repeat; print-color-adjust: exact; }
h1 { font-size: 17pt; line-height: 1.1; font-weight: 700; }
header p { font-size: 9.4pt; line-height: 1.32; text-wrap: pretty; }
table { width: 100%; border-collapse: collapse; table-layout: fixed; border-block-start: 0.5mm solid #000; }
td { vertical-align: top; padding-block: 0.9mm 1.6mm; border-block-end: 0.25mm solid #999; text-align: start; }
th { padding-block: 0.9mm 0.8mm; border-block-end: 0.25mm solid #999; text-align: start; font-size: 8.4pt; font-weight: 400; color: #444; }
.day { width: 45mm; padding-inline-end: 3mm; }
.books { padding-inline-end: 4.5mm; text-wrap: pretty; }
.ours { width: 54mm; }
h2 { font-size: 9.8pt; line-height: 1.22; font-weight: 700; }
.day p { color: #444; text-wrap: pretty; }
.ours > p { font-size: 9.6pt; line-height: 1.28; font-weight: 650; text-wrap: pretty; }
a { color: inherit; text-decoration: none; font-weight: 650; }
.answer { display: flex; gap: 0 4mm; align-items: center; margin-block-start: 1mm; font-size: 9.2pt; line-height: 3.9mm; }
.box { display: inline-flex; align-items: center; gap: 1.4mm; white-space: nowrap; }
.box::before { content: ""; width: 3.5mm; height: 3.5mm; border: 0.3mm solid #000; }
.answer b { font-size: 9.6pt; font-weight: 650; }
.rule { display: block; height: 5.1mm; border-block-end: 0.25mm solid #555; }
footer { padding-block-start: 1.5mm; font-size: 7.6pt; line-height: 1.3; }
footer b { font-weight: 650; }
`;

const BOOKS = [
  ["The Greek Archdiocese", "of America, its calendar for 2027, as the site KRIOS gives it"],
  ["The Lenten Triodion", "of Mother Mary and Archimandrite Kallistos (Ware), its “Rules of Fasting”, as the Orthodox Church in America and the Serbian Diocese of Eastern America print them"],
  ["Typikon", "the Russian one, Moscow, 2002, by chapter"],
  ["Antioch", "the Antiochian Archdiocese of North America"],
  ["Cyprus", "the Church of Cyprus, the fasts of 2027"],
  ["Ilia and the Paraclete", "a Metropolis and a monastery of the Church of Greece"],
  ["The Serbian parish", "in Stuttgart"],
  ["The Russian parish", "Holy Trinity, its calendar for 2027"],
];

const html = `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><title>The fasts of Lent 2027</title><style>${CSS}</style></head><body>
<header><span class="mark"></span><h1>The fasts of Lent 2027</h1>
<p>For the app Purify. Our calendar gives every reader one rule, whatever their Church, and tells them that it keeps common Greek practice. On these days it says “strict”, and some good books say otherwise. We would follow the Greek Archdiocese’s calendar for 2027. Where another good book allows more, we would stay strict and add <b>the line</b>: “${esc(line)}” Is each day right?</p></header>
<table><tr><th class="day">The day</th><th class="books">What the books say</th><th class="ours">What a reader would see</th></tr>${days.map(row).join("")}</table>
<footer><b>The books.</b> ${BOOKS.map(([n, w]) => `<b>${esc(n)}:</b> ${esc(w)}`).join("; ")}. What is not in English is in our own translation. Read on January 1, 2027.</footer>
</body></html>`;

const out = resolve(process.argv[2] ?? join(HERE, "lent-fasts.pdf"));
const page = join(tmpdir(), `lent-fasts-${process.pid}.html`);
writeFileSync(page, html);
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const tab = await browser.newPage();
await tab.goto(`file://${page}`);
await tab.evaluate(() => document.fonts.ready);
const pdf = await tab.pdf({ path: out, format: "Letter", margin: { top: "7mm", bottom: "6mm", left: "10mm", right: "10mm" }, printBackground: true });
await browser.close();
const sides = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
console.log(`${out}: ${sides} side${sides === 1 ? "" : "s"}, ${days.length} rows, ${checked} quotations held against the books' words`);
if (sides !== 1) process.exitCode = 1;
