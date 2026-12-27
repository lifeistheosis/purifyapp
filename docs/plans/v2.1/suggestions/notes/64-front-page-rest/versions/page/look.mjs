// look.mjs <folder of the private page> <outDir> : the private page as he meets it, at a phone's, a pane's and a computer's width, and every switch
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const [dir, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const type = { ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".woff2": "font/woff2" };
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(new URL(q.url, "http://x").pathname).replace(/\/$/, "/index.html")); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": type[path.extname(f)] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0, "127.0.0.1");
await new Promise((r) => srv.once("listening", r)); const url = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
for (const [w, h, touch] of [[390, 760, true], [360, 640, true], [700, 860, false], [1280, 800, false], [1600, 900, false]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1, isMobile: touch, hasTouch: touch, colorScheme: "dark" }); const p = await c.newPage();
  p.on("pageerror", (e) => console.log(w, "page error", String(e))); p.on("response", (r) => r.status() >= 400 && !r.url().includes("favicon") && console.log(w, r.status(), r.url()));
  await p.goto(url, { waitUntil: "load" }); await p.waitForTimeout(500);
  const shot = (n) => p.screenshot({ path: `${out}/${w}-${n}.png` });
  await shot("0-top");
  const facts = () => p.evaluate(() => ({ side: document.documentElement.scrollWidth - innerWidth, bar: document.getElementById("bar").offsetHeight, off: document.getElementById("bar").classList.contains("off"), ways: [...document.querySelectorAll("#ways button")].map((x) => [x.innerText.trim(), x.offsetWidth, x.offsetHeight, x.scrollWidth > x.clientWidth, x.getAttribute("aria-pressed")].join("/")), say: document.getElementById("say").innerText, sayLines: Math.round(document.getElementById("say").offsetHeight / parseFloat(getComputedStyle(document.getElementById("say")).lineHeight)), page: document.getElementById("page").offsetHeight }));
  console.log(w, "top", JSON.stringify(await facts()));
  for (const part of ["a", "b", "door"]) {
    await p.evaluate((q) => { const e = document.querySelector(`[data-part="${q}"]`); scrollTo({ top: scrollY + e.getBoundingClientRect().top, behavior: "instant" }); }, part); await p.waitForTimeout(700);
    console.log(w, part, JSON.stringify(await facts())); await shot(`1-${part}`);
    const n = await p.locator("#ways button").count();
    for (let i = 1; i < n; i++) { await p.locator("#ways button").nth(i).click(); await p.waitForTimeout(1100); const f = await facts(); const at = await p.evaluate((q) => { const e = document.querySelector(`[data-part="${q}"]`); return [Math.round(e.getBoundingClientRect().top), e.dataset.file, e.complete && e.naturalWidth, e.classList.contains("off")]; }, part); console.log(w, part, i, JSON.stringify(at), f.say, "side", f.side, "lines", f.sayLines); if (w === 390 || w === 1280) await shot(`2-${part}-${i}`); }
    await p.locator("#ways button").nth(0).click(); await p.waitForTimeout(900);
  }
  await p.evaluate(() => scrollTo({ top: document.getElementById("end").getBoundingClientRect().top + scrollY - 40, behavior: "instant" })); await p.waitForTimeout(500);
  console.log(w, "end", JSON.stringify(await facts()), await p.locator("#answer").innerText()); await shot("3-end");
  await p.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" })); await p.waitForTimeout(400); await shot("4-foot");
  const small = await p.evaluate(() => [...document.querySelectorAll("button,a")].filter((e) => e.offsetParent && (e.offsetHeight < 44 || e.offsetWidth < 44)).map((e) => e.innerText + e.offsetWidth + "x" + e.offsetHeight)); console.log(w, "small targets", small.length, small.join(" "));
  await c.close();
}
await b.close(); srv.close();
