// The page for the priest in the parish kit (N74, ../lent/parish-kit.md): who we are and what we are not, on one side of
// Letter, in the look of Posts' sheet (../lent/sheet.mjs). It prints no price, no name of a subscription and no blessing.
//
//   node docs/plans/update-notes/prayers/parish-page.mjs [<out.pdf>]
//
// ASK adds three questions at the foot, for his own priest, who reads it before any other. They come off with DRAFT when he
// has answered. Every fact is held to where it stands today: a change there stops this page until its words are right again.

import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DRAFT = true;
const ASK = true;
/** One sentence that waits for Ven's own word: whether the page also says that a computer helps to write our explanations. */
const HELPED = false;

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const read = (...p) => readFileSync(join(...p), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "’");

/* ---------- What it rests on ---------- */

const entity = read(ROOT, "lib/legal/entity.ts");
const constant = (name) => entity.match(new RegExp(`export const ${name} = "([^"]+)"`))?.[1] ?? "";
const COMPANY = constant("LEGAL_NAME");
const WRITE = constant("SUPPORT_EMAIL");
const en = JSON.parse(read(ROOT, "lib/i18n/messages/en.json"));
const sheet = read(HERE, "../lent/sheet.mjs");
const HOLDS = [
  ["the company", COMPANY, "Purify Orthodox LLC"],
  ["the address to write to", WRITE, "support@purifyapp.net"],
  ["made by Orthodox Christians", en["ui.purifyIsAnEasternOrthodox"], "kept, and decided by Orthodox Christians"],
  ["no jurisdiction", en["ui.noneInParticularWeTry"], "None in particular."],
  ["the New Testament", en["bible.sourceNt"], "King James Version"],
  ["the Old Testament", en["bible.sourceOt"], "Brenton's English Septuagint"],
  ["the Fathers", en["sectionFaq.saints.translate.a"], "word for word, and names its translator and edition"],
  ["free", en["faq.free.a1"], "The library is free, with no account and no ads"],
  ["paid", en["faq.free.a2"], "an optional subscription that adds tools on top"],
  ["every report is looked at", en["sectionFaq.community.report.a"], "We look at every report."],
  ["every letter is read", en["ui.weReadEverythingWeAnswer"], "We read everything."],
  ["the age", read(ROOT, "components/legal/TermsText.tsx"), "aged 13 and older"],
  ["the sheet's line on the fast", sheet, "<b>The fast</b>Ask your priest."],
  ["the sheet's line on Holy Week", sheet, "<b>Holy Week</b>Come to church."],
];
for (const [what, where, words] of HOLDS) if (!String(where).replace(/\s+/g, " ").includes(words)) throw new Error(`no longer so: ${what}`);

/* ---------- The words ---------- */

const LINE = "What Purify is, and what it is not, before you give The Gospels in Lent to your people.";
const ROWS = [
  ["Who makes it", `Purify is a website and an app for prayer, Scripture and the lives of the saints. A company makes it, ${COMPANY}, in the United States. It is not a Church, nor part of one. The people who keep it are Orthodox Christians.`],
  ["Whose blessing", "We claim no bishop's blessing, belong to no jurisdiction, and take no side between the canonical Churches. Whether your people use it is for you to say."],
  ["Whose words", "The sheet prints no verse, so any Bible will do. On Purify the Gospels are the King James Version, and the Old Testament is Brenton's English of the Septuagint. The prayers are those of the common prayer books. The Fathers stand in older English translations, word for word, each with its book named. The short explanations are our own words." + (HELPED ? " A computer helps us to write them." : "")],
  ["Whose voice", "The voice that reads the Gospels aloud is a computer's, and no person's."],
  ["Free and paid", "Free, with no account and no adverts: the Bible, the prayers, the saints, the calendar, and each day on the sheet, read or heard. Paid: tools for study, by subscription, and a small shop. The sheet needs neither, and takes no names."],
  ["For whom", "The sheet is for anyone. Purify is for people of thirteen and over, and under eighteen with a parent. Readers can write to one another there. We look at every report, and take down what breaks the rules."],
  ["Your place", "We do not take it. For the fast the sheet says: ask your priest. For Holy Week: come to church."],
  ["A mistake", `Write to ${WRITE}. We read everything, and put right what is wrong. The sheet carries its year, so an old one is easy to tell.`],
];
const QUESTIONS = [
  ["Would you give the sheet to your people? What is missing, or too much?", true],
  ["Would you need your bishop's blessing to give it out?", false],
  ["On the sheet, are the Sundays’ names right, and the lines “Ask your priest” and “Come to church”?", false],
];

const own = [LINE, ...ROWS.flat(), ...QUESTIONS.map(([q]) => q)].join(" ");
if (/[\u2013\u2014]/.test(own)) throw new Error("a dash");
if (/\b(just|very|really|actually|literally)\b/i.test(own)) throw new Error("a word the voice leaves out");
if (/\bPlus\b|\$|€|\bprice\b|\bcode\b/.test(own)) throw new Error("a word the kit leaves out");

/* ---------- The page ---------- */

const CROSS = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 176">${read(ROOT, "components/ui/PurifyMark.tsx").match(/<rect[^>]*\/>/g).join("").replace(/\s+/g, " ")}</svg>`)}`;
const FACE = `data:font/woff2;base64,${readFileSync(join(ROOT, "app/fonts/google/dmsans-v17-rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2")).toString("base64")}`;
const box = (s) => `<span class="box">${s}</span>`;

const CSS = `
@font-face { font-family: "DM Sans"; font-weight: 100 1000; src: url(${FACE}) format("woff2"); }
@page { margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 816px; background: #fff; color: #000; font-family: "DM Sans", sans-serif; font-size: 15px; line-height: 1.4; }
main { width: 700px; height: 1055px; margin: 0 auto; padding-block: 56px 50px; display: flex; flex-direction: column; }
.title { display: flex; justify-content: space-between; align-items: baseline; }
h1 { font-size: 43px; line-height: 1; letter-spacing: -0.022em; font-weight: 700; }
.line { margin-block: 10px 15px; font-size: 17px; line-height: 1.3; }
.row { border-block-start: 1px solid #000; padding-block: ${ASK ? "8px 9px" : "15px 17px"}; display: grid; grid-template-columns: 150px minmax(0, 1fr); column-gap: 10px; }
.row b { font-size: 17px; line-height: 1.24; letter-spacing: -0.015em; font-weight: 700; }
.row p { text-wrap: pretty; }
.ask { border-block-start: 2px solid #000; padding-block-start: 9px; }
.ask h2 { font-size: 17px; line-height: 1.24; letter-spacing: -0.015em; font-weight: 700; }
.ask ol { list-style: none; }
.ask li { margin-block-start: 8px; }
.answer { display: flex; gap: 22px; align-items: end; margin-block-start: 3px; }
.box { display: inline-flex; align-items: center; gap: 7px; line-height: 17px; }
.box::before { content: ""; width: 15px; height: 15px; border: 1px solid #000; }
.rule { flex: 1; display: block; height: 23px; border-block-end: 1px solid #000; }
footer { margin-block-start: auto; display: flex; justify-content: space-between; align-items: center; font-size: 12.5px; line-height: 1.25; }
footer span { display: flex; align-items: center; gap: 7px; }
.mark { width: 9.7px; height: 17px; background: url("${CROSS}") center / contain no-repeat; print-color-adjust: exact; }
`;

const html = `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><title>For the priest</title><style>${CSS}</style></head><body><main>
<div class="title"><h1>For the priest</h1>${DRAFT ? "<span>Draft</span>" : ""}</div>
<p class="line">${esc(LINE)}</p>
${ROWS.map(([name, words]) => `<div class="row"><b>${esc(name)}</b><p>${esc(words)}</p></div>`).join("\n")}
${ASK ? `<div class="ask"><h2>For you first, before any other priest: three questions</h2><ol>${QUESTIONS.map(([q, more], i) => `<li><p>${i + 1}. ${esc(q)}</p><div class="answer">${box("Yes")}${box("No")}<span class="rule"></span></div>${more ? '<span class="rule"></span>' : ""}</li>`).join("")}</ol></div>` : ""}
<footer><span><i class="mark"></i>From Edgar, the Purify Team.</span><span>purifyapp.net/lent</span></footer>
</main></body></html>`;

const out = resolve(process.argv[2] ?? join(HERE, "parish-page.pdf"));
const page = join(tmpdir(), `parish-page-${process.pid}.html`);
writeFileSync(page, html);
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const tab = await browser.newPage({ viewport: { width: 816, height: 1056 } });
await tab.goto(`file://${page}`);
await tab.emulateMedia({ media: "print" });
await tab.evaluate(() => document.fonts.ready);
// The foot has to stand inside the side, with air over it.
const room = await tab.evaluate(() => {
  const foot = document.querySelector("footer").getBoundingClientRect();
  return { air: Math.round(foot.top - document.querySelector("footer").previousElementSibling.getBoundingClientRect().bottom), end: Math.round(foot.bottom) };
});
const pdf = await tab.pdf({ path: out, width: "8.5in", height: "11in", printBackground: true });
await browser.close();
const sides = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
console.log(`${out}: ${sides} side${sides === 1 ? "" : "s"}, ${ROWS.length} facts, ${HOLDS.length} held, ${room.air}px over the foot, which ends at ${room.end} of 1056`);
if (sides !== 1 || room.air < 12 || room.end > 1010) process.exit(1);
