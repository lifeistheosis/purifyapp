// mist.mjs <port> <outDir> : the opening's mist at set moments, at the pace he tried and at the new one
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(`${process.env.ROOT ?? process.cwd()}/package.json`)("playwright");
const [port, out] = process.argv.slice(2);
const OLD = { "far-a": 184, "far-b": 282, "near-a": 110, "near-b": 166 };
const AT = [0, 1, 2, 3, 4, 6, 8];
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
for (const [kind, V, dpr] of [["phone", { width: 390, height: 844 }, 2], ["desk", { width: 1440, height: 900 }, 1]]) {
  const c = await b.newContext({ viewport: V, deviceScaleFactor: dpr, isMobile: kind === "phone", hasTouch: kind === "phone", colorScheme: "dark" });
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage(); await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  await p.waitForSelector(".mist-hero-mist[data-on]", { timeout: 20000, state: "attached" }); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: "nextjs-portal,.mist-hero-words,header{visibility:hidden!important}" }); // the title changes its words, and would be counted
  await p.waitForTimeout(400);
  const facts = await p.evaluate(() => { const art = document.querySelector(".mist-hero-art"), m = document.querySelector(".mist-hero-mist"); const one = document.querySelector('[data-layer="near-a"]').getBoundingClientRect(); const r = m.getBoundingClientRect(); return { cycle: Math.round(one.width - document.querySelector(".mist-hero-picture").getBoundingClientRect().width), top: r.top, h: r.height, paces: [...document.querySelectorAll(".mist-hero-mist > [data-layer]")].map((e) => [e.dataset.layer, getComputedStyle(e).animationDuration]) }; });
  const NEW = Object.fromEntries(facts.paces.filter(([, s]) => parseFloat(s)).map(([k, s]) => [k, parseFloat(s)]));
  const go = (k) => `${(facts.cycle / OLD[k]).toFixed(1)} -> ${(facts.cycle / NEW[k]).toFixed(1)} px a second (${(OLD[k] / NEW[k]).toFixed(2)} times)`;
  console.log(kind, "one round is", facts.cycle, "px;", Object.keys(OLD).map((k) => `${k} ${go(k)}`).join("; "));
  for (const [name, pace] of [["old", OLD], ["new", NEW]]) {
    for (const at of AT) {
      await p.evaluate(({ pace, at }) => { for (const [k, s] of Object.entries(pace)) { const e = document.querySelector(`.mist-hero-mist > [data-layer="${k}"]`); e.style.animationDuration = `${s}s`; for (const a of e.getAnimations()) { a.pause(); a.currentTime = (20 + at) * 1000; } } }, { pace, at });
      await p.waitForTimeout(120);
      await p.screenshot({ path: `${out}/${kind}-${name}-${at}.png`, clip: { x: 0, y: 0, width: V.width, height: V.height } });
    }
  }
  await c.close();
}
await b.close();
