// Renders the prayer rope once (scripts/rope/strip.html): a turn of it in the dark pass and in the lit pass, as WebP into
// public/art/rope/<skin>/. three.js is a tool here, not a part of the app: point --three at a build folder of it
// (npm i three in a scratch folder). The browser draws with SwiftShader, as the design's stills were drawn.
//
// A skin is an entry in data/prayers/rope-skins.json (its wool, sheen, bead and hand light) and the two pictures this
// renders for it; the app reads the same list, so a new skin is new files, not code (his word, 2026-12-19).
//
// Up close (Plus; his pick of 2026-12-19, docs/plans/v2.1/suggestions/rope-up-close.md) is rendered too, from
// scripts/rope/upclose.html: one short loop of a single knot's travel, UP_CLOSE_FRAMES pictures, for each framing (a tall
// phone and a 9:16 one), into public/art/rope/<skin>/up-close/<framing>/. Every knot keeps one twist, so the loop's last
// picture is its first and one loop serves any count. Its geometry, the same for every skin, goes to
// data/prayers/rope-up-close.json, which the app reads.
//
// The side look as a "(" (his word, 2026-12-19; docs/plans/v2.1/rope-arc/) is rendered from scripts/rope/arc.html:
// each knot (four of them, set round a turn so no two neighbours match), the bead and a place of the cord, at each
// resting angle of the arc, in the dark pass and the lit, packed into one picture a pass in public/art/rope/<skin>/arc/, and the map of
// where each sprite stands in it, with the arc's geometry, in data/prayers/rope-arc.json, which the app reads.
//
//   node scripts/rope/render.mjs --three /path/to/node_modules/three/build [--skin black-wool] [--out public/art/rope]
//     [--only strip|up-close|up-close-path|arc] [--arc-scales 2,3]
//
// Up close's line on the screen (data/prayers/rope-up-close.json, "path") comes with its pictures; up-close-path writes
// the line alone and leaves the pictures as they are.
//
// The arc is rendered at twice the CSS size for a phone, and at three times for a computer, where the rope is drawn
// half as large again and stays as sharp on a sharp screen (public/art/rope/<skin>/arc/<pass>@3x.webp, mapped under
// skins3x).
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const arg = (name, fallback) => {
  const at = process.argv.indexOf(name);
  return at >= 0 ? process.argv[at + 1] : fallback;
};
const THREE_DIR = arg("--three", null);
const ONLY = arg("--only", null);
const doing = (phase) => !ONLY || ONLY === phase;
const SKINS = JSON.parse(fs.readFileSync(path.join(ROOT, "data/prayers/rope-skins.json"), "utf8"));
const SKIN = arg("--skin", SKINS.default);
const LOOK = SKINS.skins[SKIN];
if (!LOOK) throw new Error(`no skin "${SKIN}" in data/prayers/rope-skins.json`);
const OUT = path.resolve(ROOT, arg("--out", "public/art/rope"), SKIN);
if (!THREE_DIR || !fs.existsSync(path.join(THREE_DIR, "three.module.js"))) throw new Error("--three must name a three.js build folder");
fs.mkdirSync(OUT, { recursive: true });
const look = new URLSearchParams({ wool: LOOK.wool.replace("#", ""), sheen: LOOK.sheen.replace("#", ""), bead: LOOK.bead.replace("#", ""), hand: String(LOOK.hand) });

const OWN = "/opt/pw-browsers/chromium";
const browser = await chromium.launch({
  ...(fs.existsSync(OWN) ? { executablePath: OWN } : {}),
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const sizes = {};
for (const pass of doing("strip") ? ["dark", "lit"] : []) {
  const page = await browser.newPage({ viewport: { width: 420, height: 1000 } });
  await page.route("**/three/*", (r) => r.fulfill({ body: fs.readFileSync(path.join(THREE_DIR, path.basename(new URL(r.request().url()).pathname))), contentType: "text/javascript" }));
  await page.route("**/strip.html*", (r) => r.fulfill({ body: fs.readFileSync(path.join(HERE, "strip.html")), contentType: "text/html" }));
  page.on("pageerror", (e) => console.log(`${pass}: ${e.message}`));
  await page.goto(`http://rope.local/strip.html?pass=${pass}&${look}`);
  await page.waitForFunction(() => window.__done, null, { timeout: 300000 });
  sizes[pass] = await page.evaluate(() => window.__size);
  // The canvas's own pixels, its alpha with them (it keeps its drawing buffer), whatever the window's size.
  const dataUrl = await page.evaluate(() => document.querySelector("canvas").toDataURL("image/png"));
  const png = Buffer.from(dataUrl.split(",")[1], "base64");
  // One turn of the rope, cut from the middle of the strip at its knots' own period, so it tiles down the screen
  // without a seam: the screen repeats this one picture, and sets the rope back a turn on the same picture at the end
  // of every turn. (A whole strip, copied lossy, drew its two turns a few levels apart there.)
  const { W, placePx, first, turn } = sizes[pass];
  const top = Math.round((0 - first) * placePx), height = Math.round(turn * placePx);
  const file = path.join(OUT, `${pass}.webp`);
  await sharp(png).extract({ left: 0, top, width: W, height }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(file);
  console.log(`${pass}: one turn, ${W} by ${height}, ${(fs.statSync(file).size / 1024).toFixed(0)} KB -> ${path.relative(ROOT, file)}`);
  await page.close();
}
// Up close: the loop, for each framing.
const UP_CLOSE_FRAMES = 16;
const FRAMINGS = {
  // A tall phone, 390 by 844 at twice its size, as his pick was drawn.
  tall: { w: 780, h: 1688, fov: 50, th: 47 },
  // A 9:16 phone, 414 by 685 below the bar at twice its size: wider and tipped up further, so the knot in hand sits at
  // the tab bar's edge and the words keep the dim wool (rope-up-close.md, "The picture anchored to the foot").
  short: { w: 828, h: 1370, fov: 43, th: 51.3 },
};
const geometry = { frames: UP_CLOSE_FRAMES, framings: {} };
const PATH_ONLY = ONLY === "up-close-path";
for (const [name, f] of doing("up-close") || PATH_ONLY ? Object.entries(FRAMINGS) : []) {
  const page = await browser.newPage({ viewport: { width: f.w, height: f.h } });
  await page.route("**/three/*", (r) => r.fulfill({ body: fs.readFileSync(path.join(THREE_DIR, path.basename(new URL(r.request().url()).pathname))), contentType: "text/javascript" }));
  await page.route("**/upclose.html*", (r) => r.fulfill({ body: fs.readFileSync(path.join(HERE, "upclose.html")), contentType: "text/html" }));
  page.on("pageerror", (e) => console.log(`up close ${name}: ${e.message}`));
  const view = new URLSearchParams({ w: String(f.w), h: String(f.h), fov: String(f.fov), th: String(f.th), wool: LOOK.wool.replace("#", ""), sheen: LOOK.sheen.replace("#", "") });
  await page.goto(`http://rope.local/upclose.html?${view}`);
  await page.waitForFunction(() => window.__done, null, { timeout: 300000 });
  const hand = await page.evaluate(() => window.__hand);
  const line = await page.evaluate(() => window.__path);
  geometry.framings[name] = { w: f.w, h: f.h, hand, path: line };
  if (PATH_ONLY) {
    console.log(`up close ${name}: the line alone, ${line.x.length} points, the knot in hand at ${hand.x},${hand.y}`);
    await page.close();
    continue;
  }
  const dir = path.join(OUT, "up-close", name);
  fs.mkdirSync(dir, { recursive: true });
  let bytes = 0;
  for (let i = 0; i < UP_CLOSE_FRAMES; i++) {
    await page.evaluate((t) => window.__frame(t), i / UP_CLOSE_FRAMES);
    const png = Buffer.from((await page.evaluate(() => document.querySelector("canvas").toDataURL("image/png"))).split(",")[1], "base64");
    const file = path.join(dir, `${String(i).padStart(2, "0")}.webp`);
    await sharp(png).webp({ quality: 72, alphaQuality: 80, effort: 6 }).toFile(file);
    bytes += fs.statSync(file).size;
  }
  console.log(`up close ${name}: ${UP_CLOSE_FRAMES} pictures, ${f.w} by ${f.h}, ${(bytes / 1024).toFixed(0)} KB, the knot in hand at ${hand.x},${hand.y} -> ${path.relative(ROOT, dir)}`);
  await page.close();
}
if (doing("up-close") || PATH_ONLY) {
  // The line's numbers on one row each: the file is read by people too.
  const text = JSON.stringify(geometry, null, 2).replace(/\[\s+([-\d.,\s]+?)\s+\]/g, (_, inside) => `[${inside.replace(/\s+/g, " ")}]`);
  fs.writeFileSync(path.join(ROOT, "data/prayers/rope-up-close.json"), `${text}\n`);
}

// The "(": the arc's radius and how far in from the screen's edge the knot in hand stands (CSS pixels, his stills'),
// the resting angles each pass needs (in places round the arc from the hand: the lit pass only where the hand's band
// can reach), and which knot each knot of a turn is.
const ARC = { radius: 280, inset: 116, place: 116, scale: 2, knots: [0, 1, 2, 3, 1, 0, 3, 2, 0, 1], dark: [-3, 3], lit: [-2, 2] };
for (const scale of doing("arc") ? arg("--arc-scales", "2").split(",").map(Number) : []) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1000 } });
  await page.route("**/three/*", (r) => r.fulfill({ body: fs.readFileSync(path.join(THREE_DIR, path.basename(new URL(r.request().url()).pathname))), contentType: "text/javascript" }));
  await page.route("**/arc.html*", (r) => r.fulfill({ body: fs.readFileSync(path.join(HERE, "arc.html")), contentType: "text/html" }));
  page.on("pageerror", (e) => console.log(`arc: ${e.message}`));
  await page.goto(`http://rope.local/arc.html?r=${ARC.radius}&scale=${scale}&${look}`);
  await page.waitForFunction(() => window.__done, null, { timeout: 300000 });
  const dir = path.join(OUT, "arc");
  fs.mkdirSync(dir, { recursive: true });
  const map = {};
  for (const pass of ["dark", "lit"]) {
    const [from, to] = ARC[pass];
    // One row a type (the four knots, the bead, the cord), one sprite an angle along it.
    const rows = [];
    for (const type of [0, 1, 2, 3, "bead", "cord"]) {
      const row = [];
      for (let k = from; k <= to; k++) {
        const s = await page.evaluate(([t, kk, p]) => window.__sprite(t, kk, p), [type, k, pass]);
        if (s.edge) throw new Error(`arc ${pass} ${type} ${k}: the sprite reaches its box's edge; widen BOX in arc.html`);
        row.push({ ...s, buf: Buffer.from(s.png.split(",")[1], "base64") });
      }
      rows.push({ type: String(type), row });
    }
    let top = 0, width = 0;
    const parts = [];
    map[pass] = { from, to, sprites: {} };
    for (const { type, row } of rows) {
      let left = 0, tall = 0;
      map[pass].sprites[type] = row.map((s) => {
        parts.push({ input: s.buf, left, top });
        const at = { x: left, y: top, w: s.w, h: s.h, ax: s.ax, ay: s.ay };
        left += s.w + 2; tall = Math.max(tall, s.h);
        return at;
      });
      width = Math.max(width, left); top += tall + 2;
    }
    const file = path.join(dir, scale === 2 ? `${pass}.webp` : `${pass}@${scale}x.webp`);
    await sharp({ create: { width, height: top, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite(parts).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(file);
    console.log(`arc ${pass}: ${parts.length} sprites in ${width} by ${top}, ${(fs.statSync(file).size / 1024).toFixed(0)} KB -> ${path.relative(ROOT, file)}`);
  }
  await page.close();
  const arcFile = path.join(ROOT, "data/prayers/rope-arc.json");
  const kept = fs.existsSync(arcFile) ? JSON.parse(fs.readFileSync(arcFile, "utf8")) : { skins: {} };
  const { dark: _d, lit: _l, ...geometryOf } = ARC;
  const key = scale === 2 ? "skins" : `skins${scale}x`;
  fs.writeFileSync(arcFile, `${JSON.stringify({ ...kept, ...geometryOf, [key]: { ...(kept[key] ?? {}), [SKIN]: map } }, null, 1)}\n`);
}
await browser.close();
if (sizes.dark) console.log(JSON.stringify(sizes.dark));
