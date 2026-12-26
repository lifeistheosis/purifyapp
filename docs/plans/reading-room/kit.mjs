// What every drawing of the Reading Room, and of a chapter's end, starts from: the app's own export on a phone or a
// computer, the app's own pieces rendered from their source, and the app's own style compiler for the few classes the
// export does not carry.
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
import { SaintFace } from "@/components/today/SaintFace";
import { Bookmark } from "@/components/ui/icons/Bookmark";
import { Book } from "@/components/ui/icons/Book";
import { Check } from "@/components/ui/icons/Check";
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
import { EVENT_PLACES } from "@/lib/history/places";
import { eventPicture } from "@/lib/history/media";
import { getSaint } from "@/lib/saints/saints";
import { DICTIONARY } from "@/lib/dictionary/terms";
import { COVER_FACES, SAINT_FACES, saintPicture } from "@/lib/today/saintFaces";
import { medallionName } from "@/lib/theology/page";
import { nextChapter } from "@/lib/bible/books";
import { buildRoom } from "@/lib/reading/cards";
import { readingSeason } from "@/lib/reading/seasons";
import * as rows from "@/lib/reading/select";
const ICONS = { Bookmark, Book, Check, ChevronDown, ChevronLeft, ChevronRight, Close, Expand, Headphones, Play, Search, Share, Volume };
export const icon = (name, size = 18, className = "") => { const I = ICONS[name]; return html(<I size={size} className={className} />); };
export const cover = (p) => html(<WorkCover {...p} />);
export const lamp = html(<RopeEndLamp className="" />);
/** A Father's round face, as components/theology/FathersShelf.tsx draws it. */
export const face = (slug) => html(<SaintFace picture={saintPicture(getSaint(slug), false)} zoom={1.4} across={COVER_FACES[slug]?.[0]} className="relative" />);
export { rows, readingSeason, buildRoom, medallionName };
export { outline, eventBySlug, eventPicture, EVENT_PLACES, getSaint, DICTIONARY, SAINT_FACES, nextChapter };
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
const fromSite = (h) => h.replaceAll('src="/', `src="${SITE}/`).replaceAll('srcSet="/', `srcSet="${SITE}/`);
/** A Father's round face, and a cover, each as it stands once its picture has come. */
export const face = (slug) => fromSite(app.face(slug)).replace("<img ", '<img data-arrived="" ');
export const cover = (p) => fromSite(app.cover(p)).replace(/data-cover-picture="waiting"([^>]*?)opacity-0/, 'data-cover-picture="shown"$1opacity-100');
export const icon = app.icon;
/** The finish every end wears: the rope's own cross, with no light behind it. Until docs/plans/chapter-end/finish-2.1.patch
 *  is in the app, its pool is taken off here and finish.css stands in; from then on it is the app's own. */
const POOL = '<div class="rule-complete-pool"></div>', built = !app.lamp.includes(POOL), mark = app.lamp.replace(POOL, "");
if (built && !fs.readFileSync(path.join(ROOT, "app/globals.css"), "utf8").includes("[data-finish-words]")) throw new Error("the rope's end has changed: read docs/plans/chapter-end/finish.css again");
export const FINISH = built ? "/* in the app */" : `${fs.readFileSync(path.join(ROOT, "docs/plans/chapter-end/finish.css"), "utf8")}
.rule-complete-pool{display:none!important}.rule-complete-lamp>svg{animation:none!important}`;
export const finish = (name, line, lang = "") => `<div data-finish data-moment class="flex flex-col items-center text-center">${mark}
  <p role="heading" aria-level="2" data-finish-words ${lang} class="mt-1 text-balance font-sans text-title font-semibold leading-tight tracking-[-0.02em] text-paper">${name}</p>
  <p data-finish-after class="mt-1.5 font-sans text-ui text-paper/60">${line}</p></div>`;
/** The one way on, with no box: its name, its chevron, and one quiet line of its first words in the reader's own face,
 *  which ends at a whole word (each stands in a box of its own, so the line's "…" never cuts one). */
export const wayOn = ({ href, name, line, lang = "en" }) => `<a href="${href}" data-way-on class="tap-press block py-2 text-start">
  <span class="flex items-center justify-between gap-3"><span class="font-sans text-lede font-semibold text-paper">${name}</span>${icon("ChevronRight", 16, "shrink-0 text-paper/55 rtl:-scale-x-100")}</span>
  ${line ? `<span lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}" class="mt-0.5 block truncate font-serif text-body leading-normal text-paper/60">${line.split(" ").map((w, i) => `<span class="inline-block">${i ? "&nbsp;" : ""}${w}</span>`).join("")}</span>` : ""}</a>`;
const words = (l) => json(`lib/i18n/messages/${l}.json`);
/** The app's own words in a language, English where it has none yet. */
export const T = (l) => { const w = words(l), en = words("en"); return (k, r = {}) => { const s = w[k] ?? en[k]; if (s === undefined) throw new Error(`no such words: ${k}`); return Object.entries(r).reduce((x, [a, b]) => x.replaceAll(`{${a}}`, b), s); }; };
/** A title in the app's sans: the app sets h1 to h3 in its serif. */
export const HEAD = "font-sans! font-semibold leading-tight tracking-[-0.02em] text-paper";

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

export async function open(address, { w = 390, h = 844, l = "en", scale = 2, set = {}, ready, day = DAY } = {}) {
  const desk = w >= 1024;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: "dark", locale: l, isMobile: !desk, hasTouch: !desk, userAgent: desk ? DESK : NATIVE_UA });
  await ctx.clock.setFixedTime(day);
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
  // The app's addresses end in a slash, and go() waits for the one it was given.
  await go(page, address.replace(/^([^?#]*[^/?#])(?=$|[?#])/, "$1/"));
  if (ready) await page.waitForSelector(ready, { state: "attached", timeout: 40000 });
  await page.waitForTimeout(1800);
  return { ctx, page, w, h, l, desk };
}

/** Puts a drawing's styles in the page, then runs `draw` there with what it needs. */
export async function put(reader, html, draw, arg) {
  await reader.page.addStyleTag({ content: await stylesFor(typeof html === "string" ? html : Object.values(html).join("")) });
  await reader.page.evaluate(draw, arg === undefined ? html : { html, ...arg });
  // The drawing's own pictures, and those in sight. One far below that was moved as it loaded never says that it came.
  await reader.page.evaluate(() => {
    const drawn = "[data-drawn] img, [data-card] img", near = (i) => { const b = i.getBoundingClientRect(); return b.top < innerHeight * 1.5 && b.bottom > 0; };
    for (const i of document.querySelectorAll(drawn)) i.loading = "eager";
    return Promise.all([...document.images].filter((i) => !i.complete && (i.matches(drawn) || near(i))).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
  });
  const lost = await reader.page.evaluate(() => [...document.querySelectorAll("[data-drawn] img, [data-card] img")].filter((i) => !i.naturalWidth).map((i) => i.src));
  if (lost.length) throw new Error(`a picture in the drawing did not come: ${lost.join(", ")}`);
  await reader.page.waitForTimeout(300);
}
export const shoot = (reader, name, o = {}) => reader.page.screenshot({ path: path.isAbsolute(name) ? name : path.join(HERE, "img", `${name}.jpg`), type: "jpeg", quality: 88, ...o });

export const sharp = require("sharp");
/** Several pictures as one: side by side, or one under another, with a gap between; `per` starts a new line after so many. */
export async function join(parts, to, { across = false, gap = 0, per = across ? parts.length : 1, ground = "#000000", quality = 92 } = {}) {
  const sizes = await Promise.all(parts.map((p) => sharp(p).metadata()));
  const lines = [];
  for (let i = 0; i < parts.length; i += per) lines.push(parts.slice(i, i + per).map((input, j) => ({ input, ...sizes[i + j] })));
  const put = [];
  let y = 0, wide = 0;
  for (const line of lines) {
    let x = 0;
    for (const { input, width } of line) { put.push({ input, left: x, top: y }); x += width + gap; }
    wide = Math.max(wide, x - gap);
    y += Math.max(...line.map((l) => l.height)) + gap;
  }
  await sharp({ create: { width: wide, height: y - gap, channels: 3, background: ground } })
    .composite(put)
    .jpeg({ quality, chromaSubsampling: "4:4:4" }).toFile(to);
}

// ── A finger ───────────────────────────────────────────────────────────────
const settled = async (page) => {
  for (let i = 0, still = 0, last = -1; i < 60 && still < 4; i++) {
    await page.waitForTimeout(80);
    const y = await page.evaluate(() => scrollY);
    still = Math.abs(y - last) < 0.5 ? still + 1 : 0;
    last = y;
  }
};
/**
 * Reads down until the foot of `selector` stands at `y` on the screen: near it by script, then by a finger (a wheel on a
 * computer), so the bars have left as they do for a reader. Never past the page's end, where a pull opens the next page.
 */
export async function readTo({ ctx, page, w, h, desk }, selector, y) {
  const off = () => page.evaluate(([s, to]) => Math.min(document.querySelector(s).getBoundingClientRect().bottom - to, document.documentElement.scrollHeight - innerHeight - scrollY - 16), [selector, y]);
  for (let i = 0; i < 2; i++) {
    const d = await off();
    await page.evaluate((by) => scrollBy({ top: by, behavior: "instant" }), d - 420);
    await page.waitForTimeout(500);
  }
  if (desk) {
    await page.mouse.move(w / 2, h / 2);
    await page.mouse.wheel(0, Math.round(await off()));
    await settled(page);
    // The pointer rests on the ground, so nothing in the picture is lit by it.
    return page.mouse.move(250, h - 60);
  }
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, ty) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: ty === null ? [] : [{ x: Math.round(w / 2), y: ty }] });
  for (const share of [0.8, 1]) {
    const d = (await off()) * share;
    if (Math.abs(d) < 4) continue;
    const from = Math.round(h * 0.75), by = d + Math.sign(d) * 12;
    await touch("touchStart", from);
    for (let i = 1; i <= 30; i++) {
      await touch("touchMove", from - (by * i) / 30);
      await new Promise((r) => setTimeout(r, 16));
    }
    await new Promise((r) => setTimeout(r, 160));
    await touch("touchEnd", null);
    await settled(page);
  }
}

// ── The check ──────────────────────────────────────────────────────────────
/** checkMock on every palette and look, with pixels, and nothing past the screen's side. `make` opens the drawing: words on
 *  a picture are read letter by letter on each palette, so the palettes are shared between a few pages at once. Says what
 *  fails; true when all is well. */
export async function hold(make, selector, name, pages = 3) {
  const share = Math.ceil(EVERY.length / pages);
  const parts = await Promise.all(Array.from({ length: pages }, (_, i) => EVERY.slice(i * share, (i + 1) * share)).map(async (palettes) => {
    const reader = await make();
    // At rest: a palette put on starts a finish's own moment again.
    await reader.page.addStyleTag({ content: "[data-moment] *, [data-moment] { animation: none !important; }" });
    await reader.page.waitForTimeout(300);
    // What moves with the scroll (the room's stage) never ends, and the check would wait three seconds for it on each
    // palette. It is measured as it stands all the same: only the wait leaves it out.
    await reader.page.evaluate(() => { const all = document.getAnimations.bind(document); document.getAnimations = () => all().filter((a) => a.timeline === document.timeline); });
    const said = [];
    for (const at of [selector].flat()) said.push(await checkMock(reader.page, at, { palettes, pixels: true }));
    const wide = await reader.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await reader.ctx.close();
    return { said, wide };
  }));
  return () => {
    // One report for each place: what each share of the palettes found there, put together.
    const good = [selector].flat().map((at, i) => {
      const all = parts.map((p) => p.said[i]);
      return printMockCheck({ ...all[0], failures: all.flatMap((r) => r.failures), unmeasured: [...new Set(all.flatMap((r) => r.unmeasured))], allowed: [...new Set(all.flatMap((r) => r.allowed))] }, `${name}, ${EVERY.length} palettes and looks`);
    }).every(Boolean);
    const wide = Math.max(...parts.map((p) => p.wide));
    if (wide > 0) console.log(`  NO   the page runs ${wide}px past the screen's side`);
    return good && wide <= 0;
  };
}
