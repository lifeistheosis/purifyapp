#!/usr/bin/env node
// The end of a chapter, and the finish the prayer rope's end and a rule's end take with it (his words of 2026-12-26: no
// glow, and "the john 2 should look more minimal"). Each is the app's own page, from its export, reached as a reader
// reaches it. Only the finish is new (./finish.css, the stylesheet to be built), and at a chapter's end the way on. The
// first verse is from data/bible.
//
//   npm run build:android, then: node docs/plans/chapter-end/mock.mjs [--check] [--only after,rope-after]
//   (with --check, --only takes any part of a check's name: Arabic, 412, computer, rope, rule)
//
// writes img/<shot>.jpg. With --check it holds each to checkMock instead, on every palette and look.
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { FINISH, ROOT, T, app, browser, finish, hold, json, open, put, readTo, shoot, wayOn } from "../reading-room/kit.mjs";

const IMG = path.join(path.dirname(fileURLToPath(import.meta.url)), "img");
const sharp = createRequire(path.join(ROOT, "package.json"))("sharp");
const args = process.argv.slice(2);
const value = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const only = value("--only")?.split(",");

// ── A chapter's end ────────────────────────────────────────────────────────
// "Chapter read" is the one new line, made as the app's "Lesson read" is (prayers.learning.lessonRead); at his yes it
// goes into all 21 languages.
const READ = { en: "Chapter read", ar: "تمت قراءة الأصحاح" };
const verses = (slug, n) => json(`data/bible/${slug}/${n}.json`).verses;
const chapterEnd = (l, [slug, n]) => {
  const name = (at) => `${T(l)(`bible.books.${at.slug}`)} ${at.chapter}`;
  const next = app.nextChapter(slug, n);
  // The Bible's last chapter leads nowhere: the finish alone.
  return `<div class="mt-14">${finish(name({ slug, chapter: n }), READ[l])}</div>${next ? `<div class="mt-12">${wayOn({ href: `/bible/${next.slug}/${next.chapter}`, name: name(next), line: verses(next.slug, next.chapter)[0].text })}</div>` : ""}`;
};
/** The old end leaves (the cards, the row of books, the second John 2 and its empty half screen) and the new one stands there. */
const drawChapter = (html) => {
  const box = document.createElement("div");
  box.setAttribute("data-drawn", "");
  box.innerHTML = html;
  document.querySelector("nav.mt-6.pt-5.border-t").parentElement.replaceWith(box);
  document.querySelector("[data-keep-scrolling]")?.remove();
};
async function chapter({ drawn, y = 200, at = ["john", 1], ...o }) {
  const last = `#v${verses(...at).at(-1).n}`;
  const reader = await open(`/bible/${at.join("/")}`, { ready: last, ...o });
  if (drawn) {
    await reader.page.addStyleTag({ content: FINISH });
    await put(reader, chapterEnd(reader.l, at), drawChapter);
  }
  await readTo(reader, last, y);
  return reader;
}

// ── The prayer rope's end, and a rule's end: the app's own pages, the finish alone changed ───
async function rope({ drawn, ...o }) {
  const reader = await open("/prayers/prayer-rope", { ready: "[data-prayer-rope]", ...o });
  if (drawn) await reader.page.addStyleTag({ content: FINISH });
  // The whole rope, a knot a tap on the field under the words, each tap waiting for its knot.
  const knot = () => reader.page.evaluate(() => document.querySelector("[data-rope-count] .rope-number").textContent);
  for (let i = 0; i < 60 && (await knot()) !== "33"; i++) {
    const at = await knot();
    await reader.page.touchscreen.tap(reader.w / 2, 150);
    await reader.page.waitForFunction((was) => document.querySelector("[data-rope-count] .rope-number").textContent !== was, at, { timeout: 1500, polling: 16 }).catch(() => {});
  }
  await reader.page.waitForSelector(".rope-end-lamp", { timeout: 5000 });
  return reader;
}
async function rule({ drawn, ...o }) {
  const reader = await open("/prayers/evening", { ready: "[data-prayer-reader] [data-step]", ...o });
  if (drawn) await reader.page.addStyleTag({ content: FINISH });
  for (let i = 0; i < 80 && !(await reader.page.$("[data-rule-complete-words]")); i++) {
    await reader.page.evaluate(() => scrollBy({ top: 420, behavior: "instant" }));
    await reader.page.waitForTimeout(90);
  }
  await readTo(reader, "[data-rule-end]", Math.round(reader.h * 0.62));
  return reader;
}

// ── The stills, and the check ──────────────────────────────────────────────
const COMPUTER = { w: 1440, h: 900 };
const SHOTS = {
  before: () => chapter({}),
  after: () => chapter({ drawn: true }),
  "after-ar": () => chapter({ drawn: true, l: "ar" }),
  "after-rest": () => chapter({ drawn: true, y: -400 }),
  "before-1440": () => chapter({ y: 210, ...COMPUTER }),
  "after-1440": () => chapter({ drawn: true, y: 210, ...COMPUTER }),
  "rope-before": () => rope({}),
  "rope-after": () => rope({ drawn: true }),
  "rule-before": () => rule({}),
  "rule-after": () => rule({ drawn: true }),
};
const CHECKS = {
  "a chapter, a phone at 390, English": () => chapter({ drawn: true, scale: 1 }),
  "a chapter, a phone at 390, Arabic": () => chapter({ drawn: true, scale: 1, l: "ar" }),
  "a chapter, a small phone at 360, Arabic": () => chapter({ drawn: true, scale: 1, l: "ar", w: 360, h: 740 }),
  "a chapter, a large phone at 412, English": () => chapter({ drawn: true, scale: 1, w: 412, h: 915 }),
  "a chapter, a computer at 1440, English": () => chapter({ drawn: true, scale: 1, ...COMPUTER }),
  "the rope, a phone at 390, English": () => rope({ drawn: true, scale: 1 }),
  "the rope, a small phone at 360, Arabic": () => rope({ drawn: true, scale: 1, l: "ar", w: 360, h: 740 }),
  "a rule, a phone at 390, English": () => rule({ drawn: true, scale: 1 }),
  "a rule, a small phone at 360, Arabic": () => rule({ drawn: true, scale: 1, l: "ar", w: 360, h: 740 }),
};
const WHERE = (name) => (name.startsWith("the rope") ? ".rope-end-lamp" : name.startsWith("a rule") ? "[data-rule-end]" : "[data-drawn]");

/** The finish as it comes, one picture: the same place at five moments, each held still. */
async function moment() {
  const reader = await chapter({ drawn: true });
  const clip = await reader.page.evaluate(() => { const r = document.querySelector("[data-finish]").getBoundingClientRect(); return { x: 75, y: r.top - 12, width: 240, height: r.height + 28 }; });
  const frames = [];
  for (const t of [120, 330, 580, 800, 1400]) {
    // Begun again for each, then stopped at its moment.
    await reader.page.evaluate((ms) => {
      const f = document.querySelector("[data-finish]"), again = f.cloneNode(true);
      f.replaceWith(again);
      for (const a of again.getAnimations({ subtree: true })) { a.pause(); a.currentTime = ms; }
    }, t);
    frames.push(await reader.page.screenshot({ clip }));
  }
  await reader.ctx.close();
  await sheet(frames, path.join(IMG, "moment.jpg"), { across: true });
}
/** Several pictures as one: side by side, or one under another with a dark line between. */
async function sheet(parts, to, { across = false, gap = 0 } = {}) {
  const sizes = await Promise.all(parts.map((p) => sharp(p).metadata()));
  const at = (i, k) => sizes.slice(0, i).reduce((n, m) => n + m[k] + gap, 0);
  await sharp({ create: { width: across ? at(parts.length, "width") - gap : sizes[0].width, height: across ? sizes[0].height : at(parts.length, "height") - gap, channels: 3, background: "#000000" } })
    .composite(parts.map((input, i) => ({ input, left: across ? at(i, "width") : 0, top: across ? 0 : at(i, "height") })))
    .jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toFile(to);
}
/** Three harder ends side by side: the next book, a long name, and the Bible's last chapter. */
async function others() {
  const parts = await Promise.all([["luke", 24], ["1-thessalonians", 5], ["revelation", 22]].map(async (at) => {
    const reader = await chapter({ drawn: true, at, y: 120 });
    await reader.page.waitForTimeout(1800);
    const shot = await reader.page.screenshot({ clip: { x: 0, y: 40, width: 390, height: 520 } });
    await reader.ctx.close();
    return shot;
  }));
  await sheet(parts, path.join(IMG, "other-chapters.jpg"), { across: true, gap: 24 });
}
/** What he sees on his page: a chapter's end, and under it the prayer rope's, each at its own size, 780 by 1688 in all. */
async function both(side) {
  const cut = (file, top) => sharp(path.join(IMG, file)).extract({ left: 0, top: top * 2, width: 780, height: 836 }).toBuffer();
  await sheet([await cut(`${side}.jpg`, 143), await cut(`rope-${side}.jpg`, 64)], path.join(IMG, `both-${side}.jpg`), { gap: 16 });
}

const wanted = (o) => Object.entries(o).filter(([k]) => !only || (args.includes("--check") ? only.some((x) => k.includes(x)) : only.includes(k)));
const t0 = Date.now();
if (args.includes("--check")) {
  const said = await Promise.all(wanted(CHECKS).map(async ([name, make]) => hold(await make(), WHERE(name), name)));
  if (!said.map((say) => say()).every(Boolean)) process.exitCode = 1;
} else {
  await Promise.all([
    ...wanted(SHOTS).map(async ([name, make]) => {
      const reader = await make();
      await reader.page.waitForTimeout(1800);
      await shoot(reader, path.join(IMG, `${name}.jpg`));
      await reader.ctx.close();
      console.log(name);
    }),
    !only || only.includes("moment") ? moment() : null,
    !only || only.includes("others") ? others() : null,
  ]);
  for (const side of ["before", "after"]) if (!only || only.includes(`both-${side}`)) await both(side);
}
await browser.close();
console.log(`${Math.round((Date.now() - t0) / 1000)} seconds`);
