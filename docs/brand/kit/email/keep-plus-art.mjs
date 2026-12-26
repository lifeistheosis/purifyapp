// The free week's letter (lib/email/keepPlus.ts), its pictures: the garland on the Christmas card's red, and the app's
// own icons, white, for the two lists. Drawn from the app's files, so nothing here is made by hand twice.
//
//   node docs/brand/kit/email/keep-plus-art.mjs     writes public/email/keep-*.{jpg,png} and public/premium/keep-plus.webp
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const OUT = path.join(ROOT, "public/email");
const { chromium } = createRequire(import.meta.url)("playwright");
/** The 2026 Christmas look's holly red (app/globals.css), the letter's own ground (lib/email/theme.ts, CHRISTMAS_CARD). */
const RED = "#9e1623";
const ICONS = { notes: "Highlighter", ambience: "Rain", modes: "Candle", journal: "Quill", plans: "CalendarCheck", bible: "Book", saints: "HaloedHead", saved: "Bookmark" };

/** An icon's own drawing, out of its component: its paths, as SVG writes them. */
function svg(name) {
  const file = fs.readFileSync(path.join(ROOT, "components/ui/icons", `${name}.tsx`), "utf8");
  const [, head, body] = file.match(/<svg([\s\S]*?)>([\s\S]*?)<\/svg>/) ?? [];
  if (!body) throw new Error(`${name} has no drawing`);
  const box = head.match(/viewBox="([^"]+)"/)[1];
  const width = head.match(/strokeWidth=\{?"?([\d.]+)/)?.[1] ?? "1.6";
  const fill = /fill="none"/.test(head) ? "none" : "currentColor";
  const clean = body.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/=\{([\d.]+)\}/g, '="$1"')
    // The candle's drawing is kept beside the lampada's (components/ui/icons/Lampada.tsx).
    .replace(/=\{LAMPADA_PATHS\.(\w+)\}/g, (_, part) => `="${fs.readFileSync(path.join(ROOT, "components/ui/icons/Lampada.tsx"), "utf8").match(new RegExp(`\\b${part}: "([^"]+)"`))[1]}"`)
    // An icon that can be filled is drawn as it stands, unfilled.
    .replace(/=\{\w+ \? "[^"]*" : "([^"]*)"\}/g, '="$1"').replace(/\b(stroke|fill|clip)([A-Z])/g, (_, a, b) => `${a}-${b.toLowerCase()}`);
  if (/[{}]/.test(clean)) throw new Error(`${name} needs a hand: ${clean.match(/.{0,30}[{}].{0,30}/)[0]}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="${box}" fill="${fill}" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" style="color:#fff">${clean}</svg>`;
}

// The browser this machine keeps, as the kit's own check finds it (docs/brand/kit/check.mjs).
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
try {
  const page = await browser.newPage({ viewport: { width: 600, height: 236 }, deviceScaleFactor: 2 });
  const garland = fs.readFileSync(path.join(ROOT, "docs/brand/kit/cards/christmas-2026-garland-on-dark.webp")).toString("base64");
  await page.setContent(`<body style="margin:0;background:${RED};height:236px;overflow:hidden;position:relative"><img src="data:image/webp;base64,${garland}" style="position:absolute;left:0;bottom:-58px;width:100%"></body>`);
  await page.waitForFunction(() => [...document.images].every((i) => i.naturalWidth));
  await page.screenshot({ path: path.join(OUT, "keep-garland.jpg"), type: "jpeg", quality: 84 });
  // The same card small, for the website's window (components/billing/KeepPlus.tsx): the Cross above, the garland below.
  await page.setViewportSize({ width: 540, height: 215 });
  await page.setContent(`<body style="margin:0;background:radial-gradient(ellipse 80% 90% at 50% 34%, #b01d2b 0%, ${RED} 60%, #8a121e 100%);height:215px;overflow:hidden;position:relative"><img src="data:image/webp;base64,${garland}" style="position:absolute;left:0;bottom:-66px;width:100%"><div style="position:absolute;left:246px;top:26px;width:48px;height:48px">${svg("Cross")}</div></body>`);
  await page.waitForFunction(() => [...document.images].every((i) => i.naturalWidth));
  const { default: sharp } = await import("sharp");
  await sharp(await page.screenshot({ type: "png" })).webp({ quality: 82 }).toFile(path.join(ROOT, "public/premium/keep-plus.webp"));
  const small = await browser.newPage({ viewport: { width: 24, height: 24 }, deviceScaleFactor: 3 });
  for (const [as, name] of Object.entries(ICONS)) {
    await small.setContent(`<body style="margin:0;width:24px;height:24px;background:transparent">${svg(name)}</body>`);
    await small.screenshot({ path: path.join(OUT, `keep-${as}.png`), omitBackground: true });
  }
  for (const f of fs.readdirSync(OUT).filter((x) => x.startsWith("keep-"))) console.log(f, fs.statSync(path.join(OUT, f)).size);
} finally {
  await browser.close();
}
