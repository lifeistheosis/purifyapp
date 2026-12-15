// The EIKON box look, drawn for the owner's yes (docs/shop/packaging.md).
//
//   node docs/shop/packaging-look/draw.mjs
//
// Photographs each figure of drawings.html at twice its size into pictures/, then
// writes index.html: the board, a page made from the design kit (its head is the kit
// template's own, tokens, pieces and the app's cross as written), holding the pictures
// in the kit's figures. Check the board with
//   node docs/brand/kit/check.mjs --page docs/shop/packaging-look/index.html
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

const dataUrl = (file, type) => `url("data:${type};base64,${fs.readFileSync(file).toString("base64")}")`;
const vars = {
  "--mark": dataUrl(path.join(ROOT, "public/purify-cross-mark.png"), "image/png"),
  "--pendant": dataUrl(path.join(HERE, "source/pendant.webp"), "image/webp"),
  "--flag": dataUrl(path.join(HERE, "source/flag.webp"), "image/webp"),
};

const FIGURES = [
  { id: "mark", heading: "The mark", alt: "The cross and EIKON stacked in white on black, and in a row in black on white", caption: "The app's cross and EIKON in DM Sans: the gift card's mark, in one face. Stacked on a lid, in a row on a front." },
  { id: "ek2", heading: "The rigid boxes", alt: "EK-2 closed: a black box with the mark in white on its lid", caption: "EK-2, 9.15 × 5.40 × 1.75 in outside. Black soft-touch paper, the mark in white foil, 0.85 in tall." },
  { id: "ek1", alt: "EK-1 closed, and open with the pendant on black foam", caption: "EK-1, closed and open. The pendant hangs from a slot in black foam, its chain behind the pad." },
  { id: "open", heading: "Opening it", alt: "EK-2 open: white tissue folded over, closed with a round black seal", caption: "White acid-free tissue, closed with one black seal. Nothing is printed inside: the thank-you card says the words." },
  { id: "pouch", heading: "The pouch", alt: "EK-3: a frosted pouch with a folded flag inside and the mark in black", caption: "EK-3, frosted, the mark in black. The folded flag shows softly through." },
  { id: "mailers", heading: "The mailers", alt: "EK-L, EK-M and EK-S stacked, plain white, the mark small on each front", caption: "EK-L, EK-M and EK-S in plain white, the same small mark on every front. The lid stays clear for the 4 × 6 label, and nothing outside names what is inside." },
];

const browser = await chromium.launch(fs.existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {});
const page = await browser.newPage({ viewport: { width: 720, height: 900 }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL(path.join(HERE, "drawings.html")).href);
await page.addStyleTag({ content: `:root{${Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(";")}}` });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
fs.mkdirSync(path.join(HERE, "pictures"), { recursive: true });
const sizes = {};
for (const f of FIGURES) {
  const node = page.locator(`#${f.id}`);
  const box = await node.boundingBox();
  if (!box) throw new Error(`no figure ${f.id}`);
  await node.screenshot({ path: path.join(HERE, "pictures", `${f.id}.jpg`), type: "jpeg", quality: 90 });
  sizes[f.id] = { w: Math.round(box.width * 2), h: Math.round(box.height * 2) };
}
await browser.close();

const template = fs.readFileSync(path.join(ROOT, "docs/brand/kit/artifact-template.html"), "utf8");
const head = template
  .slice(0, template.indexOf("</head>"))
  .replace(/<title>[^<]*<\/title>/, "<title>EIKON box look</title>")
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="The look of the six EIKON boxes, drawn at true scale for the owner\'s yes.">');
if (!head.includes("kit:begin")) throw new Error("the kit template's head has moved");

const sections = [];
for (const f of FIGURES) {
  const fig = `    <figure class="k-figure">
      <img src="pictures/${f.id}.jpg" alt="${f.alt}" width="${sizes[f.id].w}" height="${sizes[f.id].h}">
      <figcaption>${f.caption}</figcaption>
    </figure>`;
  if (f.heading) sections.push({ id: `s-${f.id}`, heading: f.heading, figs: [fig] });
  else sections.at(-1).figs.push(fig);
}

const body = `<body>
<main class="k-page">

  <header class="k-title">
    <span class="k-mark" role="img" aria-label="Purify"></span>
    <span class="k-eyebrow">EIKON</span>
    <h1>The box look</h1>
    <p class="k-lede">One look for the six sizes you said yes to.</p>
    <p class="k-meta">Drawn at true scale, 15 December 2026.</p>
  </header>
${sections.map((s) => `
  <section class="k-section" aria-labelledby="${s.id}">
    <h2 id="${s.id}">${s.heading}</h2>
${s.figs.join("\n")}
  </section>`).join("\n")}

  <footer class="k-foot">
    <p>Edgar, the Purify Team</p>
    <p class="k-meta">purifyapp.net</p>
  </footer>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(HERE, "index.html"), `${head}</head>\n${body}`);
console.log("drew", FIGURES.map((f) => `${f.id} ${sizes[f.id].w}x${sizes[f.id].h}`).join(", "));
