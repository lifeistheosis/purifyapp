// Does the round arrow at the foot of the window (HomeSectionScroller) stand on a word of the first look? It has to be four
// points clear of every line, in every language named, on every window named. With one language named, each is told.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/arrow.mjs <port> <languages, or all> <w>x<h> ...
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../../../../", import.meta.url));
const require = createRequire(`${ROOT}package.json`);
const { chromium } = require("playwright");
const [port, which, ...sizes] = process.argv.slice(2);
const langs = which === "all" ? readdirSync(`${ROOT}lib/i18n/messages`).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)) : which.split(",");
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
let bad = 0, looked = 0;
for (const lang of langs) {
  const context = await browser.newContext({ viewport: { width: 768, height: 1024 }, reducedMotion: "reduce", deviceScaleFactor: 1 });
  await context.addCookies([{ name: "purify_locale", value: lang, domain: "localhost", path: "/" }]);
  await context.addInitScript(() => { try { localStorage.setItem("purify.motion.notice", "1"); } catch { /* none */ } });
  const page = await context.newPage();
  await page.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  for (const size of sizes) {
    const [width, height] = size.split("x").map(Number);
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(120);
    const seen = await page.evaluate(() => {
      const arrow = document.querySelector("div.fixed.bottom-8 > button")?.getBoundingClientRect();
      const stage = document.querySelector(".mist-hero-picture").getBoundingClientRect();
      const hero = document.querySelector(".mist-hero").getBoundingClientRect();
      const near = [];
      const walk = document.createTreeWalker(document.querySelector(".mist-hero"), NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.nodeValue.trim() || getComputedStyle(n.parentElement).visibility === "hidden") continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
          if (!r.width || !arrow) continue;
          // From the round arrow's own middle to the nearest point of the line.
          const cx = (arrow.left + arrow.right) / 2, cy = (arrow.top + arrow.bottom) / 2;
          const dx = Math.max(r.left - cx, 0, cx - r.right), dy = Math.max(r.top + r.height * 0.2 - cy, 0, cy - (r.bottom - r.height * 0.2));
          near.push([Math.round((Math.hypot(dx, dy) - arrow.width / 2) * 10) / 10, n.nodeValue.trim().slice(0, 24)]);
        }
      }
      near.sort((a, b) => a[0] - b[0]);
      return { near: near[0], stage: Math.round(stage.height), over: Math.round(hero.bottom - innerHeight) };
    });
    looked++;
    if (!seen.near) continue;
    const touches = seen.near[0] < 4;
    if (touches) bad++;
    if (touches || which !== "all") console.log(`${touches ? "TOUCHES" : "clear  "} ${lang} ${size}: ${seen.near[0]} from "${seen.near[1]}", the picture ${seen.stage} tall, the first look ${seen.over > 0 ? `${seen.over} past the window` : "whole"}`);
  }
  await context.close();
}
await browser.close();
console.log(`${looked} looked at, ${bad} touched`);
process.exit(bad ? 1 : 0);
