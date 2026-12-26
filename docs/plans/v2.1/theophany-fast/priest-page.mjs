// The priest's page: nine short questions on the fasts, for a phone or one sheet of paper.
//
//   node docs/plans/v2.1/theophany-fast/priest-page.mjs <out.html>
//
// Made from the kit (docs/brand/design-kit.md): its style block whole, and the
// few lines this page adds. Every word a Church prints is in sources.json with
// its link; what is not in English is our own translation. The page is his and
// private: it is published from the file this writes, and holds no name.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const { sources } = JSON.parse(fs.readFileSync(path.join(HERE, "sources.json"), "utf8"));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** A Church's name, linked to its page: [oca] or [oca|the same words]. */
const words = (s) => esc(s).replace(/\[([a-z0-9]+)(?:\|([^\]]+))?\]/g, (_, k, t) => {
  if (!sources[k]) throw new Error(`no source named ${k}`);
  return `<a href="${esc(sources[k].url)}">${t || esc(sources[k].short)}</a>`;
});

/** In the order they next come. `is`: what the calendar says. `would`: what we would say. `print`: the Churches. */
export const NINE = [
  {
    day: "January 5, the Eve of Theophany",
    next: "Next: Tuesday, January 5, 2027. Old Calendar: Monday, January 18.",
    is: "No fast",
    would: "Strict fast. Wine and oil on Saturday or Sunday.",
    print: [
      "[oca]: “no meat, eggs, dairy products, fish, wine or oil”",
      "[cyprus]: a strict fast, “without wine and oil”",
      "[ilia]: “with dry food, and only if it falls on a Saturday or Sunday do we take oil”",
      "[bg202101]: “strict fast”. [ro2027] and [sr2022]: “fast”",
      "[typ48] differs: “we eat with olive oil, and we drink wine”",
    ],
  },
  {
    day: "January 6, Theophany, on a Wednesday or Friday",
    next: "Next: January 6, 2027. Old Calendar: January 19, 2028.",
    is: "Wednesday fast, wine and oil",
    would: "No fast, whatever day it falls on.",
    print: [
      "[typ33]: “we allow cheese and eggs; and laymen, meat”",
      "[paraclete]: “all foods”",
      "[ro2027]: “harți”, the days when the fast is [harti|“wholly suspended”]",
      "[bg202101], in 2021 and [bg202301|2023]: “non-fasting food is eaten”",
      "[rts]: “one never fasts on Theophany”",
      "[oca] does not name the day. Its free days end on January 4.",
    ],
  },
  {
    day: "December 20 to 24, on a Saturday or Sunday",
    next: "Next: January 2 and 3, 2027, Old Calendar. New: December 23, 2028.",
    is: "Fish allowed",
    would: "Wine and oil, no fish.",
    print: [
      "[oca]: “even if it be Saturday or Sunday, we do not allow fish”",
      "[typ48]: the same words, at November 14",
      "[ilia]: “From December 18 to 23, oil”",
      "[cyprus]: fish “until Thursday, December 17, 2026”",
    ],
  },
  {
    day: "Cheesefare Week, the week before Lent",
    next: "Next: March 8 to 14, 2027, on both calendars.",
    is: "No meat. Dairy, eggs, fish, wine and oil, every day.",
    would: "The same. Is it right?",
    print: [
      "[oca]: “eggs, cheese and other dairy products (as well as fish) may be eaten on all days, including Wednesday and Friday”",
      "[ilia]: “fish, eggs and all dairy foods” on every day",
      "[cyprus]: “all foods are allowed except meat”",
      "[typ33] differs: cheese and eggs, and “on Wednesday and Friday, at the ninth hour, once in the day”",
    ],
  },
  {
    day: "Great Saturday",
    next: "Next: May 1, 2027, on both calendars.",
    is: "Wine and oil",
    would: "Strict fast, no oil. May wine be taken?",
    word: "And wine?",
    print: [
      "[oca]: “wine but not oil; for on this one Saturday, alone among Saturdays of the year, olive oil is not permitted”",
      "[typ49]: bread, “6 figs or dates each, and one measured cup of wine each”",
      "[ilia]: “the only Saturday of the year that we fast”",
      "[cyprus] differs: “no wine and oil”",
    ],
  },
  {
    day: "August 29, the Beheading of the Forerunner",
    next: "Next: Sunday, August 29, 2027. Old Calendar: Saturday, September 11.",
    is: "No fast",
    would: "Strict fast. Wine and oil on Saturday or Sunday.",
    print: [
      "[oca]: a fast day, and so “a strict fast”",
      "[ilia]: “with dry food, unless it falls on a Saturday or Sunday, when we take wine and oil”",
      "[cyprus]: the same. [bg202508]: “strict fast”",
      "[typ33] differs: “we eat no fish, but take oil and wine”",
    ],
  },
  {
    day: "Great feasts on a Wednesday or Friday",
    which: "February 2, June 29, August 15, September 8 and November 21.",
    next: "Next: September 8, 2027. Old Calendar: July 12, 2028.",
    is: "Wine and oil. On November 21, strict.",
    would: "Fish, wine and oil.",
    print: [
      "[typ33]: “we allow fish and wine”",
      "[ilia]: fish, “when they fall on a Wednesday or Friday”",
      "[bg202508], August 15 and [bg202511|November 21], 2025: “fish is allowed”",
      "[oca], for a vigil in the Nativity and Apostles’ fasts: “we allow oil and wine and fish”",
    ],
  },
  {
    day: "September 14, the Exaltation of the Cross",
    next: "Next: September 14, 2027. Old Calendar: September 27.",
    is: "No fast",
    would: "Strict fast. Wine and oil on Saturday or Sunday.",
    print: [
      "[serbam]: “a strict fast (without wine or oil), unless it falls on a Saturday or Sunday”",
      "[oca], [cyprus], [ilia] and [bg202609]: strict too",
      "[typ33] differs: “we eat no fish, but take oil and wine”",
    ],
  },
  {
    day: "December 24, the Eve of the Nativity",
    next: "Next: January 6, 2028, Old Calendar. New: December 24, 2028.",
    is: "Wine and oil. Strict on Wednesday or Friday, fish on Saturday or Sunday.",
    would: "Strict fast. Wine and oil on Saturday or Sunday.",
    print: [
      "[ilia]: “we take no oil and wine, unless it falls on a Saturday or Sunday”",
      "[cyprus]: a strict fast, “without wine and oil”",
      "[typ48] differs: oil and wine, but “we eat no fish”",
    ],
  },
];

const question = (q, i) => `
    <li class="q" id="q${i + 1}" data-day="${esc(q.day)}">
      <h2>${i + 1}. ${esc(q.day)}</h2>
      ${q.which ? `<p class="when">${esc(q.which)}</p>\n      ` : ""}<p class="when">${esc(q.next)}</p>
      <dl>
        <div><dt>Our calendar</dt><dd>${esc(q.is)}</dd></div>
        <div class="would"><dt>We would say</dt><dd>${esc(q.would)}</dd></div>
      </dl>
      <div class="answer" role="group" aria-label="The answer to ${i + 1}">
        <button type="button" aria-pressed="false">Yes</button>
        <button type="button" aria-pressed="false">No</button>
        <input id="word${i + 1}" type="text" maxlength="300" autocomplete="off" aria-label="A word on ${i + 1}" placeholder="${esc(q.word || "Or a word")}">
      </div>
      <ul class="prints">
        ${q.print.map((p) => `<li>${words(p.endsWith(".") ? p : `${p}.`)}</li>`).join("\n        ")}
      </ul>
    </li>`;

const CSS = `
/* This page's own lines, from the kit's tokens. */
.nine { margin: 0; padding: 0; list-style: none; }
.q { padding-block: var(--k-space-6); border-block-start: 1px solid var(--k-line); }
.q h2 { margin: 0; font-size: var(--k-text-lede); line-height: 25px; font-weight: 600; color: var(--k-ink); text-wrap: pretty; }
.k-page .when { margin: 2px 0 0; font-size: var(--k-text-ui); line-height: 20px; color: var(--k-ink-3); }
.q dl { margin: var(--k-space-4) 0; display: grid; gap: var(--k-space-2); }
.q dl div { display: grid; grid-template-columns: 104px minmax(0, 1fr); column-gap: var(--k-space-3); align-items: baseline; }
.q dt { font-size: var(--k-text-ui); line-height: 22px; color: var(--k-ink-3); }
.q dd { margin: 0; font-size: 16px; line-height: 22px; color: var(--k-ink-2); }
.q .would dd { font-weight: 600; color: var(--k-ink); }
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
.prints { margin: var(--k-space-4) 0 0; padding: 0; list-style: none; display: grid; gap: 6px; font-size: var(--k-text-ui); line-height: 20px; color: var(--k-ink-2); }
.k-page .told { margin: var(--k-space-3) 0 0; font-size: var(--k-text-ui); line-height: 20px; color: var(--k-ink-2); }
.k-page .told:empty { display: none; }
.by-hand { display: block; width: 100%; min-height: 220px; margin-block-start: var(--k-space-3); padding: var(--k-space-3) var(--k-space-4); border: 1px solid var(--k-line-strong); border-radius: var(--k-radius-md); background-color: var(--k-card); color: var(--k-ink); font: 16px/22px var(--k-font-sans); }
.by-hand[hidden] { display: none; }

/* One sheet of paper: black on white, two columns, a box to tick and a line to write on. The
   Churches' words run on, each name in bold, so that all of it can be larger. */
@page { margin: 9mm 10mm; }
@media print {
  :root, :root[data-theme], :root[data-reading-mode] { --k-ground: #ffffff; --k-card: #ffffff; --k-ink-base: #000000; --k-ink-2-share: 100%; --k-ink-3-share: 78%; color-scheme: light; }
  body { background: none; }
  .k-page { max-width: none; padding: 0; }
  .k-title { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 3mm; align-items: center; margin: 0 0 2.5mm; text-align: start; }
  .k-title::after { display: none; }
  .k-mark { grid-row: 1 / span 2; width: 4.5mm; height: 8mm; margin: 0; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .k-title h1 { font-size: 15pt; line-height: 1.1; }
  .k-page .k-lede { grid-column: 2; margin: 0.6mm 0 0; max-width: none; font-size: 9.4pt; line-height: 1.3; }
  .nine { columns: 2; column-gap: 7mm; }
  .q { break-inside: avoid; padding-block: 1.6mm 1.8mm; border-color: #999999; }
  .q h2 { font-size: 10.2pt; line-height: 1.2; }
  .k-page .when { margin-block-start: 0.3mm; font-size: 8.2pt; line-height: 1.25; }
  .q dl { margin: 0.9mm 0 0.6mm; gap: 0.2mm; }
  .q dl div { grid-template-columns: 19.5mm minmax(0, 1fr); column-gap: 1.5mm; }
  .q dt { font-size: 8.2pt; line-height: 1.28; }
  .q dd { font-size: 9pt; line-height: 1.28; }
  .answer { grid-template-columns: auto auto minmax(0, 1fr); gap: 3mm; align-items: end; }
  .answer button, .answer button[aria-pressed="true"] { min-height: 0; width: auto; padding: 0; border: 0; border-radius: 0; background: none; color: #000000; font-size: 9pt; line-height: 3.6mm; display: inline-flex; align-items: center; gap: 1.2mm; }
  .answer button::before { content: ""; width: 3.2mm; height: 3.2mm; border: 0.3mm solid #000000; }
  .answer button[aria-pressed="true"]::before { background-color: #000000; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .answer input { min-height: 0; height: 5.4mm; padding: 0; border: 0; border-radius: 0; border-block-end: 0.25mm solid #666666; font-size: 8.6pt; line-height: 1.2; }
  .answer input::placeholder { color: transparent; }
  .prints { display: block; margin-block-start: 1.3mm; font-size: 8.1pt; line-height: 1.28; }
  .prints li { display: inline; }
  .k-page a { font-weight: 600; text-decoration: none; }
  .k-actions, .told, .by-hand { display: none; }
  .k-foot { margin: 1mm 0 0; padding: 1.2mm 0 0; border-color: #999999; }
  .k-page .k-foot p { max-width: none; font-size: 8.2pt; line-height: 1.3; }
}
`;

const JS = `
{
  const KEY = "purify-nine-fasts", qs = [...document.querySelectorAll(".q")], told = document.getElementById("told"), hand = document.getElementById("by-hand");
  let answers = {};
  const field = (q) => q.querySelector("input"), picks = (q) => [...q.querySelectorAll(".answer button")];
  function draw() { for (const q of qs) { const a = answers[q.id] || {}; for (const b of picks(q)) b.setAttribute("aria-pressed", String(a.say === b.textContent)); if (document.activeElement !== field(q)) field(q).value = a.word || ""; } }
  function keep() { told.textContent = ""; hand.hidden = true; try { localStorage.setItem(KEY, JSON.stringify(answers)); } catch { /* a browser that keeps nothing still shows the page */ } }
  const text = () => ["The nine fasts, my priest's word:", ...qs.map((q, i) => { const a = answers[q.id] || {}, word = (a.word || "").trim(); return (i + 1) + ". " + q.dataset.day + ": " + ([a.say, word].filter(Boolean).join(", ") || "not asked"); })].join("\\n");
  for (const q of qs) {
    for (const b of picks(q)) b.addEventListener("click", () => { const a = (answers[q.id] ||= {}); a.say = a.say === b.textContent ? "" : b.textContent; keep(); draw(); });
    field(q).addEventListener("input", () => { (answers[q.id] ||= {}).word = field(q).value; keep(); });
  }
  document.getElementById("copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(text()); told.textContent = "Copied. Paste it in the chat “The fast at Theophany”, with your own yes."; }
    catch { hand.value = text(); hand.hidden = false; hand.focus(); hand.select(); told.textContent = "Copy these words, and paste them in the chat “The fast at Theophany”, with your own yes."; }
  });
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ answers }));
  const start = (d) => { try { answers = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { answers = {}; } if (d?.answers) answers = d.answers; draw(); };
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
`;

export function page() {
  const kit = fs.readFileSync(path.join(ROOT, "docs/brand/kit/artifact-template.html"), "utf8").match(/<style>([\s\S]*?)<\/style>/)[1];
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Nine fasts to check</title>
<meta name="claude:search" content="Nine short questions for a priest on the fasts a church calendar shows. Each gives the day, what the calendar says, what we would say, and what the Churches print, with a link. Tap yes or no or write a word, copy the answers, or print it as one sheet.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap">
<style>${kit}${CSS}</style>
</head>
<body>
<main class="k-page">
  <header class="k-title">
    <span class="k-mark" role="img" aria-label="Purify"></span>
    <h1>Nine fasts to check</h1>
    <p class="k-lede">Purify’s calendar tells each reader the day’s fast. On these nine, is our change right?</p>
  </header>
  <ol class="nine">${NINE.map(question).join("")}
  </ol>
  <div class="k-actions"><button class="k-button" type="button" id="copy">Copy the answers</button></div>
  <p class="told" id="told" role="status"></p>
  <textarea class="by-hand" id="by-hand" aria-label="The answers, to copy" readonly hidden></textarea>
  <footer class="k-foot">
    <p>Each Church’s words were read on its own page on December 26, 2026. What was not in English is in our translation.</p>
  </footer>
</main>
<script>${JS}</script>
</body>
</html>
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = path.resolve(process.argv[2] || path.join(HERE, "priest-page.html"));
  fs.writeFileSync(out, page());
  console.log(`${out} ${Math.round(fs.statSync(out).size / 1024)} KB`);
}
