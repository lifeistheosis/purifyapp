// The reader's pill and a sheet's head in the light looks, and the numbers of their shadows
import { launch, reader, TAG, FX, sleep } from "./lib.mjs"; import { sheet, touch } from "/home/user/checks/app.mjs";
const P = (process.env.P ?? "parchment,rose,christmas2026").split(","); const LIGHT = ["rose", "christmas2026", "jordan"]; const W = +(process.env.W ?? 434), H = +(process.env.H ?? 964);
const b = await launch(); const f = [];
for (const p of P) {
  const a = await reader(b, "/bible/john/1/", { reader: null, palette: LIGHT.includes(p) ? "parchment" : p, wait: 3200, w: W, h: H, dark: !LIGHT.includes(p) && p !== "parchment" });
  if (LIGHT.includes(p)) await a.page.evaluate((p) => document.documentElement.setAttribute("data-look", p), p); await sleep(500);
  const snap = async (n, clip) => { const to = `${FX}/${TAG}-l2-${p}-${n}.png`; await a.page.screenshot({ path: to, scale: "css", clip }); f.push([`${p} ${n}`, to]); };
  await snap("pill", { x: 0, y: H - 380, width: W, height: 380 });
  console.log(p, await a.page.evaluate(() => [...document.querySelectorAll("[data-reader-pill] *, .reader-dock, .reader-dock *")].filter((e) => getComputedStyle(e).boxShadow !== "none" && e.getClientRects().length).map((e) => [e.className.toString().slice(0, 70), getComputedStyle(e).backgroundColor, getComputedStyle(e).boxShadow.slice(0, 160)])));
  const q = a.page.locator("[data-reader-pill] button, .reader-dock button").filter({ visible: true }); console.log(await q.evaluateAll((l) => l.map((e) => e.getAttribute("aria-label") || e.textContent)));
  const name = a.page.locator("[data-reader-pill] button").filter({ hasText: /John/ }).filter({ visible: true }).first(); const bx = await name.boundingBox(); if (bx) { await a.t.down(bx.x + bx.width / 2, bx.y + bx.height / 2); await sleep(50); await a.t.up(0); await sleep(1200); }
  await snap("sheet", { x: 0, y: 0, width: W, height: 420 });
  console.log(await a.page.evaluate(() => [...document.querySelectorAll("[role=dialog] [data-sheet-panel]")].map((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).boxShadow])));
  await a.ctx.close();
}
await sheet(b, f, `${FX}/${TAG}-l2.png`, { cols: 6, w: 300 }); await b.close();
