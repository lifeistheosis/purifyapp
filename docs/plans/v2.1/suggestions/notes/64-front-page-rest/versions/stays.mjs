// stays.mjs <port> : pressed three times with the heading half away, does "Next" move the page? And do the verses, or the readers' row?
import { createRequire } from "node:module";
const { chromium } = createRequire(`${process.env.ROOT ?? process.cwd()}/package.json`)("playwright");
const port = process.argv[2]; const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
let bad = 0;
for (const [w, h, touch] of [[320, 640, 1], [360, 740, 1], [375, 812, 1], [390, 844, 1], [412, 915, 1], [768, 1024, 1], [1024, 768, 0], [1440, 900, 0]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: !!touch, hasTouch: !!touch });
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage(); await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  const all = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < all; y += h * .7) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(110); }
  await p.waitForTimeout(700);
  // the heading's middle under the top bar's edge
  await p.evaluate(() => { const e = document.querySelector("#path-learn"), r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - 73, behavior: "instant" }); });
  await p.waitForTimeout(700);
  const say = () => p.evaluate(() => { const s = document.querySelector('[aria-labelledby="path-learn"]'); const next = [...document.querySelectorAll("button")].find((e) => /^Next$/.test(e.textContent.trim()) && e.closest(".path")); const g = (e) => e ? Math.round(e.getBoundingClientRect().top * 10) / 10 : null; const sing = document.querySelector('#path-sing'); const words = document.querySelector("#path-learn"); return { y: Math.round(scrollY * 10) / 10, next: g(next), sing: g(sing), all: document.documentElement.scrollHeight, said: words.textContent.trim().slice(7, 60) }; });
  const seen = [await say()];
  for (let i = 0; i < 3; i++) {
    const next = p.locator(".path button", { hasText: /^Next$/ }).first();
    await next.dispatchEvent("click"); 
    const mid = []; for (let k = 0; k < 6; k++) { await p.waitForTimeout(150); mid.push(await say()); }
    await p.waitForTimeout(500); const s = await say(); s.moved = mid.some((m) => m.y !== seen[0].y || Math.abs(m.next - seen[0].next) > .6 || m.all !== seen[0].all); seen.push(s);
  }
  const same = seen.every((s) => s.y === seen[0].y && Math.abs(s.next - seen[0].next) < .6 && s.all === seen[0].all && Math.abs((s.sing ?? 0) - (seen[0].sing ?? 0)) < .6 && !s.moved);
  // the verses, each tapped
  await p.evaluate(() => { const e = document.querySelector("#path-read"), r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - 73, behavior: "instant" }); }); await p.waitForTimeout(600);
  const v = async () => p.evaluate(() => [Math.round(scrollY), document.documentElement.scrollHeight, Math.round(document.querySelector("#path-discover").getBoundingClientRect().top)].join(" "));
  const verses = new Set([await v()]); const n = await p.locator('[aria-labelledby="path-read"] .path-verse').count();
  for (let i = 0; i < n; i++) { await p.locator('[aria-labelledby="path-read"] .path-verse').nth(i).dispatchEvent("click"); await p.waitForTimeout(500); verses.add(await v()); }
  if (!same || verses.size > 1) bad++;
  console.log(w, same ? "Next: the page stands still" : "NEXT MOVES " + JSON.stringify(seen), "| lines:", seen.slice(0, 3).map((s) => s.said).join(" / ").slice(0, 150), "|", n, "verses:", verses.size === 1 ? "still" : "MOVE " + [...verses].join(" ; "));
  await c.close();
}
await b.close(); console.log(bad ? `${bad} sizes move` : "nothing moves"); 
