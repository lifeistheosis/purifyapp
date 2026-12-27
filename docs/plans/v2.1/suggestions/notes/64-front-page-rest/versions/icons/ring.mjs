// ring.mjs <outDir> : the keyboard's ring on one of the four, on a computer and on a phone's width; what a click and a tap open
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const [out] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
for (const w of [1440, 390]) {
  const c = await b.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 }, deviceScaleFactor: 2, colorScheme: "dark", locale: "en-US" });
  await c.addCookies([["look", "5"], ["stores", "5:100,5:100,2027-01-18"]].map(([name, value]) => ({ name, value, url: "http://localhost:3127" })));
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage();
  await p.goto("http://localhost:3127/", { waitUntil: "load", timeout: 180000 });
  await p.addStyleTag({ content: 'nextjs-portal{display:none!important} html{scroll-behavior:auto!important}' });
  await p.waitForTimeout(1000);
  await p.locator('.path-ask a[href="/history/apostolic-succession"]').focus();
  if (w < 1024) await p.evaluate(() => { const a = document.querySelector(".path-kin-apostle"); a.scrollIntoView({ block: "center" }); });
  await p.waitForTimeout(900);
  const order = [];
  await p.locator(".path-kin-apostle").first().focus();
  for (let i = 0; i < 4; i++) { order.push(await p.evaluate(() => document.activeElement.textContent + " " + document.activeElement.getAttribute("href"))); if (i < 1) await p.keyboard.press("Tab"); else if (i < 3) await p.keyboard.press("Tab"); }
  await p.keyboard.press("Shift+Tab"); await p.waitForTimeout(500);
  const li = await p.evaluate(() => { const r = document.activeElement.closest("li").getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  await p.screenshot({ path: `${out}/ring-${w}.png`, clip: { x: Math.max(0, li.x - 160), y: Math.max(0, li.y - 40), width: Math.min(w, 560), height: li.height + 80 } });
  // what lies under the icon, the name, the Church and the bishop's name
  const hit = await p.evaluate(() => [...document.querySelectorAll(".path-kin-four > li")].map((li) => { const at = (q) => { const n = li.querySelector(q); const g = document.createRange(); g.selectNodeContents(n); const r = q === "img" ? n.getBoundingClientRect() : [...g.getClientRects()].at(-1); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e?.closest("a")?.getAttribute("href") ?? "none"; }; return { icon: at("img"), name: at(".path-kin-apostle"), church: at(".path-kin-church"), today: at(".path-kin-today"), box: (() => { const r = li.querySelector("a").getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)}`; })() }; }));
  console.log(w, JSON.stringify(order), "\n", JSON.stringify(hit));
  await c.close();
}
await b.close();
