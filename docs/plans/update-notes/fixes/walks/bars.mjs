// N22: the bars under a finger. A slow drag down, held, let go; a slow drag up; a throw each way; a tiny wobble. At every frame: where the page is, how much of the top bar shows, how far gone the tab bar.
import { launch, reader, film, cut, TAG, FX, sleep } from "./lib.mjs"; import fs from "node:fs";
const which = process.argv[2] ?? "/"; const START = +(process.argv[3] ?? 700); const b = await launch(); const a = await reader(b, which, { wait: 2200, slow: +(process.env.SLOW ?? 1) }); const { page, t } = a;
if (process.env.PLAY) await page.evaluate(() => 0);
const THINGS = {
  y: "() => Math.round(scrollY)",
  top: `() => { const e = [...document.querySelectorAll('[data-tab-topbar].tab-topbar, [data-mobile-topbar]:not([data-plates]), [data-back-bar]')].find((e) => e.getClientRects().length); if (e) { const c = getComputedStyle(e).clipPath; const h = e.getBoundingClientRect().height; const k = /calc\\(([-\\d.]+)% ([+-]) ([\\d.]+)px\\)/.exec(c); const q = k ? 0 : parseFloat(c.replace("inset(", "").split(" ")[2] ?? c.replace("inset(", "")) || 0; const px = k ? h * +k[1] / 100 + (k[2] === "-" ? -1 : 1) * +k[3] : /%/.test(c) ? h * q / 100 : q; return +(h - Math.max(0, px)).toFixed(1); } const p = document.querySelector('[data-plates-row]'); return p ? +(+getComputedStyle(p).opacity).toFixed(3) : null; }`,
  tab: "() => { const e = document.querySelector('[data-tab-bar]'); if (!e) return null; const c = getComputedStyle(e); const m = new DOMMatrix(c.transform === 'none' ? '' : c.transform).m42 / e.offsetHeight; return +Math.min(+c.opacity, m < 0.13 && +c.opacity < 1 ? 1 : 1 - m).toFixed(3); }",
  mini: "() => { const e = document.querySelector('.now-playing-lift'); return e ? Math.round(e.getBoundingClientRect().bottom) : null; }",
  away: "() => +(document.body.hasAttribute('data-bars-away') || document.body.hasAttribute('data-reader-away'))",
};
const put = (y) => page.evaluate((y) => { scrollTo({ top: y, behavior: "instant" }); }, y);
async function take(name, act) { await sleep(400); await film(page, THINGS); await act(); const rows = await cut(page); const first = rows[0]; const moved = rows.filter((r) => r.y !== first.y); const s0 = moved[0]; const tb = rows.map((r) => r.top), full = Math.max(...tb), least = Math.min(...tb);
  const change = rows.findIndex((r) => r.tab !== first.tab); const c = rows[change]; const done = rows.findLastIndex((r, i) => i && (r.tab !== rows[i - 1].tab)); let jump = 0; for (let i = 1; i < rows.length; i++) jump = Math.max(jump, Math.abs(rows[i].tab - rows[i - 1].tab));
  if (process.env.RAW) console.log(JSON.stringify(rows.filter((_, i) => i % 6 === 0).map((r) => [Math.round(r.t), r.y, r.top, r.tab])));
  console.log(`${TAG} ${which} | ${name} | page ${first.y} to ${rows.at(-1).y} | ${c ? `bars begin after ${Math.abs(c.y - first.y)} px, done after ${Math.abs(rows[done].y - first.y)} px, ${Math.round(rows[done].t - c.t)} ms; biggest step of a frame ${(jump * 100).toFixed(0)}%` : "bars do not move"} | end: top bar ${rows.at(-1).top} (of ${full}, least ${least}), tab ${rows.at(-1).tab}, ${rows.length} frames`); fs.writeFileSync(`${FX}/${TAG}-bars-${name.replace(/\W+/g, "-")}${which.replace(/\W+/g, "-")}.json`, JSON.stringify(rows)); return rows; }
await put(START); await take("slow down", async () => { await t.down(200, 700, true); await t.to(200, 540, 900); await t.hold(200); await t.up(0); await sleep(900); });
await take("slow up", async () => { await t.down(200, 400, true); await t.to(200, 560, 900); await t.hold(200); await t.up(0); await sleep(900); });
await take("down 30 and let go", async () => { await t.down(200, 700, true); await t.to(200, 655, 400); await t.hold(300); await t.up(0); await sleep(900); });
await take("down 50 more, held half way, let go", async () => { await t.down(200, 700, true); await t.to(200, 632, 500); await t.hold(500); await t.up(0); await sleep(900); });
await put(START); await sleep(500);
await take("a throw down", async () => { await t.draw(200, 760, 200, 420, 140); await sleep(1600); });
await take("the thumb rolls back", async () => { await t.down(200, 600, true); await t.to(200, 500, 300); await t.up(8); await sleep(1100); });
await take("a throw up", async () => { await t.draw(200, 400, 200, 620, 130); await sleep(1500); });
console.log(a.said.filter((x) => /THROWN/.test(x)).slice(0, 3)); await b.close();
