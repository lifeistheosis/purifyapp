// Is Today's picture truly missing at 1440 now and then, or is it the full-page camera?   node hero-probe.mjs <times> [port,port]
import { createRequire } from "node:module"; const sharp = createRequire("/home/user/checker/final/package.json")("sharp");
process.env.TODAY_PORT ??= "3102"; process.env.ROUND_PORT ??= "3100";
const { launch, open, pool } = await import("/home/user/checker/house/walk/lib.mjs");
const browser = await launch(); const n = Number(process.argv[2] ?? 8);
const bright = async (buf) => { const { channels } = await sharp(buf).extract({ left: 760, top: 120, width: 640, height: 400 }).stats(); return +channels[0].mean.toFixed(1); };
const rows = [];
const jobs = []; for (let i = 0; i < n; i++) for (const site of ["round", "today"]) jobs.push(site);
await pool(jobs, 4, async (site, i) => {
  const o = await open(browser, { site, path: "/prayers/today", wait: 2200, kind: "d1440", scale: 1, day: "2027-01-01T10:00:00-05:00", store: { "purify:fasting-rule": "hidden", "purify:calendar.style": "new" }, fresh: true });
  const read = () => o.page.evaluate(() => [...document.querySelectorAll(".tf-pic img")].map((e) => ({ src: (e.currentSrc || e.getAttribute("src") || "").split("/").pop(), ok: e.complete && e.naturalWidth, coming: e.getAttribute("data-coming"), op: getComputedStyle(e).opacity, y: Math.round(e.getBoundingClientRect().top), anim: e.getAnimations().map((a) => a.animationName ?? a.constructor.name + ":" + a.playState) })));
  const a = await read(); const plain = await bright(await o.page.screenshot()); const full = await bright(await o.page.screenshot({ fullPage: true })); const still = await bright(await o.page.screenshot({ fullPage: true, animations: "disabled" })); await o.page.waitForTimeout(300); const again = await bright(await o.page.screenshot());
  rows.push({ site, plain, full, still, again, a: JSON.stringify(a) }); await o.ctx.close();
});
for (const r of rows.sort((x, y) => x.site.localeCompare(y.site))) console.log(`${r.site === "round" ? "this tree " : "December  "} plain ${r.plain}  full page ${r.full}  full page, stilled ${r.still}  plain again ${r.again}  ${r.a}`);
await browser.close();
