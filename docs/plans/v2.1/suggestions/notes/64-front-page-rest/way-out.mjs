// way-out.mjs <port> <out>   Sing with its recording not played here: the same picture, and the tap opens the chant's page
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [port, out] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
await Promise.all([["desk", 1440, 900, false], ["phone", 390, 844, true]].map(async ([name, w, h, mob]) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: mob, hasTouch: mob, colorScheme: "dark" });
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage();
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load", timeout: 90000 });
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await p.waitForTimeout(1500);
  const to = () => p.evaluate(() => { const e = document.querySelector(".path-sing [data-path-thing]"); window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 73, behavior: "instant" }); });
  await to(); await p.waitForTimeout(1200); await to(); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}/way-out-${name}.png` });
  const round = p.locator(".path-play > *").first();
  console.log(name, await round.evaluate((e) => [e.tagName, e.getAttribute("href"), e.getAttribute("aria-label")]));
  await round.click();
  await p.waitForURL("**/chants/psalm-135", { timeout: 40000 });
  console.log(name, "opened", new URL(p.url()).pathname, await p.title());
  await c.close();
}));
await b.close();
