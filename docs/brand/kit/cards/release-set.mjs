// A release's story cards, from one file of words and pictures: <release>/cards.json, beside its pictures.
//
//   node docs/brand/kit/cards/release-set.mjs 2.1                 writes the pages, release-2.1-<n>-<id>.html
//   node docs/brand/kit/cards/release-set.mjs 2.1 <folder>        and draws them too, 1080 by 1920, into <folder>,
//                                                                 with all of them side by side in sheet.jpg
//
// The look is not this file's: it is the story card template he said yes to on 2026-12-02 (story-fall-of-constantinople.html)
// as 2.0's release cards wear it, and its style is read from one of them (release-2.0-2-first-weeks.html). So a new
// release changes its words and its pictures, and nothing of the design. A card whose block leaves the safe area (276 to
// 1660 px, clear of a story's own controls), whose words run past their width, or whose picture does not load is refused.
//
// A card: { id, picture, alt, title, line, plate? }. `plate` is "upright" (720 by 900, a 4:5 cut of a phone's screen)
// unless it says "wide" (912 by 660, the cover's). `foot` is what stands after "Purify: Orthodox Hub" at the bottom.
//
// A prayer can be the picture itself: in place of `picture`, `words: { file, prayer, lines }`. The prayer stands in modern
// English, large, and each old word small above the one that took its place, written "{Thee|You}" in `lines`. The words
// are the app's own: a card whose old words are not a whole sentence of data/prayers/<file>, or whose new ones are not the
// same sentence in data/prayers/modern/<file>, is refused.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../..");
const release = process.argv[2];
const folder = process.argv[3];
if (!/^\d+\.\d+$/.test(release ?? "")) throw new Error("Which release? node docs/brand/kit/cards/release-set.mjs 2.1 [folder]");
const set = JSON.parse(fs.readFileSync(path.join(here, release, "cards.json"), "utf8"));
const LOOK = "release-2.0-2-first-weeks.html";
const css = /<style>\n(?:\/\*[\s\S]*?\*\/\n)?([\s\S]*?)<\/style>/.exec(fs.readFileSync(path.join(here, LOOK), "utf8"))?.[1];
if (!css) throw new Error(`${LOOK} has no style to read`);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const PAIR = /\{([^|{}]+)\|([^|{}]+)\}/g;
// The words take the very space of the other cards' plate, 900 tall, so the mark and the caption stand as they do there.
const WORDS_CSS = `/* A prayer as the picture: modern English, and each old word small above the one that took its place. */
.words {
  flex: none;
  box-sizing: border-box;
  height: calc(900 * var(--u));
  max-width: 100%;
  margin-top: calc(34 * var(--u));
  padding-bottom: calc(26 * var(--u));
  display: flex;
  flex-direction: column;
  justify-content: center;
  font-size: calc(122 * var(--u));
  line-height: calc(124 * var(--u));
  font-weight: 500;
  letter-spacing: -0.03em;
  text-align: start;
  color: var(--k-ink);
}
.words p { margin: 0; white-space: nowrap; }
.words .opens { padding-top: calc(75 * var(--u)); }
.words .opens:first-child { padding-top: calc(53 * var(--u)); }
.words .pair { position: relative; }
.words .old {
  position: absolute;
  inset-inline-start: 0;
  bottom: calc(132 * var(--u));
  font-size: calc(58 * var(--u));
  line-height: 1;
  letter-spacing: 0;
  color: var(--k-ink-3);
}
`;
/** The card's words, held to the prayer in the app's files, as it is printed and in modern English. */
function prayer(card) {
  const { file, prayer: id, lines } = card.words;
  const read = (f) => JSON.parse(fs.readFileSync(path.join(root, "data/prayers", f), "utf8"));
  const flat = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
  for (const [side, text, name] of [
    ["$1", read(file).prayers.find((p) => p.id === id)?.text, `data/prayers/${file}`],
    ["$2", read(`modern/${file}`).prayers[id]?.text, `data/prayers/modern/${file}`],
  ]) {
    const words = flat(lines.join(" ").replace(PAIR, side));
    const before = flat(text).split(words)[0];
    if (before === flat(text)) throw new Error(`${card.id}: "${words}" is not in ${name}, ${id}`);
    if ((before && !/[.!?] $/.test(before)) || !/[.!?]$/.test(words)) throw new Error(`${card.id}: "${words}" is not a whole sentence of ${name}, ${id}`);
  }
  return `<div class="words" dir="ltr" role="img" aria-label="${esc(card.alt)}">\n${lines
    .map((l) => `    <p${l.search(PAIR) < 0 ? "" : ' class="opens"'}>${esc(l).replace(PAIR, '<span class="pair"><span class="old">$1</span>$2</span>')}</p>`)
    .join("\n")}\n  </div>`;
}

const pages = set.cards.map((card, i) => {
  const cover = card.plate === "wide";
  for (const words of [card.title, card.line, card.alt]) if (words.includes(String.fromCharCode(0x2014))) throw new Error(`${card.id} carries an em dash`);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(cover ? card.title : `Purify ${release}: ${card.title}`)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap">
<style>
/* Written by release-set.mjs from ${release}/cards.json: change the words there and run it again. The look is the story
   card template's (his yes, 2026-12-02), as ${LOOK} has it. */
${css}${card.words ? WORDS_CSS : ""}</style>
</head>
<body>
<div class="card">
  <div class="mark"><img src="../../../../public/purify-cross-mark.png" alt="Purify"></div>
  ${card.words ? prayer(card) : `<div class="plate ${cover ? "wide" : "upright"}"><img src="${release}/${esc(card.picture)}" alt="${esc(card.alt)}"></div>`}
${cover ? "" : `  <p class="eyebrow">${esc(set.eyebrow)}</p>\n`}  <h1${cover ? ' class="big"' : ""}>${esc(card.title)}</h1>
  <p class="line">${esc(card.line)}</p>
  <p class="site"><b>Purify: Orthodox Hub</b> · ${esc(set.foot)}</p>
</div>
</body>
</html>
`;
  const name = `release-${release}-${i + 1}-${card.id}`;
  fs.writeFileSync(path.join(here, `${name}.html`), html);
  return name;
});
// A card taken out of the set, or moved, leaves no page behind.
for (const f of fs.readdirSync(here)) {
  if (f.startsWith(`release-${release}-`) && f.endsWith(".html") && !pages.includes(f.slice(0, -5))) fs.rmSync(path.join(here, f));
}
console.log(`${pages.length} pages written: ${pages.join(", ")}`);

if (folder) {
  fs.mkdirSync(folder, { recursive: true });
  const { chromium } = await import("playwright");
  const own = "/opt/pw-browsers/chromium";
  const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
  const faults = [];
  await Promise.all(
    pages.map(async (name) => {
      const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
      await page.goto(`file://${path.join(here, `${name}.html`)}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const seen = await page.evaluate(() => {
        const card = document.querySelector(".card");
        const boxes = [...card.children].map((e) => e.getBoundingClientRect());
        return {
          top: Math.min(...boxes.map((b) => b.top)),
          bottom: Math.max(...boxes.map((b) => b.bottom)),
          wide: [...card.querySelectorAll("h1,p")].some((e) => e.scrollWidth > e.clientWidth + 1),
          empty: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
          face: document.fonts.check('700 68px "DM Sans"'),
        };
      });
      if (seen.top < 276 || seen.bottom > 1660) faults.push(`${name} stands from ${Math.round(seen.top)} to ${Math.round(seen.bottom)}: 276 to 1660 is clear`);
      if (seen.wide) faults.push(`${name}: its words run past their width`);
      if (seen.empty.length) faults.push(`${name}: pictures that did not load: ${seen.empty.join(", ")}`);
      if (!seen.face) faults.push(`${name}: DM Sans did not load`);
      await page.screenshot({ path: path.join(folder, `${name}.png`) });
      await page.close();
    }),
  );
  await browser.close();
  if (faults.length) throw new Error(faults.join("\n"));
  // And all of them side by side, for one look: sheet.jpg, each card with a fine edge so it stands apart on its own ground.
  const { default: sharp } = await import("sharp");
  const [w, h, gap] = [810, 1440, 36];
  const edge = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="44" fill="none" stroke="#2c2c30" stroke-width="2"/></svg>`);
  const parts = await Promise.all(pages.map(async (name, i) => ({ input: await sharp(path.join(folder, `${name}.png`)).resize(w, h).composite([{ input: edge }]).toBuffer(), left: i * (w + gap), top: 0 })));
  await sharp({ create: { width: pages.length * (w + gap) - gap, height: h, channels: 3, background: "#101013" } }).composite(parts).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(folder, "sheet.jpg"));
  console.log(`drawn into ${folder}, each inside the safe area, and all of them in sheet.jpg`);
}
