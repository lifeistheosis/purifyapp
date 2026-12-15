// The EIKON seal: the print files for the round sticker that closes the tissue
// (docs/shop/packaging.md, his "Make the sticker file", 2026-12-15).
//
//   node docs/shop/packaging-look/seal/make-seal.mjs
//
// A black circle 1.5 in across with the app's cross in white, 0.70 in tall, its
// box centred: the seal of the box look (packaging-look/drawings.html). The cross
// is purify-cross-mark.svg, traced from public/purify-cross-mark.png (it matches
// the picture at IoU 0.991, no pixel off by more than half). Written here:
//
//   eikon-seal.svg        the print vector: 1.625 in square, black to every edge
//                         (1/16 in of bleed round the 1.5 in cut), for any printer
//   eikon-seal.pdf        the same as a PDF page, 1.625 in square
//   eikon-seal-square.png 2,000 px square, black to every edge, for an upload
//   eikon-seal-round.png  2,000 px, the 1.5 in circle alone on transparent
//
// No gold and no shine: white on black, matte, as the box look.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

const crossPath = /d="([^"]+)"/.exec(fs.readFileSync(path.join(HERE, "purify-cross-mark.svg"), "utf8"))[1];
const MARK_W = 177;
const MARK_H = 311;

/** The cross, white, its box centred on (cx, cy), `tall` units high. */
const cross = (cx, cy, tall) => {
  const s = tall / MARK_H;
  const x = cx - (MARK_W * s) / 2;
  const y = cy - tall / 2;
  return `<path fill="#ffffff" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(5)})" d="${crossPath}"/>`;
};

// The print vector, in thousandths of an inch: 1.5 cut + 1/16 bleed each side.
const BOARD = 1625;
const printSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1.625in" height="1.625in" viewBox="0 0 ${BOARD} ${BOARD}">
  <!-- EIKON seal. Cut: a circle 1.5 in across, centred. Bleed: black to every edge. Keep everything 1/16 in inside the cut. -->
  <rect width="${BOARD}" height="${BOARD}" fill="#000000"/>
  ${cross(BOARD / 2, BOARD / 2, 700)}
</svg>
`;
fs.writeFileSync(path.join(HERE, "eikon-seal.svg"), printSvg);

// 2,000 px images: the square to every edge, and the circle alone.
const PX = 2000;
const squareSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PX}" height="${PX}" viewBox="0 0 ${BOARD} ${BOARD}"><rect width="${BOARD}" height="${BOARD}" fill="#000000"/>${cross(BOARD / 2, BOARD / 2, 700)}</svg>`;
const roundSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PX}" height="${PX}" viewBox="0 0 1500 1500"><circle cx="750" cy="750" r="750" fill="#000000"/>${cross(750, 750, 700)}</svg>`;

const browser = await chromium.launch(fs.existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {});
const page = await browser.newPage({ viewport: { width: PX, height: PX }, deviceScaleFactor: 1 });
const shoot = async (svg, file, transparent) => {
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  await page.locator("svg").screenshot({ path: path.join(HERE, file), omitBackground: transparent });
};
await shoot(squareSvg, "eikon-seal-square.png", false);
await shoot(roundSvg, "eikon-seal-round.png", true);
await page.setContent(`<html><body style="margin:0">${printSvg}</body></html>`);
await page.pdf({ path: path.join(HERE, "eikon-seal.pdf"), width: "1.625in", height: "1.625in", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, pageRanges: "1" });
await browser.close();
console.log("wrote", ["eikon-seal.svg", "eikon-seal.pdf", "eikon-seal-square.png", "eikon-seal-round.png"].map((f) => `${f} ${fs.statSync(path.join(HERE, f)).size} bytes`).join(", "));
