// The top bar on every page that lets it lie over a picture or an icon, at several heights of the page: what it says of itself.  W=360 H=780 bars-123.mjs
import { launch, his, TAG, sleep } from "./lib.mjs"; import fs from "node:fs";
const W = +(process.env.W ?? 360), H = +(process.env.H ?? 780); const b = await launch(); const out = [];
const a = await his(b, "/prayers/", { reader: null, w: W, h: H, wait: 1500, store: process.env.MODERN ? { "purify:prayers.english": "modern" } : {}, lang: process.env.LANG_ ?? "en" });
const { go } = await import("/home/user/line/scripts/lib/shell-server.mjs");
for (const p of process.argv.slice(2)) {
  await go(a.page, p); await sleep(1700); const row = [];
  for (const y of [0, 30, 120, 260, 420, 700, 1200, 120, 0]) { await a.page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y); await sleep(260); row.push(await a.page.evaluate(() => { const q = [...document.querySelectorAll("[data-mobile-topbar]")].find((e) => e.getClientRects().length); return q ? `${Math.round(scrollY)}:${q.hasAttribute("data-solid") ? "S" : "-"}${q.hasAttribute("data-revealed") ? "N" : "-"}` : "no bar"; })); }
  out.push(`${W}x${H} ${p} ${row.join(" ")}`);
}
fs.writeFileSync(`/home/user/logs/bars-${TAG}-${W}${process.env.MODERN ? "m" : ""}${process.env.LANG_ ?? ""}.txt`, out.join("\n") + "\n"); console.log(out.join("\n")); await b.close();
