// Note 54's frames, large and at the sizes a post shows them, from the same server as stills.mjs.
//
//   node faces.mjs <port> <out.png> <frame> [frame ...]      node faces.mjs 3101 eggs-face.png pascha-eggs
//
// Each frame stands at 300 px, and under it at 100, 56 and 40.
import { createRequire } from "node:module";

const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const sharp = require("sharp");
const [port, out, ...frames] = process.argv.slice(2);
const W = 960;
/** Under the large one: the picture's size, and how wide and how high a room is kept round it, in px. */
const SMALL = [[100, 140, 176], [56, 90, 110], [40, 70, 84]];
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });

async function face(frame, size, wide, high, dpr) {
  const c = await browser.newContext({ viewport: { width: Math.max(480, size + 80), height: Math.max(510, size + 80) }, deviceScaleFactor: dpr, reducedMotion: "reduce" });
  await c.addInitScript(() => localStorage.setItem("purify.motion.notice", "1"));
  const p = await c.newPage();
  await p.goto(`http://localhost:${port}/draft/pieces?s=face&size=${size}&frame=${frame}`);
  await p.locator("[data-face] img").first().waitFor({ timeout: 30_000 });
  await p.addStyleTag({ content: "nextjs-portal{display:none}" });
  await p.waitForTimeout(600);
  const whole = await p.locator("[data-face]").screenshot();
  await c.close();
  const { width, height } = await sharp(whole).metadata();
  const w = Math.min(width, wide * dpr), h = Math.min(height, high * dpr);
  return { w, h, input: await sharp(whole).extract({ left: Math.round((width - w) / 2), top: Math.round((height - h) / 2), width: w, height: h }).png().toBuffer() };
}

const cells = [];
for (const [i, frame] of frames.entries()) {
  const x0 = i * (W + 20);
  const [large, ...small] = await Promise.all([face(frame, 300, 480, 510, 2), ...SMALL.map(([size, wide, high]) => face(frame, size, wide, high, 3))]);
  cells.push({ input: large.input, left: x0 + Math.round((W - large.w) / 2), top: 0 });
  let x = x0;
  for (const s of small) {
    cells.push({ input: s.input, left: x, top: 1030 });
    x += s.w + 20;
  }
}
await browser.close();
await sharp({ create: { width: frames.length * (W + 20) - 20, height: 1560, channels: 3, background: "#101012" } }).composite(cells).png().toFile(out);
console.log(out);
