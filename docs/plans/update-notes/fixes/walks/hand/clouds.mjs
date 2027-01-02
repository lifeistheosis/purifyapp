// clouds.mjs: what on Today casts a heavy dark shadow in a light look, whatever state the reader is in
import { launch, reader, TAG, FX, sleep } from "./lib.mjs"; import { sheet } from "/home/user/checks/app.mjs";
const b = await launch(); const f = []; const W = +(process.env.W ?? 434);
const states = { plain: {}, week: { "purify:onboarding.week": "1" }, ...(JSON.parse(process.env.ST ?? "{}")) };
for (const [n, store] of Object.entries(states)) for (const day of (process.env.DAYS ?? "2027-01-08T09:00:00-05:00,2027-01-03T18:00:00-05:00,2027-12-05T09:00:00-05:00").split(",")) {
  const a = await reader(b, "/", { reader: null, palette: "parchment", wait: 6500, w: W, h: 964, dark: false, day, store });
  const r = await a.page.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.getClientRects().length).map((e) => { const s = getComputedStyle(e).boxShadow; const a = [...s.matchAll(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/g)].filter((m) => +m[1] + +m[2] + +m[3] < 200 && +(m[4] ?? 1) > 0.2 && +m[7] >= 6); return a.length ? [e.tagName, String(e.className).slice(0, 80), a.map((m) => m[0]).join(" | ")] : null; }).filter(Boolean));
  console.log(n, day.slice(0, 13), JSON.stringify(r)); const to = `${FX}/${TAG}-cl-${n}-${day.slice(0, 10)}.png`; await a.page.screenshot({ path: to, scale: "css", fullPage: true }); f.push([`${n} ${day.slice(0, 10)}`, to]); await a.ctx.close();
}
await sheet(b, f, `${FX}/${TAG}-cl.png`, { cols: 6, w: 300, cap: 1600 }); await b.close();
