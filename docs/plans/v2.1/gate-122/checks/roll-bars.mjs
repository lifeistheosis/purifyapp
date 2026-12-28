// roll-bars.mjs <page>... : the bars that step away, read by slow drags of a thumb that rolls back as it lifts. After each drag: how far the page went back
// by itself, and are the bars back though the reader reads on? ROLLS "0,2,4,6,8", ROLL_MS "30,60" how long the roll takes.
import { launch, his, sleep } from "./lib.mjs"; const tag = process.env.TAG ?? "new"; const b = await launch();
const rolls = (process.env.ROLLS ?? "0,2,4,6,8").split(",").map(Number), times = (process.env.ROLL_MS ?? "30,60").split(",").map(Number);
for (const path of process.argv.slice(2)) {
  const a = await his(b, path, { reader: process.env.READER, wait: 2000 }); const { page, t } = a;
  await page.evaluate(() => { window.__b = []; const seen = () => (document.body.hasAttribute("data-reader-away") || !!document.body.getAttribute("data-bars-away")); let was = seen(); new MutationObserver(() => { const s = seen(); if (s !== was) { was = s; window.__b.push({ away: s, y: scrollY, at: performance.now() }); } }).observe(document.body, { attributes: true }); window.__top = 0; addEventListener("scroll", () => { window.__top = Math.max(window.__top, scrollY); }, { passive: true }); });
  for (const ms of times) for (const roll of rolls) {
    await page.evaluate(() => scrollTo({ top: 300, behavior: "instant" })); await sleep(500); const back = []; let came = 0, n = 0;
    for (let i = 0; i < 5; i++) {
      await page.evaluate(() => { window.__b.length = 0; window.__top = scrollY; }); const x = 200 + i * 7; await t.down(x, 720, true); await t.to(x + 6, 720 - 330, 620, (k) => 1 - (1 - k) ** 2, true); await sleep(120); await t.up(roll, ms); await sleep(900);
      const s = await page.evaluate(() => ({ y: scrollY, top: window.__top, b: window.__b.slice(), away: document.body.hasAttribute("data-reader-away") || !!document.body.getAttribute("data-bars-away") })); back.push(Math.round(s.top - s.y)); n++; if (!s.away) came++;
    }
    console.log(`${tag} ${path} | roll ${roll} px in ${ms} ms: the page went back ${back.join(", ")} px; the bars were back after ${came} of ${n} drags`);
  }
  await a.ctx.close();
}
await b.close();
