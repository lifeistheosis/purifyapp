// Learn's three turns in stills, on a phone and a computer: node learn.mjs <port> <outDir> [css file]
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [port, out, css] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
for (const [name, V, dpr] of [["phone", { width: 390, height: 844 }, 3], ["desk", { width: 1440, height: 900 }, 2]]) {
  const phone = name === "phone";
  const c = await b.newContext({ viewport: V, deviceScaleFactor: dpr, isMobile: phone, hasTouch: phone, colorScheme: "dark", serviceWorkers: "block" });
  await c.addInitScript(() => localStorage.setItem("purify.motion.notice", "1"));
  const p = await c.newPage();
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  await p.waitForTimeout(1200);
  if (css) await p.addStyleTag({ content: fs.readFileSync(css, "utf8") });
  const to = await p.evaluate(() => { const s = document.querySelector(".path-learn"); const t = (innerWidth >= 1024 && s.querySelector("[data-path-thing]")) || s; return t.getBoundingClientRect().top + scrollY - 73; });
  for (let y = 0; y < to; y += 300) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(60); }
  await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), to);
  await p.waitForTimeout(3200);
  for (let i = 1; i <= 3; i++) {
    await p.screenshot({ path: `${out}/${name}-${i}.png` });
    await p.locator(".path-learn .path-foot button").click();
    await p.waitForTimeout(1800);
  }
  await c.close();
}
await b.close();
