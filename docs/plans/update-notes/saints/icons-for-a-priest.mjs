// Icons for somebody who knows them to look at, before a reader sees one: each picture, its name and day, what it is, and
// a box to tick.
//
//   node docs/plans/update-notes/saints/icons-for-a-priest.mjs [--drawings] [<out.pdf>]
//
// Lay old-icons-nine.patch and new-icons.patch on first (with --drawings, old-icons.patch in place of the first): the
// pictures, names, days and addresses are read from the app itself, and a picture without its rights on record stops the
// script. In the look of the other papers for a priest (../prayers/). It holds no name of a reader.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const args = process.argv.slice(2);
const DRAWINGS = args.includes("--drawings");

/* ---------- What each is: [slug, when and where, how we know who it is] ---------- */

const GROUPS = [
  {
    name: "Icons, and the wall of a church",
    say: "Each is a part of the painting named under it.",
    rows: [
      ["peter-of-moscow", "Icon, 1497. Kirillo-Belozersky Monastery.", "His name is on it in red, partly worn away."],
      ["stephen-the-protomartyr", "Wall painting, about 1192. Panagia tou Arakos, Lagoudera, Cyprus.", "His name is on the wall in Greek."],
      ["prophet-micah", "Icon, 1497. Kirillo-Belozersky Monastery.", "His own words are on the scroll: “And thou, Bethlehem”."],
      ["prophet-samuel", "Icon, 1497. Kirillo-Belozersky Monastery.", "His name is on it in red."],
      ["alexander-of-svir", "Icon, 1785 to 1799. Finnish National Gallery.", "The Holy Trinity comes to him in the forest. The lines above name him."],
    ],
  },
  {
    name: "From the walls of two churches",
    say: "Gračanica Monastery, about 1321, and St. George’s at Staro Nagoričane, about 1317. Each is a part of the painting. Photographs by Branko Jovanović for the BLAGO Fund, CC BY 4.0.",
    rows: [
      ["arsacius-of-constantinople", "Gračanica.", "The first of four bishops side by side, with their names above: Arsacius, Nectarius, Atticus and Sisinnius."],
      ["atticus-of-constantinople", "Gračanica, in the altar.", "His name is on the wall in Slavonic. Its first letters are worn away."],
      ["flavian-of-constantinople", "Staro Nagoričane, in the prothesis.", "The wall names a bishop Flavian in Greek. It does not say of which city."],
      ["gennadius-of-constantinople", "Staro Nagoričane.", "Named in Greek. He stands beside St. Anatolius, whom he followed."],
      ["maximian-of-constantinople", "Staro Nagoričane.", "Named in Greek. He stands beside St. Proclus, who followed him."],
      ["onesiphorus-and-porphyrius", "Staro Nagoričane.", "Named in Greek: Porphyrius at the left, Onesiphorus at the right."],
    ],
  },
  {
    name: "From the calendar of the Emperor Basil II",
    say: "Small pictures painted in Constantinople about the year 985. The book is in the Vatican Library. These are from the printed copy of 1907, which gives them in one brown.",
    rows: [
      ["symeon-the-stylite", "Page 2.", "Named at the head of the page."],
      ["alypius-the-stylite", "Page 208.", "Named at the head of the page."],
      ["daniel-the-stylite", "Page 237.", "Named at the head of the page."],
      ["theodore-i-of-constantinople", "Page 277.", "The page says which Theodore: keeper of the vessels of the Great Church, made patriarch when Constantine had died."],
      ["antony-kauleas-of-constantinople", "Page 393.", "The page names him Antony, called Kauleas."],
    ],
  },
  {
    name: "From the painters’ pattern book",
    say: "Drawings that Russian icon painters worked from, made about the year 1600 and printed in Moscow in 1869: the Stroganov pattern book. Each saint is named above his drawing. Nothing is redrawn. Each stands only until a painted icon is free to use.",
    rows: [
      ["euplus-of-catania", "", "Drawn as a deacon."],
      ["nicander-and-hermas", "", "Nicander the bishop at the right, Hermas the priest at the left."],
      ["lazarus-of-galesion", "", ""],
      ["irenarchus-and-the-seven-women", "", "Drawn alone, without the seven women."],
      ["george-the-chozebite", "", ""],
      ["macrina-the-younger", "", "The book draws no halo on this page."],
    ],
  },
];
if (DRAWINGS) {
  GROUPS.push({
    name: "From the same pattern book",
    say: "These eight saints have a painted icon in the app today. Would the drawing be better until an old painted one is found?",
    rows: [
      ["lawrence-the-archdeacon", "", ""],
      ["basil-the-blessed", "", "Without clothes, as he went in every season."],
      ["dalmatus-of-constantinople", "", "Isaac at the left, Faustus in the middle, Dalmatus at the right."],
      ["dometius-the-persian", "", ""],
      ["aemilian-of-cyzicus", "", ""],
      ["myron-of-cyzicus", "", ""],
      ["andrew-stratelates", "", ""],
      ["adrian-and-natalia", "", ""],
    ],
  });
}

/* ---------- Names, days and sources are the app's own ---------- */

const saints = Object.fromEntries(JSON.parse(readFileSync(join(ROOT, "data/calendar/profiled-saints.json"), "utf8")).map((s) => [s.slug, s]));
const rights = readFileSync(join(ROOT, "lib/saints/iconRights.ts"), "utf8");
const SITES = { "commons.wikimedia.org": "Wikimedia Commons", "www.kansallisgalleria.fi": "Finnish National Gallery", "www.blagofund.org": "BLAGO Fund", "archive.org": "archive.org" };
function held(slug) {
  const s = saints[slug];
  if (!s?.iconUrl) throw new Error(`${slug}: no picture in the app. Lay the two patches on first.`);
  const file = s.iconUrl.split("/").at(-1);
  const at = rights.indexOf(`\n  "${file}": {`);
  const row = at < 0 ? "" : rights.slice(at, rights.indexOf("\n  },", at));
  const href = row.match(/evidenceUrl: "([^"]+)"/)?.[1];
  const path = join(ROOT, "public", s.iconUrl);
  if (!row.includes('status: "verified"') || !href || !existsSync(path)) throw new Error(`${file}: its rights are not on record. Lay the two patches on first.`);
  const last = decodeURIComponent(new URL(href).pathname).split("/").at(-1);
  const site = SITES[new URL(href).host];
  const where = site === "archive.org" ? `, ${last.replace(/^n/, "leaf ")}` : site === "BLAGO Fund" ? `, ${last.replace(".html", "")}` : "";
  return { name: s.name, day: s.feastDays.join(" and "), href, site: `${site}${where}`, src: `data:image/jpeg;base64,${readFileSync(path).toString("base64")}` };
}

/* ---------- The pages ---------- */

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\b(Sts?\.) (?=\p{Lu})/gu, "$1\u00a0");
const box = (s) => `<span class="box">${esc(s)}</span>`;
let n = 0;
const item = ([slug, what, known]) => {
  const s = held(slug);
  n += 1;
  return `<div class="saint"><div class="pic"><img src="${s.src}" alt=""></div><h3>${n}. ${esc(s.name)}</h3><p>${[`${s.day}.`, what, known].filter(Boolean).map(esc).join(" ")}</p><p class="src"><a href="${esc(s.href)}">${esc(s.site)}</a></p><div class="answer">${box("Yes")}${box("No")}<span class="rule"></span></div></div>`;
};
const sections = GROUPS.map((g) => `<section><h2>${esc(g.name)}</h2><p class="say">${esc(g.say)}</p><div class="grid${g.rows.length > 6 ? " four" : ""}">${g.rows.map(item).join("")}</div></section>`);
const WORDS = { 22: "Twenty-two", 30: "Thirty" };

const CROSS = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 176">${readFileSync(join(ROOT, "components/ui/PurifyMark.tsx"), "utf8").match(/<rect[^>]*\/>/g).join("").replace(/\s+/g, " ")}</svg>`)}`;
const face = (file) => `data:font/woff2;base64,${readFileSync(join(ROOT, "app/fonts/google", file)).toString("base64")}`;
const FONT = ["dmsans-v17-rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu6-K6z9mXgjU0.woff2", "dmsans-v17-rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2"];
const LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+2000-206F";
const faces = `@font-face { font-family: "DM Sans"; font-weight: 100 1000; src: url(${face(FONT[0])}) format("woff2"); unicode-range: U+0100-02BA; }
@font-face { font-family: "DM Sans"; font-weight: 100 1000; src: url(${face(FONT[1])}) format("woff2"); unicode-range: ${LATIN}; }`;

const CSS = `${faces}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "DM Sans", sans-serif; font-size: 9pt; line-height: 1.32; color: #000; }
header { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 3.5mm; align-items: center; padding-block-end: 2.4mm; margin-block-end: 3mm; border-block-end: 0.5mm solid #000; }
.mark { grid-row: 1 / span 2; width: 5.4mm; height: 9.6mm; background: url("${CROSS}") center / contain no-repeat; print-color-adjust: exact; }
h1 { font-size: 17pt; line-height: 1.1; font-weight: 700; }
header p { font-size: 10pt; line-height: 1.34; text-wrap: pretty; }
section + section { break-before: page; }
h2 { font-size: 12.5pt; line-height: 1.2; font-weight: 700; }
.say { font-size: 9.6pt; margin-block-start: 0.6mm; max-width: 176mm; text-wrap: pretty; }
.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6mm 7mm; margin-block-start: 4mm; }
.pic { height: 75mm; display: flex; align-items: flex-end; }
.pic img { display: block; max-width: 100%; max-height: 100%; width: auto; height: auto; border-radius: 2mm; }
.four { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6mm 5mm; }
.four .pic { height: 78mm; }
h3 { font-size: 10.4pt; line-height: 1.22; font-weight: 700; margin-block-start: 1.8mm; text-wrap: balance; }
.saint > p { margin-block-start: 0.5mm; text-wrap: pretty; }
.saint > .src { font-size: 7.4pt; color: #444; margin-block-start: 0.4mm; overflow-wrap: anywhere; }
a { color: inherit; text-decoration: underline; text-decoration-color: #aaa; text-underline-offset: 0.5mm; }
.answer { display: flex; gap: 0 3.4mm; align-items: center; margin-block-start: 1.4mm; line-height: 4.2mm; }
.box { display: inline-flex; align-items: center; gap: 1.3mm; white-space: nowrap; }
.box::before { content: ""; width: 3.5mm; height: 3.5mm; border: 0.3mm solid #000; }
.rule { flex: 1; align-self: stretch; border-block-end: 0.25mm solid #555; }
`;

const count = GROUPS.reduce((k, g) => k + g.rows.length, 0);
const title = `${WORDS[count] ?? count} icons for the saints’ pages`;
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${CSS}</style></head><body>
<header><span class="mark"></span><h1>${title}</h1>
<p>For the app Purify. No reader sees one of them before this look. Is each the right saint, and may it stand as the icon on that saint’s page? The line is for a word, where you would change something.</p></header>
${sections.join("\n")}
</body></html>`;

const out = resolve(args.find((a) => !a.startsWith("--")) ?? join(HERE, "icons-for-a-priest.pdf"));
const file = join(tmpdir(), `icons-for-a-priest-${process.pid}.html`);
writeFileSync(file, html);
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const tab = await browser.newPage();
await tab.goto(`file://${file}`);
await tab.evaluate(() => document.fonts.ready);
const number = `<style>@font-face { font-family: "DM Sans"; src: url(${face(FONT[1])}) format("woff2"); } p { position: relative; top: -2.4mm; width: 100%; margin: 0 11mm; text-align: right; font: 7.5pt "DM Sans", sans-serif; color: #444; }</style><p><span class="pageNumber"></span> of <span class="totalPages"></span></p>`;
const pdf = await tab.pdf({ path: out, format: "Letter", margin: { top: "8.5mm", bottom: "8.5mm", left: "11mm", right: "11mm" }, printBackground: true, displayHeaderFooter: true, headerTemplate: number, footerTemplate: "<span></span>" });
await browser.close();
const sides = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
console.log(`${out}: ${count} icons on ${sides} sides, ${Math.round(pdf.length / 1024)} KB`);
if (sides !== GROUPS.length) process.exitCode = 1;
