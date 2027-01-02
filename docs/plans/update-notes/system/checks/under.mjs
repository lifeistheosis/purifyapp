// under.mjs <tag> <WxH,...> <address,...> : what stands under the bar's round buttons as a page opens, the top of each page
import { launch, openApp, sheet, PICS, sleep } from "./lib.mjs";

const [tag, sizes, pages] = process.argv.slice(2);
const b = await launch();
const q = pages.split(",").flatMap((to) => sizes.split(",").map((wh) => [to, wh, `${PICS}/${tag}-${to.replace(/\W+/g, "_")}-${wh}.png`]));
const names = q.map(([to, wh, out]) => [`${to} ${wh}`, out]);
await Promise.all(Array.from({ length: +(process.env.AT_ONCE ?? 2) }, async () => {
  for (let one = q.shift(); one; one = q.shift()) {
    const [to, wh, out] = one, [w, h] = wh.split("x").map(Number);
    const a = await openApp(b, to, { look: process.env.LOOK ?? "default", w, h, scale: 1 });
    await sleep(900);
    await a.page.screenshot({ path: out, clip: { x: 0, y: 0, width: w, height: Math.min(h, Math.round(w * 0.8)) } });
    await a.ctx.close();
  }
}));
await sheet(b, names, `${PICS}/${tag}.png`, { cols: +(process.env.COLS ?? sizes.split(",").length), w: +(process.env.W ?? 260) });
await b.close();
