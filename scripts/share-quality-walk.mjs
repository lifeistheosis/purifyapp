// Every picture a reader can share, made the way the app makes it, and held to one rule: no picture drawn
// into it is enlarged past SHARE_MAX (1.15 unless set), so nothing in a shared photo is soft. His word,
// 2026-12-06, on pictures that looked ~720p: "make the fix and ensure every single option and whole system
// pumps out high quality photos to share."
//
// The renderer itself (lib/share/drawVerseCard.ts) is bundled (scripts/lib/share-harness.ts) and run inside
// the export's own page, so the fonts are the app's. The website's pictures (a Father's portrait under
// /covers/, a council's under /history/) are served from public/ as the website serves them. Every verse
// look in every shape (the reader's own photo as a phone's camera takes it, and each Father's portrait as the
// look), and every quote: each face a quote can stand beside, in each layout and shape, every look on one face,
// and each council. Where the website keeps a larger copy (lib/share/largePictures.ts), the walk is served it
// from public/ as the website would serve it, so it measures what a reader gets.
//
//   npm run build:android && node scripts/share-quality-walk.mjs [--only verse|quote|council] [--json out.json]
//
// Exits 1 when any picture is enlarged past the limit, or a picture comes out under 1080 wide.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright";
import { build } from "rolldown";
import { NATIVE_UA, go, serveLikeTheShell } from "./lib/shell-server.mjs";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "out");
const MAX = Number(process.env.SHARE_MAX ?? "1.15");
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;
const jsonOut = process.argv.includes("--json") ? process.argv[process.argv.indexOf("--json") + 1] : null;
// --save <dir>: each group's hardest picture (the one that asks most of its picture), as a PNG to look at.
const saveDir = process.argv.includes("--save") ? path.resolve(process.argv[process.argv.indexOf("--save") + 1]) : null;
if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error("no native export in out/: run npm run build:android first");

const bundle = path.join(os.tmpdir(), `share-harness-${process.pid}.js`);
await build({
  input: path.join(ROOT, "scripts/lib/share-harness.ts"),
  platform: "browser",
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
  try {
    localStorage.setItem("purify:onboarded", "99");
    localStorage.setItem("purify:whatsNewSeen", "99");
    localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
  } catch {}
  // Each picture drawn from a file or a photo: how far it is enlarged (pixels drawn over pixels read).
  window.__drawn = [];
  const orig = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
    const isFile = typeof HTMLImageElement !== "undefined" && img instanceof HTMLImageElement;
    const isPhoto = typeof ImageBitmap !== "undefined" && img instanceof ImageBitmap;
    if (isFile || isPhoto) {
      const nw = isFile ? img.naturalWidth : img.width;
      const nh = isFile ? img.naturalHeight : img.height;
      let sw = nw, sh = nh, dw = nw, dh = nh;
      if (a.length === 4) [dw, dh] = [a[2], a[3]];
      else if (a.length === 8) [sw, sh, dw, dh] = [a[2], a[3], a[6], a[7]];
      if (sw > 0 && sh > 0) window.__drawn.push({ src: isFile ? (img.currentSrc || img.src).replace(/^.*?\/\/[^/]+/, "") : "photo", natural: `${nw}x${nh}`, enlarge: Math.max(dw / sw, dh / sh) });
    }
    return orig.call(this, img, ...a);
  };
});
await serveLikeTheShell(ctx, OUT, {});
// The website: its streamed pictures from public/, as it serves them; everything else answers empty.
for (const at of ["https://purifyapp.net/**", "https://purifyapp.onrender.com/**", "https://*.supabase.co/**"]) {
  await ctx.route(at, (route) => {
    const url = new URL(route.request().url());
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const file = path.join(ROOT, "public", decodeURIComponent(url.pathname));
    if (url.hostname === "purifyapp.net" && file.startsWith(path.join(ROOT, "public")) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      return route.fulfill({ status: 200, headers: { ...cors, "content-type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream" }, body: fs.readFileSync(file) });
    }
    return route.fulfill({ status: url.pathname.match(/\.(jpe?g|png|webp|avif)$/) ? 404 : 200, headers: cors, contentType: "application/json", body: "[]" });
  });
}
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("pageerror", String(e).slice(0, 300)));
await go(page, "/", { timeout: 60000 });
await page.waitForFunction(() => document.documentElement.dataset.launch === "ready", null, { timeout: 30000 }).catch(() => {});
// The few settings a module reads from the build's environment, as the export's build had them.
await page.addScriptTag({ content: "window.process = window.process || { env: { NODE_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'https://purifyapp.net', NEXT_PUBLIC_IS_STATIC_EXPORT: '1' } };" });
await page.addScriptTag({ path: bundle });
await page.waitForFunction(() => Boolean(window.__share), null, { timeout: 30000 });

const results = await page.evaluate(async ({ only, save }) => {
  const S = window.__share;
  const words = { text: "Beloved, let us love one another: for love is of God; and every one that loveth is born of God, and knoweth God.", reference: "1 John 4:7" };
  const rows = [];
  const canvas = document.createElement("canvas");
  async function measure(group, name, make) {
    window.__drawn = [];
    let ok = false;
    try {
      ok = await make();
    } catch (e) {
      rows.push({ group, name, error: String(e).slice(0, 200) });
      return;
    }
    const worst = window.__drawn.reduce((w, d) => (d.enlarge > (w?.enlarge ?? 0) ? d : w), null);
    // The picture's need: how far its picture would have been enlarged to fill its place (the planner's ask).
    rows.push({ group, name, drawn: ok, width: canvas.width, height: canvas.height, worst, png: save && ok && save.includes(name) ? canvas.toDataURL("image/png") : undefined });
  }
  // The reader's own photo, as a phone's camera takes it.
  const cam = document.createElement("canvas");
  cam.width = 4032;
  cam.height = 3024;
  const g = cam.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 4032, 3024);
  grad.addColorStop(0, "#335");
  grad.addColorStop(1, "#c96");
  g.fillStyle = grad;
  g.fillRect(0, 0, 4032, 3024);
  const bitmap = await createImageBitmap(cam);
  const photo = { source: bitmap, width: bitmap.width, height: bitmap.height };
  if (!only || only === "verse") {
    for (const look of [...S.LOOKS, S.YOURS]) {
      for (const shape of S.SHAPE_ORDER) {
        await measure("verse", `${look.id} / ${shape}`, async () => {
          const prepared = await S.preparePicture(words, { ...S.DEFAULT_STYLE, look: look.id, shape }, { photo: look.id === S.YOURS.id ? photo : null });
          return Boolean(prepared && S.paintPrepared(canvas, prepared, 1));
        });
      }
    }
    // A Father's portrait as the look, from the Fathers' deck on a doctrine's page.
    for (const p of S.portraits) {
      for (const shape of S.SHAPE_ORDER) {
        await measure("verse father", `${p.slug} / ${shape}`, async () => {
          const prepared = await S.preparePicture(words, { ...S.DEFAULT_STYLE, look: p.look.id, shape });
          return Boolean(prepared && S.paintPrepared(canvas, prepared, 1));
        });
      }
    }
  }
  const quote = async (group, name, face, style) =>
    measure(group, name, async () => {
      const subject = { name, ring: `${name} · †407`, head: "Golden-Mouth", byline: "Archbishop of Constantinople", source: "Homily on the Gospel of John", face };
      const prepared = await S.prepareQuote(words, subject, { ...S.QUOTE_STYLE, ...style });
      return Boolean(prepared && S.paintPreparedQuote(canvas, prepared, 1));
    });
  if (!only || only === "quote") {
    // Every look on one face, in every layout and shape.
    const one = S.faces.find((f) => f.kind === "cover") ?? S.faces[0];
    for (const look of S.QUOTE_LOOKS) for (const layout of S.LAYOUT_ORDER) for (const shape of S.SHAPE_ORDER) await quote("quote look", `${look.id} / ${layout} / ${shape}`, one.face, { look: look.id, layout, shape });
    // Every face in every layout and shape.
    for (const f of S.faces) for (const layout of S.LAYOUT_ORDER) for (const shape of S.SHAPE_ORDER) await quote(`quote ${f.kind}`, `${f.slug} / ${layout} / ${shape}`, f.face, { layout, shape });
  }
  if (!only || only === "council") {
    for (const c of S.councils) for (const layout of S.LAYOUT_ORDER) for (const shape of S.SHAPE_ORDER) await quote("council", `${c.slug} / ${layout} / ${shape}`, c.face, { layout, shape });
  }
  return { rows, faces: S.faces.length, covers: S.faces.filter((f) => f.kind === "cover").length, icons: S.faces.filter((f) => f.kind === "icon").length, councils: S.councils.length };
}, { only, save: saveDir ? (process.env.SHARE_SAVE ?? "").split(",").filter(Boolean) : null });
await browser.close();
fs.rmSync(bundle, { force: true });

const bad = results.rows.filter((r) => r.error || (r.drawn && ((r.worst && r.worst.enlarge > MAX) || r.width < 1080)));
const groups = [...new Set(results.rows.map((r) => r.group))];
console.log(`faces: ${results.covers} covers, ${results.icons} icons; ${results.councils} councils; ${results.rows.length} pictures made; limit ${MAX}x`);
for (const group of groups) {
  const rows = results.rows.filter((r) => r.group === group && r.drawn);
  const worst = rows.reduce((w, r) => ((r.worst?.enlarge ?? 0) > (w?.worst?.enlarge ?? 0) ? r : w), null);
  const over = rows.filter((r) => (r.worst?.enlarge ?? 0) > MAX).length;
  console.log(`${over ? "NO  " : "ok  "} ${group.padEnd(12)} ${String(rows.length).padStart(4)} made, ${String(over).padStart(4)} over; worst ${worst?.worst ? `${worst.worst.enlarge.toFixed(2)}x (${worst.name}, ${worst.worst.src} ${worst.worst.natural})` : "nothing enlarged"}`);
}
for (const r of results.rows.filter((r) => r.error)) console.log(`ERR  ${r.group} ${r.name}: ${r.error}`);
if (saveDir) {
  fs.mkdirSync(saveDir, { recursive: true });
  for (const r of results.rows.filter((r) => r.png)) {
    fs.writeFileSync(path.join(saveDir, `${r.name.replace(/[^a-z0-9]+/gi, "-")}.png`), Buffer.from(r.png.split(",")[1], "base64"));
    delete r.png;
  }
}
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(results, null, 1));
console.log(bad.length ? `\n${bad.length} picture(s) carry something enlarged past ${MAX}x, or come out under 1080 wide` : `\nno picture draws anything past ${MAX}x`);
process.exit(bad.length ? 1 : 0);
