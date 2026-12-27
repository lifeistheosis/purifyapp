// The priest's sheet: five questions on the page "The Pope", and the page's own words under them.
//
//   node docs/plans/v2.1/side-by-side/priest-sheet.mjs <out.html> [<out.pdf>]
//
// One sheet of paper with two sides (Letter or A4), or a phone's page where an answer is tapped and copied. The words are
// read out of held.patch beside this file, so the sheet says what the page says, and nothing else. Made from the kit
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

/** The page's other words: its one new line, out of the patch, and the names of its three doors, out of the app. */
const EN = JSON.parse(fs.readFileSync(path.join(ROOT, "lib/i18n/messages/en.json"), "utf8"));
const NOTE = JSON.parse(/^\+ {2}"sideBySide\.note": (".*"),$/m.exec(fs.readFileSync(path.join(HERE, "held.patch"), "utf8"))[1]);
const DOORS = {
  beliefs: EN["onboard.day1.theology.title"],
  schism: /slug: "great-schism-1054",\s+title: "([^"]+)"/.exec(fs.readFileSync(path.join(ROOT, "lib/history/events.ts"), "utf8"))[1],
  liturgy: EN["start.liturgy.title"],
};

/** Text for the page. "St. Peter", "p. 39" and "Metallinos (1896)" never break in two. */
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\b(St\.|p\.|tr\.|ed\.) (?=\S)/g, "$1\u00a0").replace(/ (?=\(\d{4}\))/g, "\u00a0");

/** The least sure first. */
export const FIVE = [
  {
    name: "The rock",
    ask: "We answer with St. Peter’s confession. Our source, a letter of 1895, says that all the Fathers read the verse so. We left that out: some, St. Cyprian among them, say the Church was built upon Peter himself. Is the confession the right answer?",
  },
  {
    name: "The letter of 1895",
    ask: "The Church of Constantinople’s letter speaks for us three times. Right beside the passages we took, it is sharp: it says “Papists”, and that St. Peter’s work at Rome is “totally unknown to history”. The page leaves this out. May the letter speak for us? If not, whose words should?",
  },
  {
    name: "The last word",
    ask: "We answer: an Ecumenical Council. Many Orthodox teachers add that the whole Church must also receive it. Is our answer enough?",
  },
  {
    name: "St. Gregory",
    ask: "His words stand as what both keep. He wrote them while refusing the title “Universal Pope”, and the page does not say so. Should it?",
  },
  {
    name: "Our own words",
    ask: "What stands without quotation marks is ours, the short answer above all. Is it right? And what else would you change, add or leave out?",
  },
];

const question = (q, i) => `
    <li class="q" id="q${i + 1}" data-name="${esc(q.name)}">
      <p class="ask"><strong>${i + 1}. ${esc(q.name)}.</strong> ${esc(q.ask)}</p>
      <div class="answer" role="group" aria-label="The answer to ${i + 1}">
        <button type="button" aria-pressed="false">Yes</button>
        <button type="button" aria-pressed="false">No</button>
        <input id="word${i + 1}" type="text" maxlength="400" autocomplete="off" aria-label="A word on ${i + 1}" placeholder="Or a word">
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
    ? `${VERSE[c.book]}\u00a0${c.chapter}:${c.from}, King James Version`
    : `<a href="${esc(c.scan)}">${esc([c.author, c.work, c.place, c.edition].filter(Boolean).join(", "))}</a>`;

const side = (label, s) => `<div><p class="who">${label}</p> <p>${said(s)}</p> <p class="src">${s.who ? esc(s.who) : source(s.cite)}</p></div>`;

const part = (p) => `
    <article>
      <h3>${esc(p.question)}</h3>
      <div class="both"><p class="who">Both</p> <p>${said(p.both)}</p> <p class="src">${source(p.both.cite)}</p>${p.both.also ? ` <p class="also">${esc(p.both.also)}</p>` : ""}</div>
      <div class="pair">${side("Orthodox", p.orthodox)}${side("Catholic", p.beside)}</div>
    </article>`;

/** The logo's own four bars, black for paper, out of the component the app draws it with. */
const CROSS = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 176">${fs.readFileSync(path.join(ROOT, "components/ui/PurifyMark.tsx"), "utf8").match(/<rect[^>]*\/>/g).join("").replace(/\s+/g, " ")}</svg>`)}`;

const CSS = `
/* This page's own lines, from the kit's tokens. */
.five { margin: 0; padding: 0; list-style: none; }
.q { padding-block: var(--k-space-5); border-block-start: 1px solid var(--k-line); }
.k-page .ask { margin: 0 0 var(--k-space-4); max-width: none; line-height: 1.5; text-wrap: pretty; }
.k-page strong { font-weight: 600; color: var(--k-ink); }
.answer { display: grid; grid-template-columns: 64px 64px minmax(0, 1fr); gap: var(--k-space-2); }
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
.words article > p + p { margin-block-start: var(--k-space-3); }
.words .pair, .words .both { display: grid; gap: var(--k-space-5); margin-block-start: var(--k-space-5); }
.words article .note { margin-block-start: var(--k-space-5); }
.words .both { gap: 0; }
.words article .who { margin-block-end: 2px; font-size: var(--k-text-ui); line-height: 20px; font-weight: 600; color: var(--k-ink); }
.words article .src { margin-block-start: 4px; font-size: var(--k-text-ui); line-height: 20px; color: var(--k-ink-3); }
.words .src a { display: inline-block; padding-block: 12px; margin-block: -12px; color: var(--k-ink-3); }
.words article .also { margin-block-start: var(--k-space-3); }
.k-page .words .doors { margin: var(--k-space-6) 0 0; max-width: none; line-height: 1.5; }
.k-page .told { margin: var(--k-space-3) 0 0; font-size: var(--k-text-ui); line-height: 20px; color: var(--k-ink-2); }
.k-page .told:empty { display: none; }
.by-hand { display: block; width: 100%; min-height: 220px; margin-block-start: var(--k-space-3); padding: var(--k-space-3) var(--k-space-4); border: 1px solid var(--k-line-strong); border-radius: var(--k-radius-md); background-color: var(--k-card); color: var(--k-ink); font: 16px/22px var(--k-font-sans); }
.by-hand[hidden], .turn { display: none; }
@media (min-width: 760px) { .words .pair { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--k-space-6); } }

/* One sheet of paper, both sides, black on white. The front: the questions, each with two boxes to tick and two lines to
   write on, and the words the page opens with. The back: the page's four questions, the two sides in two columns. */
@page { margin: 8mm 10mm; }
@media print {
  :root, :root[data-theme], :root[data-reading-mode] { --k-ground: #ffffff; --k-card: #ffffff; --k-ink-base: #000000; --k-ink-2-share: 100%; --k-ink-3-share: 78%; color-scheme: light; }
  body { background: none; }
  .k-page { max-width: none; padding: 0; }
  .k-title { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 4mm; align-items: center; margin: 0 0 3mm; text-align: start; }
  .k-title::after { display: none; }
  /* The cross as lines, not as a mask: a mask leaves a hair of grey round it in some PDF readers. */
  .k-mark { grid-row: 1 / span 2; width: 6mm; height: 10.7mm; margin: 0; background: url("${CROSS}") center / contain no-repeat; -webkit-mask: none; mask: none; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .k-title h1 { font-size: 19pt; line-height: 1.1; }
  .k-page .k-lede { grid-column: 2; margin: 1mm 0 0; max-width: none; font-size: 11pt; line-height: 1.35; }
  .q { break-inside: avoid; padding-block: 2.4mm; border: 0; }
  .five { padding-block-end: 1.2mm; border-block-start: 0.5mm solid #000000; }
  .k-page .ask { margin: 0 0 1.5mm; font-size: 11.5pt; line-height: 1.4; }
  .answer { grid-template-columns: auto auto minmax(0, 1fr); gap: 0 5mm; align-items: end; }
  .answer button, .answer button[aria-pressed="true"] { min-height: 0; width: auto; padding: 0; border: 0; border-radius: 0; background: none; color: #000000; font-size: 11.5pt; line-height: 4.6mm; display: inline-flex; align-items: center; gap: 1.6mm; }
  .answer button::before { content: ""; width: 4.2mm; height: 4.2mm; border: 0.3mm solid #000000; }
  .answer button[aria-pressed="true"]::before { background-color: #000000; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .answer input { min-height: 0; height: 7.6mm; padding: 0; border: 0; border-radius: 0; border-block-end: 0.25mm solid #666666; font-size: 10.5pt; line-height: 1.2; }
  .answer input::placeholder { color: transparent; }
  .answer::after { content: ""; grid-column: 1 / -1; height: 7.6mm; border-block-end: 0.25mm solid #666666; }
  .words { margin: 0; padding-block-start: 3mm; border-block-start: 0.5mm solid #000000; }
  .head { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 6mm; align-items: baseline; }
  .words h2 { font-size: 13pt; line-height: 1.2; }
  .k-page .head p { margin: 0; font-size: 9pt; line-height: 1.3; text-align: end; }
  .words article { break-inside: avoid; padding-block: 2.2mm 0; }
  .words article:nth-of-type(2) { break-before: page; padding-block-start: 0; }
  .words h3 { margin: 0 0 0.4mm; font-size: 11.2pt; line-height: 1.22; }
  .words article p, .words .pair, .words .both { font-size: 9.8pt; line-height: 1.27; }
  .words article p + p { margin-block-start: 1mm; }
  .words .pair { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6mm; margin-block-start: 1.2mm; }
  .words .both { display: block; margin: 0; }
  .words article .who { font-size: 9.8pt; line-height: 1.27; }
  /* A name, its words and their source run on in one line. */
  .words .both p, .words .pair p { display: inline; margin: 0; }
  .words .both .also { display: block; margin-block-start: 0.5mm; text-wrap: balance; }
  .words article .note { margin-block-start: 1.6mm; }
  .words article .src { margin: 0; font-size: 8.8pt; line-height: 1.3; }
  .words .src a { display: inline; padding: 0; margin: 0; }
  .k-page a { text-decoration: none; }
  .words .few .src { white-space: nowrap; }
  .k-page .words .turn { display: block; margin-block-start: 1.6mm; font-size: 9.8pt; line-height: 1.35; }
  .k-page .words .doors { display: none; }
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
const doors = PAGE.doors.map((d) => esc(DOORS[d])).join(" · ");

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
      <p>Each quotation was read in its book, December 26, 2026. “…”: words left out. Bold is ours.</p>
    </div>
    <article>
      <h3>${esc(PAGE.question)}</h3>
      <p>${esc(PAGE.answer)}</p>
      <p>${esc(PAGE.shared.say)}: ${esc(names.slice(0, -1).join(", "))} and ${esc(names.at(-1))}.</p>
      <p>${esc(PAGE.parting.say)}:</p>
      <div class="pair few">${side("Orthodox", PAGE.parting.orthodox)}${side("Catholic", PAGE.parting.beside)}</div>
      <p class="note">${esc(NOTE)}</p>
      <p class="turn">Its four questions are on the back.<br>At its foot, <strong>${esc(EN["study.apologetics.goDeeper"])}:</strong> ${doors}</p>
    </article>${PAGE.parts.map(part).join("")}
    <p class="doors"><strong>${esc(EN["study.apologetics.goDeeper"])}</strong> ${doors}</p>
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
      // One sheet: a front and a back, never a third page.
      console.log(`${file} ${format}: ${pages} page${pages === 1 ? "" : "s"}`);
      if (pages !== 2) process.exitCode = 1;
    }
    await browser.close();
  }
}
