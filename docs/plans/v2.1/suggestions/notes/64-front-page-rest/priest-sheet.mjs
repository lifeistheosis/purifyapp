// The priest's sheet: what the front page says of the Church. First its answer to the question newcomers ask most, with the
// four Apostles under it, then the three lines under "Learn." and the one under "Discover.", each with its sentence. At the
// end two small things that wait for a priest too: the words of a short film (docs/plans/promo-edits/edit-8/RECORD.md) and
// the lilies of the Dormition (../54-profile-pieces/README.md).
//
//   node docs/plans/v2.1/suggestions/notes/64-front-page-rest/priest-sheet.mjs <out.html> [<out.pdf>]
//
// Both sides of one sheet, Letter, in the look of the other priest sheets (docs/plans/v2.1/side-by-side/priest-sheet.mjs).
// Made from the kit (docs/brand/design-kit.md): its style block whole, and the few lines this page adds. It holds no name.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../../../..");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\bSt\. (?=\S)/g, "St.\u00a0");

/** The answer to "where did the Church of the Apostles go?", Ven's own question and his own answer in short ("it's our church
 *  still being continued", December 26, 2026). The words are ours, with his yes the same evening ("Yes to the words"). */
export const FIRST = {
  line: "Where did the Church of the Apostles go? She never left.",
  under: "The Orthodox Church is that same Church, continued to this day.",
  from: "our own words",
  opens: "our page of the Churches and their bishops, from Christ to today",
  ask: "A Christian who is not Orthodox reads this first. Is it true as it stands, and is it said with love?",
};

/** Under it, since December 27, 2026: Christ, and four Apostles by their icons ("Four Apostles", versions/README.md). That it
 *  begins with Christ is Ven's own word, in the Suggestions chat, December 26, 22:05 UTC: "it would be better if you started it
 *  off with Jesus Christ and then it goes down all the way". St. Clement's words are the library's own copy
 *  (data/saints/clement-of-rome/first-epistle-to-the-corinthians.json). Eusebius was read at newadvent.org/fathers/2501.htm. */
export const NAMES = {
  line: "Under it, Christ and four Apostles.",
  under: "Jesus Christ stands first and alone. Then each Apostle with his Church, and its bishop today.",
  from: "St. Clement of Rome, To the Corinthians 42: “Christ therefore was sent forth by God, and the apostles by Christ”; Eusebius, Church History II.1, II.16 and III.36; and, for St. Andrew, the tradition of Constantinople",
  picture: "four-for-the-priest.jpg",
  asks: [
    "May Christ stand first, over the line?",
    "St. James, the Lord’s brother, and St. Mark were not of the Twelve. May both stand under the words “The Apostles”?",
    "One line stands under these four: “And the Churches of Cyprus, Greece, Georgia, Bulgaria, Russia, Serbia, Romania and other lands.” Is that fair to the others?",
  ],
};

/** `line`: Ven's own yes, December 26, 2026. `under`: the sentence that stands under it, out of our own pages. `from`: what it
 *  rests on. `opens`: the page it leads to. */
export const THREE = [
  {
    line: "About the Church of the first millennium.",
    under: "Around the year 155 St. Justin Martyr described the Sunday Eucharist to a pagan emperor. The Divine Liturgy keeps its shape to this day.",
    from: "St. Justin, First Apology 65 and 67",
    opens: "our history of the Church, year by year",
    ask: "We mean the Church before East and West were parted. May we say it so?",
    short: true,
  },
  {
    line: "About the Church that gathered the Scriptures.",
    under: "The Bible did not come to the Church from outside: she received it, read it in her assemblies and handed it on.",
    from: "our own words",
    opens: "our study on the canon of Scripture",
    ask: "Our study says that the Church received the books, read them, and wrote down their list over four centuries. Is “gathered” the right word?",
    short: true,
  },
  {
    line: "About the Church the Apostles left us.",
    under: "She keeps what the Apostles taught and is shepherded by those they appointed and their successors.",
    from: "St. Clement of Rome, To the Corinthians 44",
    opens: "our study on the one Church",
    ask: "The Church is Christ’s, and the Apostles handed her on. Is “the Apostles left us” right, or does it say too little?",
    short: true,
  },
];

/** The heading has his yes ("The Apostles, and those they taught", December 26, 2026). The sentence under it is ours. */
export const DISCOVER = {
  line: "The Apostles, and those they taught.",
  under: "St. Ignatius and St. Polycarp learned from the Apostle John himself. Read them, and the saints of every century since.",
  from: "The Martyrdom of St. Ignatius, 3: “they had both, in old times, been disciples of St. John the Apostle”",
  opens: "our library of saints",
  ask: "May we say this of both?",
  short: true,
};

export const FILM = {
  line: "A short film: how an Orthodox Christian is laid to rest.",
  under: "“When an Orthodox Christian dies, his body is laid facing east, so when the dead are raised he rises facing Christ, the cross in his hands.”",
  from: "Archpriest D. Sokolof, A Manual of the Orthodox Church’s Divine Services (1899); Archpriest Seraphim Slobodskoy, The Law of God",
  asks: [
    "Is it right as it stands? The older manuals put an icon in a layman’s hands, and a cross in a priest’s or a bishop’s. The Law of God names either.",
    "For about a second Christ’s name stands over a skull, and at the end red falls on it: Adam’s skull, under the Cross, and the Blood of Christ. Is that fitting?",
  ],
};

export const LILIES = {
  line: "White lilies for the Dormition.",
  under: "A reader may wear them round his picture at the feast. On two Greek islands lilies are laid before the icon of the Mother of God in spring, and are said to bloom again in August.",
  from: "a parish’s tradition on Kefalonia, and a custom on Leipsoi since 1943. We found it in no book",
  ask: "Do you know the custom, and may lilies stand for the feast?",
};

const LEARN = new Map(THREE.map((q) => [q, " Learn."]));
const FRONT = [FIRST, NAMES, THREE[0], THREE[1]];
const BACK = [THREE[2], DISCOVER];
const SMALL = [FILM, LILIES];
const SHEET = [...FRONT, ...BACK, ...SMALL];

/** `short`: one line to write on, where the question wants few words, so that a side of paper holds them. */
const answer = (short) => `<div class="answer"><span class="box">Yes</span><span class="box">No</span><span class="rule"></span>${short ? "" : `<span class="rule whole"></span>`}</div>`;

const picture = (name) => `<img class="picture" alt="" src="data:image/jpeg;base64,${fs.readFileSync(path.join(HERE, "versions", name)).toString("base64")}">`;

const question = (q) => `
    <li class="q${q.picture ? " beside" : ""}">
      ${q.picture ? `${picture(q.picture)}<div>` : ""}
      <p class="line"><strong>${SHEET.indexOf(q) + 1}.${LEARN.get(q) ?? (q === DISCOVER ? " Discover." : "")}</strong> ${esc(q.line)}</p>
      <p class="under">${esc(q.under)}</p>
      <p class="opens">From: ${esc(q.from)}.${q.opens ? ` It opens ${esc(q.opens)}.` : ""}</p>
      ${q.asks ? q.asks.map((a) => `<p class="ask">${esc(a)}</p>${answer(true)}`).join("") : `<p class="ask">${esc(q.ask)}</p>${answer(q.short)}`}
      ${q.picture ? "</div>" : ""}
    </li>`;

const CROSS = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 176">${fs.readFileSync(path.join(ROOT, "components/ui/PurifyMark.tsx"), "utf8").match(/<rect[^>]*\/>/g).join("").replace(/\s+/g, " ")}</svg>`)}`;

const CSS = `
:root, :root[data-theme], :root[data-reading-mode] { --k-ground: #ffffff; --k-card: #ffffff; --k-ink-base: #000000; --k-ink-2-share: 100%; --k-ink-3-share: 78%; color-scheme: light; }
body { background: none; }
.k-page { max-width: none; padding: 0; }
.k-title { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 4mm; align-items: center; margin: 0 0 3mm; text-align: start; }
.k-title::after { display: none; }
.k-mark { grid-row: 1 / span 2; width: 6mm; height: 10.7mm; margin: 0; background: url("${CROSS}") center / contain no-repeat; -webkit-mask: none; mask: none; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
.k-title h1 { font-size: 19pt; line-height: 1.1; }
.k-page .k-lede { grid-column: 2; margin: 1mm 0 0; max-width: none; font-size: 11pt; line-height: 1.35; }
.three { margin: 0; padding: 0; list-style: none; border-block-start: 0.5mm solid #000000; }
.q { break-inside: avoid; padding-block: 3.2mm 1.2mm; }
.k-page .q p { margin: 0; max-width: none; text-wrap: pretty; }
.k-page .q .line { font-size: 14pt; line-height: 1.28; }
.k-page strong { font-weight: 600; color: var(--k-ink); }
.k-page .q .under { margin-block-start: 1.2mm; font-size: 11pt; line-height: 1.4; }
.k-page .q .opens { margin-block-start: 1mm; font-size: 9.5pt; line-height: 1.4; color: var(--k-ink-3); }
.k-page .q .ask { margin-block: 2.2mm 0.6mm; font-size: 11pt; line-height: 1.4; }
.k-page .q .ask:first-child { margin-block-start: 0; }
.answer { display: grid; grid-template-columns: auto auto minmax(0, 1fr); gap: 0 5mm; align-items: end; font-size: 11.5pt; line-height: 4.6mm; }
.box { display: inline-flex; align-items: center; gap: 1.6mm; }
.box::before { content: ""; width: 4.2mm; height: 4.2mm; border: 0.3mm solid #000000; }
.rule { height: 6.7mm; border-block-end: 0.25mm solid #666666; }
.rule.whole { grid-column: 1 / -1; }
.beside { display: grid; grid-template-columns: minmax(0, 1fr) 62mm; column-gap: 7mm; align-items: start; }
.beside > div { grid-column: 1; grid-row: 1; }
.beside > .picture { grid-column: 2; grid-row: 1; width: 62mm; height: auto; margin-block-start: 1mm; border-radius: 2mm; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
.back { break-before: page; }
.k-page .small-title { margin: 7mm 0 3mm; font-size: 15pt; line-height: 1.2; font-weight: 700; }
`;

export function page() {
  const missing = SHEET.filter((q) => !q.under || !q.from);
  if (missing.length) throw new Error(`no sentence yet under: ${missing.map((q) => q.line).join(" ")}`);
  const kit = fs.readFileSync(path.join(ROOT, "docs/brand/kit/artifact-template.html"), "utf8").match(/<style>([\s\S]*?)<\/style>/)[1];
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<title>The Church on our front page</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap">
<style>${kit}${CSS}</style>
</head>
<body>
<main class="k-page">
  <header class="k-title">
    <span class="k-mark" role="img" aria-label="Purify"></span>
    <h1>The Church on our front page</h1>
    <p class="k-lede">These words will stand on Purify’s front page, for people who are new to the Church. No one sees them before a priest’s word. Please mark any word you would change.</p>
  </header>
  <ol class="three">${FRONT.map(question).join("")}
  </ol>
  <ol class="three back">${BACK.map(question).join("")}
  </ol>
  <h2 class="small-title">Two small things, not on the front page</h2>
  <ol class="three">${SMALL.map(question).join("")}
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
    const pdf = await tab.pdf({ path: path.resolve(process.argv[3]), format: "Letter", preferCSSPageSize: false, margin: { top: "10mm", bottom: "9mm", left: "13mm", right: "13mm" } });
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    console.log(`${process.argv[3]}: ${pages} page${pages === 1 ? "" : "s"}`);
    if (pages !== 2) process.exitCode = 1;
    await browser.close();
  }
}
