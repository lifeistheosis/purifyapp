// Draws a week's posts with the app's own picture editor (lib/share), inside the native export's page so its fonts are
// the app's, the website's pictures served from public/ and the kit's from pictures/ (as scripts/share-quality-walk.mjs
// does). Each slide comes out as a PNG at the editor's own sizes: post 1080 x 1350, Story 1080 x 1920.
//
//   npm run build:android      (once: the export in out/ carries the fonts)
//   node docs/brand/kit/editor/draw.mjs docs/brand/kit/editor/weeks/2026-12-16.mjs <out dir> [slug,slug]
//
// The editor is drawn from a copy of lib/share with four changes for the posts alone, each refused loudly if the app's
// code moves under it:
//   1. a no-break space survives, so a name ("Leo VI") is never broken across lines;
//   2. the Page sets no large first letter (his word, 2026-12-15: "we dont need a first capitalization on every screen"),
//      and its words may run to six lines without one;
//   3. the picture look takes a picture of the posts' own (BLEED), as the sheet takes a reader's photo;
//   4. (at run time) the reading serif is pointed at the sans, so every word is DM Sans, his rule for every design.
// Exits 1 when a picture is enlarged past the editor's own limit (MAX_ENLARGE, 1.15) or a slide's picture is not drawn.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const { build } = await import(pathToFileURL(path.join(ROOT, "node_modules/rolldown/dist/index.mjs")).href);
const { NATIVE_UA, go, serveLikeTheShell } = await import(pathToFileURL(path.join(ROOT, "scripts/lib/shell-server.mjs")).href);
const { jobsOf } = await import(pathToFileURL(path.join(HERE, "designs.mjs")).href);

const [weekFile, outArg, onlyArg] = process.argv.slice(2);
if (!weekFile || !outArg) throw new Error("usage: node draw.mjs <week file> <out dir> [slug,slug]");
const { WEEK } = await import(pathToFileURL(path.resolve(weekFile)).href);
const jobs = jobsOf(WEEK, onlyArg ? onlyArg.split(",") : null);
const outDir = path.resolve(outArg);
if (!fs.existsSync(path.join(ROOT, "out", "index.html"))) throw new Error("no native export in out/: run npm run build:android first");

// The editor, copied and changed for the posts.
const work = fs.mkdtempSync(path.join(os.tmpdir(), "posts-editor-"));
fs.mkdirSync(path.join(work, "share"));
for (const f of ["drawVerseCard.ts", "verseCard.ts", "largePictures.ts", "largePictures.generated.ts"]) {
  fs.copyFileSync(path.join(ROOT, "lib/share", f), path.join(work, "share", f));
}
const patch = (file, from, to, times) => {
  const p = path.join(work, "share", file);
  const s = fs.readFileSync(p, "utf8");
  const n = s.split(from).length - 1;
  if (n !== times) throw new Error(`${file}: expected ${times} of ${JSON.stringify(from)}, found ${n}; the editor has changed, look again`);
  fs.writeFileSync(p, s.split(from).join(to));
};
patch("verseCard.ts", 'text.replace(/\\s+/g, " ")', 'text.replace(/[ \\t\\n\\r\\f\\v]+/g, " ")', 5);
patch("verseCard.ts", "if (/\\p{L}/u.test(first)) {", "if (false && /\\p{L}/u.test(first)) {", 1);
patch("verseCard.ts", "if (lines.length > 2 || lines.length * lineHeight > maxHeight", "if (lines.length > 6 || lines.length * lineHeight > maxHeight", 1);
// Set for a phone's feed (his word, 2026-12-15: "optimize all of them"). A post is seen at about a third of its size, so
// the small lines the editor sets for a shared picture (a source, a byline, a running head) are set larger, to read there.
patch("verseCard.ts", "export const REFERENCE = { size: k(11), tracking: 0.16, min: 24,", "export const REFERENCE = { size: k(13), tracking: 0.14, min: 28,", 1);
patch("verseCard.ts", "  const hs = W * 0.0195;", "  const hs = W * 0.024;", 1); // the Portrait's head
patch("verseCard.ts", "  const bs = W * 0.0195;", "  const bs = W * 0.027;", 1); // the Portrait's byline
patch("verseCard.ts", "  const ss = W * 0.0158;", "  const ss = W * 0.024;", 2); // the Portrait's and the Seal's source
patch("verseCard.ts", "  const bs = W * 0.0205;", "  const bs = W * 0.027;", 1); // the Seal's byline
patch("verseCard.ts", "  const hs = W * 0.0165;", "  const hs = W * 0.022;", 1); // the Page's running head
patch("verseCard.ts", "  const ns = W * 0.031;\n  const ss = W * 0.0195;", "  const ns = W * 0.036;\n  const ss = W * 0.027;", 1); // the Page's name and line
// Balanced, not top-heavy: the Page's picture and words stand in the middle of the room below its head, and under a
// picture that stands above them, the words stand in the middle of the room the picture leaves, not on its floor.
patch("verseCard.ts", "  const pTop = top0 + Math.max(0, avail - group) * 0.4;", "  const pTop = top0 + Math.max(0, avail - group) * 0.5;", 1);
patch("verseCard.ts", "  const top = icon\n    ? areaBottom - group\n",
  "  const top = icon\n    ? Math.round(Math.min(areaBottom - group, Math.max(areaTop, (Math.round(height * iconPlace.height) + areaBottom - group) / 2)))\n", 1);
// A picture of the posts' own as the editor's picture look (BLEED), carried in its id as a portrait is.
patch("verseCard.ts", "  const portrait = /^portrait:(0(?:\\.\\d+)?|1):(.+)$/.exec(id);",
  "  const own = /^picture:([\\d.]+):([\\d.]+):(.+)$/.exec(id);\n  if (own) return { id, kind: \"picture\", src: own[3], focus: [Number(own[1]), Number(own[2])] };\n  const portrait = /^portrait:(0(?:\\.\\d+)?|1):(.+)$/.exec(id);", 1);
fs.writeFileSync(path.join(work, "harness.ts"), `
import { renderQuoteCard, renderVerseCard } from "./share/drawVerseCard";
import { QUOTE_STYLE, DEFAULT_STYLE } from "./share/verseCard";
import { SAINTS } from "@/lib/saints/saints";
import { quoteFace } from "@/lib/today/saintFaces";
declare global { interface Window { __ed: unknown } }
window.__ed = { renderQuoteCard, renderVerseCard, QUOTE_STYLE, DEFAULT_STYLE,
  face: (slug: string) => quoteFace(SAINTS.find((s) => s.slug === slug) ?? null, true) };
`);
const bundle = path.join(work, "harness.js");
await build({
  input: path.join(work, "harness.ts"),
  platform: "browser",
  cwd: ROOT,
  resolve: { alias: { "@": ROOT } },
  transform: { define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_SITE_URL": '"https://purifyapp.net"' } },
  output: { file: bundle, format: "iife" },
  logLevel: "silent",
});

const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif" };
const browser = await chromium.launch(fs.existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, colorScheme: "dark", userAgent: NATIVE_UA });
await ctx.addInitScript(() => {
  // Each picture drawn from a file, and how far it is enlarged (the share walk's own measure).
  window.__drawn = [];
  const orig = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
    if (typeof HTMLImageElement !== "undefined" && img instanceof HTMLImageElement) {
      let sw = img.naturalWidth, sh = img.naturalHeight, dw = sw, dh = sh;
      if (a.length === 4) [dw, dh] = [a[2], a[3]];
      else if (a.length === 8) [sw, sh, dw, dh] = [a[2], a[3], a[6], a[7]];
      if (sw > 0 && sh > 0) window.__drawn.push({ src: (img.currentSrc || img.src).replace(/^.*?\/\/[^/]+/, ""), enlarge: Math.max(dw / sw, dh / sh), width: dw, height: dh });
    }
    return orig.call(this, img, ...a);
  };
  try {
    localStorage.setItem("purify:onboarded", "99");
    localStorage.setItem("purify:whatsNewSeen", "99");
    localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
  } catch {}
});
await serveLikeTheShell(ctx, path.join(ROOT, "out"), {});
for (const at of ["https://purifyapp.net/**", "https://purifyapp.onrender.com/**", "https://*.supabase.co/**"]) {
  await ctx.route(at, (route) => {
    const url = new URL(route.request().url());
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const name = decodeURIComponent(url.pathname);
    const file = name.startsWith("/__kit/") ? path.join(HERE, "pictures", name.slice(7)) : path.join(ROOT, "public", name);
    const inside = file.startsWith(path.join(HERE, "pictures")) || file.startsWith(path.join(ROOT, "public"));
    if (url.hostname === "purifyapp.net" && inside && fs.existsSync(file) && fs.statSync(file).isFile()) {
      return route.fulfill({ status: 200, headers: { ...cors, "content-type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream" }, body: fs.readFileSync(file) });
    }
    return route.fulfill({ status: /\.(jpe?g|png|webp|avif)$/.test(url.pathname) ? 404 : 200, headers: cors, contentType: "application/json", body: "[]" });
  });
}
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("pageerror", String(e).slice(0, 300)));
await go(page, "/", { timeout: 60000 });
await page.waitForFunction(() => document.documentElement.dataset.launch === "ready", null, { timeout: 30000 }).catch(() => {});
await page.addScriptTag({ content: "window.process = window.process || { env: { NODE_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'https://purifyapp.net', NEXT_PUBLIC_IS_STATIC_EXPORT: '1' } };" });
await page.addScriptTag({ path: bundle });
await page.waitForFunction(() => Boolean(window.__ed), null, { timeout: 30000 });
// Every word in the app's sans: the editor sets a saying's name in the reading serif, so the serif points at the sans.
await page.evaluate(() => {
  const probe = document.createElement("span");
  probe.style.fontFamily = "var(--font-sans)";
  document.body.appendChild(probe);
  const sans = getComputedStyle(probe).fontFamily;
  probe.remove();
  document.documentElement.style.setProperty("--font-serif", sans);
  document.body.style.setProperty("--font-serif", sans);
});

let faults = 0;
for (const job of jobs) {
  const url = await page.evaluate(async (job) => {
    const ed = window.__ed;
    window.__drawn = [];
    const blob = job.kind === "quote"
      ? await ed.renderQuoteCard(job.words, { ...job.subject, face: job.subject.face === undefined ? ed.face(job.slug) : job.subject.face }, { ...ed.QUOTE_STYLE, ...job.style })
      : await ed.renderVerseCard(job.words, { ...ed.DEFAULT_STYLE, ...job.style });
    if (!blob) return null;
    return await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
  }, job);
  if (!url) { console.log("NOT DRAWN  ", job.name); faults++; continue; }
  const lookSrc = /^(?:portrait:[\d.]+:|picture:[\d.]+:[\d.]+:)(.+)$/.exec(job.style?.look ?? "")?.[1];
  const wanted = job.subject?.face?.src ?? lookSrc ?? (job.subject && job.subject.face === undefined ? "/covers/" : null);
  const drawn = await page.evaluate(() => window.__drawn);
  // The picture asked for, or the larger copy of it the editor fetches instead (lib/share/largePictures.ts).
  let pics = wanted ? drawn.filter((d) => d.src.includes(wanted.replace(/^https:\/\/[^/]+/, ""))) : [];
  if (wanted && !pics.length) pics = drawn.filter((d) => !/cross-mark|flowers|grain|\/share\//.test(d.src));
  const worst = Math.max(0, ...pics.map((d) => d.enlarge));
  // A picture that stands above the words (the icon look) must fill the width it stands in, or the slide is a small
  // picture over an empty field (his word, 2026-12-15, on two such slides: "these are just terribly designed").
  const wide = Math.max(0, ...pics.map((d) => d.width ?? 0));
  // And it stands at least two fifths of the slide's height: a wide painting at the top of a tall Story is a thin strip.
  const tall = Math.max(0, ...pics.map((d) => d.height ?? 0));
  const stands = /-(scene|scene_left)$/.test(job.name);
  fs.mkdirSync(path.dirname(path.join(outDir, job.name + ".png")), { recursive: true });
  fs.writeFileSync(path.join(outDir, job.name + ".png"), Buffer.from(url.split(",")[1], "base64"));
  if (wanted && !pics.length) { console.log("NO PICTURE ", job.name); faults++; }
  else if (worst > 1.15 + 1e-6) { console.log("ENLARGED   ", job.name, worst.toFixed(2)); faults++; }
  else if (stands && wide < 0.8 * 1080) { console.log("TOO SMALL  ", job.name, `${Math.round(wide)} of 1080 wide`); faults++; }
  else if (stands && tall < 0.4 * (job.style.shape === "story" ? 1920 : 1350)) { console.log("TOO SHORT  ", job.name, `${Math.round(tall)} tall`); faults++; }
  else console.log("drawn      ", job.name, pics.length ? `picture at ${worst.toFixed(2)}` : "words");
}
await browser.close();
fs.rmSync(work, { recursive: true, force: true });
console.log(`${jobs.length - faults} of ${jobs.length} slides drawn clean in ${outDir}`);
process.exit(faults ? 1 : 0);
