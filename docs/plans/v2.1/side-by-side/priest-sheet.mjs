// The priest's sheet: five questions on the page "The Pope", and the page's own words under them.
//
//   node docs/plans/v2.1/side-by-side/priest-sheet.mjs <out.html> [<out.pdf>]
//
// One sheet of paper (Letter or A4), or a phone's page where an answer is tapped and copied. The words are read out of
// held.patch beside this file, so the sheet says what the page says, and nothing else. Made from the kit
// (docs/brand/design-kit.md): its style block whole, and the few lines this page adds. It holds no name.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");

/** A new file as the patch adds it. */
export function fromPatch(name) {
  const lines = fs.readFileSync(path.join(HERE, "held.patch"), "utf8").split("\n");
  const start = lines.indexOf(`+++ b/${name}`);
  if (start < 0) throw new Error(`held.patch adds no ${name}`);
  const body = lines.slice(start + 2);
  const end = body.findIndex((l) => !l.startsWith("+"));
  return body.slice(0, end < 0 ? undefined : end).map((l) => l.slice(1)).join("\n");
}

const PAGE = JSON.parse(fromPatch("data/side-by-side/the-pope.json"));
const VERSE = { colossians: "Colossians", matthew: "Matthew", john: "John" };

/** Text for the page. "St. Peter", "p. 39" and "Metallinos (1896)" never break in two. */
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\b(St\.|p\.|tr\.|ed\.) (?=\S)/g, "$1\u00a0").replace(/ (?=\(\d{4}\))/g, "\u00a0");

/** The least sure first. `word`: what the line beside the answer is for. */
export const FIVE = [
  {
    name: "The rock",
    ask: "We answer with St. Peter’s confession. Some Fathers, St. Cyprian among them, also say the Church was built upon Peter himself. Is the confession the right answer?",
  },
  {
    name: "The letter of 1895",
    ask: "The Church of Constantinople’s answer to Pope Leo XIII speaks for us twice. Elsewhere it is sharp, and says “Papists”. May it speak for us? If not, who should?",
  },
  {
    name: "The Synod of Jerusalem, 1672",
    ask: "It says for us how the Church is kept in the truth. Is it the right voice?",
  },
  {
    name: "Our own words",
    ask: "The short answer under the page’s title comes from no book. Is it right?",
  },
  {
    name: "The rest",
    ask: "What would you change, add or leave out?",
    open: true,
  },
];

const question = (q, i) => `
    <li class="q" id="q${i + 1}" data-name="${esc(q.name)}">
      <p class="ask"><strong>${i + 1}. ${esc(q.name)}.</strong> ${esc(q.ask)}</p>
      <div class="answer${q.open ? " open" : ""}" role="group" aria-label="The answer to ${i + 1}">
        ${q.open ? "" : `<button type="button" aria-pressed="false">Yes</button>
        <button type="button" aria-pressed="false">No</button>
        `}<input id="word${i + 1}" type="text" maxlength="400" autocomplete="off" aria-label="A word on ${i + 1}" placeholder="${q.open ? "A word" : "Or a word"}">
      </div>
    </li>`;

/** A quotation, the words the page prints brighter set in bold. */
const said = ({ quote, bright = [] }) => {
  let out = "", at = 0;
  for (const words of bright) {
    const from = quote.indexOf(words, at);
    if (from < 0) throw new Error(`not in the quotation: ${words}`);
    out += `${esc(quote.slice(at, from))}<strong>${esc(words)}</strong>`;
    at = from + words.length;
  }
  return `“${out}${esc(quote.slice(at))}”`;
};

const source = (c) =>
  c.kind === "scripture"
    ? `${VERSE[c.book]} ${c.chapter}:${c.from}`
    : `<a href="${esc(c.scan)}">${esc([c.author, c.work, c.place, c.edition].filter(Boolean).join(", "))}</a>`;

const side = (label, s) => `<div><p class="who">${label}</p> <p>${said(s)}</p> <p class="src">${s.who ? esc(s.who) : source(s.cite)}</p></div>`;

const part = (p) => `
    <article>
      <h3>${esc(p.question)}</h3>
      <div class="both"><p class="who">Both</p> <p>${said(p.both)}</p> <p class="src">${source(p.both.cite)}</p></div>
      <div class="pair">${side("Orthodox", p.orthodox)}${side("Catholic", p.beside)}</div>
    </article>`;

const CSS = `
/* This page's own lines, from the kit's tokens. */
.five { margin: 0; padding: 0; list-style: none; }
.q { padding-block: var(--k-space-5); border-block-start: 1px solid var(--k-line); }
.k-page .ask { margin: 0 0 var(--k-space-4); max-width: none; line-height: 1.5; text-wrap: pretty; }
.k-page strong { font-weight: 600; color: var(--k-ink); }
.answer { display: grid; grid-template-columns: 64px 64px minmax(0, 1fr); gap: var(--k-space-2); }
.answer.open { grid-template-columns: minmax(0, 1fr); }
.answer button, .answer input {
  min-height: var(--k-target); width: 100%; border-radius: var(--k-radius-pill); border: 1px solid var(--k-line-strong);
  background-color: transparent; color: var(--k-ink); font-family: var(--k-font-sans);
}
.answer button { padding: 6px var(--k-space-2); font-size: 15px; line-height: 18px; font-weight: 600; cursor: pointer; }
.answer button[aria-pressed="true"] { background-color: var(--k-ink); border-color: transparent; color: var(--k-ground); }
.answer input { padding: 6px var(--k-space-4); font-size: 16px; line-height: 22px; outline: 0; }
.answer input::placeholder { color: var(--k-ink-3); opacity: 1; }
.answer input:focus { background-color: var(--k-card); }
.words { margin-block-start: var(--k-space-7); }
.words h2 { margin: 0; font-size: clamp(var(--k-text-title-sm), 1vw + 18px, 26px); line-height: 1.25; font-weight: 600; color: var(--k-ink); }
.k-page .head p { margin: var(--k-space-2) 0 0; max-width: none; font-size: var(--k-text-ui); line-height: 20px; color: var(--k-ink-3); }
.words article { padding-block: var(--k-space-6) 0; }
.words h3 { margin: 0 0 var(--k-space-3); font-size: var(--k-text-lede); line-height: 25px; font-weight: 600; color: var(--k-ink); text-wrap: balance; }
.words article p { margin: 0; max-width: none; line-height: 1.5; text-wrap: pretty; }
.words .pair, .words .both { display: grid; gap: var(--k-space-5); margin-block-start: var(--k-space-5); }
.words .both { gap: 0; }
.words article .who { margin-block-end: 2px; font-size: var(--k-text-ui); line-height: 20px; font-weight: 600; color: var(--k-ink); }
.words article .src { margin-block-start: 4px; font-size: var(--k-text-ui); line-height: 20px; color: var(--k-ink-3); }
.words .src a { display: inline-block; padding-block: 12px; margin-block: -12px; color: var(--k-ink-3); }
.k-page .told { margin: var(--k-space-3) 0 0; font-size: var(--k-text-ui); line-height: 20px; color: var(--k-ink-2); }
.k-page .told:empty { display: none; }
.by-hand { display: block; width: 100%; min-height: 220px; margin-block-start: var(--k-space-3); padding: var(--k-space-3) var(--k-space-4); border: 1px solid var(--k-line-strong); border-radius: var(--k-radius-md); background-color: var(--k-card); color: var(--k-ink); font: 16px/22px var(--k-font-sans); }
.by-hand[hidden] { display: none; }
@media (min-width: 760px) { .words .pair { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--k-space-6); } }

/* One sheet of paper: black on white, the questions first with a box to tick and a line to write on, the two sides in
   two columns under them. */
@page { margin: 8mm 10mm; }
@media print {
  :root, :root[data-theme], :root[data-reading-mode] { --k-ground: #ffffff; --k-card: #ffffff; --k-ink-base: #000000; --k-ink-2-share: 100%; --k-ink-3-share: 78%; color-scheme: light; }
  body { background: none; }
  .k-page { max-width: none; padding: 0; }
  .k-title { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 3mm; align-items: center; margin: 0 0 2mm; text-align: start; }
  .k-title::after { display: none; }
  .k-mark { grid-row: 1 / span 2; width: 4.5mm; height: 8mm; margin: 0; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .k-title h1 { font-size: 15pt; line-height: 1.1; }
  .k-page .k-lede { grid-column: 2; margin: 0.6mm 0 0; max-width: none; font-size: 9.6pt; line-height: 1.3; }
  .five { columns: 2; column-gap: 7mm; }
  .q { break-inside: avoid; padding-block: 1.6mm 2.4mm; border-color: #999999; }
  .k-page .ask { margin: 0 0 0.8mm; font-size: 9.6pt; line-height: 1.32; }
  .answer, .answer.open { grid-template-columns: auto auto minmax(0, 1fr); gap: 3mm; align-items: end; }
  .answer.open { grid-template-columns: minmax(0, 1fr); }
  .answer button, .answer button[aria-pressed="true"] { min-height: 0; width: auto; padding: 0; border: 0; border-radius: 0; background: none; color: #000000; font-size: 9.6pt; line-height: 3.8mm; display: inline-flex; align-items: center; gap: 1.2mm; }
  .answer button::before { content: ""; width: 3.4mm; height: 3.4mm; border: 0.3mm solid #000000; }
  .answer button[aria-pressed="true"]::before { background-color: #000000; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .answer input { min-height: 0; height: 6mm; padding: 0; border: 0; border-radius: 0; border-block-end: 0.25mm solid #666666; font-size: 9pt; line-height: 1.2; }
  .answer input::placeholder { color: transparent; }
  .words { margin: 0; padding-block-start: 2mm; border-block-start: 0.5mm solid #000000; }
  .head { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 6mm; align-items: baseline; }
  .words h2 { font-size: 11pt; line-height: 1.2; }
  .k-page .head p { margin: 0; font-size: 8.4pt; line-height: 1.3; text-align: end; }
  .words article:first-of-type p { text-wrap: balance; }
  .words article { break-inside: avoid; padding-block: 2.6mm 0; }
  .words h3 { margin: 0 0 0.6mm; font-size: 10pt; line-height: 1.25; }
  .words article p { font-size: 9.3pt; line-height: 1.32; }
  .words .pair { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7mm; margin-block-start: 1.2mm; }
  .words .both { display: block; margin: 0; font-size: 9.3pt; line-height: 1.32; }
  .words article .who { margin: 0; font-size: 9.3pt; line-height: 1.32; }
  .words .pair { font-size: 9.3pt; line-height: 1.32; }
  .words .both p, .words .pair p + p { display: inline; }
  /* The two columns are named once, at their head. */
  .words .pair:not(.few) .who { display: none; }
  .words article .src { margin: 0; font-size: 8.4pt; line-height: 1.3; }
  .words .src a { display: inline; padding: 0; margin: 0; }
  .k-page a { text-decoration: none; }
  .k-actions, .told, .by-hand { display: none; }
}
`;

const JS = `
{
  const KEY = "purify-side-by-side-the-pope", qs = [...document.querySelectorAll(".q")], told = document.getElementById("told"), hand = document.getElementById("by-hand");
  let answers = {};
  const field = (q) => q.querySelector("input"), picks = (q) => [...q.querySelectorAll(".answer button")];
  function draw() { for (const q of qs) { const a = answers[q.id] || {}; for (const b of picks(q)) b.setAttribute("aria-pressed", String(a.say === b.textContent)); if (document.activeElement !== field(q)) field(q).value = a.word || ""; } }
  function keep() { told.textContent = ""; hand.hidden = true; try { localStorage.setItem(KEY, JSON.stringify(answers)); } catch { /* a browser that keeps nothing still shows the page */ } }
  const text = () => ["The Pope, side by side, my priest's word:", ...qs.map((q, i) => { const a = answers[q.id] || {}, word = (a.word || "").trim(); return (i + 1) + ". " + q.dataset.name + ": " + ([a.say, word].filter(Boolean).join(", ") || "not asked"); })].join("\\n");
  for (const q of qs) {
    for (const b of picks(q)) b.addEventListener("click", () => { const a = (answers[q.id] ||= {}); a.say = a.say === b.textContent ? "" : b.textContent; keep(); draw(); });
    field(q).addEventListener("input", () => { (answers[q.id] ||= {}).word = field(q).value; keep(); });
  }
  document.getElementById("copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(text()); told.textContent = "Copied. Paste it in the Overseer’s chat, with your own yes."; }
    catch { hand.value = text(); hand.hidden = false; hand.focus(); hand.select(); told.textContent = "Copy these words, and paste them in the Overseer’s chat, with your own yes."; }
  });
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ answers }));
  const start = (d) => { try { answers = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { answers = {}; } if (d?.answers) answers = d.answers; draw(); };
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
`;

const names = PAGE.shared.saints.map((s) => s.short);

export function page() {
  const kit = fs.readFileSync(path.join(ROOT, "docs/brand/kit/artifact-template.html"), "utf8").match(/<style>([\s\S]*?)<\/style>/)[1];
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Pope, side by side</title>
<meta name="claude:search" content="Five short questions for a priest on a page about the Pope, told by the Orthodox and by the Catholics, each in its own words. Under them stand the page's words, whole, with each book, page and scan. Tap yes or no or write a word, copy the answers, or print it as one sheet.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap">
<style>${kit}${CSS}</style>
</head>
<body>
<main class="k-page">
  <header class="k-title">
    <span class="k-mark" role="img" aria-label="Purify"></span>
    <h1>The Pope, side by side</h1>
    <p class="k-lede">A page for people who search “${esc(PAGE.question)}” No one sees it before a priest’s word.</p>
  </header>
  <ol class="five">${FIVE.map(question).join("")}
  </ol>
  <div class="k-actions"><button class="k-button" type="button" id="copy">Copy the answers</button></div>
  <p class="told" id="told" role="status"></p>
  <textarea class="by-hand" id="by-hand" aria-label="The answers, to copy" readonly hidden></textarea>
  <section class="words">
    <div class="head">
      <h2>The page, word for word</h2>
      <p>Each quotation was read on its book’s own page on December 26, 2026. “…” is where words are left out.</p>
    </div>
    <article>
      <h3>${esc(PAGE.question)}</h3>
      <p>${esc(PAGE.answer)}</p>
      <p>${esc(PAGE.shared.say)}: ${esc(names.slice(0, -1).join(", "))} and ${esc(names.at(-1))}. ${esc(PAGE.parting.say)}:</p>
      <div class="pair few">${side("Orthodox", PAGE.parting.orthodox)}${side("Catholic", PAGE.parting.beside)}</div>
    </article>${PAGE.parts.map(part).join("")}
  </section>
</main>
<script>${JS}</script>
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
    for (const [format, file] of [["Letter", path.resolve(process.argv[3])], ["A4", path.resolve(process.argv[3]).replace(/\.pdf$/, "-a4.pdf")]]) {
      const pdf = await tab.pdf({ path: file, format, preferCSSPageSize: false, margin: { top: "8mm", bottom: "8mm", left: "10mm", right: "10mm" } });
      const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
      console.log(`${file} ${format}: ${pages} page${pages === 1 ? "" : "s"}`);
      if (pages !== 1) process.exitCode = 1;
    }
    await browser.close();
  }
}
