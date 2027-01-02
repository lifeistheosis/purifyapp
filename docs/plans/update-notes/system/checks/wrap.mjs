// wrap.mjs <looks> : Purify Wrapped, each of its scenes, by the arrow key.
import { launch, openApp, shot, sheet, PICS, sleep } from "./lib.mjs";
const b = await launch(), out = [];
for (const l of process.argv[2].split(",")) { const a = await openApp(b, "/wrapped/", { look: l, w: 434, h: 964, scale: 1 }); await sleep(2500);
  if (!(await a.page.$("[data-scene]"))) { const bt = a.page.locator(".ui-full, .ui-row").first(); await bt.click({ timeout: 4000 }).catch((e) => console.log(l, "no start", String(e).slice(0, 80))); await sleep(2500); }
  let was = ""; for (let i = 0; i < 60 && out.filter((o) => o[0].startsWith(l)).length < 14; i++) { const s = await a.page.evaluate(() => document.querySelector("[data-scene]")?.dataset.scene ?? "none"); if (s !== was) { await sleep(1900); const n = `wr-${l}-${out.length}`; await shot(a.page, n); out.push([`${l} ${s}`, `${PICS}/${n}.png`]); was = s; } if (s === "none") break; await a.page.keyboard.press("ArrowRight"); await sleep(350); }
  await a.ctx.close(); }
await sheet(b, out, `${PICS}/wrap.png`, { cols: 14, w: 230 }); await b.close(); console.log(out.map((o) => o[0]).join(", "));
