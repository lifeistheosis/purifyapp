// zoom.mjs <port> <out>   the page twice as large: a computer's window at 200% (half the CSS pixels), and a phone whose letters are twice as large
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [port, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
await Promise.all([["desk200", 720, 450, false, 0], ["desk200-low", 640, 360, false, 0], ["desk400", 360, 225, false, 0], ["phone-text", 390, 844, true, 200], ["desk-text", 1440, 900, false, 200]].map(async ([name, w, h, mob, text]) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: mob, hasTouch: mob });
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage();
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  if (text) await p.addStyleTag({ content: `html{font-size:${(17 * text) / 100}px!important}` });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const out = [];
    for (const e of document.querySelectorAll(".path h2, .path p, .path a, .path button, .path blockquote, .path-verse")) {
      if (!e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
      const x = e.getBoundingClientRect(); if (!x.width) continue;
      if ((x.left < -1 || x.right > innerWidth + 1) && !e.closest(".path-row,.path-reviews")) out.push(`${e.tagName} "${e.textContent.trim().slice(0, 40)}" ${Math.round(x.left)}..${Math.round(x.right)}`);
    }
    return { wide: document.documentElement.scrollWidth, tall: document.documentElement.scrollHeight, out };
  });
  console.log(name, `${w}x${h}`, "page", r.wide, "x", r.tall, r.wide > w ? "WIDER THAN THE WINDOW" : "", r.out.length ? `out of the window: ${r.out.slice(0, 5).join("; ")}` : "all inside");
  const stops = await p.evaluate(() => { const phone = getComputedStyle(document.querySelector(".path-words")).display === "contents"; return [...document.querySelectorAll(".path-piece")].map((s) => [s.getAttribute("aria-labelledby").slice(5), Math.round((phone ? s : s.querySelector("[data-path-thing]")).getBoundingClientRect().top + scrollY - 73)]).concat([["close", Math.round(document.querySelector(".path-close").getBoundingClientRect().top + scrollY - 73)]]); });
  for (const [what, y] of stops) { await p.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${name}-${what}.png` }); }
  await c.close();
}));
await b.close();
