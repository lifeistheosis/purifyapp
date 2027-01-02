// The paper for a priest: nine questions, then every word of ours that touches doctrine in the four papers of this folder.
//
//   node docs/plans/update-notes/prayers/for-a-priest.mjs [<out.pdf>]
//
// The words are read out of newcomer-words.json, councils.md, data/clarity/councils.json and history.md, so the paper says what
// they say and nothing else: after a change there, run it again. Made from the kit (docs/brand/design-kit.md), in the look
// of the earlier papers for a priest (docs/plans/v2.1/side-by-side/priest-sheet.mjs). It holds no name.

import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const read = (...p) => readFileSync(join(...p), "utf8");
const words = JSON.parse(read(HERE, "newcomer-words.json"));
const notes = JSON.parse(read(ROOT, "data/clarity/councils.json")).notes.filter((n) => n.priest);
const councils = read(HERE, "councils.md");
const history = read(HERE, "history.md");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "’").replace(/\bSt\.? (?=\p{Lu})/gu, "St.\u00a0");
const plain = (s) => s.replace(/\s*\*\(as it is\)\*/g, "").trim();
const between = (text, from, to) => {
  const a = text.indexOf(from);
  const b = text.indexOf(to, a + from.length);
  if (a < 0 || b < 0) throw new Error(`not found: ${from}`);
  return text.slice(a + from.length, b);
};

/* ---------- The questions ---------- */

const box = (s) => `<span class="box">${esc(s)}</span>`;
const answer = (...ticks) => `<div class="answer">${ticks.map(box).join("")}<span class="rule"></span></div>`;

/** Words of ours that a question repeats: each has to stand in the papers as it stands here. */
const said = {
  cup: "It is not a judgement on you: those who share the cup share one faith and one Church.",
  gifts: "He asks God to make the bread the Body of Christ, and the wine his Blood. Orthodox Christians believe that God does this.",
  church: "Orthodox Christians believe that their Church is that same Church, continued to this day.",
};
const all = JSON.stringify(words);
for (const [k, s] of Object.entries(said)) if (!all.includes(s)) throw new Error(`no longer said: ${k}`);

/** Commentaries' rule for a touched word that is God's own name (`../reader/README.md`), asked here so that he is asked once. */
const NAMES = { word: "Christ, the Word of God", spirit: "The Holy Spirit", where: "John 1:1 and 1:14, 1 John 1:1 and 5:7, Revelation 19:13" };
const reader = read(HERE, "../reader/README.md");
for (const s of Object.values(NAMES)) if (!reader.includes(s)) throw new Error(`no longer in the reader's paper: ${s}`);

const QUESTIONS = [
  ["Who may receive.", `We tell a visitor: “${said.cup}” Is this the right reason, and is it said with love?`, answer("Yes", "No")],
  ["The holy gifts.", `Of the priest we say: “${said.gifts}” We name no moment at which it happens. Is that right?`, answer("Yes", "No")],
  ["The Church.", `We say that Christ founded his Church on the Apostles, and “${said.church}” Our front page says it as a plain fact. May both stand?`, answer("Yes", "No")],
  ["The sign of the cross.", "We teach the forehead, the stomach, the right shoulder, the left. Some books have the breast. What would you teach?", answer("The stomach", "The breast", "Either")],
  ["Two seasons.", "In Lent we put the prayer of St Ephrem first among the prayers said at home, and after Pascha the prayers of Pascha. Until which day is each said?", `<div class="two"><div class="answer">${box("Great Wednesday")}<span class="rule"></span></div><div class="answer">${box("The fortieth day")}${box("Pentecost")}<span class="rule"></span></div></div>`],
  [
    "Four lines to put right.",
    "On our pages of the councils these are not right. May the new words take their place?",
    `<ul class="four">
      <li>St Spyridon’s brick: three things in one brick, a sign of the three Persons who are one God. <i>Today it says “three natures held in one substance”.</i></li>
      <li>Ephesus: that in the one Christ God and man are truly joined, from the first moment in the womb and without confusion. <i>Today it has Chalcedon’s words, “one Person in two natures”.</i></li>
      <li>“What was not assumed was not healed”: the words of St Gregory the Theologian. <i>Today the council of 381 says them.</i></li>
      <li>Eutyches taught one nature after the union, as if the human had been absorbed. <i>Today it says “has absorbed the human”, as his own teaching.</i></li>
    </ul>${answer("Yes", "No")}`,
  ],
  [
    "The bishops of each Church.",
    "Each Church’s bishops will stand in one line on a page of its own. May it look so?",
    `<ul class="four">
      <li>Christ’s icon over the line, larger and apart, with no number and no year. The title is “From Christ to today”.</li>
      <li>“Go ye therefore, and teach all nations.” over every line, and at its end “I am with you alway, even unto the end of the world.”</li>
      <li>On Constantinople’s line, where Russia’s begins: “The line of Russia goes back through here.”</li>
      <li>On the page of Nestorius, with Christ’s icon: “Condemned by the Third Ecumenical Council, at Ephesus, in 431.”, and “He refused to call Mary the Mother of God”.</li>
    </ul>${answer("Yes", "No")}`,
  ],
  [
    "God’s own name.",
    "In our Bible a reader touches a word, and a card says what it means. Where the word is God’s own name, may it first say who he is?",
    `<ul class="four">
      <li>“Word”, in ${NAMES.where.replace(", Revelation", " and Revelation")}: “${NAMES.word}”. <i>Or “The Son and Word of God”, since St John of Damascus says he is called Christ from when he became flesh.</i></li>
      <li>“Spirit” with a capital: “${NAMES.spirit}”. <i>Not in “God is a Spirit” (John 4:24), nor for the “seven Spirits” of Revelation.</i></li>
    </ul>${answer("Yes", "“The Son and Word of God”", "No")}`,
  ],
  [
    "If you have time.",
    "Strangers ask three things that we would rather not answer in our own words. What would you say, in a sentence or two?",
    `<div class="asked">${["What does the Church think of Christians who are not Orthodox?", "How is a person saved?", "Why do you pray for the dead?"].map((q) => `<div class="ask"><p>${esc(q)}</p><span class="rule"></span></div><span class="rule"></span>`).join("")}</div>`,
  ],
];

/* ---------- The words ---------- */

/** What each passage of the two guides rests on, in short. */
const RESTS = {
  christ: "John 1:1-14; 1 Corinthians 15:3-4; the Creed",
  church: "Matthew 16:18 and 28:19; Ephesians 2:20; St Clement of Rome, To the Corinthians 42",
  faith: "the Creed; John 3:16-17; St John of Damascus, Exact Exposition II.2",
  icons: "the Seventh Council’s decree; the Third Council, for the name Mother of God",
  sunday: "Luke 22:19; Matthew 26:26-28; St Justin Martyr, First Apology 66 and 67",
  candles: "!That a candle is a sign of Christ is our own saying.",
  heart: "the Liturgy’s own prayer; St Cyril of Jerusalem, Mystagogic Lecture 5.7",
  communion: "1 Corinthians 11:27-29; St Justin Martyr, First Apology 66",
  bread: "what parishes tell their own visitors",
};
const en = JSON.parse(read(ROOT, "lib/i18n/messages/en.json"));
const say = (f) => (typeof f === "string" ? en[f] : f?.text ?? en[f?.key]);
const marked = words.pages.map((p) => ({ title: p.title, items: p.cards.flatMap((c) => c.items).filter((i) => i.priest) }));
for (const i of marked.flatMap((p) => p.items)) if (!RESTS[i.id]) throw new Error(`no source for ${i.id}`);

const passage = (i) => `
  <div class="w">
    <h4>${esc(say(i.title))}</h4>
    <p>${[i.body, i.more, i.why].filter(Boolean).map((f) => esc(say(f))).join("</p><p>")}</p>
    <p class="from">${i.quotes?.length ? `Beside it, word for word: ${esc(i.quotes.map((q) => q.at).join(" and "))}. ` : ""}${RESTS[i.id].startsWith("!") ? esc(RESTS[i.id].slice(1)) : `Rests on: ${esc(RESTS[i.id])}.`}</p>
  </div>`;

const bishops = between(history, "It opens on this:\n\n> ", "\n").trim();

const md = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*]+)\*/g, "<i>$1</i>");
const seven = between(councils, "## Each of the seven, in plain words", "### What each rests on")
  .split(/^### /m).slice(1)
  .map((c) => {
    const [name, ...rest] = c.split("\n");
    return { name: name.trim(), lines: rest.filter((l) => l.startsWith("- ")).map((l) => l.slice(2).trim()) };
  });
if (seven.length !== 7) throw new Error(`${seven.length} councils`);
const top = between(councils, "**The line under the title:** ", "\n").trim();
const local = between(councils, "**Local councils,** one line over the twelve: ", "\n").trim();
const what = between(councils, "1. **What is a council?** ", "2. **Do all").split("\n").map((l) => l.trim()).filter(Boolean);
const who = between(councils, "2. **Do all Christians accept the seven?** ", "\n").trim();

const GRACE = new Set(["Predestination, election", "Justification", "Bondage of the will", "Grace", "Synergy"]);
for (const name of GRACE) if (!notes.some((n) => n.name === name)) throw new Error(`no note called ${name}`);
const GROUPS = [
  ["Words about God and Christ", (n) => n.kind === "faith" && !GRACE.has(n.name)],
  ["Words about grace and our will", (n) => GRACE.has(n.name)],
  ["Words of the Church’s life", (n) => n.kind === "church"],
  ["Errors, events and people", (n) => !["faith", "church"].includes(n.kind)],
];

const done = (what) => `<div class="answer done"><b>${what}</b>${box("Right as they stand")}${box("Right, with my marks")}<span class="rule"></span></div>`;

/* ---------- The paper ---------- */

const CROSS = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 176">${read(ROOT, "components/ui/PurifyMark.tsx").match(/<rect[^>]*\/>/g).join("").replace(/\s+/g, " ")}</svg>`)}`;
const face = (file) => `data:font/woff2;base64,${readFileSync(join(ROOT, "app/fonts/google", file)).toString("base64")}`;

const CSS = `
@font-face { font-family: "DM Sans"; font-weight: 100 1000; src: url(${face("dmsans-v17-rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2")}) format("woff2"); }
@font-face { font-family: "DM Sans"; font-weight: 100 1000; unicode-range: U+0100-02FF, U+1E00-1EFF; src: url(${face("dmsans-v17-rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu6-K6z9mXgjU0.woff2")}) format("woff2"); }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "DM Sans", sans-serif; font-size: 9.2pt; line-height: 1.32; color: #000; }
header { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 4mm; align-items: center; padding-block-end: 2.4mm; border-block-end: 0.5mm solid #000; }
.mark { grid-row: 1 / span 2; width: 6mm; height: 10.7mm; background: url("${CROSS}") center / contain no-repeat; print-color-adjust: exact; }
h1 { font-size: 19pt; line-height: 1.1; font-weight: 700; }
header p { font-size: 10.5pt; line-height: 1.35; }
h2 { font-size: 13.5pt; line-height: 1.2; font-weight: 700; margin-block: 0 1.6mm; }
h3 { font-size: 10.5pt; line-height: 1.25; font-weight: 700; margin-block: 2.2mm 0.7mm; break-after: avoid; }
h4 { font-size: 9.6pt; line-height: 1.3; font-weight: 700; break-after: avoid; }
b { font-weight: 650; }
i { font-style: normal; color: #444; }
ol { list-style: none; }
.q { padding-block: 1.6mm 0; break-inside: avoid; font-size: 10pt; line-height: 1.32; }
.q > p > b { font-weight: 700; }
.answer { display: flex; gap: 0 5mm; align-items: end; margin-block-start: 0.5mm; font-size: 10pt; line-height: 4.4mm; }
.box { display: inline-flex; align-items: center; gap: 1.6mm; white-space: nowrap; }
.box::before { content: ""; width: 3.9mm; height: 3.9mm; border: 0.3mm solid #000; }
.rule { flex: 1; display: block; height: 5.6mm; border-block-end: 0.25mm solid #666; }
.two { display: grid; grid-template-columns: 1fr 1.35fr; gap: 7mm; }
.four { list-style: none; margin-block: 0.6mm 0; font-size: 9.3pt; line-height: 1.33; }
.four li { padding-inline-start: 4mm; position: relative; }
.four li::before { content: "·"; position: absolute; inset-inline-start: 1mm; font-weight: 700; }
.asked { display: grid; margin-block-start: 0.4mm; font-size: 9.8pt; line-height: 4.2mm; }
.ask { display: flex; gap: 3mm; align-items: end; }
.asked .rule { height: 5.9mm; }
section { break-before: page; }
section ~ section { break-before: auto; margin-block-start: 6mm; }
h2 { break-after: avoid; }
.cols { columns: 2; column-gap: 7mm; }
.w { margin-block-end: 1.9mm; orphans: 3; widows: 3; }
.w p { text-wrap: pretty; }
.from { font-size: 8pt; line-height: 1.28; color: #444; }
.n { margin-block-end: 0.5mm; orphans: 2; widows: 2; }
.day { width: 70mm; }
.done { margin-block-start: 2mm; padding-block-start: 1.4mm; border-block-start: 0.3mm solid #000; break-inside: avoid; }
`;

const html = `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><title>Plain words for people new to the Church</title><style>${CSS}</style></head><body>
<header><span class="mark"></span><h1>Plain words for people new to the Church</h1>
<p>For the app Purify. No one sees them before a priest’s word. This side asks nine questions; the four after it hold the words, to mark wherever you would change one.</p></header>
<ol>${QUESTIONS.map(([name, q, a], i) => `<li class="q"><p><b>${i + 1}. ${esc(name)}</b> ${esc(q)}</p>${a}</li>`).join("")}</ol>
<section><h2>1. New here, and your first Liturgy</h2><div class="cols">
${marked.map((p, i) => `<h3${i ? "" : ' style="margin-block-start:0"'}>${esc(p.title)}</h3>${p.items.map(passage).join("")}`).join("")}
<h3>Over the list of the bishops of each Church</h3><div class="w"><p>${esc(bishops)}</p><p class="from">Rests on: Matthew 28:19; St Clement of Rome, To the Corinthians 42 and 44; St Irenaeus, Against Heresies III.3.1.</p></div>
</div>${done("Part 1")}</section>
<section><h2>2. The seven councils</h2><div class="cols">
<div class="w"><p><b>Over the list.</b> ${esc(top)}</p></div>
<div class="w"><p><b>What is a council?</b> ${what.map(esc).join("</p><p>")}</p></div>
<div class="w"><p><b>Do all Christians accept the seven?</b> ${esc(who)}</p></div>
<div class="w"><p><b>Local councils.</b> ${esc(local)}</p></div>
<div class="w"><p><b>Over the people of each council.</b> Called by (the emperor). Who stood for the faith. Who stood against it.</p></div>
${seven.map((c) => `<h3>${esc(c.name)}</h3>${c.lines.map((l) => `<p class="n">${md(l)}</p>`).join("")}`).join("")}
</div>${done("Part 2")}</section>
<section><h2>3. Hard words of the councils</h2><div class="cols">
${GROUPS.map(([name, is], i) => `<h3${i ? "" : ' style="margin-block-start:0"'}>${esc(name)}</h3>${notes.filter(is).map((n) => `<p class="n"><b>${esc(n.name)}:</b> ${esc(plain(n.note))}</p>`).join("")}`).join("")}
</div>${done("Part 3")}<div class="answer day"><b>Read on</b><span class="rule"></span></div></section>
</body></html>`;

const out = resolve(process.argv[2] ?? join(HERE, "for-a-priest.pdf"));
const page = join(tmpdir(), `for-a-priest-${process.pid}.html`);
writeFileSync(page, html);
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const tab = await browser.newPage();
await tab.goto(`file://${page}`);
await tab.evaluate(() => document.fonts.ready);
const number = `<style>@font-face { font-family: "DM Sans"; src: url(${face("dmsans-v17-rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2")}) format("woff2"); } p { position: relative; top: -2.4mm; width: 100%; margin: 0 11mm; text-align: right; font: 7.5pt "DM Sans", sans-serif; color: #444; }</style><p><span class="pageNumber"></span> of <span class="totalPages"></span></p>`;
const pdf = await tab.pdf({ path: out, format: "Letter", margin: { top: "8.5mm", bottom: "8.5mm", left: "11mm", right: "11mm" }, displayHeaderFooter: true, headerTemplate: number, footerTemplate: "<span></span>" });
await browser.close();
const count = (s) => s.replace(/<style>[\s\S]*?<\/style>/, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
console.log(`${out}: ${(pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length} sides, ${count(html)} words, ${marked.flatMap((p) => p.items).length} passages, ${notes.length} notes`);
