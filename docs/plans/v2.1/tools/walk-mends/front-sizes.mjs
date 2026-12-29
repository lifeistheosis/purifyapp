// front-sizes.mjs: the live front page at the two sizes that timed out, alone and three times each: how long until its load event, and what is still being fetched if it never comes
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/purifyapp/")("playwright");
const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
for (const [w, h] of [[375, 553], [768, 1024], [390, 844]]) for (let i = 0; i < 3; i++) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, userAgent: PHONE }); await ctx.route("**/api/track**", (r) => r.abort()); const p = await ctx.newPage();
  const open = new Set(); p.on("request", (r) => open.add(r.url())); p.on("requestfinished", (r) => open.delete(r.url())); p.on("requestfailed", (r) => open.delete(r.url())); const wrong = []; p.on("pageerror", (e) => wrong.push(e.message.slice(0, 100)));
  const t = Date.now(); let say; try { await p.goto("https://purifyapp.net/", { waitUntil: "load", timeout: 15000 }); say = `load after ${Date.now() - t} ms, h1 ${await p.locator("h1").count()}`; } catch { say = `NO load in 15 s; still open: ${[...open].slice(0, 5).join(" ")}`; }
  if (i === 2) { await p.waitForTimeout(2500); await p.screenshot({ path: `/tmp/claude-0/s/087708310585/scratchpad/walk-mends/live/front-${w}.png` }); }
  console.log(`${w}x${h}`, say, wrong.join(" | ")); await ctx.close();
}
await b.close();
