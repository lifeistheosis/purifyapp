// front.mjs <tag> <website's address> [look] : the website's front page, whole, at a phone's, a tablet's and two computers' widths, for same.mjs. The clock stands still and nothing moves.
// It opens the page as a visitor with one look kept on the device, since the front page wears its own colors whatever a reader chose: take it once with no look and once with "rose".
// A page changes by itself from one day to the next (its day, its reviews), so take before and after from two servers within the hour, never from yesterday's pictures.
import { launch, shot, sleep } from "./lib.mjs";
const [tag, base, look = ""] = process.argv.slice(2); const b = await launch(); const t0 = Date.now();
await Promise.all([[434, 900], [834, 1100], [1280, 800], [1920, 1000]].map(async ([w, h]) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: "dark", reducedMotion: "reduce", locale: "en-US", timezoneId: "America/New_York", serviceWorkers: "block", ignoreHTTPSErrors: false }); const page = await ctx.newPage();
  await page.clock.install({ time: new Date("2026-12-30T14:20:00Z") }); if (look) await page.addInitScript((l) => localStorage.setItem("purify.reader.theme", l), look);
  await page.goto(base, { waitUntil: "load", timeout: 60000 }); await page.clock.runFor(3000);
  // Every picture is asked for, by going down the page once, and the page is then taken whole from its top.
  const tall = await page.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < tall; y += h * 0.8) { await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await page.clock.runFor(400); await sleep(120); }
  // Every picture the page shows is open before it is taken. The waiting is counted here, since the page's own clock stands still.
  const shut = () => page.evaluate(() => [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width && r.right > 0 && r.left < innerWidth && !(i.complete && i.naturalWidth); }).map((i) => i.currentSrc || i.src)); let left = [];
  for (let i = 0; i < 80 && (left = await shut()).length; i++) await sleep(250); if (left.length) { console.log(`${w} wide: this take is no good, ${left.length} pictures never opened: ${left.join(" ")}`); process.exitCode = 1; }
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await page.clock.runFor(2000); await sleep(600);
  await shot(page, `${tag}-front-${w}${look ? `-${look}` : ""}`, { fullPage: true }); await ctx.close();
})); await b.close(); console.log(`done in ${Math.round((Date.now() - t0) / 1000)} s`);
