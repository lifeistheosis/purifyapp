import { launch, reader, TAG, FX, sleep } from "./lib.mjs"; import { sheet } from "/home/user/checks/app.mjs";
const W = +(process.env.W ?? 434), H = +(process.env.H ?? 964); const P = (process.env.P ?? "parchment,rose,christmas2026").split(",");
const b = await launch(); const f = [];
for (const p of P) {
  let a = await reader(b, "/bible/", { reader: null, palette: p, wait: 3000, w: W, h: H, dark: false }); await a.page.screenshot({ path: `${FX}/${TAG}-l1-${p}-${W}-bible.png`, scale: "css" }); f.push([`${p} bible`, `${FX}/${TAG}-l1-${p}-${W}-bible.png`]); console.log(p, a.said.slice(0, 3)); await a.ctx.close();
  a = await reader(b, "/", { reader: null, palette: p, wait: 7000, w: W, h: H, dark: false, day: "2027-01-08T09:00:00-05:00" }); const q = a.page.locator('[data-today-band="fast"]').filter({ visible: true }).first(); if (await q.count()) { await q.evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 420, behavior: "instant" })); await a.page.waitForTimeout(900); }
  await a.page.screenshot({ path: `${FX}/${TAG}-l1-${p}-${W}-fast.png`, scale: "css" }); f.push([`${p} fast ${await q.count()}`, `${FX}/${TAG}-l1-${p}-${W}-fast.png`]); await a.ctx.close();
}
await sheet(b, f, `${FX}/${TAG}-l1-${W}.png`, { cols: 6, w: 300 }); await b.close();
