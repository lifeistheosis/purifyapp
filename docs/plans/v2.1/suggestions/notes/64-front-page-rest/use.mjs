// use.mjs <port> <out> <w>x<h>[m] <what>   what a visitor's hand does, seen as it happens: rope, next, chant, verse, saint, review
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [port, out, size, what] = process.argv.slice(2);
const [, w, h, mob] = /^(\d+)x(\d+)(m?)$/.exec(size);
fs.mkdirSync(out, { recursive: true });
const DO = {
  rope: { at: "pray", hit: ".path-rope button", see: [0, 150, 400, 900, 1500, 2100, 2800, 3600] },
  next: { at: "learn", hit: ".path-learn .path-foot button", see: [0, 90, 170, 240, 330, 500, 800] },
  chant: { at: "sing", hit: ".path-play button", see: [600, 2500, 6000, 9000, 11700, 14000] },
  verse: { at: "read", hit: ".path-verse:nth-child(1)", see: [0, 90, 170, 240, 330, 500, 800] },
  saint: { at: "discover", hit: '[data-saint]:nth-child(1)', see: [0, 120, 220, 300, 400, 600, 900] },
  review: { at: "reviews", hit: ".path-reviews button:not([disabled])", see: [0, 100, 250, 400, 700, 1000] },
}[what];
const b = await chromium.launch({ args: ["--hide-scrollbars", "--autoplay-policy=no-user-gesture-required"] });
const c = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: !!mob, hasTouch: !!mob, colorScheme: "dark" });
await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1"); });
const p = await c.newPage();
p.on("pageerror", (e) => console.log("PAGE", String(e).slice(0, 300)));
p.on("requestfailed", (r) => /audio|timing/.test(r.url()) && console.log("failed", r.url().slice(0, 160)));
await p.goto(`http://localhost:${port}/`, { waitUntil: "load", timeout: 60000 });
await p.addStyleTag({ content: "nextjs-portal{display:none!important} html{scrollbar-gutter:auto!important}" });
await p.waitForTimeout(2500);
await p.evaluate((at) => {
  const s = document.querySelector(`[aria-labelledby="path-${at}"]`) ?? document.querySelector(`.path-${at}`);
  const phone = getComputedStyle(document.querySelector(".path-words")).display === "contents";
  const e = phone || !s.querySelector("[data-path-thing]") ? s : s.querySelector("[data-path-thing]");
  window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 73, behavior: "instant" });
}, DO.at);
await p.waitForTimeout(1500);
let el = p.locator(DO.hit).first();
if (what === "saint") el = mob ? p.locator('[data-saint][href$="/theotokos"]') : p.locator('[data-saint]:visible').nth(9);
const box = await el.boundingBox();
const x = Math.min(+w - 20, box.x + Math.min(box.width / 2, 200)), y = box.y + Math.min(box.height / 2, what === "verse" ? 12 : 400);
if (what === "saint" && !mob) await p.mouse.move(x, y, { steps: 4 });
else if (mob) await p.touchscreen.tap(x, y);
else await p.mouse.click(x, y);
const t0 = Date.now();
for (const at of DO.see) {
  const left = at - (Date.now() - t0);
  if (left > 0) await p.waitForTimeout(left);
  const real = Date.now() - t0;
  await p.screenshot({ path: `${out}/${what}-${String(at).padStart(5, "0")}.png` });
  if (process.env.SAY) console.log(at, real, (await p.evaluate((id) => document.querySelector(id)?.textContent, `#path-${DO.at}`))?.slice(0, 160));
}
await b.close();
