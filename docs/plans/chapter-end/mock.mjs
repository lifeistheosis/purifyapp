#!/usr/bin/env node
// The end of a chapter (round 6, item 3, his yes to the direction; drawn first, for his yes). John 1 in the app's own
// export, read down by a finger so the bars have left as they do for a reader. Only the end is new, and it is made of
// pieces the app has: the lit cross of the prayer rope's end (RopeEndLamp, rendered from its source), the raised card
// (.theology-tray), the chevron, and John 2's first verse from data/bible in the reader's own type.
//
//   npm run build:android, then: node docs/plans/chapter-end/mock.mjs [export] [--check] [--only before,after,...]
//   (with --check, --only takes any part of a check's name: Arabic, 412, computer)
//   --at matthew/1 draws another chapter's end, to img/at-<book>-<chapter>-<shot>.jpg
//
// writes img/<shot>.jpg. With --check it holds the drawing to checkMock instead: every palette and look, on a phone in
// English and in Arabic, at 360 and 412 wide, and on a computer.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
const [SLUG, N] = (args.includes("--at") ? args[args.indexOf("--at") + 1] : "john/1").split("/");
const CHAPTER = Number(N);
const OUT = path.resolve(args.find((a, i) => !a.startsWith("--") && !["--only", "--at"].includes(args[i - 1])) ?? path.join(ROOT, "out"));
if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error(`no app export in ${OUT}`);
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { NATIVE_UA, serveLikeTheShell, go } = await import(at("scripts/lib/shell-server.mjs"));
const { EVERY, checkMock, printMockCheck } = await import(at("scripts/mock-check.mjs"));

// ── The app's own pieces, from their source ────────────────────────────────
async function pieces() {
  const { rolldown } = await import(pathToFileURL(require.resolve("rolldown")).href);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "chapter-end-"));
  const entry = path.join(dir, "pieces.tsx");
  fs.writeFileSync(entry, `import { renderToStaticMarkup as html } from "react-dom/server";
import { RopeEndLamp } from "@/components/prayers/RopeEndLamp";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
export { nextChapter } from "@/lib/bible/books";
export const lamp = html(<RopeEndLamp className="" />);
export const chevron = html(<ChevronRight size={18} className="shrink-0 text-paper/55 rtl:-scale-x-100" />);`);
  const bundle = await rolldown({ input: entry, platform: "node", resolve: { alias: { "@": ROOT }, modules: [path.join(ROOT, "node_modules")] }, transform: { jsx: "react-jsx" }, logLevel: "silent" });
  await bundle.write({ file: path.join(dir, "pieces.cjs"), format: "cjs" });
  await bundle.close();
  return require(path.join(dir, "pieces.cjs"));
}
const { lamp, chevron, nextChapter } = await pieces();

// ── The words ──────────────────────────────────────────────────────────────
// "Chapter read" is the one new line, made as the app's "Lesson read" is (prayers.learning.lessonRead); at his yes it
// goes into all 21 languages.
const READ = { en: "Chapter read", ar: "تمت قراءة الأصحاح" };
const words = (l) => JSON.parse(fs.readFileSync(path.join(ROOT, `lib/i18n/messages/${l}.json`), "utf8"));
const verses = (slug, n) => JSON.parse(fs.readFileSync(path.join(ROOT, `data/bible/${slug}/${n}.json`), "utf8")).verses;
const NEXT = nextChapter(SLUG, CHAPTER);
const FIRST = NEXT ? verses(NEXT.slug, NEXT.chapter)[0].text : null;

function end(l, type) {
  const name = (slug, n) => `${words(l)[`bible.books.${slug}`]} ${n}`;
  const finish = `<div data-chapter-finish class="mt-16 flex flex-col items-center text-center">${lamp}
  <p role="heading" aria-level="2" class="mt-3 font-sans text-title font-semibold leading-tight text-paper">${name(SLUG, CHAPTER)}</p>
  <p class="mt-1.5 font-sans text-ui text-paper/60">${READ[l]}</p></div>`;
  // The Bible's last chapter leads nowhere: the finish alone.
  return !NEXT ? finish : `${finish}
<a href="/bible/${NEXT.slug}/${NEXT.chapter}" data-chapter-door class="theology-tray tap-press mt-10 block rounded-[22px] px-5 py-[18px] text-start">
  <span class="flex items-center justify-between gap-3"><span class="font-sans text-caption font-semibold text-paper/60">${name(NEXT.slug, NEXT.chapter)}</span>${chevron}</span>
  <span lang="en" dir="ltr" class="mt-1.5 line-clamp-3 ${type}">${FIRST}</span></a>`;
}

/** The old end leaves (the cards, the row of books, the second John 2 and its empty half screen) and the new one stands there. */
const draw = (html) => {
  const pager = document.querySelector("nav.mt-6.pt-5.border-t").parentElement;
  const box = document.createElement("div");
  box.setAttribute("data-chapter-end", "");
  box.innerHTML = html;
  pager.replaceWith(box);
  document.querySelector("[data-keep-scrolling]")?.remove();
};

// ── A reader, at the chapter ────────────────────────────────────────────────────
const LAST = verses(SLUG, CHAPTER).at(-1).n;
const DESK = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const kept = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(kept) ? { executablePath: kept } : {});

async function open({ w = 390, h = 844, l = "en", desk = false, scale = 2 }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: "dark", locale: l, isMobile: !desk, hasTouch: !desk, userAgent: desk ? DESK : NATIVE_UA });
  await ctx.addInitScript((lang) => {
    for (const [k, v] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:language": lang, "purify.motion.device": "ok", "purify.motion.device.at": String(Date.now()) })) localStorage.setItem(k, v);
  }, l);
  await serveLikeTheShell(ctx, OUT, {});
  // Community answers that no one has talked about the chapter yet: no reader's words are in a drawing.
  await ctx.route("**/api/community/posts**", (r) => r.fulfill({ status: 200, headers: { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify({ posts: [] }) }));
  const page = await ctx.newPage();
  await go(page, `/bible/${SLUG}/${CHAPTER}`);
  await page.waitForSelector(`#v${LAST}`, { state: "attached", timeout: 40000 });
  await page.waitForTimeout(1200);
  return { ctx, page, w, h, desk };
}

const settled = async (page) => {
  for (let i = 0, still = 0, last = -1; i < 60 && still < 4; i++) {
    await page.waitForTimeout(80);
    const y = await page.evaluate(() => scrollY);
    still = Math.abs(y - last) < 0.5 ? still + 1 : 0;
    last = y;
  }
};

/** Read down until the last verse ends at `y` on the screen: near it by script, then by a finger (a wheel on a computer). */
async function readTo({ ctx, page, w, h, desk }, y) {
  // Never past the page's end: a pull there opens the next chapter, as it should.
  const off = () => page.evaluate(([n, to]) => Math.min(document.querySelector(`#v${n}`).getBoundingClientRect().bottom - to, document.documentElement.scrollHeight - innerHeight - scrollY - 16), [LAST, y]);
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

const type = (page) => page.evaluate((n) => document.querySelector(`#v${n}`).closest("article").className, LAST);

// ── The stills, and the check ──────────────────────────────────────────────
const SHOTS = {
  before: { y: 200 },
  after: { y: 200, drawn: true },
  "after-ar": { y: 200, drawn: true, l: "ar" },
  "after-rest": { y: -400, drawn: true },
  "before-1440": { y: 210, w: 1440, h: 900, desk: true },
  "after-1440": { y: 210, w: 1440, h: 900, desk: true, drawn: true },
};
const CHECKS = {
  "a phone, 390, English": {},
  "a phone, 390, Arabic": { l: "ar" },
  "a small phone, 360, Arabic": { w: 360, h: 740, l: "ar" },
  "a large phone, 412, English": { w: 412, h: 915 },
  "a computer, 1440, English": { w: 1440, h: 900, desk: true },
};
let failed = 0;
if (args.includes("--check")) {
  const said = await Promise.all(Object.entries(CHECKS).filter(([k]) => !only || only.some((o) => k.includes(o))).map(async ([name, o]) => {
    const reader = await open({ ...o, scale: 1 });
    await reader.page.evaluate(draw, end(o.l ?? "en", await type(reader.page)));
    await readTo(reader, 200);
    // At rest, as it stands once its light has come: a palette put on starts the pool's own growing again.
    await reader.page.addStyleTag({ content: "[data-chapter-end] .rule-complete-pool, [data-chapter-end] .rule-complete-lamp > svg { animation: none !important; }" });
    await reader.page.waitForTimeout(300);
    const r = await checkMock(reader.page, "[data-chapter-end]", { palettes: EVERY, pixels: true });
    const wide = await reader.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await reader.ctx.close();
    return [name, r, wide];
  }));
  for (const [name, r, wide] of said) {
    if (!printMockCheck(r, `${name}, ${EVERY.length} palettes and looks`)) failed++;
    if (wide > 0) { failed++; console.log(`  NO   the page runs ${wide}px past the screen's side`); }
  }
} else {
  await Promise.all(Object.entries(SHOTS).filter(([k]) => !only || only.includes(k)).map(async ([name, o]) => {
    const reader = await open(o);
    if (o.drawn) await reader.page.evaluate(draw, end(o.l ?? "en", await type(reader.page)));
    await readTo(reader, o.y);
    await reader.page.waitForTimeout(1600);
    const told = await reader.page.evaluate((n) => ({ lastVerseEndsAt: Math.round(document.querySelector(`#v${n}`).getBoundingClientRect().bottom), leftToScroll: Math.round(document.documentElement.scrollHeight - innerHeight - scrollY), barsAway: document.body.hasAttribute("data-reader-away"), lineCut: (() => { const s = document.querySelector("[data-chapter-door] .line-clamp-3"); return s ? s.scrollHeight > s.clientHeight + 1 : null; })() }), LAST);
    console.log(name, JSON.stringify(told));
    await reader.page.screenshot({ path: path.join(HERE, "img", `${args.includes("--at") ? `at-${SLUG}-${CHAPTER}-` : ""}${name}.jpg`), type: "jpeg", quality: 86 });
    await reader.ctx.close();
  }));
}
await browser.close();
if (failed) throw new Error(`${failed} of the checks failed`);
