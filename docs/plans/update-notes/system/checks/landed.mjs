// landed.mjs <tag> <looks> <WxH> <cols> <page,...> : pages others landed, in looks
import { launch, openApp, shot, sheet, PICS, sleep } from "./lib.mjs";
const ALL = "default,black,candlelight,monastery,councils,cappadocian,nightsky,dawn,incense,athos,forest,mosaic,damask,parchment,christmas2026,marble2026,jordan,blush,rose,lavender,olive,stone,linen";
const [tag, looks, wh, cols, which] = process.argv.slice(2); const L = (looks === "all" ? ALL : looks).split(","); const [w, h] = wh.split("x").map(Number);
const tap = (re) => async (p) => { await p.getByRole("button", { name: re }).or(p.getByRole("link", { name: re })).first().click({ timeout: 6000 }); await sleep(1400); };
const P = { journal: ["/journal/"], write: ["/journal/write/"], abgar: ["/saints/thaddeus-of-edessa/the-abgar-documents/"], picker: ["/bible/hebrews/11/", tap(/^Pick a chapter/)], editor: ["/account/profile/edit/"],
  saint: ["/saints/john-chrysostom/"], settingsBible: ["/bible/hebrews/11/", tap(/^(Reading settings|Text|Settings|Aa)/i)], wrapped: ["/wrapped/"], chant: ["/chants/prayer-rope-anthem/"], sings: ["/chants/prayer-rope-anthem/", async (p) => { await p.getByRole("button", { name: /^play/i }).first().click({ timeout: 6000 }); await sleep(6000); }], reader: ["/bible/romans/2/", tap(/^more actions$/i)], rule: ["/prayers/personal/"], search: ["/discover/", tap(/^search/i)], hours: ["/account/notifications/"] };
const b = await launch(); const q = [], names = [];
for (const k of which.split(",")) for (const l of L) { const n = `${tag}-${k}-${l}`; q.push([k, l, n]); names.push([`${k} ${l}`, `${PICS}/${n}.png`]); }
await Promise.all(Array.from({ length: +(process.env.AT_ONCE ?? 2) }, async () => { while (q.length) { const [k, l, n] = q.shift(); const a = await openApp(b, P[k][0], { look: l, w, h, scale: 1 }); try { await sleep(700); await P[k][1]?.(a.page); } catch (e) { console.log(n, String(e).slice(0, 140)); } await shot(a.page, n); await a.ctx.close(); } }));
await sheet(b, names, `${PICS}/${tag}.png`, { cols: +cols, w: 230 }); await b.close(); console.log("done");
