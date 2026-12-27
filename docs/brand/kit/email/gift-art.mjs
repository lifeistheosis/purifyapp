// The gift's letter (lib/email/giftGiven.ts), its picture: the box its reader is about to open in Purify, tied and
// closed. Drawn from the app's own component in the app's own styles, so the letter and the box are one thing, and never
// drawn by hand twice. Nothing stands behind it: no light, no ground.
//
//   node docs/brand/kit/email/gift-art.mjs     writes public/email/gift.png
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const need = createRequire(import.meta.url);
const ts = need("typescript");

/** One of the app's own files, as node can run it, with those it asks for: `@/` is the repository. */
const loaded = new Map();
function load(name) {
  const file = [name, `${name}.ts`, `${name}.tsx`].find((f) => fs.existsSync(path.join(ROOT, f)));
  if (loaded.has(file)) return loaded.get(file);
  const code = ts.transpileModule(fs.readFileSync(path.join(ROOT, file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const mod = { exports: {} };
  new Function("exports", "require", "module", code)(mod.exports, (from) => (from.startsWith("@/") ? load(from.slice(2)) : need(from)), mod);
  loaded.set(file, mod.exports);
  return mod.exports;
}
const { TiedBox } = load("components/gifts/TiedBox");
const { closedPose } = load("lib/gifts/opening");
const { createElement } = need("react");
const { renderToStaticMarkup } = need("react-dom/server");

/** The size it stands at in the letter, as the letter itself gives it, and the clear pixels left round the box. */
const LETTER = fs.readFileSync(path.join(ROOT, "lib/email/giftGiven.ts"), "utf8");
const [, src, W, H] = LETTER.match(/GIFT_PICTURE = \{ src: "([^"]+)", width: (\d+), height: (\d+) \}/);
const [width, height] = [Number(W), Number(H)];
const CLEAR = 3;

/** The box's own part of the app's styles. */
const CSS = fs.readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
const from = CSS.indexOf("/* ── Gift box ─");
const styles = CSS.slice(from, CSS.indexOf("\n/* ── ", from + 10));

const card = { w: 326, h: 391.2 };
const pose = closedPose(card, { w: width - CLEAR * 2, h: height - CLEAR * 2 });
const box = renderToStaticMarkup(createElement(TiedBox, { card, pose }));

const own = "/opt/pw-browsers/chromium";
const { chromium } = need("playwright");
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
try {
  // Three pixels to one, so it is sharp on a phone. The window is a phone's, since the styles ask how large it is.
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  await page.setContent(`<style>* { box-sizing: border-box; } ${styles} * { animation: none !important; } .giftbox-card, [data-part="inside"] { visibility: hidden; }</style>
<body style="margin:0;background:transparent;overflow:hidden"><div class="giftbox-scene" style="position:absolute;width:${card.w}px;left:${(width - card.w) / 2}px;top:${(height - card.h) / 2}px">${box}</div></body>`);
  const file = path.join(ROOT, "public", src);
  // Half the weight in a phone's inbox, and the same to the eye: its colours are few.
  await need("sharp")(await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width, height } })).png({ palette: true, quality: 100, effort: 10 }).toFile(file);
  console.log(src, `${width} by ${height}`, `the box ${Math.round(pose.high)} high`, fs.statSync(file).size);
} finally {
  await browser.close();
}
