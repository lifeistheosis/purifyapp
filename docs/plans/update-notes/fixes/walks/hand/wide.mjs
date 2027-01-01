// The mended pages at other widths and in Arabic: one picture each, and what is wider than the page.
import { launch, reader, TAG, FX, sleep } from "../lib.mjs"; import { go } from "/home/user/checks/app.mjs"; const b = await launch(); const errs = [];
const PAGES = ["/", "/prayers/", "/prayers/prayer-rope/", "/community/", "/bible/john/1/", "/account/data/"];
for (const [name, o] of [["390", { w: 390, h: 844 }], ["800", { w: 800, h: 1100 }], ["1032", { w: 1032, h: 1376 }], ["ar", { w: 390, h: 844, lang: "ar" }], ["light", { w: 390, h: 844, palette: "parchment" }]]) {
  const a = await reader(b, "/", { ...o, wait: 1500 }); const { page } = a; page.on("pageerror", (e) => errs.push(`${name} ${String(e).slice(0, 160)}`));
  for (const p of PAGES) { if (p !== "/") { await go(page, p); await sleep(1800); } const r = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, h1: document.querySelector("h1")?.innerText.slice(0, 40) ?? null, at: location.pathname })); console.log(name, p, JSON.stringify(r)); await page.screenshot({ path: `${FX}/${TAG}-w-${name}-${p.replace(/\W+/g, "") || "today"}.png`, scale: "css" }); }
  await page.context().close(); }
console.log("errors", errs); await b.close();
