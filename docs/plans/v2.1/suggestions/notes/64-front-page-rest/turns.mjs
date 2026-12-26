// Learn, turned: what the screen shows while the line, its sentence and its picture change. node turns.mjs <port> <outDir> phone|desk [locale]
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const [port, out, view, locale] = process.argv.slice(2);
const CSS = process.env.CSS ? fs.readFileSync(process.env.CSS, "utf8") : "";
const V = view === "phone" ? { width: 390, height: 844 } : { width: 1440, height: 900 };
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
const c = await b.newContext({ viewport: V, deviceScaleFactor: 1, isMobile: view === "phone", hasTouch: view === "phone", colorScheme: "dark", serviceWorkers: "block" });
if (locale) await c.addCookies([{ name: "purify_locale", value: locale, url: `http://localhost:${port}` }]);
await c.addInitScript(() => localStorage.setItem("purify.motion.notice", "1"));
const p = await c.newPage();
await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
await p.waitForTimeout(1500);
if (CSS) await p.addStyleTag({ content: CSS });
const to = await p.evaluate(() => { const s = document.querySelector(".path-learn"); const t = (innerWidth >= 1024 && s.querySelector("[data-path-thing]")) || s; return t.getBoundingClientRect().top + scrollY - 73; });
for (let y = 0; y < to; y += 220) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(60); }
await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), to);
await p.waitForTimeout(3500);
console.log("pictures there", await p.evaluate(() => [...document.querySelectorAll(".path-icon")].map((i) => [i.currentSrc.split("/").pop(), i.complete, i.naturalWidth])));
const cdp = await c.newCDPSession(p);
let turn = 0, t0 = 0, frames = [];
cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => { frames.push({ turn, at: Math.round((metadata.timestamp - t0) * 1000), data }); void cdp.send("Page.screencastFrameAck", { sessionId }); });
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 85, everyNthFrame: 1 });
for (turn = 1; turn <= 3; turn++) {
  t0 = Date.now() / 1000;
  await p.locator(".path-learn .path-foot button").click();
  await p.waitForTimeout(1600);
  console.log(turn, await p.evaluate(() => [...document.querySelectorAll(".path-icon")].map((i) => [i.currentSrc.split("/").pop(), i.hasAttribute("data-shown")].join(" "))), await p.evaluate(() => document.querySelector("#path-learn").innerText.replace(/\s+/g, " ")));
}
await cdp.send("Page.stopScreencast");
await b.close();
let last = [0, -1e9];
let n = 0;
for (const f of frames) {
  if (f.turn > 3 || (f.turn === last[0] && f.at - last[1] < 60) || f.at < -50) continue;
  last = [f.turn, f.at];
  n++;
  fs.writeFileSync(path.join(out, `${f.turn}-${String(Math.max(0, f.at)).padStart(5, "0")}.jpg`), Buffer.from(f.data, "base64"));
}
console.log("kept", n);
