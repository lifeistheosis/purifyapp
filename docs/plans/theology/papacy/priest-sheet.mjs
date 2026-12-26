// The priest's sheet: five questions on the study "The Papacy", and the study's own text under them, word for word.
//
//   node docs/plans/theology/papacy/priest-sheet.mjs <out.html> [<out.pdf>]
//
// Two sheets of paper (Letter and A4): the questions on the first side, the text on the other three. Or a phone's page,
// where an answer is tapped and copied. The words are read out of held.patch beside this file, so the sheet says what the
// study says, and nothing else. Made from the kit (docs/brand/design-kit.md): its style block whole, and the few lines
// this page adds. It holds no name.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");

/** A file as the patch leaves it. The patch shows the whole file, so its kept and its new lines are all of it. */
export function fromPatch(name) {
  const lines = fs.readFileSync(path.join(HERE, "held.patch"), "utf8").split("\n");
  const start = lines.indexOf(`+++ b/${name}`);
  if (start < 0) throw new Error(`held.patch does not touch ${name}`);
  const body = lines.slice(start + 1);
  if (body.filter((l, i) => l.startsWith("@@") && body.slice(0, i).every((k) => !k.startsWith("diff --git"))).length !== 1) throw new Error(`${name} does not stand whole in held.patch: make it with git diff -U99999`);
  const end = body.findIndex((l) => l.startsWith("diff --git"));
  return body.slice(1, end < 0 ? undefined : end).filter((l) => l[0] === " " || l[0] === "+").map((l) => l.slice(1)).join("\n");
}

const STUDY = JSON.parse(fromPatch("data/theology/papacy.json"));

/** Text for the page. "St Peter", "Canon 6" and "Letter 30" never break in two. */
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\b(St|Pope|Canon|Letter|Book|Homily|Session|Decree|NPNF|ANF) (?=\S)/g, "$1\u00a0");

/** The least sure first. `at` names the parts of the text it stands in. */
export const FIVE = [
  {
    name: "The old canon",
    at: ["open", "part-5"],
    ask: "It was written for the bishops of each nation. We say that it “shows what the Church means by a first bishop,” and we end on it. The Holy Synod of the Russian Church (2013) says that it may not be carried to the whole Church. The Orthodox and Catholic commission at Ravenna (2007) does carry it. May we?",
  },
  {
    name: "St Peter's successor",
    at: ["part-2"],
    ask: "“The bishop of Rome was truly St Peter's successor, and not the only one.” We say it from St Gregory, the Sixth Council and the Synod of Jerusalem (1672). But Constantinople's letter of 1895 calls Peter's work at Rome “totally unknown to history.” Is our line right?",
  },
  {
    name: "The title of Constantinople",
    at: ["part-1"],
    ask: "St Gregory wrote that “whosoever calls himself, or desires to be called, Universal Priest,” is “the precursor of Antichrist.” He meant the title “Ecumenical,” which Constantinople keeps to this day. We call it an old name of honour, and say that his warning is “for every bishop who comes first, East or West.” Is that right?",
  },
  {
    name: "One rule for every Pope",
    at: ["part-5"],
    ask: "The Sixth Council praised one Pope, St Agatho, and condemned another, Honorius. We say that the Church sees one rule here: “a Pope is honoured for confessing Peter's faith, and answers to the Church when he does not.” Is that right?",
  },
  {
    name: "Our own words",
    at: ["part-4"],
    ask: "What stands without quotation marks is ours, this line too: “The canons put Rome first, and in none of them does its bishop rule the whole Church.” Is all of it right? If not, what would you change, add or leave out?",
  },
];

const question = (q, i) => `
    <li class="q" id="q${i + 1}" data-name="${esc(q.name)}">
      <p class="ask"><strong>${i + 1}. ${esc(q.name)}.</strong> ${esc(q.ask)}</p>
      <div class="answer" role="group" aria-label="The answer to ${i + 1}">
        <button type="button" aria-pressed="false">Yes</button>
        <button type="button" aria-pressed="false">No</button>
        <input id="word${i + 1}" type="text" maxlength="600" autocomplete="off" aria-label="A word on ${i + 1}" placeholder="Or a word">
      </div>${q.at ? `
      <p class="there"><a href="#${q.at[0]}">Read it in its place</a></p>` : ""}
    </li>`;

/** Every quotation is printed as the study prints it, inside marks. */
const said = (who, where, source, words, ours) => `
      <div class="said">
        <p class="who">${esc(who)}</p>
        <p class="src">${source ? `<a href="${esc(source)}">${esc(where)}</a>` : esc(where)}</p>
        <p class="words">“${esc(words)}”</p>${ours ? `
        <p class="ours"><strong>We add:</strong> ${esc(ours)}</p>` : ""}
      </div>`;

const passage = (q) => said(q.author, [q.work, q.reference].join(", "), q.source, q.text, q.gloss);
const council = (c) => said(c.name, [c.year, c.reference].join(", "), c.councilSlug ? `https://purifyapp.net/councils/${c.councilSlug}` : "https://ccel.org/ccel/schaff/npnf214/npnf214.xvii.iv.html", c.text, c.gloss);

/** The essay as the page divides it: what stands before the first heading, then one part for each heading. */
const parts = [];
let opening = [];
for (const b of STUDY.essay) {
  if (b.kind === "heading") parts.push({ title: b.text, blocks: [] });
  else (parts.length ? parts.at(-1).blocks : opening).push(b);
}
const block = (b) => {
  if (b.kind === "para") return `<p>${esc(b.text)}</p>`;
  if (b.kind === "blockquote") return `<p class="set">“${esc(b.text)}” <span class="src">${esc(b.source)}</span></p>`;
  throw new Error(`a block of a kind this sheet does not print: ${b.kind}`);
};
const asked = (at) => {
  const n = FIVE.flatMap((q, i) => (q.at?.includes(at) ? [i + 1] : []));
  return n.length ? `<span class="tag">Question${n.length > 1 ? "s" : ""} ${n.join(" and ")}</span>` : "";
};

const part = (p, i) => `
    <article id="part-${i + 1}">
      <h3>${esc(p.title)} ${asked(`part-${i + 1}`)}</h3>
      ${p.blocks.map(block).join("\n      ")}${STUDY.florilegium.filter((q) => q.placement === i + 1).map(passage).join("")}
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
.k-page .there { margin: var(--k-space-2) 0 calc(-1 * var(--k-space-3)); max-width: none; font-size: var(--k-text-ui); line-height: 20px; }
.there a { display: inline-block; padding-block: 12px; color: var(--k-ink-2); }
.k-page .told { margin: var(--k-space-3) 0 0; font-size: var(--k-text-ui); line-height: 20px; color: var(--k-ink-2); }
.k-page .told:empty { display: none; }
.by-hand { display: block; width: 100%; min-height: 260px; margin-block-start: var(--k-space-3); padding: var(--k-space-3) var(--k-space-4); border: 1px solid var(--k-line-strong); border-radius: var(--k-radius-md); background-color: var(--k-card); color: var(--k-ink); font: 16px/22px var(--k-font-sans); }
.by-hand[hidden] { display: none; }
.text { margin-block-start: var(--k-space-7); }
.text h2 { margin: 0; font-size: clamp(var(--k-text-title-sm), 1vw + 18px, 26px); line-height: 1.25; font-weight: 600; color: var(--k-ink); }
.k-page .head p { margin: var(--k-space-2) 0 0; max-width: none; font-size: var(--k-text-ui); line-height: 20px; color: var(--k-ink-3); }
.text article { padding-block-start: var(--k-space-6); scroll-margin-top: var(--k-space-2); }
.text h3 { margin: 0 0 var(--k-space-3); font-size: var(--k-text-lede); line-height: 25px; font-weight: 600; color: var(--k-ink); text-wrap: balance; }
.tag { display: inline-block; margin-inline-start: var(--k-space-1); font-size: var(--k-text-ui); font-weight: 500; color: var(--k-ink-3); white-space: nowrap; }
.text article p { margin: 0; max-width: none; line-height: 1.55; text-wrap: pretty; }
.text article > p + p { margin-block-start: var(--k-space-3); }
.text .set { padding-inline: var(--k-space-4); color: var(--k-ink); }
.said { margin-block-start: var(--k-space-5); }
.text article .who { font-weight: 600; color: var(--k-ink); }
.text article .said .src { font-size: var(--k-text-ui); line-height: 20px; color: var(--k-ink-3); }
.text .set .src { font-size: var(--k-text-ui); color: var(--k-ink-3); }
.said .src a { display: inline-block; padding-block: 12px; margin-block: -12px; color: var(--k-ink-3); }
.text article .said .words { margin-block-start: var(--k-space-2); color: var(--k-ink); }
.text article .said .ours { margin-block-start: var(--k-space-2); }
.text dl { margin: 0; display: grid; gap: var(--k-space-3); }
.text dt { font-weight: 600; color: var(--k-ink); }
.text dd { margin: 0; line-height: 1.55; color: var(--k-ink-2); }

/* Paper: black on white. The first side holds the questions, each with two boxes to tick and lines to write on. The text
   follows on the next three, in two columns, in type that is read without effort. */
@page { margin: 11mm 13mm 12mm; }
@media print {
  :root, :root[data-theme], :root[data-reading-mode] { --k-ground: #ffffff; --k-card: #ffffff; --k-ink-base: #000000; --k-ink-2-share: 100%; --k-ink-3-share: 78%; color-scheme: light; }
  body { background: none; }
  .k-page { max-width: none; padding: 0; }
  .k-page a { text-decoration: none; }
  .k-title { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 5mm; align-items: center; margin: 0 0 5mm; text-align: start; }
  .k-title::after { display: none; }
  /* The cross as lines, not as a mask: a mask leaves a hair of grey round it in some PDF readers. */
  .k-mark { grid-row: 1 / span 2; width: 7mm; height: 12.4mm; margin: 0; background: url("${CROSS}") center / contain no-repeat; -webkit-mask: none; mask: none; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .k-title h1 { font-size: 21pt; line-height: 1.1; }
  .k-page .k-lede { grid-column: 2; margin: 1.4mm 0 0; max-width: none; font-size: 11.5pt; line-height: 1.35; }
  .q { break-inside: avoid; padding-block: 2.2mm; border: 0; }
  .five { border-block-start: 0.5mm solid #000000; }
  .k-page .ask { margin: 0 0 1.8mm; font-size: 11.8pt; line-height: 1.36; }
  .answer { grid-template-columns: auto auto minmax(0, 1fr); gap: 0 6mm; align-items: end; }
  .answer button, .answer button[aria-pressed="true"] { min-height: 0; width: auto; padding: 0; border: 0; border-radius: 0; background: none; color: #000000; font-size: 12pt; line-height: 4.8mm; display: inline-flex; align-items: center; gap: 1.8mm; }
  .answer button::before { content: ""; width: 4.6mm; height: 4.6mm; border: 0.3mm solid #000000; }
  .answer button[aria-pressed="true"]::before { background-color: #000000; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .answer input { min-height: 0; height: 8mm; padding: 0; border: 0; border-radius: 0; border-block-end: 0.25mm solid #666666; font-size: 11pt; line-height: 1.2; }
  .answer input::placeholder { color: transparent; }
  .answer::after { content: ""; grid-column: 1 / -1; height: 8.4mm; border-block-end: 0.25mm solid #666666; }
  .q:last-child .answer::after { height: 16.8mm; background: linear-gradient(#666666, #666666) 0 8.4mm / 100% 0.25mm no-repeat; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .there, .k-actions, .told, .by-hand { display: none; }
  .text { margin: 0; break-before: page; }
  .head { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 6mm; align-items: baseline; margin-block-end: 4mm; padding-block-end: 2mm; border-block-end: 0.5mm solid #000000; }
  .text h2 { font-size: 14pt; line-height: 1.2; }
  .k-page .head p { margin: 0; font-size: 9.5pt; line-height: 1.3; text-align: end; }
  .cols { columns: 2; column-gap: 7mm; column-fill: auto; }
  .text article { padding-block: 0 3.4mm; break-inside: auto; }
  .text h3 { margin: 0 0 1.2mm; font-size: 12pt; line-height: 1.22; break-after: avoid; }
  .tag { margin-inline-start: 1mm; font-size: 9.2pt; }
  .text article p, .text dd, .text dt { font-size: 9.8pt; line-height: 1.32; orphans: 3; widows: 3; }
  .text article > p + p { margin-block-start: 1.6mm; }
  .text .set { padding-inline: 4mm; }
  .said { margin-block-start: 2mm; break-inside: avoid; font-size: 9.4pt; line-height: 1.29; }
  /* A name and its place run on in one line, the words under them. */
  .text article .said .who, .text article .said .src { display: inline; font-size: 9.4pt; line-height: 1.29; }
  .said .src::before { content: "· "; }
  .said .src a { display: inline; padding: 0; margin: 0; }
  .text .set .src { font-size: 9.2pt; }
  .text article .said .words, .text article .said .ours { margin-block-start: 0.5mm; }
  .text dl { gap: 1.4mm; }
  .text dl > div { break-inside: avoid; font-size: 9.8pt; line-height: 1.32; }
  .text dt, .text dd { display: inline; }
}
`;

const JS = `
{
  const KEY = "purify-study-papacy", qs = [...document.querySelectorAll(".q")], told = document.getElementById("told"), hand = document.getElementById("by-hand");
  let answers = {};
  const field = (q) => q.querySelector("input"), picks = (q) => [...q.querySelectorAll(".answer button")];
  function draw() { for (const q of qs) { const a = answers[q.id] || {}; for (const b of picks(q)) b.setAttribute("aria-pressed", String(a.say === b.textContent)); if (document.activeElement !== field(q)) field(q).value = a.word || ""; } }
  function keep() { told.textContent = ""; hand.hidden = true; try { localStorage.setItem(KEY, JSON.stringify(answers)); } catch { /* a browser that keeps nothing still shows the page */ } }
  const text = () => ["The Papacy study, my priest's word:", ...qs.map((q, i) => { const a = answers[q.id] || {}, word = (a.word || "").trim(); return (i + 1) + ". " + q.dataset.name + ": " + ([a.say, word].filter(Boolean).join(", ") || "not asked"); })].join("\\n");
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

export function page() {
  const kit = fs.readFileSync(path.join(ROOT, "docs/brand/kit/artifact-template.html"), "utf8").match(/<style>([\s\S]*?)<\/style>/)[1];
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Papacy study, for a priest</title>
<meta name="claude:search" content="Five short questions for a priest on a study about the Papacy: what the Orthodox Church honours in St Peter and in the first of the bishops, and what she cannot accept. Under them stands the study's text, word for word, each quotation with its book. Tap yes or no or write a word, copy the answers, or print it on two sheets.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap">
<style>${kit}${CSS}</style>
</head>
<body>
<main class="k-page">
  <header class="k-title">
    <span class="k-mark" role="img" aria-label="Purify"></span>
    <h1>The Papacy, for a priest</h1>
    <p class="k-lede">The app's study on the Pope, written again. The one readers see today is harsher than its own sources. No one sees this one before a priest's word.</p>
  </header>
  <ol class="five">${FIVE.map(question).join("")}
  </ol>
  <div class="k-actions"><button class="k-button" type="button" id="copy">Copy the answers</button></div>
  <p class="told" id="told" role="status"></p>
  <textarea class="by-hand" id="by-hand" aria-label="The answers, to copy" readonly hidden></textarea>
  <section class="text">
    <div class="head">
      <h2>The study, word for word</h2>
      <p>What stands in quotation marks was read in its own book, December 26, 2026. All the rest is ours.</p>
    </div>
    <div class="cols">
    <article id="open">
      <h3>${esc(STUDY.title)} ${asked("open")}</h3>
      <p>${esc(STUDY.subtitle)}</p>
      <p>${esc(STUDY.summary)}</p>
      ${opening.map(block).join("\n      ")}
    </article>${parts.map(part).join("")}
    <article>
      <h3>The councils</h3>${STUDY.councils.map(council).join("")}
    </article>
    <article>
      <h3>In Scripture</h3>
      <dl>${STUDY.scripture.map((s) => `
        <div><dt>${esc(s.ref)}</dt> <dd>${esc(s.note)}</dd></div>`).join("")}
      </dl>
    </article>
    </div>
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
    const foot = `<div style="width:100%;margin:0 13mm;font:8pt 'DM Sans',sans-serif;color:#333;text-align:right">The Papacy, for a priest · side <span class="pageNumber"></span> of <span class="totalPages"></span></div>`;
    for (const [format, file] of [["Letter", path.resolve(process.argv[3])], ["A4", path.resolve(process.argv[3]).replace(/\.pdf$/, "-a4.pdf")]]) {
      const pdf = await tab.pdf({ path: file, format, preferCSSPageSize: false, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: foot, margin: { top: "11mm", bottom: "13mm", left: "13mm", right: "13mm" } });
      const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
      // Two sheets, both sides: never a fifth.
      console.log(`${file} ${format}: ${pages} page${pages === 1 ? "" : "s"}`);
      if (pages > 4) process.exitCode = 1;
    }
    await browser.close();
  }
}
