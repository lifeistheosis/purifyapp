// Icons for somebody who knows them to look at, before a reader sees one: each picture, its name and day, what it is, and
// a box to tick.
//
//   node docs/plans/update-notes/saints/icons-for-a-priest.mjs [first | second] [<out.pdf>]
//
// Without a name it makes both. The first: the thirteen saints who have no picture yet. The second: the twenty-one who
// wear a small print today, and an old painted icon in Ven's own test build. Pictures, names, days, makers and addresses
// are read from the app itself, and a picture without its rights on record stops the script. The nine and the eight of
// patches.md are on no sheet, at Ven's word of January 1, 2027. In the look of the other papers for a priest (../prayers/).
// It holds no name of a reader.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { waitingIcons } from "../../../../scripts/lib/waiting-icons.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");

/* ---------- What each is: [slug, when and where, how we know who it is] ---------- */

const FIRST = [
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
    name: "From the painters’ pattern book",
    say: "Drawings that Russian icon painters worked from, made about the year 1600 and printed in Moscow in 1869: the Stroganov pattern book. Each saint is named above the drawing. Nothing is redrawn. Each stands only until a painted icon is free to use.",
    rows: [
      ["nicander-and-hermas", "", "Nicander the bishop at the right, Hermas the priest at the left."],
      ["lazarus-of-galesion", "", ""],
      ["irenarchus-and-the-seven-women", "", "Drawn alone, without the seven women."],
      ["george-the-chozebite", "", ""],
      ["macrina-the-younger", "", "The book draws no halo on this page."],
    ],
  },
  {
    name: "From the calendar of the Emperor Basil II",
    say: "Small pictures painted in Constantinople about the year 985. The book is in the Vatican Library. These are from the printed copy of 1907, which gives them in one brown.",
    rows: [
      ["theodore-i-of-constantinople", "Page 277.", "The page says which Theodore: keeper of the vessels of the Great Church, made patriarch when Constantine had died."],
      ["antony-kauleas-of-constantinople", "Page 393.", "The page names him Antony, called Kauleas."],
    ],
  },
];

const WALLS = "Parts of wall paintings of the 14th to the 17th century, and nothing is redrawn.";
const SECOND = [
  {
    name: "Six with a question",
    say: `${WALLS} These six differ from what we know.`,
    rows: [
      ["gordius-of-caesarea", "Dečani Monastery, about 1350.", "The wall says St. Gordius. He is young here, without a beard. The print shows an old man with a long beard."],
      ["polyeuctus-of-melitene", "Staro Nagoričane, about 1317.", "The wall says St. Polyeuctus, and not of which city. He has grey hair here."],
      ["galaction-and-episteme", "The painted calendar of Dečani, about 1350.", "Named, with their day. He is old here, with white hair. The print shows a young man."],
      ["plato-and-romanus", "Gračanica Monastery, about 1321.", "Named St. Plato and St. Roman. Romanus has grey hair here. Elsewhere he is painted young."],
      ["paramonus-and-the-370", "The painted calendar of Dečani, about 1350.", "A beam hides the names. The two in front are Philemon and Paramonus, says the archive. Which is which?"],
      ["chrysogonus", "Dečani Monastery, about 1350.", "The wall says St. Chrysogonus. He is young here, without a beard. The print shows an old man."],
    ],
  },
  {
    name: "Six whom the wall names, and no more",
    say: "The name is right. Is it this saint, and not another of the same name?",
    rows: [
      ["hermylas-and-stratonicus", "Dečani Monastery, about 1350.", "The wall says St. Hermylas. He is alone, and not dressed as a deacon."],
      ["niketas-the-goth", "Dečani Monastery, about 1350.", "The wall says St. Niketas. He is a soldier."],
      ["sebastian-and-companions", "Dečani Monastery, about 1350.", "The wall says St. Sebastian. He is alone."],
      ["amphilochius-of-iconium", "Kučevište, before 1330.", "The wall says St. Amphilochius. He is a bishop, among other bishops."],
      ["niphon-of-cyprus", "Staro Nagoričane, about 1317.", "The wall says St. Niphon."],
      ["theodosius-the-cenobiarch", "St. Niketas near Banjane, soon after 1321.", "The name is faded. In 1484 some figures of this church were painted over. We do not know which."],
    ],
  },
  {
    name: "Nine with nothing to ask",
    say: "The wall says who each is, or the place and the day make it sure.",
    rows: [
      ["sylvester-of-rome", "Staro Nagoričane, about 1317.", ""],
      ["sava-of-serbia", "Kučevište, 1501.", ""],
      ["euthymius-the-great", "Peć, 1619 to 1620.", ""],
      ["apostle-timothy", "Dečani, about 1350.", "He bows toward the altar."],
      ["clement-of-ancyra", "Staro Nagoričane, about 1317.", "The wall is worn at his right eye."],
      ["simeon-the-myrrh-streaming", "Dečani, about 1350.", ""],
      ["marina-the-great-martyr", "Karan, about 1340.", "In the whole painting she strikes the demon."],
      ["matrona-of-constantinople", "The painted calendar of Dečani, about 1350.", ""],
      ["proclus-of-constantinople", "Staro Nagoričane, about 1317.", ""],
    ],
  },
];

const SHEETS = {
  first: {
    file: "icons-for-a-priest.pdf",
    count: 13,
    groups: FIRST,
    title: "Thirteen icons for the saints’ pages",
    intro: "For the app Purify, where these saints have no picture yet. No reader sees one before this look. Is each the right saint, and may it stand as the icon on that saint’s page? The line is for a word, where you would change something.",
  },
  second: {
    file: "icons-for-a-priest-2.pdf",
    count: 21,
    groups: SECOND,
    makers: true,
    title: "Twenty-one old icons for the saints’ pages",
    intro: "For the app Purify, where each of these saints has a small black and white print today. No reader sees one of these before this look. Is each the right saint, and may it stand as the icon on that saint’s page? The line is for a word, where you would change something.",
  },
};

/* ---------- Names, days and sources are the app's own ---------- */

const saints = Object.fromEntries(JSON.parse(readFileSync(join(ROOT, "data/calendar/profiled-saints.json"), "utf8")).map((s) => [s.slug, s]));
const rights = readFileSync(join(ROOT, "lib/saints/iconRights.ts"), "utf8");
// A picture that waits stands in the registry beside the one readers have, and bears its saint's name.
const waiting = waitingIcons(readFileSync(join(ROOT, "lib/saints/saints.ts"), "utf8")).map((w) => w.icon);
const waitingFor = (slug) => waiting.find((icon) => icon.split("/").at(-1).replace(/(\.v\d+)?\.jpg$/, "") === slug);
const SITES = { "www.blagofund.org": "BLAGO Fund", "archive.org": "archive.org" };
function held(slug) {
  const s = saints[slug];
  const icon = waitingFor(slug) ?? s?.iconUrl;
  if (!s || !icon) throw new Error(`${slug}: no picture in the app.`);
  const file = icon.split("/").at(-1);
  const at = rights.indexOf(`\n  "${file}": {`);
  const row = at < 0 ? "" : rights.slice(at, rights.indexOf("\n  },", at));
  const href = row.match(/evidenceUrl: "([^"]+)"/)?.[1];
  const maker = row.match(/credit: "([^"]+)"/)?.[1];
  const path = join(ROOT, "public", icon);
  if (!row.includes('status: "verified"') || !href || !existsSync(path)) throw new Error(`${file}: its rights are not on record.`);
  const last = decodeURIComponent(new URL(href).pathname).split("/").at(-1);
  const site = SITES[new URL(href).host];
  const where = site === "archive.org" ? `, ${last.replace(/^n/, "leaf ")}` : site === "BLAGO Fund" ? `, ${last.replace(".html", "")}` : "";
  return { name: s.name, day: s.feastDays.join(" and "), href, site: `${site}${where}`, maker: maker && `${maker}, ${row.match(/license: "([^"]+)"/)[1]}`, src: `data:image/jpeg;base64,${readFileSync(path).toString("base64")}` };
}

/* ---------- The pages ---------- */

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\b(Sts?\.) (?=\p{Lu})/gu, "$1\u00a0");
const box = (s) => `<span class="box">${esc(s)}</span>`;
let n = 0;
const item = (makers) => ([slug, what, known]) => {
  const s = held(slug);
  n += 1;
  return `<div class="saint"><div class="pic"><img src="${s.src}" alt=""></div><h3>${n}. ${esc(s.name)}</h3><p>${[`${s.day}.`, what, known].filter(Boolean).map(esc).join(" ")}</p><p class="src"><a href="${esc(s.href)}">${esc((makers && s.maker) || s.site)}</a></p><div class="answer">${box("Yes")}${box("No")}<span class="rule"></span></div></div>`;
};
const shape = (rows) => (rows.length < 3 ? " two" : rows.length > 6 ? " nine" : "");
const section = (makers) => (g) => `<section><h2>${esc(g.name)}</h2><p class="say">${esc(g.say)}</p><div class="grid${shape(g.rows)}">${g.rows.map(item(makers)).join("")}</div></section>`;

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
.pic { height: 72mm; display: flex; align-items: flex-end; }
.pic img { display: block; max-width: 100%; max-height: 100%; width: auto; height: auto; border-radius: 2mm; }
.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.two .pic { height: 104mm; }
.nine { gap: 4.5mm 7mm; }
.nine .pic { height: 51mm; }
.makers .grid:not(.nine) .pic { height: 66mm; }
h3 { font-size: 10.4pt; line-height: 1.22; font-weight: 700; margin-block-start: 1.8mm; text-wrap: balance; }
.saint > p { margin-block-start: 0.5mm; text-wrap: pretty; }
.saint > .src { font-size: 7.4pt; color: #444; margin-block-start: 0.4mm; overflow-wrap: anywhere; }
a { color: inherit; text-decoration: underline; text-decoration-color: #aaa; text-underline-offset: 0.5mm; }
.answer { display: flex; gap: 0 3.4mm; align-items: center; margin-block-start: 1.4mm; line-height: 4.2mm; }
.box { display: inline-flex; align-items: center; gap: 1.3mm; white-space: nowrap; }
.box::before { content: ""; width: 3.5mm; height: 3.5mm; border: 0.3mm solid #000; }
.rule { flex: 1; align-self: stretch; border-block-end: 0.25mm solid #555; }
`;

const { chromium } = createRequire(import.meta.url)("playwright");

async function make(sheet, out) {
  const count = sheet.groups.reduce((k, g) => k + g.rows.length, 0);
  if (count !== sheet.count) throw new Error(`${count} icons, and the title says ${sheet.count}.`);
  n = 0;
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${sheet.title}</title><style>${CSS}</style></head><body${sheet.makers ? ' class="makers"' : ""}>
<header><span class="mark"></span><h1>${sheet.title}</h1>
<p>${sheet.intro}</p></header>
${sheet.groups.map(section(sheet.makers)).join("\n")}
</body></html>`;
  const file = join(tmpdir(), `icons-for-a-priest-${process.pid}.html`);
  writeFileSync(file, html);
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const tab = await browser.newPage();
  await tab.goto(`file://${file}`);
  await tab.evaluate(() => document.fonts.ready);
  const number = `<style>@font-face { font-family: "DM Sans"; src: url(${face(FONT[1])}) format("woff2"); } p { position: relative; top: -2.4mm; width: 100%; margin: 0 11mm; text-align: right; font: 7.5pt "DM Sans", sans-serif; color: #444; }</style><p><span class="pageNumber"></span> of <span class="totalPages"></span></p>`;
  const pdf = await tab.pdf({ path: out, format: "Letter", margin: { top: "8.5mm", bottom: "8.5mm", left: "11mm", right: "11mm" }, printBackground: true, displayHeaderFooter: true, headerTemplate: number, footerTemplate: "<span></span>" });
  await browser.close();
  const sides = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(`${out}: ${count} icons on ${sides} sides, ${Math.round(pdf.length / 1024)} KB`);
  if (sides !== sheet.groups.length) process.exitCode = 1;
}

const [name, to] = process.argv.slice(2);
if (name && !SHEETS[name]) throw new Error(`${name}: there is a first sheet and a second.`);
for (const sheet of name ? [SHEETS[name]] : Object.values(SHEETS)) await make(sheet, resolve(to ?? join(HERE, sheet.file)));
