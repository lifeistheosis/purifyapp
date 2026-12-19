// Renders the "(" side look's two passes for a still: node docs/plans/v2.1/rope-arc/render.mjs --three <three build> [--r 950 --ax 80]
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (n, f) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : f; };
const THREE_DIR = arg("--three", null);
const params = new URLSearchParams({ w: arg("--w", "390"), h: arg("--h", "844"), hy: arg("--hy", "322"), ax: arg("--ax", "80"), r: arg("--r", "950"), place: arg("--place", "13"), shift: arg("--shift", "0"), zoom: arg("--zoom", "1"), maxdeg: arg("--maxdeg", "360") });
const OUT = arg("--out", path.join(HERE, "frames"));
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const pass of (arg("--passes", "dark,lit")).split(",")) {
  const p = await b.newPage({ viewport: { width: 400, height: 400 } });
  await p.route("**/three/*", (r) => r.fulfill({ body: fs.readFileSync(path.join(THREE_DIR, path.basename(new URL(r.request().url()).pathname))), contentType: "text/javascript" }));
  await p.route("**/scene.html*", (r) => r.fulfill({ body: fs.readFileSync(path.join(HERE, "scene.html")), contentType: "text/html" }));
  p.on("pageerror", (e) => console.log(pass, e.message));
  await p.goto(`http://rope.local/scene.html?${params}&pass=${pass}`);
  await p.waitForFunction(() => window.__done, null, { timeout: 300000 });
  const png = Buffer.from((await p.evaluate(() => document.querySelector("canvas").toDataURL("image/png"))).split(",")[1], "base64");
  fs.writeFileSync(path.join(OUT, `arc-${pass}.png`), png);
  console.log(pass, png.length);
  await p.close();
}
await b.close();
