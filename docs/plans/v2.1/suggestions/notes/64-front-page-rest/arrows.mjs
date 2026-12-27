// Does every small arrow stand on its last word's line? node arrows.mjs <port> [locales] [sizes]
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [port, which = "all", sizes = "320x568,360x740,390x844,430x932,820x1180,1024x768,1366x640,1440x900"] = process.argv.slice(2);
const ALL = "ar bg de el en es fil fr hu id it ka ne pl pt ro ru sr tr uk ur".split(" ");
const langs = which === "all" ? ALL : which.split(",");
const b = await chromium.launch({ args: ["--no-sandbox"] });
let bad = 0, seen = 0;
for (const l of langs) for (const s of sizes.split(",")) {
  const [w, h] = s.split("x").map(Number);
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 1024, hasTouch: w < 1024, reducedMotion: "reduce", serviceWorkers: "block" });
  await c.addCookies([{ name: "purify_locale", value: l, url: `http://localhost:${port}` }]);
  await c.addInitScript(() => localStorage.setItem("purify.motion.notice", "1"));
  const p = await c.newPage();
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => {
    const out = { n: 0, bad: [] };
    for (const a of document.querySelectorAll("main a")) {
      const svg = [...a.querySelectorAll("svg")].pop();
      if (!svg || !svg.getClientRects().length) continue;
      const walk = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
      let last = null;
      while (walk.nextNode()) if (walk.currentNode.data.trim().replace(/[\u2060\u00a0]/g, "")) last = walk.currentNode;
      if (!last) continue;
      const range = document.createRange();
      const t = last.data.replace(/[\s\u00a0\u2060]+$/, "");
      range.setStart(last, Math.max(0, t.length - 1)); range.setEnd(last, t.length);
      const x = range.getBoundingClientRect(), v = svg.getBoundingClientRect();
      out.n++;
      if (v.top > x.bottom - 2 || v.bottom < x.top + 2) out.bad.push(`${a.textContent.trim()} (${a.getAttribute("href")})`);
    }
    return out;
  });
  seen += r.n;
  if (r.bad.length) { bad += r.bad.length; console.log(l, s, r.bad.join(" | ")); }
  await c.close();
}
console.log(`${seen} arrows looked at, ${bad} alone on a line`);
await b.close();
