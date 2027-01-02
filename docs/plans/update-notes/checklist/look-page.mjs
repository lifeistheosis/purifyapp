// The checklist's page as his phone and his computer show it: node look-page.mjs <folder> <out prefix>
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const { chromium } = createRequire(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../package.json"))("playwright"); const [dir, out] = process.argv.slice(2);
const T = { ".html": "text/html", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split("?")[0] === "/" ? "/index.html" : q.url)); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": T[path.extname(f)] ?? "application/octet-stream" }); r.end(d); }); }).listen(0);
const at = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const said = [];
for (const [name, w, h, s] of [["phone", 434, 964, 1], ["pc", 1440, 900, 1]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: s, hasTouch: name === "phone" });
  p.on("console", (m) => m.type() === "error" && said.push(m.text())); p.on("pageerror", (e) => said.push(String(e)));
  await p.goto(at); await p.waitForTimeout(500);
  said.push(`${name}: wider than the screen: ${await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)}`);
  await p.screenshot({ path: `${out}-${name}-top.png` });
  for (const n of name === "phone" ? [4, 14, 21, 33, 57, 76] : [4, 33]) { await p.evaluate((n) => document.getElementById(`n${n}`).scrollIntoView(), n); await p.waitForTimeout(450); await p.screenshot({ path: `${out}-${name}-${n}.png` }); }
  await p.evaluate(() => document.querySelector("[data-open='4-0-1']").click()); await p.waitForTimeout(400); await p.screenshot({ path: `${out}-${name}-open.png` });
  await p.evaluate(() => document.querySelector("dialog [data-side='0']").click()); await p.waitForTimeout(300); await p.screenshot({ path: `${out}-${name}-open-before.png` });
  await p.evaluate(() => document.querySelector("dialog [data-close]").click());
  await p.evaluate(() => document.querySelector("[data-wide]").click()); await p.waitForTimeout(400); await p.screenshot({ path: `${out}-${name}-wide.png` });
  await p.close();
}
await b.close(); srv.close(); console.log(said.join("\n"));
