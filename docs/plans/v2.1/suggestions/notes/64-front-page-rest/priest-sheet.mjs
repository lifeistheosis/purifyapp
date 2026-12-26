// The priest's sheet: the three lines on the Church under "Learn." on the front page, each with the sentence under it.
//
//   node docs/plans/v2.1/suggestions/notes/64-front-page-rest/priest-sheet.mjs <out.html> [<out.pdf>]
//
// One side of paper, Letter, in the look of the other priest sheets (docs/plans/v2.1/side-by-side/priest-sheet.mjs).
// Made from the kit (docs/brand/design-kit.md): its style block whole, and the few lines this page adds. It holds no name.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../../../..");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\bSt\. (?=\S)/g, "St.\u00a0");

/** `line`: Ven's own yes, December 26, 2026. `under`: the sentence that stands under it, out of our own pages. `from`: what it
 *  rests on. `opens`: the page it leads to. */
export const THREE = [
  {
    line: "About the Church of the first millennium.",
    under: "Around the year 155 St. Justin Martyr described the Sunday Eucharist to a pagan emperor. The Divine Liturgy keeps its shape to this day.",
    from: "St. Justin, First Apology 65 and 67",
    opens: "our history of the Church, year by year",
    ask: "We mean the Church before East and West were parted. May we say it so?",
  },
  {
    line: "About the Church that gathered the Scriptures.",
    under: "The Bible did not come to the Church from outside: she received it, read it in her assemblies and handed it on.",
    from: "our own words",
    opens: "our study on the canon of Scripture",
    ask: "Our study says that the Church received the books, read them, and wrote down their list over four centuries. Is “gathered” the right word?",
  },
  {
    line: "About the Church the apostles left us.",
    under: "She keeps what the Apostles taught and is shepherded by those they appointed and their successors.",
    from: "St. Clement of Rome, To the Corinthians 44",
    opens: "our study on the one Church",
    ask: "The Church is Christ’s, and the apostles handed her on. Is “the apostles left us” right, or does it say too little?",
  },
];

const ANSWER = `<div class="answer"><span class="box">Yes</span><span class="box">No</span><span class="rule"></span><span class="rule whole"></span></div>`;

const question = (q, i) => `
    <li class="q">
      <p class="line"><strong>${i + 1}. Learn.</strong> ${esc(q.line)}</p>
      <p class="under">${esc(q.under)}</p>
      <p class="opens">From: ${esc(q.from)}. It opens ${esc(q.opens)}.</p>
      <p class="ask">${esc(q.ask)}</p>
      ${ANSWER}
    </li>`;

const CROSS = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 176">${fs.readFileSync(path.join(ROOT, "components/ui/PurifyMark.tsx"), "utf8").match(/<rect[^>]*\/>/g).join("").replace(/\s+/g, " ")}</svg>`)}`;

const CSS = `
:root, :root[data-theme], :root[data-reading-mode] { --k-ground: #ffffff; --k-card: #ffffff; --k-ink-base: #000000; --k-ink-2-share: 100%; --k-ink-3-share: 78%; color-scheme: light; }
body { background: none; }
.k-page { max-width: none; padding: 0; }
.k-title { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 4mm; align-items: center; margin: 0 0 4mm; text-align: start; }
.k-title::after { display: none; }
.k-mark { grid-row: 1 / span 2; width: 6mm; height: 10.7mm; margin: 0; background: url("${CROSS}") center / contain no-repeat; -webkit-mask: none; mask: none; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
.k-title h1 { font-size: 19pt; line-height: 1.1; }
.k-page .k-lede { grid-column: 2; margin: 1mm 0 0; max-width: none; font-size: 11pt; line-height: 1.35; }
.three { margin: 0; padding: 0; list-style: none; border-block-start: 0.5mm solid #000000; }
.q { break-inside: avoid; padding-block: 5mm 2.5mm; }
.k-page .q p { margin: 0; max-width: none; text-wrap: pretty; }
.k-page .q .line { font-size: 15pt; line-height: 1.3; }
.k-page strong { font-weight: 600; color: var(--k-ink); }
.k-page .q .under { margin-block-start: 1.5mm; font-size: 11.5pt; line-height: 1.45; }
.k-page .q .opens { margin-block-start: 1mm; font-size: 9.5pt; line-height: 1.4; color: var(--k-ink-3); }
.k-page .q .ask { margin-block: 3mm 1mm; font-size: 11.5pt; line-height: 1.45; }
.k-page .q .ask:first-child { margin-block-start: 0; }
.answer { display: grid; grid-template-columns: auto auto minmax(0, 1fr); gap: 0 5mm; align-items: end; font-size: 11.5pt; line-height: 4.6mm; }
.box { display: inline-flex; align-items: center; gap: 1.6mm; }
.box::before { content: ""; width: 4.2mm; height: 4.2mm; border: 0.3mm solid #000000; }
.rule { height: 7.6mm; border-block-end: 0.25mm solid #666666; }
.rule.whole { grid-column: 1 / -1; }
`;

export function page() {
  const missing = THREE.filter((q) => !q.under || !q.from || !q.opens);
  if (missing.length) throw new Error(`no sentence yet under: ${missing.map((q) => q.line).join(" ")}`);
  const kit = fs.readFileSync(path.join(ROOT, "docs/brand/kit/artifact-template.html"), "utf8").match(/<style>([\s\S]*?)<\/style>/)[1];
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<title>Three lines on the Church</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap">
<style>${kit}${CSS}</style>
</head>
<body>
<main class="k-page">
  <header class="k-title">
    <span class="k-mark" role="img" aria-label="Purify"></span>
    <h1>Three lines on the Church</h1>
    <p class="k-lede">They will stand on Purify’s front page, one at a time, for people who are new to the Church. No one sees them before a priest’s word.</p>
  </header>
  <ol class="three">${THREE.map(question).join("")}
    <li class="q">
      <p class="ask"><strong>4. The sentence under each line</strong> is ours, and rests on what is named below it. Are all three right? If not, what would you change?</p>
      ${ANSWER}
    </li>
  </ol>
</main>
</body>
</html>
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = path.resolve(process.argv[2] || path.join(HERE, "priest-sheet.html"));
  fs.writeFileSync(out, page());
  console.log(`${out} ${Math.round(fs.statSync(out).size / 1024)} KB`);
  if (process.argv[3]) {
    const { createRequire } = await import("node:module");
    const { chromium } = createRequire(import.meta.url)("playwright");
    const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
    const tab = await browser.newPage();
    await tab.goto(`file://${out}`, { waitUntil: "networkidle" });
    await tab.evaluate(() => document.fonts.ready);
    const pdf = await tab.pdf({ path: path.resolve(process.argv[3]), format: "Letter", preferCSSPageSize: false, margin: { top: "11mm", bottom: "11mm", left: "13mm", right: "13mm" } });
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    console.log(`${process.argv[3]}: ${pages} page${pages === 1 ? "" : "s"}`);
    if (pages !== 1) process.exitCode = 1;
    await browser.close();
  }
}
