// N22: what stands under a thumb that stops. Each screen held at a third, just short of the middle, past it, then let go, the other way the same: a still of each, top and foot laid side by side.
//   halves.mjs card,reader,dock,tab,page,back   (W=360 H=640 AR=1 LOOK=rose|light)
import { launch, reader, TAG, FX, sleep } from "./lib.mjs"; import { OPEN, tapOn } from "/home/user/122/open.mjs"; import { execFileSync } from "node:child_process"; import fs from "node:fs";
const kinds = (process.argv[2] ?? "card,reader,dock,tab,page,back").split(","); const b = await launch(); const say = process.env.NAME ?? "";
const AT = [0.33, 0.52, 0.75]; const how = { wait: 2200, ...(process.env.AR ? { lang: "ar" } : {}), ...(process.env.PAL ? { palette: process.env.PAL } : {}), ...(process.env.W ? { w: +process.env.W, h: +process.env.H } : {}) };
async function playing(page0) { const o = OPEN.ambience; const a = await reader(b, o.page, how); await o.open(a); await sleep(600); const row = a.page.locator("[role=dialog] button[aria-pressed]").nth(1); const q = await row.boundingBox(); await a.t.down(q.x + 60, q.y + q.height / 2); await sleep(60); await a.t.up(0); await sleep(1500); await a.page.keyboard.press("Escape"); await sleep(900); await tapOn(a, "[data-tab-bar] a", { nth: page0, wait: 1800 }); return a; }
const OPENS = {
  card: () => playing(0),
  reader: () => reader(b, "/bible/john/1/", how),
  dock: async () => { const a = await reader(b, "/bible/john/1/", how); await a.page.locator('[data-reader-pill] button[aria-label*="isten"], [data-reader-pill] button').last().tap(); await sleep(2500); return a; },
  tab: () => reader(b, "/", how), page: () => reader(b, process.env.PAGE ?? "/faq/", how), back: () => reader(b, process.env.BACK ?? "/calendar/", how),
};
for (const kind of kinds) { try { const a = await OPENS[kind](); const { page, t } = a; const H = page.viewportSize().height, W = page.viewportSize().width; await page.evaluate(() => scrollTo({ top: 700, behavior: "instant" })); await sleep(700); const files = []; const snap = async (n) => { const f = `${FX}/hv-${TAG}-${kind}${say}-at-${n}.png`; await page.screenshot({ path: f, scale: "css" }); files.push(f); };
  const say2 = () => page.evaluate(() => { const o = (s) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); return [+(+c.opacity).toFixed(2), Math.round(e.getBoundingClientRect().top)]; }; return { y: scrollY, tab: o("[data-tab-bar]"), pill: o("[data-reader-pill]"), plates: o("[data-plates-row]"), card: o(".mini-player-card, .reader-dock-card"), small: o(".mini-player-pill, .reader-dock-pill"), part: o("[data-bar-part]"), attrs: document.body.getAttributeNames().filter((n) => /reader|bars/.test(n)).join(" ") }; });
  await snap("0"); let y = H - 260; await t.down(W / 2, y, true); const y0 = y; for (const p of AT) { const to = y0 - Math.round(27 + 72 * p); await t.to(W / 2, to, 500); await t.hold(700); await snap(`d${Math.round(p * 100)}`); if (process.env.SAY) console.log(TAG, kind, "down", p, JSON.stringify(await say2())); } await t.up(0); await sleep(900); await snap("away"); console.log(TAG, kind, "let go", JSON.stringify(await say2()));
  y = 260; await t.down(W / 2, y, true); for (const p of AT) { await t.to(W / 2, y + Math.round(43 + 72 * p), 500); await t.hold(700); await snap(`u${Math.round(p * 100)}`); if (process.env.SAY) console.log(TAG, kind, "up", p, JSON.stringify(await say2())); } await t.up(0); await sleep(900); await snap("back");
  execFileSync("python3", ["-c", `
import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f).convert("RGB") for f in fs]; W,H=ims[0].size; T,F=150,250; o=Image.new("RGB",(len(ims)*(W+8)-8,T+F+10),(90,90,90))
for i,m in enumerate(ims): o.paste(m.crop((0,0,W,T)),(i*(W+8),0)); o.paste(m.crop((0,H-F,W,H)),(i*(W+8),T+10))
o.save(sys.argv[1])`, `${FX}/hv-${TAG}-${kind}${say}.png`, ...files]); files.forEach((f) => fs.rmSync(f)); if (a.said.some((x) => /THROWN/.test(x))) console.log(a.said.filter((x) => /THROWN/.test(x)).slice(0, 2)); await a.ctx.close(); } catch (e) { console.log(TAG, kind, "could not:", String(e.message).slice(0, 200)); } }
await b.close();
