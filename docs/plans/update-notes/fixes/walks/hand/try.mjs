// try.mjs <path> <css file or -> : a page in the light looks with a trial rule laid over it. W,H,P,AT(scroll),N(name)
import fs from "node:fs"; import { launch, reader, TAG, FX, sleep } from "./lib.mjs"; import { sheet } from "/home/user/checks/app.mjs";
const LIGHT = ["jordan", "blush", "rose", "lavender", "olive", "stone", "linen", "christmas2026"];
const sizes = (process.env.S ?? "434x964").split(",").map((s) => s.split("x").map(Number)); const P = (process.env.P ?? "parchment,rose,christmas2026").split(","); const [path, css = "-"] = process.argv.slice(2); const N = process.env.N ?? "try";
const b = await launch(); const f = [];
for (const [w, h] of sizes) for (const p of P) {
  const a = await reader(b, path, { reader: null, palette: LIGHT.includes(p) ? "parchment" : p, wait: path === "/" ? 6500 : 2600, w, h, dark: !LIGHT.includes(p) && p !== "parchment", ...(process.env.DAY ? { day: process.env.DAY } : {}), ...(process.env.LANG_ ? { lang: process.env.LANG_ } : {}) });
  if (LIGHT.includes(p)) await a.page.evaluate((p) => document.documentElement.setAttribute("data-look", p), p);
  if (css !== "-") await a.page.addStyleTag({ content: fs.readFileSync(css, "utf8") });
  if (process.env.SEL) await a.page.locator(process.env.SEL).filter({ visible: true }).first().evaluate((e, up) => window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - up, behavior: "instant" }), +(process.env.UP ?? 420));
  await a.page.waitForTimeout(700); const to = `${FX}/${TAG}-${N}-${p}-${w}.png`; await a.page.screenshot({ path: to, scale: "css", ...(process.env.TOP ? { clip: { x: 0, y: 0, width: w, height: +process.env.TOP } } : {}) }); f.push([`${p} ${w}`, to]); await a.ctx.close();
}
await sheet(b, f, `${FX}/${TAG}-${N}.png`, { cols: +(process.env.C ?? 3), w: +(process.env.SW ?? 434) }); await b.close();
