// The rope's frames for the film (film.mjs): builds scene.html's Up close rope once, then moves it to
// each place in the plan and saves the rope alone, on a clear ground. Run, as render.mjs is, from a
// folder holding scene.html and three.js 0.170 (node_modules/three):
//   node render-frames.mjs <plan.json> <frames dir>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire("/home/user/purifyapp/package.json")("playwright");
const [planFile, outDir] = process.argv.slice(2);
const { n, ts, rope = { w: 780, h: 1688, fov: 50 } } = JSON.parse(fs.readFileSync(planFile, "utf8"));
fs.mkdirSync(outDir, { recursive: true });
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await b.newPage({ viewport: { width: rope.w, height: rope.h } });
await p.route("**/three.module.js", (r) => r.fulfill({ body: fs.readFileSync("node_modules/three/build/three.module.js"), contentType: "text/javascript" }));
await p.route("**/scene.html*", (r) => r.fulfill({ body: fs.readFileSync("scene.html"), contentType: "text/html" }));
p.on("pageerror", (e) => console.log("err:", e.message));
await p.goto(`http://local/scene.html?layout=pov&n=${n}&${Object.entries(rope).map(([k, v]) => `${k}=${v}`).join("&")}`);
await p.waitForFunction(() => window.__done, null, { timeout: 180000 });
for (let i = 0; i < ts.length; i++) {
  await p.evaluate((t) => window.__frame(t), ts[i]);
  await p.locator("canvas").screenshot({ path: path.join(outDir, `r${String(i).padStart(3, "0")}.png`), omitBackground: true });
  if (i % 15 === 0) console.log(`rope frame ${i + 1} of ${ts.length}`);
}
await b.close();
