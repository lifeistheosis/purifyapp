// What every drawing of the Reading Room starts from: the app's own export on a phone or a computer, the app's own
// pieces rendered from their source, and the app's own style compiler for the few classes the export does not carry.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "../../..");
export const OUT = path.join(ROOT, "out");
if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error("no app export in out/: npm run build:android first");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { NATIVE_UA, serveLikeTheShell, go } = await import(at("scripts/lib/shell-server.mjs"));
export { go };
export const { EVERY, checkMock, printMockCheck } = await import(at("scripts/mock-check.mjs"));
export const json = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

// ── The app's own pieces ───────────────────────────────────────────────────
const ENTRY = `import { renderToStaticMarkup as html } from "react-dom/server";
import { WorkCover } from "@/components/covers/WorkCover";
import { RopeEndLamp } from "@/components/prayers/RopeEndLamp";
import { Bookmark } from "@/components/ui/icons/Bookmark";
import { Book } from "@/components/ui/icons/Book";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Close } from "@/components/ui/icons/Close";
import { Expand } from "@/components/ui/icons/Expand";
import { Headphones } from "@/components/ui/icons/Headphones";
import { Play } from "@/components/ui/icons/Play";
import { Search } from "@/components/ui/icons/Search";
import { Share } from "@/components/ui/icons/Share";
import { Volume } from "@/components/ui/icons/Volume";
import outline from "@/data/maps/church-history.json";
import { projectorFor } from "@/lib/councils/map";
import { eventBySlug } from "@/lib/history/events";
import { eventPicture } from "@/lib/history/media";
import { getSaint } from "@/lib/saints/saints";
import { DICTIONARY } from "@/lib/dictionary/terms";
import { SAINT_FACES } from "@/lib/today/saintFaces";
import { nextChapter } from "@/lib/bible/books";
import { buildRoom } from "@/lib/reading/cards";
import { readingSeason } from "@/lib/reading/seasons";
import * as rows from "@/lib/reading/select";
const ICONS = { Bookmark, Book, ChevronDown, ChevronLeft, ChevronRight, Close, Expand, Headphones, Play, Search, Share, Volume };
export const icon = (name, size = 18, className = "") => { const I = ICONS[name]; return html(<I size={size} className={className} />); };
export const cover = (p) => html(<WorkCover {...p} />);
export const lamp = html(<RopeEndLamp className="" />);
export { rows, readingSeason, buildRoom };
export { outline, eventBySlug, eventPicture, getSaint, DICTIONARY, SAINT_FACES, nextChapter };
export const project = projectorFor(outline);`;

async function pieces() {
  const { rolldown } = await import(pathToFileURL(require.resolve("rolldown")).href);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "reading-room-"));
  const entry = path.join(dir, "pieces.tsx");
  const nothing = path.join(dir, "nothing.ts");
  fs.writeFileSync(entry, ENTRY);
  fs.writeFileSync(nothing, "export {};");
  const bundle = await rolldown({ input: entry, platform: "node", resolve: { alias: { "@": ROOT, "server-only": nothing }, modules: [path.join(ROOT, "node_modules")] }, transform: { jsx: "react-jsx" }, logLevel: "silent" });
  await bundle.write({ file: path.join(dir, "pieces.cjs"), format: "cjs" });
  await bundle.close();
  return require(path.join(dir, "pieces.cjs"));
}
// The pieces name the site when they load; without this line they take its older address, which is not answered below.
process.env.NEXT_PUBLIC_SITE_URL ??= "https://purifyapp.net";
export const app = await pieces();
/** The website's own pictures, which the apps ask it for: answered from public/ (open, below). */
export const SITE = "https://purifyapp.net";
/** A cover as it stands once its picture has come. */
export const cover = (p) => app.cover(p).replaceAll('src="/', `src="${SITE}/`).replaceAll('srcSet="/', `srcSet="${SITE}/`).replace(/data-cover-picture="waiting"([^>]*?)opacity-0/, 'data-cover-picture="shown"$1opacity-100');
export const icon = app.icon;
export const words = (l) => json(`lib/i18n/messages/${l}.json`);

// ── The classes a drawing adds ─────────────────────────────────────────────
// Tailwind writes only what the app uses. What a drawing uses and the export does not carry is written by the app's own
// compiler from the app's own tokens, beside what is there, so nothing that stands is written twice.
const { compile } = await import(pathToFileURL(require.resolve("@tailwindcss/node")).href);
const postcss = require("postcss");
const SHEETS = (function css(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? css(path.join(dir, e.name)) : e.name.endsWith(".css") ? [fs.readFileSync(path.join(dir, e.name), "utf8")] : []));
})(path.join(OUT, "_next/static")).join("\n");
const GLOBALS = fs.readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
export async function stylesFor(html) {
  const classes = [...new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].replaceAll("&amp;", "&").split(/\s+/)).filter(Boolean))];
  const made = postcss.parse((await compile(GLOBALS, { base: path.join(ROOT, "app"), onDependency() {} })).build(classes));
  const rules = [], vars = [];
  let first = true;
  made.walkAtRules("layer", (layer) => {
    if (!layer.nodes) return;
    if (layer.params === "theme") layer.walkDecls(/^--/, (d) => { if (!SHEETS.includes(`${d.prop}:`)) vars.push(`${d.prop}:${d.value}`); });
    if (layer.params !== "utilities" || !first) return;
    first = false;
    layer.each((r) => { if (r.type === "rule" && !SHEETS.includes(r.selector)) rules.push(r.toString()); });
  });
  return `${vars.length ? `:root{${vars.join(";")}}` : ""}@layer utilities{${rules.join("\n")}}`;
}

// ── A reader ───────────────────────────────────────────────────────────────
const DESK = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const TYPE = { ".avif": "image/avif", ".jpg": "image/jpeg", ".webp": "image/webp", ".png": "image/png", ".json": "application/json", ".mp3": "audio/mpeg" };
const kept = "/opt/pw-browsers/chromium";
export const browser = await chromium.launch(fs.existsSync(kept) ? { executablePath: kept } : {});
/** The day every picture is taken on, so a second run draws the same one. */
export const DAY = new Date("2026-12-26T09:41:00");

export async function open(address, { w = 390, h = 844, l = "en", scale = 2, set = {}, ready } = {}) {
  const desk = w >= 1024;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: "dark", locale: l, isMobile: !desk, hasTouch: !desk, userAgent: desk ? DESK : NATIVE_UA });
  await ctx.clock.setFixedTime(DAY);
  await ctx.addInitScript((v) => { for (const [k, x] of Object.entries(v)) localStorage.setItem(k, x); }, { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:language": l, "purify.motion.device": "ok", "purify.motion.device.at": String(Date.now()), ...set });
  await serveLikeTheShell(ctx, OUT, {});
  // No reader's words are in a drawing: Community answers that no one has written.
  await ctx.route("**/api/community/posts**", (r) => r.fulfill({ status: 200, headers: { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify({ posts: [] }) }));
  await ctx.route(/https:\/\/purifyapp\.net\/(covers|history|audio|shop|saints)\/.*/, (r) => {
    const f = path.join(ROOT, "public", decodeURIComponent(new URL(r.request().url()).pathname));
    if (!fs.existsSync(f) || !TYPE[path.extname(f)]) return r.fulfill({ status: 404, headers: { "access-control-allow-origin": "*" }, body: "" });
    return r.fulfill({ status: 200, headers: { "content-type": TYPE[path.extname(f)], "access-control-allow-origin": "*" }, body: fs.readFileSync(f) });
  });
  const page = await ctx.newPage();
  await go(page, address);
  if (ready) await page.waitForSelector(ready, { state: "attached", timeout: 40000 });
  await page.waitForTimeout(1800);
  return { ctx, page, w, h, l, desk };
}

/** Puts a drawing's styles in the page, then runs `draw` there with what it needs. */
export async function put(reader, html, draw, arg) {
  await reader.page.addStyleTag({ content: await stylesFor(typeof html === "string" ? html : Object.values(html).join("")) });
  await reader.page.evaluate(draw, arg === undefined ? html : { html, ...arg });
  await reader.page.evaluate(() => Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; }))));
  const lost = await reader.page.evaluate(() => [...document.querySelectorAll("[data-drawn] img, [data-card] img")].filter((i) => !i.naturalWidth).map((i) => i.src));
  if (lost.length) throw new Error(`a picture in the drawing did not come: ${lost.join(", ")}`);
  await reader.page.waitForTimeout(300);
}
export const shoot = (reader, name, o = {}) => reader.page.screenshot({ path: path.join(HERE, "img", `${name}.jpg`), type: "jpeg", quality: 88, ...o });
