// icons.mjs <outDir> <name> [widths] [look] [palette] [extra] : the part with its icons, as it stands in the page, and its measures (dev server at 3127)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [out, way = "tree", widths = "390,1440", look = "5", mode = "", extra = ""] = process.argv.slice(2);
// extra: "christ=called", "purify_locale=ar", "low" (a low window), joined by commas
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
for (const w of widths.split(",").map(Number)) {
  const low = extra.includes("low"); const h = low ? 720 : { 390: 844, 360: 740, 320: 640, 768: 1024, 1024: 768, 1440: 900, 1920: 1080 }[w] ?? 900;
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w > 1500 ? 1 : 2, isMobile: w < 700, hasTouch: w < 700, colorScheme: "dark", locale: "en-US" });
  await c.addCookies([["look", look], ["stores", "5:100,5:100,2027-01-18"], ...extra.split(",").filter((x) => x.includes("=")).map((x) => x.split("="))].map(([name, value]) => ({ name, value, url: "http://localhost:3127" })));
  await c.addInitScript((mode) => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1"); if (mode) localStorage.setItem("purify:reading-mode", mode); }, mode);
  const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
  await p.goto("http://localhost:3127/", { waitUntil: "load", timeout: 180000 });
  await p.addStyleTag({ content: 'nextjs-portal{display:none!important} ' + (w < 1024 ? "header{visibility:hidden!important}" : "") + ' html{scroll-behavior:auto!important; scroll-snap-type:none!important}' });
  await p.waitForTimeout(1200);
  const at = await p.evaluate((phone) => { const s = document.querySelector('[aria-labelledby="path-names"]'); const t = s.querySelector("[data-path-thing]"); const r = (phone ? s : t).getBoundingClientRect(); return { y: Math.round(r.top + scrollY) - (phone ? 0 : 73), h: Math.round(phone ? s.getBoundingClientRect().height : r.height) }; }, w < 1024);
  for (const d of [600, 400, 200, 80, 0]) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), at.y - d); await p.waitForTimeout(300); }
  if (w < 1024) { for (let y = 0; y < at.h; y += 300) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), at.y + y); await p.waitForTimeout(250); } }
  await p.waitForTimeout(1300);
  if (w < 1024) at.h = await p.evaluate((y) => { const s = document.querySelector('[aria-labelledby="path-names"]'); return Math.round(Math.max(...[...s.querySelectorAll('*')].map((e) => e.getBoundingClientRect().bottom + scrollY)) - y); }, at.y);
  const m = await p.evaluate(() => { const r = (q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top + scrollY), Math.round(b.width), Math.round(b.height)]; }; return { line: r(".path-kin"), christ: r(".path-kin-christ img"), li: r(".path-kin-four > li"), icon: r(".path-kin-four img"), sideways: document.documentElement.scrollWidth - innerWidth, icons: [...document.querySelectorAll(".path-kin-four img")].map((e) => Math.round(e.getBoundingClientRect().width * 10) / 10).join(" "), out: [...document.querySelectorAll(".path-kin-four > li *")].filter((e) => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1 && !e.classList.contains("sr-only") && getComputedStyle(e).display !== "inline").map((e) => e.className + " " + e.scrollWidth + ">" + e.clientWidth).join("; "), last: Math.round(document.querySelector(".path-kin-others").getBoundingClientRect().bottom) + " of " + innerHeight }; });
  console.log(w, JSON.stringify({ ...at, ...m }), errs.length ? errs : "no errors");
  if (w < 1024) await p.screenshot({ path: `${out}/${way}-${w}.png`, fullPage: true, clip: { x: 0, y: at.y, width: w, height: at.h + 24 } });
  else { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), at.y); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${way}-${w}.png` }); }
  await c.close();
}
await b.close();
