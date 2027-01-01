// N19: what a press costs on a slow phone.  presscost.mjs   (SLOW=6)
// Two ways of answering over one page, turn about: darker (brightness, as it stands) and paler (opacity, as it was first).
import { launch, reader, TAG, sleep } from "./lib.mjs"; const SLOW = +(process.env.SLOW ?? 6); const b = await launch();
const PALE = ".press-card{transition:transform 220ms var(--ease-house),opacity 220ms ease-out!important}.press-card:active{filter:none!important;opacity:.84!important;transition-duration:90ms,120ms!important;transition-delay:0s,60ms!important}";
const pages = (process.argv[2] ?? "/,/discover/,/prayers/,/saints/").split(","); const sum = { darker: [], paler: [] }; const dark = [];
for (const p of pages) { const a = await reader(b, p, { wait: 2200 }); const { page, t } = a;
  await page.evaluate((css) => { const s = document.createElement("style"); s.id = "pale"; s.media = "not all"; s.textContent = css; document.head.append(s); addEventListener("click", (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, true); window.__f = []; window.__dark = 1; const tick = (n) => { window.__f.push(n); const c = document.querySelector(".press-card:active"); if (c) window.__dark = Math.min(window.__dark, +(/brightness\(([\d.]+)\)/.exec(getComputedStyle(c).filter)?.[1] ?? 1)); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, PALE);
  const spots = () => page.evaluate(() => [...document.querySelectorAll(".press-card")].map((e) => e.getBoundingClientRect()).filter((r) => r.top > 110 && r.bottom < innerHeight - 110 && r.left >= 0 && r.right <= innerWidth && r.width > 60).slice(0, 4).map((r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 })));
  for (let k = 0; k < 4 && (await spots()).length === 0; k++) { await page.evaluate(() => scrollBy({ top: 500, behavior: "instant" })); await sleep(300); }
  const list = await spots(); await a.slow(SLOW); await sleep(500);
  for (let round = 0; round < 3; round++) for (const way of (round + (+process.env.FLIP || 0)) % 2 ? ["paler", "darker"] : ["darker", "paler"]) { await page.evaluate((w) => { document.getElementById("pale").media = w === "paler" ? "all" : "not all"; }, way); await sleep(250);
    for (const q of list) { await page.evaluate(() => { window.__f = []; window.__dark = 1; }); await page.mouse.move(q.x, q.y); await page.mouse.down(); await sleep(260); await page.mouse.up(); await sleep(320); dark.push(await page.evaluate(() => window.__dark)); const f = await page.evaluate(() => window.__f); const d = f.slice(1).map((n, i) => n - f[i]); sum[way].push({ long: d.filter((x) => x > 25).length, worst: Math.round(Math.max(...d)), n: d.length }); } }
  await a.ctx.close(); }
for (const [w, l] of Object.entries(sum)) console.log(`${TAG} ${w}: ${l.length} presses, frames drawn ${l.reduce((s, x) => s + x.n, 0)}, late ${l.reduce((s, x) => s + x.long, 0)}, worst ${Math.max(...l.map((x) => x.worst))} ms`);
console.log("darkest seen", Math.min(...dark)); await b.close();
