// Walks the native export the way the apps run it. Run after
// scripts/native-build.mjs and before out/ is removed:
//   node scripts/export-walk.mjs [out dir] [--sections 33,37-42] [--from 39]
//
// With no choice it walks every section. --sections (or WALK_SECTIONS, the
// same list) walks the sections named, and --from N walks N and every section
// after it; both may be given. Section 11 counts the documents opened by the
// sections walked before it, so it means most in a whole walk.
//
// The bundle is answered the way the phones' shells answer it
// (scripts/lib/shell-server.mjs): any address without a file extension gets
// the front door's document, a file is a file, and nothing outside the bundle
// answers at all, so this is also the app with no network. Every screen is
// reached the app's way: a cold start at the front door, then the router. No
// server is started. It exits 1 if a check fails. Screenshots go to
// .release-logs/walk/.
//
// Until 1.5.2 this served out/ like a web host and opened each page's own
// index.html, which no phone has ever done. The phone contexts carry the
// shell's user agent now, so what is walked is the app's screen and not the
// website's drawn at a phone's width.
//
// Add a check here when a page learns to fetch something it used to carry
// (AGENTS.md, "A page carries what it shows").
import fs from "node:fs";
import path from "node:path";

import { chromium } from "playwright";

import { dearSelectors } from "./lib/dear-selectors.mjs";
import { blankPrepaint } from "./lib/prepaint-words.mjs";
import { IPAD_UA, NATIVE_UA, ORIGIN, go, inBundle, payloadBytes, serveLikeTheShell } from "./lib/shell-server.mjs";
import { englishOutOfPlace } from "./rtl-walk.mjs";
import { LONG_HEADING_LANGUAGES, LONG_HEADING_PAGES } from "../lib/ui/longHeadings.ts";

const argv = process.argv.slice(2);
/** The value after a flag, taken out of the arguments so the out dir is what is left. */
const option = (name) => {
  const i = argv.indexOf(name);
  if (i < 0) return undefined;
  const value = argv[i + 1];
  if (value === undefined || value.startsWith("--")) throw new Error(`${name} needs a value`);
  argv.splice(i, 2);
  return value;
};
const sectionList = option("--sections") ?? process.env.WALK_SECTIONS ?? "";
const fromSection = option("--from");
if (fromSection !== undefined && !/^\d+$/.test(fromSection)) throw new Error(`--from takes a section number, not "${fromSection}"`);
const picked = new Set();
for (const part of sectionList.split(",").map((s) => s.trim()).filter(Boolean)) {
  const m = /^(\d+)(?:-(\d+))?$/.exec(part);
  if (!m) throw new Error(`--sections takes numbers and ranges such as 33,37-42, not "${part}"`);
  for (let n = Number(m[1]); n <= Number(m[2] ?? m[1]); n++) picked.add(n);
}
const everySection = picked.size === 0 && fromSection === undefined;
const chosen = (n) => everySection || picked.has(n) || (fromSection !== undefined && n >= Number(fromSection));

const OUT = path.resolve(argv[0] ?? "out");
/** A test build, which alone carries what waits for his priest (lib/build/testBuild.ts): the pages of Start here's questions. */
const TEST_EXPORT = ["html", "txt"].some((kind) => fs.existsSync(path.join(OUT, `start/what-is-the-orthodox-church/index.${kind}`)));
const SHOTS = path.resolve(".release-logs/walk");
fs.mkdirSync(SHOTS, { recursive: true });

// A machine whose browser is not the one this Playwright downloads (a cloud
// session's /opt/pw-browsers/chromium) names it in PW_CHROMIUM.
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
/** Every document any context asked for, and any page's own .html: section 11 reads them. */
const everyDocument = [];
const everyPageFile = [];
async function open({ width, height, phone, scale = phone ? 2 : 1, set = {}, locale, userAgent = NATIVE_UA }) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: "dark", ...(locale ? { locale } : {}), ...(phone ? { isMobile: true, hasTouch: true, userAgent } : {}) });
  await ctx.addInitScript((values) => { for (const [k, v] of Object.entries(values)) window.localStorage.setItem(k, v); }, { "purify:onboarded": "99", "purify:whatsNewSeen": "99", ...set });
  // What scrolls: the prayer's own screen while one stands, and otherwise the page.
  await ctx.addInitScript(() => { window.__room = () => document.querySelector("[data-prayer-screen][data-open] [data-prayer-screen-body]") ?? document.documentElement; });
  const log = await serveLikeTheShell(ctx, OUT, { documents: everyDocument, pageFiles: everyPageFile });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  return { ctx, page, asked: log.asked, missing: log.missing, errors };
}
const data = (asked) => asked.filter((p) => p.startsWith("/bible-data/"));
const say = (label, value) => console.log(`${label}: ${value}`);
let failed = 0;
const must = (ok, text) => { if (!ok) failed++; console.log(`${ok ? "  ok  " : "  NO  "}${text}`); };
const firstLine = (e) => String(e?.message ?? e).split("\n")[0];

/**
 * One section of the walk, if it was chosen. Whatever throws inside it is a NO
 * that names the section, the contexts it left open are closed, and the walk
 * goes on to the next: in 1.7 one missing link in section 38 threw out of the
 * whole walk, and sections 39 to 42 never ran.
 */
const walked = [];
async function section(n, run) {
  if (!chosen(n)) return;
  walked.push(n);
  try {
    await run();
  } catch (e) {
    must(false, `section ${n} stopped here: ${firstLine(e)}`);
    for (const c of browser.contexts()) await c.close().catch(() => {});
  }
}

// The releases build the apps with the shop and Community on
// (.github/workflows/android-apk.yml and ios-release.yml). An export built
// without NEXT_PUBLIC_SHOP_ENABLED still carries the shop's pages, each one
// Next's 404, so the shop's checks fail one by one in sections with nothing
// wrong in them (2026-11-07: nine NOs from the one missing flag, section 10
// included, whose own test for a shop left out looks for the pages, and they
// are there). Said once, first, with what to set.
const builtAsNotFound = (page) => {
  const file = path.join(OUT, page, "index.txt");
  return fs.existsSync(file) && fs.readFileSync(file, "utf8").includes("NEXT_HTTP_ERROR_FALLBACK;404");
};
const shopOff = builtAsNotFound("/shop/");
must(
  !shopOff,
  `the export was built as the releases build it, with the shop on${shopOff ? ": it was built without NEXT_PUBLIC_SHOP_ENABLED=1, so every page of the shop is a 404 and the shop's checks below fail with it; build it again with NEXT_PUBLIC_SHOP_ENABLED=1 NEXT_PUBLIC_COMMUNITY_ENABLED=1" : ""}`,
);

/**
 * What this build carries besides the lists of lib/media/carriedCovers.json, as its own code says it: the files a build
 * for his own phone brings because the website has none yet (NEXT_PUBLIC_CARRIED_TOO, lib/media/carried.ts). Null where
 * the code says nothing of it.
 */
const besidesTheList = () => {
  const chunks = path.join(OUT, "_next", "static", "chunks");
  const said = fs
    .readdirSync(chunks)
    .filter((f) => f.endsWith(".js"))
    .map((f) => /\.historyAvif\]\),[\w$]+=new Set\("([^"]*)"\.split\(" "\)/.exec(fs.readFileSync(path.join(chunks, f), "utf8"))?.[1])
    .find((found) => found !== undefined);
  return said === undefined ? null : said.split(" ").filter(Boolean);
};

/**
 * A tap that cannot end the walk. A locator's own tap waits for its target and
 * then throws; this one says NO, naming what it could not tap, and the walk
 * goes on with the next step. It answers whether the tap was made.
 */
async function tap(locator, { timeout = 15000 } = {}) {
  try {
    await locator.tap({ timeout });
    return true;
  } catch (e) {
    must(false, `could not tap ${locator}: ${firstLine(e)}`);
    // WALK_DEBUG=1: what Playwright saw while it waited (covered, moving, unseen).
    if (process.env.WALK_DEBUG) console.log(String(e?.message ?? e).split("\n").filter((l) => /intercepts|not stable|not visible|outside of the viewport|resolved to|scroll/.test(l)).slice(-6).map((l) => `      ${l.trim().slice(0, 300)}`).join("\n"));
    return false;
  }
}

// 2.1's prayer in a screen of its own (lib/prayers/screen.ts), behind one switch, and every check of a prayer below holds
// both ways. With it the page keeps the head alone (PRAYER_HEAD), Begin brings the words up over it, and what scrolls is the
// screen's own body: window.__room() is whichever scrolls. Whether this export was built with it is asked of a prayer's page
// once, as it is drawn: no file says it, for an app's page has no document of its own (scripts/native-build.mjs).
const PRAYER_SCREEN = await (async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: NATIVE_UA });
  await ctx.addInitScript(() => { window.localStorage.setItem("purify:onboarded", "99"); window.localStorage.setItem("purify:whatsNewSeen", "99"); });
  await serveLikeTheShell(ctx, OUT);
  const page = await ctx.newPage();
  await go(page, "/prayers/evening/");
  await page.waitForSelector("[data-prayer-still], [data-prayer-reader] header", { state: "attached", timeout: 30000 });
  const own = await page.evaluate(() => Boolean(document.querySelector("[data-prayer-still]")));
  await ctx.close();
  return own;
})();
const PRAYER_HEAD = PRAYER_SCREEN ? "[data-prayer-still] > header" : "[data-prayer-reader] header";
const prayerStands = (page) =>
  page.waitForFunction(() => { const s = document.querySelector("[data-prayer-screen][data-open]"); return !!s && s.getAttribute("role") === "dialog" && s.getAnimations({ subtree: true }).every((a) => a.playState !== "running"); }, null, { timeout: 8000 }).then(() => page.waitForTimeout(200)).catch(() => must(false, "the prayer's own screen did not come to stand"));
/** Begin, on a prayer's own page, where the prayer has a screen of its own. */
async function beginPrayer(page) {
  if (!PRAYER_SCREEN) return;
  await page.waitForSelector("[data-prayer-still] > header button", { timeout: 20000 }).catch(() => {});
  if (await page.evaluate(() => !!document.querySelector("[data-prayer-screen][data-open]"))) return;
  if (await tap(page.locator(`${PRAYER_HEAD} [data-service-actions] > button`).first())) await prayerStands(page);
}

/**
 * The icon at the head of a page, and what lies on it: a word by its own ink, a button or a link by its box. Nothing may (2.1,
 * N25: until then a prayer's name lay across Christ's mouth). Whole means every side of it on the screen, its own shape, and
 * clear of the bar; a drawing may stand in a frame of another shape (`stands`).
 */
const onTheIcon = (page, selector) =>
  page.evaluate((sel) => {
    const seen = (el) => {
      for (let e = el; e; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) return false;
      }
      return true;
    };
    const img = [...document.querySelectorAll(sel)].find((i) => i.getClientRects().length && seen(i));
    if (!img) return { src: "", stands: false, whole: false, over: [], says: "no icon" };
    const box = img.getBoundingClientRect();
    const meets = (r) => r.width > 1 && r.height > 1 && Math.min(r.right, box.right) - Math.max(r.left, box.left) > 1 && Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top) > 1;
    const over = [];
    const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = words.nextNode(); n; n = words.nextNode()) {
      if (!n.textContent.trim() || !seen(n.parentElement)) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      if ([...range.getClientRects()].some(meets)) over.push(`"${n.textContent.trim().slice(0, 30)}"`);
    }
    for (const el of document.querySelectorAll("a, button")) {
      if (!el.contains(img) && seen(el) && meets(el.getBoundingClientRect())) over.push(el.getAttribute("aria-label") || el.textContent.trim().slice(0, 30) || el.tagName.toLowerCase());
    }
    const bar = document.querySelector("[data-mobile-topbar]")?.getBoundingClientRect().bottom ?? 0;
    // A drawing in the look's two colors is a box with its picture in it (components/ui/Print.tsx).
    const file = img.matches("img") ? img : img.querySelector("img");
    const stands = file?.complete && file.naturalWidth > 0 && box.left >= 0 && box.right <= innerWidth && box.top >= bar - 1;
    return {
      src: img.getAttribute("src") ?? "",
      stands,
      whole: stands && Math.abs(box.width / box.height - file.naturalWidth / file.naturalHeight) < 0.03,
      over: [...new Set(over)],
      says: `${Math.round(box.width)}x${Math.round(box.height)} of ${file?.naturalWidth}x${file?.naturalHeight}, from ${Math.round(box.top)} to ${Math.round(box.bottom)}, the bar to ${Math.round(bar)}`,
    };
  }, selector);

// Wait for the page to stop moving: its place the same for six frames, or
// `most` ms. A glide's length grows with its distance (Nicaea's account to its
// Sources is about 1.6s at 360px, measured 2026-12-04), so a fixed wait reads
// a page still on its way.
async function scrollStill(page, most = 5000) {
  await page
    .evaluate(
      (most) =>
        new Promise((done) => {
          const t0 = performance.now();
          let last = scrollY;
          let same = 0;
          const look = () => {
            if (scrollY === last) same += 1;
            else {
              last = scrollY;
              same = 0;
            }
            if (same >= 6 || performance.now() - t0 > most) return done();
            requestAnimationFrame(look);
          };
          requestAnimationFrame(look);
        }),
      most,
    )
    .catch(() => {});
}

// The export writes every address with a closing slash (next.config.ts,
// trailingSlash), and so does every Link in it: "/walkthroughs/job" in the
// source is "/walkthroughs/job/" in the apps, and "/reading?theme=pascha" is
// "/reading/?theme=pascha". bare() gives an address as the source writes it,
// and linkTo() is a selector for a link to it in either form.
const bare = (href) => String(href ?? "").replace(/(.)\/(?=$|[?#])/, "$1");
const slashed = (href) => (href.startsWith("/") ? href.replace(/^([^?#]*?)\/?(?=[?#]|$)/, "$1/") : href);
const linkTo = (href) => `a:is([href="${bare(href)}"], [href="${slashed(bare(href))}"])`;

/**
 * How much lighter the curve of a round box's corners is than the box just
 * inside it, or than the page beside it, in levels of light (0 to 255). A
 * layer laid over a picture in a round box is clipped to the curve on its
 * own, so where the curve only partly covers a pixel it covers only part of
 * what the picture put there, and a hairline of the picture shows round the
 * corner: the owner's build 80 note 1 on Discover's bands (section 25), and
 * the same line on the Bible and You mastheads and Today's readings band.
 * `corners` are "top-start", "bottom-end" and so on, so a page that reads
 * right to left is measured on its own start. The box must be whole on the
 * screen.
 *
 * Read along the whole curve, not at its lightest pixel: the line runs along
 * every pixel the curve partly covers, while where a picture still shows
 * through, a speck of its own (the You plate has one beside its foot corner,
 * square corners or round) is one pixel. So the answer is the lift that a
 * tenth of the curve's pixels reach, with the lightest beside it, and each
 * corner's own. 1.8's markup, drawn in this Chromium with the real pictures
 * on the five everyday palettes: the mastheads 11 to 31 levels, the readings
 * band 15 to 17, and with the line gone 2 at most.
 */
/**
 * A point on an element's own first words, in the page's pixels. Since 2.1 (round 6 item 2, his yes of
 * 2026-12-18) the books told as stories run as paragraphs, where a verse starts mid-line: the corner of its box,
 * or its middle, can be the verse before or after. The first line of its own text is the verse.
 */
async function ownWords(page, selector, dx = 30, dy = 14) {
  return page.evaluate(
    ([sel, dx, dy]) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const range = document.createRange();
      range.selectNodeContents(el);
      // Words, not the verse's small number before them (15px on John 1:3 at 1280, where a click opens nothing).
      const rects = [...range.getClientRects()].filter((r) => r.width > 4 && r.height > 4);
      const q = rects.find((r) => r.width >= 24) ?? rects.sort((a, b) => b.width - a.width)[0] ?? el.getBoundingClientRect();
      return { x: Math.round(q.left + Math.min(dx, q.width / 2)), y: Math.round(q.top + Math.min(dy, q.height / 2)) };
    },
    [selector, dx, dy],
  );
}

async function cornerLift(page, selector, corners) {
  const { default: sharp } = await import("sharp");
  const b = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const css = getComputedStyle(el);
    return {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
      // Each corner its own: a window of Discover's wall is a half circle over a card's two corners.
      radii: { "top-left": css.borderTopLeftRadius, "top-right": css.borderTopRightRadius, "bottom-left": css.borderBottomLeftRadius, "bottom-right": css.borderBottomRightRadius },
      rtl: css.direction === "rtl",
      whole: r.top >= 4 && r.left >= 4 && r.bottom <= innerHeight - 4 && r.right <= innerWidth - 4,
    };
  }, selector);
  const sideOf = (side) => ((side === "start") !== b.rtl ? "left" : "right");
  const radiusOf = (corner) => parseFloat(b.radii[`${corner.split("-")[0]}-${sideOf(corner.split("-")[1])}`]) || 0;
  const round = !!b && corners.every((c) => radiusOf(c) > 0);
  if (!b || !round || !b.whole) throw new Error(`${selector} is ${!b ? "not on the page" : !round ? "not round" : "not whole on the screen"}`);
  const pad = 3;
  const clip = { x: Math.floor(b.left) - pad, y: Math.floor(b.top) - pad, width: Math.ceil(b.width) + 2 * pad, height: Math.ceil(b.height) + 2 * pad };
  const { data, info } = await sharp(await page.screenshot({ clip })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const s = info.width / clip.width;
  const at = (x, y) => (Math.min(info.height - 1, Math.max(0, Math.round(y))) * info.width + Math.min(info.width - 1, Math.max(0, Math.round(x)))) * info.channels;
  const lum = (i) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  const x0 = (b.left - clip.x) * s;
  const y0 = (b.top - clip.y) * s;
  const each = {};
  let most = -Infinity;
  for (const corner of corners) {
    const [edge, side] = corner.split("-");
    const up = edge === "top";
    const left = (side === "start") !== b.rtl;
    const R = radiusOf(corner) * s;
    const cx = left ? x0 + R : x0 + b.width * s - R;
    const cy = up ? y0 + R : y0 + b.height * s - R;
    // The page beside the box on that side, halfway down it.
    const ground = lum(at(left ? 1 : info.width - 2, info.height / 2));
    const lifts = [];
    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        // The corner's own quarter.
        if ((left ? dx > 0 : dx < 0) || (up ? dy > 0 : dy < 0)) continue;
        const d = Math.hypot(dx, dy);
        // The curve's own pixels, the ones it only partly covers.
        if (d < R - 1 || d > R + 0.5) continue;
        // The box just inside: the lightest pixel near the same ray, 2 to 4px in.
        let inside = 0;
        for (const t of [2, 3, 4]) {
          const k = (R - t * s) / d;
          for (const ox of [-1, 0, 1]) for (const oy of [-1, 0, 1]) inside = Math.max(inside, lum(at(cx + dx * k - 0.5 + ox, cy + dy * k - 0.5 + oy)));
        }
        lifts.push(lum(at(x, y)) - Math.max(inside, ground));
      }
    }
    if (!lifts.length) throw new Error(`${selector} has no curve at its ${corner} corner`);
    lifts.sort((p, q) => p - q);
    each[corner] = Math.round(lifts[Math.floor(lifts.length * 0.9)]);
    most = Math.max(most, lifts.at(-1));
  }
  return { lift: Math.max(...Object.values(each)), most: Math.round(most), each };
}

// ---- 1. A phone, the Greek off: the page is its verses and asks for nothing
// more at its first paint. Once it has settled (1.9, lib/bible/warmCommentary.ts:
// SETTLE_MS, then an idle moment) it reads its commentary ahead, so the first
// tap on a verse's mark finds it read, and nothing else.
await section(1, async () => {
  const { ctx, page, asked, missing, errors } = await open({ width: 390, height: 844, phone: true });
  const t0 = Date.now();
  await go(page, "/bible/john/1/");
  // A loaded machine can take seconds to draw the reader. Wait for the verse
  // itself, up to twenty seconds, and only then judge the page.
  await page.waitForFunction(() => document.body.innerText.includes("In the beginning was the Word"), null, { timeout: 20000 }).catch(() => {});
  // What the first paint asked for, before the chapter has settled.
  const atFirstPaint = data(asked);
  await page.waitForTimeout(2500);
  console.log("\n1. John 1 on a phone, Greek off");
  const verses = await page.locator("[data-verse], [id^='v']").count();
  const text = await page.evaluate(() => document.body.innerText);
  must(text.includes("In the beginning was the Word"), "the first verse is on the page");
  must(atFirstPaint.length === 0, `no chapter file asked for at the first paint (asked: ${atFirstPaint.join(", ") || "none"})`);
  const ahead = data(asked);
  must(ahead.every((p) => p === "/bible-data/commentary/john/1.json"), `once settled, only its commentary is read ahead, so a tap finds it read (asked: ${ahead.join(", ") || "none"})`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  say("  verse elements", verses);
  say("  payload bytes", payloadBytes(OUT, "/bible/john/1/"));
  say("  cold start and the way there, ms (local files)", Date.now() - t0 - 2500);
  await page.screenshot({ path: path.join(SHOTS, "john1-phone.png") });

  // Open a verse's commentary: the sheet opens and the file is read then.
  const mark = page.locator("button[aria-label*='ommentary'], button[title*='ommentary']").first();
  const marks = await page.locator("button[aria-label*='ommentary'], button[title*='ommentary']").count();
  say("  commentary marks", marks);
  if (marks) {
    await tap(mark);
    await page.waitForTimeout(1800);
    must(data(asked).includes("/bible-data/commentary/john/1.json"), "opening a verse's commentary reads the commentary file");
    const sheet = await page.evaluate(() => { const d = document.querySelector("[role=dialog]"); return d ? d.innerText.replace(/\n+/g, " ").slice(0, 160) : ""; });
    must(sheet.length > 40, `the sheet shows the Fathers: "${sheet.slice(0, 110)}"`);
    await page.screenshot({ path: path.join(SHOTS, "john1-commentary-sheet.png") });
  } else must(false, "found a commentary mark to tap");
  say("  missing files", missing.filter((m) => !m.includes("favicon")).slice(0, 5).join(", ") || "none");
  await ctx.close();
});

// ---- 2. A phone, the Greek on: the Greek and the lexicon are read, and a word opens.
await section(2, async () => {
  const { ctx, page, asked, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify:interlinear": "1" } });
  await go(page, "/bible/john/1/");
  // As in section 4: wait for the Greek itself, not for three seconds.
  await page.waitForFunction((want) => document.body.innerText.normalize("NFC").includes(want), "Ἐν ἀρχῇ".normalize("NFC"), { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1000);
  console.log("\n2. John 1 on a phone, Greek on");
  must(data(asked).includes("/bible-data/interlinear/john/1.json"), "the chapter's Greek is read");
  must(data(asked).includes("/bible-data/strongs.json"), "the lexicon is read");
  const text = await page.evaluate(() => document.body.innerText.normalize("NFC"));
  must(text.includes("Ἐν ἀρχῇ".normalize("NFC")), "the Greek is on the page");
  await page.screenshot({ path: path.join(SHOTS, "john1-greek-phone.png") });
  // Tap the Greek word for "Word": its entry opens from the shared lexicon.
  const tapped = await page.evaluate(() => {
    const want = "Λόγος".normalize("NFC");
    const el = [...document.querySelectorAll("span, button")].find((e) => e.children.length === 0 && (e.textContent || "").normalize("NFC").replace(/[.,;·]/g, "").trim() === want);
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  });
  if (tapped) {
    await page.waitForTimeout(1200);
    const after = await page.evaluate(() => document.body.innerText.normalize("NFC"));
    must(/λόγος/.test(after) || /logos/i.test(after), "tapping a Greek word shows its lexicon entry");
    await page.screenshot({ path: path.join(SHOTS, "john1-word.png") });
  } else must(false, "found the Greek word to tap");

  // On to the next chapter the way the app goes: its Greek follows.
  const before = data(asked).length;
  await go(page, "/bible/john/2/");
  await page.waitForTimeout(2500);
  must(data(asked).slice(before).includes("/bible-data/interlinear/john/2.json"), "the next chapter reads its own Greek");
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 3. A computer's width: the study rail reads the commentary and draws it.
await section(3, async () => {
  const { ctx, page, asked, errors } = await open({ width: 1366, height: 900, phone: false });
  await go(page, "/bible/john/1/");
  await page.waitForTimeout(3000);
  console.log("\n3. John 1 at a computer's width");
  must(data(asked).includes("/bible-data/commentary/john/1.json"), "the rail reads the commentary file");
  const rail = await page.evaluate(() => { const a = [...document.querySelectorAll("aside")].find((x) => /PATRISTIC/i.test(x.innerText)); return a ? a.innerText.replace(/\n+/g, " ").slice(0, 200) : ""; });
  must(/CHRYSOSTOM|AUGUSTINE|CYRIL|ORIGEN|BASIL|THEOPHYLACT/i.test(rail), `the rail names the Fathers: "${rail.slice(0, 120)}"`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await page.screenshot({ path: path.join(SHOTS, "john1-desktop.png") });
  // The files a Plus reader's cross-references come from are in the bundle.
  const refs = await page.evaluate(async () => { const r = await fetch("/bible-data/crossrefs/john/1.json"); return r.ok ? Object.keys(await r.json()).length : 0; });
  must(refs > 10, `the cross-reference file is in the bundle (${refs} verses)`);
  await ctx.close();
});

// ---- 4. An Old Testament chapter with Greek, and a chapter with no commentary.
await section(4, async () => {
  const { ctx, page, asked, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify:interlinear": "1" } });
  await go(page, "/bible/genesis/1/");
  // The Greek is read from a file after the chapter is drawn. On a loaded
  // machine three seconds was not always enough (2026-10-13: the file had
  // been read and was not yet drawn). Wait for the word itself.
  await page.waitForFunction(() => /ἐποίησεν/.test(document.body.innerText.normalize("NFC")), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1000);
  console.log("\n4. Genesis 1 on a phone, Greek on");
  const text = await page.evaluate(() => document.body.innerText.normalize("NFC"));
  must(data(asked).includes("/bible-data/interlinear/genesis/1.json"), "the Septuagint's Greek is read");
  must(/ἐποίησεν/.test(text), "the Septuagint's Greek is on the page");
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 5. A long work of the Fathers: the page is light and the work is read from its file.
await section(5, async () => {
  const { ctx, page, asked, errors } = await open({ width: 390, height: 844, phone: true });
  const work = "/saints/gregory-the-dialogist/morals-on-the-book-of-job/";
  await go(page, work);
  await page.waitForTimeout(4000);
  console.log("\n5. St. Gregory's Morals on Job on a phone");
  const payload = payloadBytes(OUT, work);
  must(payload > 0 && payload < 300_000, `the page is light (${Math.round(payload / 1024)} KB of payload; before 1.5.1 it was 4.2 MB)`);
  must(asked.includes("/saints-data/gregory-the-dialogist/morals-on-the-book-of-job.json"), "the work is read from its file");
  // Since 1.8's round 6 (r3-29 A) a work reads as the Bible does: one book
  // on the page at a time, "Book 1" where the Bible's book stands and the
  // work under it, its text there to read; the contents (the pill's name)
  // hold all 35, and a book chosen turns the page.
  const text = await page.evaluate(() => document.body.innerText);
  const head = () => page.evaluate(() => document.querySelector("[data-work-head] h1")?.textContent?.replace(/\s+/g, " ").trim() ?? "");
  const first = await head();
  must(/^Book 1\b/.test(first) && /Morals on the Book of Job/i.test(first) && text.length > 20000, `the reader is drawn, Book 1 on its own page ("${first}", ${text.length} characters on the page)`);
  await tap(page.locator("[data-work-pill] [data-pill-name]"));
  await page.waitForTimeout(900);
  const cells = await page.locator("[data-work-contents] button[aria-label]").count();
  must(cells === 35, `the contents hold all 35 books (${cells})`);
  await tap(page.locator("[data-work-contents] button", { hasText: /^35$/ }).first());
  await page.waitForTimeout(1500);
  const last = await head();
  must(/^Book 35\b/.test(last), `a book chosen turns the page ("${last}")`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await page.screenshot({ path: path.join(SHOTS, "morals-phone.png") });
  await ctx.close();
});
await section(6, async () => {
  const { ctx, page, asked, errors } = await open({ width: 390, height: 844, phone: true });
  await go(page, "/saints/athanasius-the-great/on-the-incarnation/");
  await page.waitForTimeout(3500);
  console.log("\n6. St. Athanasius, On the Incarnation, on a phone");
  must(asked.includes("/saints-data/athanasius-the-great/on-the-incarnation.json"), "the work is read from its file");
  const text = await page.evaluate(() => document.body.innerText);
  must(/Incarnation/i.test(text) && text.length > 1500, `the reader is drawn (${text.length} characters on the page)`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 7. The Saints tab: every saint is listed, and the page no longer carries the registry twice.
await section(7, async () => {
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  await go(page, "/saints/");
  await page.waitForTimeout(3000);
  console.log("\n7. The Saints tab on a phone");
  const payload = payloadBytes(OUT, "/saints/");
  must(payload > 0 && payload < 150_000, `the page is light (${Math.round(payload / 1024)} KB of payload; the registry it was once handed was 455 KB on its own)`);
  const cards = await page.locator("a[href^='/saints/']").count();
  must(cards > 150, `the saints are listed (${cards} links to a saint)`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await page.screenshot({ path: path.join(SHOTS, "saints-phone.png") });
  await ctx.close();
});

// ---- 8. Nothing is wider than the phone (1.5.2).
// A box that reaches past the right edge makes a phone grow the whole page to
// hold it, which a reader sees as the screen zoomed in and sliding sideways.
// It came back three times before this was measured: a saint's "?" box, the
// Fathers' reader's top bar, and the reader settings pill before them.
// app/globals.css now clips the page so it cannot grow, which also means
// scrollWidth can no longer be the test: this looks for the box itself. A box
// inside its own sideways scroller, or inside something fixed (a drawer
// parked off screen), is not one.
const sticksOut = () => {
  const vw = document.documentElement.clientWidth;
  const out = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right <= vw + 1 && r.left >= -1) continue;
    let held = false;
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.position === "fixed" || s.visibility === "hidden") { held = true; break; }
      if (p !== el && /(auto|scroll|hidden|clip)/.test(s.overflowX)) { held = true; break; }
    }
    if (held) continue;
    out.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} [${Math.round(r.left)}..${Math.round(r.right)}]`);
  }
  return out.slice(0, 4);
};
await section(8, async () => {
  console.log("\n8. Nothing is wider than the phone");
  const pages = ["/", "/prayers/", "/bible/", "/bible/john/1/", "/discover/", "/reading/", "/saints/", "/saints/john-chrysostom/", "/saints/john-chrysostom/on-the-priesthood/", "/saints/athanasius-the-great/on-the-incarnation/", "/saints/gregory-the-dialogist/morals-on-the-book-of-job/", "/community/", "/shop/", "/calendar/", "/settings/", "/whats-new/", "/start/", "/start/first-liturgy/", "/walkthroughs/", "/walkthroughs/job/", "/walkthroughs/job/1/"];
  // A page that is not in the export is named, not passed over in silence.
  // The first 1.5.2 export was built without the shop's settings and had no
  // shop at all, and this section read as all green.
  for (const p of pages) if (!inBundle(OUT, p)) console.log(`  ..  ${p} is not in this export, so it was not looked at`);
  for (const size of [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    const { ctx, page } = await open({ ...size, phone: true });
    for (const p of pages) {
      if (!inBundle(OUT, p)) continue;
      await go(page, p);
      await page.waitForTimeout(1800);
      const out = await page.evaluate(sticksOut);
      must(out.length === 0, `${p} at ${size.width}px${out.length ? ": " + out.join(" | ") : ""}`);
    }
    await ctx.close();
  }
  // And with the things a reader opens: the saint's explainer, the search.
  const { ctx, page } = await open({ width: 360, height: 740, phone: true });
  await go(page, "/saints/john-chrysostom/");
  await page.waitForTimeout(2000);
  // The explainer is a round "i" from 1.7, a drawn icon with no words on it; since 2.1 in the Writings.
  if (await page.locator("#saint-door-writings").count()) {
    await tap(page.locator("#saint-door-writings"));
    await page.waitForTimeout(800);
  }
  const explain = page.locator("[data-saint-explainer]:visible").first();
  if (await explain.count()) {
    await explain.scrollIntoViewIfNeeded();
    await tap(explain);
    await page.waitForTimeout(900);
    const out = await page.evaluate(sticksOut);
    must(out.length === 0, `a saint's explainer, open${out.length ? ": " + out.join(" | ") : ""}`);
    // A sheet's panel is the dialog's last child. Since 1.7 the shared sheet
    // (components/ui/Sheet.tsx) stands it in a box of display: contents, whose
    // own box is 0 by 0, and that 0..0 once passed here for "inside the
    // screen". So a box of display: contents is looked through, here and in
    // section 33.
    const sheet = await page.evaluate(() => {
      const d = document.querySelector("[role=dialog]");
      if (!d) return null;
      let p = d.lastElementChild;
      while (p && getComputedStyle(p).display === "contents") p = p.lastElementChild;
      const r = p.getBoundingClientRect();
      return { left: Math.round(r.left), right: Math.round(r.right), vw: innerWidth };
    });
    must(Boolean(sheet) && sheet.right > sheet.left && sheet.left >= 0 && sheet.right <= sheet.vw, `the explainer is a sheet inside the screen (${sheet ? sheet.left + ".." + sheet.right + " of " + sheet.vw : "no dialog"})`);
    await page.screenshot({ path: path.join(SHOTS, "saint-explainer-phone.png") });
  } else must(false, "found the saint's explainer to open");
  await go(page, "/saints/john-chrysostom/on-the-priesthood/");
  await page.waitForTimeout(2500);
  const bar = await page.evaluate(() => { const b = document.querySelector("[data-mobile-topbar]"); if (!b) return null; const r = b.getBoundingClientRect(); const last = b.lastElementChild.getBoundingClientRect(); return { right: Math.round(last.right), vw: innerWidth, bar: Math.round(r.right) }; });
  must(Boolean(bar) && bar.right <= bar.vw, `a work's top bar ends inside the screen (${bar ? bar.right + " of " + bar.vw : "no bar"})`);
  await page.screenshot({ path: path.join(SHOTS, "work-topbar-phone.png") });
  await ctx.close();
});

// ---- 9. Forward opens at the top; back returns the reader to their place (1.5.2).
// From the saints list scrolled far down, a saint used to open at the foot of
// their page (lib/ui/scrollReset.ts has the measurements and the cause).
//
// And coming back used to be judged by the page's scroll number, which the
// browser does restore. It is not the reader's place: the list comes back as
// placeholders, shorter than the cards the reader had scrolled past, so the
// same number is a different saint. Measured on the 1.5.2 export before the
// fix, with every card on the way drawn as a thumb draws them: 20 saints
// down, the saint that was opened came back 1,400px above where it had been;
// 40 down, 3,022px; 80 down, 5,882px. So this scrolls there the way a reader
// does, and asks where the tapped saint IS on the screen afterwards
// (lib/ui/returnPlace.ts).
await section(9, async () => {
  console.log("\n9. Forward opens at the top; back returns the reader to their place");
  const { ctx, page } = await open({ width: 390, height: 844, phone: true });
  await go(page, "/saints/");
  await page.waitForTimeout(2500);
  // A thumb on the page, off any link: a reader's first touch is what hands
  // scroll anchoring back after a page has arrived.
  await page.touchscreen.tap(195, 140);
  await page.waitForTimeout(300);
  const links = page.locator("a[href^='/saints/']:visible");
  const n = await links.count();
  const link = links.nth(Math.min(40, Math.max(0, n - 1)));
  const href = await link.getAttribute("href");
  // Screen by screen, slowly enough that each card on the way is drawn.
  for (let i = 0; i < 400; i++) {
    const top = await link.evaluate((el) => el.getBoundingClientRect().top);
    if (top < 420) break;
    await page.evaluate((d) => window.scrollBy(0, d), Math.min(500, Math.round(top - 300)));
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(700);
  await page.evaluate((d) => window.scrollBy(0, d), Math.round((await link.evaluate((el) => el.getBoundingClientRect().top)) - 300));
  await page.waitForTimeout(600);
  const place = () => page.evaluate((h) => { const el = [...document.querySelectorAll("a")].find((a) => a.getAttribute("href") === h && a.getClientRects().length > 0); return { y: Math.round(window.scrollY), top: el ? Math.round(el.getBoundingClientRect().top) : null, path: location.pathname }; }, href);
  const from = await place();
  await tap(link);
  await page.waitForTimeout(2600);
  const at = await page.evaluate(() => ({ y: Math.round(window.scrollY), path: location.pathname }));
  must(from.y > 1500, `the list was scrolled well down first (${from.y}px, the saint ${from.top}px from the top of the screen)`);
  must(at.path !== "/saints/" && at.y < 8, `the saint opened at the top (scrolled ${at.y}px, on ${at.path})`);
  await page.goBack();
  await page.waitForTimeout(2200);
  const back = await place();
  must(back.path === "/saints/", `going back is the list again (${back.path})`);
  must(back.top !== null && from.top !== null && Math.abs(back.top - from.top) <= 40, `and the saint that was opened is where the thumb left it (${back.top}px from the top, was ${from.top}px; the page's scroll is ${back.y}px, was ${from.y}px)`);
  await ctx.close();
});

// ---- 10. The shop's bar marks where the reader is (1.5.2).
// The export writes every address with a closing slash, so the shop's front
// page is "/shop/" here and "/shop" on the website. The bar compared the
// address with "/shop" exactly, so in the apps it stood with no tab marked on
// the one shop screen every reader opens first. The website never showed it.
// Skipped when the export was built with the shop off.
await section(10, async () => {
  console.log("\n10. The shop's bar marks where the reader is");
  if (!inBundle(OUT, "/shop/")) {
    console.log("  ..  /shop/ is not in this export (built with the shop off), so its bar was not looked at");
    return;
  }
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  const current = () =>
    page.evaluate(() => {
      const bar = [...document.querySelectorAll("nav")].find((n) => n.getAttribute("aria-label") === "Shop sections");
      if (!bar) return null;
      return [...bar.querySelectorAll('a[aria-current="page"]')].map((a) => (a.textContent || "").trim());
    });
  await go(page, "/shop/");
  await page.waitForTimeout(2000);
  const home = await current();
  must(Boolean(home), "the shop's bar is drawn");
  must(Boolean(home) && home.length === 1 && home[0] === "Explore", `on /shop/ the current tab is Explore (${home ? home.join(", ") || "none" : "no bar"})`);
  if (inBundle(OUT, "/shop/category/all/")) {
    await go(page, "/shop/category/all/");
    await page.waitForTimeout(2000);
    const browsing = await current();
    must(Boolean(browsing) && browsing.length === 1 && browsing[0] === "Explore", `browsing a category keeps Explore current (${browsing ? browsing.join(", ") || "none" : "no bar"})`);
  }
  if (inBundle(OUT, "/shop/orders/")) {
    await go(page, "/shop/orders/");
    await page.waitForTimeout(2000);
    const orders = await current();
    must(Boolean(orders) && orders.length === 1 && orders[0] === "Orders", `on /shop/orders/ the current tab is Orders (${orders ? orders.join(", ") || "none" : "no bar"})`);
  }
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 12. The apps select nothing by themselves, and a hold copies (1.5.2).
// The owner, of holding the screen in the app and moving: "the screen turns
// blue. I want you to remove that feature so there's a native system built
// into the app. Where when you copy anything, it uses our system." So in the
// shells the system's selection is off (app/globals.css), a verse's own tools
// carry Copy, and a hold on any other text offers Copy for the block under
// the finger (components/native/PressToCopy.tsx). Numbered 12 and run before
// 11, which counts every document the walk opened and so comes last. From 1.9
// (the owner's pick B of 2026-11-06) a verse's tools were its strip under the
// verse; from his pick C of 2026-11-08 they are its focus, the verse lifted
// into a card over the page (components/bible/VerseFocus.tsx), and never the
// pill over the tab bar.
await section(12, async () => {
  console.log("\n12. The apps select nothing by themselves, a hold copies, and a verse answers its gestures");
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: ORIGIN });
  const cdp = await ctx.newCDPSession(page);
  // A finger down, held, and lifted: real touch events, so the page's own
  // listeners and the browser's own long-press both see it.
  const hold = async (x, y, ms) => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await page.waitForTimeout(ms);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const drag = async (x, y, dy) => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let i = 1; i <= 6; i++) {
      await page.waitForTimeout(90);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + (dy * i) / 6 }] });
    }
    await page.waitForTimeout(250);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const pill = () => page.evaluate(() => {
    const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getAttribute("aria-label") === "Actions for this text");
    return d ? { buttons: [...d.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean), held: document.querySelectorAll("[data-press-held]").length } : null;
  });
  const selected = () => page.evaluate(() => String(window.getSelection() ?? ""));

  // A field is still a field: its caret is a selection. The search, on the
  // front door, is the one every reader has.
  await go(page, "/");
  await page.waitForTimeout(2500);
  await tap(page.locator('button[aria-label*="earch" i]').first());
  await page.waitForTimeout(1000);
  const field = await page.evaluate(() => { const i = document.querySelector("[role=dialog] input"); return i ? getComputedStyle(i).userSelect : null; });
  must(field === "text", `a field keeps the phone's own selection, so it can be typed in (${field ?? "no field found"})`);
  await page.locator("[role=dialog] button", { hasText: /^Cancel$/ }).tap().catch(() => page.keyboard.press("Escape"));
  await page.waitForTimeout(500);

  await go(page, "/prayers/morning/");
  await page.waitForTimeout(2500);
  const css = await page.evaluate(() => ({ shell: document.documentElement.classList.contains("is-native"), body: getComputedStyle(document.body).userSelect, callout: getComputedStyle(document.body).webkitTouchCallout ?? "" }));
  must(css.shell && css.body === "none", `in the shell nothing is selectable by the system (user-select: ${css.body})`);
  await beginPrayer(page);

  // A prayer's words: a plain div, the whole prayer.
  const prayer = await page.evaluate(() => {
    const el = [...document.querySelectorAll("main div")].find((d) => getComputedStyle(d).whiteSpace === "pre-line" && d.innerText.trim().length > 60 && d.getBoundingClientRect().height > 20);
    if (!el) return null;
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + Math.min(120, r.width / 2)), y: Math.round(r.top + Math.min(24, r.height / 2)), words: el.innerText.trim() };
  });
  must(Boolean(prayer), "found a prayer's words on the morning rule");
  if (prayer) {
    await page.waitForTimeout(500);
    const at = await page.evaluate(() => { const el = [...document.querySelectorAll("main div")].find((d) => getComputedStyle(d).whiteSpace === "pre-line" && d.innerText.trim().length > 60 && d.getBoundingClientRect().height > 20); const r = el.getBoundingClientRect(); return { x: Math.round(r.left + Math.min(120, r.width / 2)), y: Math.round(r.top + Math.min(24, r.height / 2)) }; });

    // A tap is not a hold.
    await hold(at.x, at.y, 120);
    await page.waitForTimeout(500);
    must((await pill()) === null, "a tap on a prayer opens nothing");

    // Nor is a finger that travels.
    await drag(at.x, at.y, -60);
    await page.waitForTimeout(500);
    must((await pill()) === null, "a finger that scrolls opens nothing");
    const again = await page.evaluate(() => { const el = [...document.querySelectorAll("main div")].find((d) => getComputedStyle(d).whiteSpace === "pre-line" && d.innerText.trim().length > 60 && d.getBoundingClientRect().height > 20); el.scrollIntoView({ block: "center" }); const r = el.getBoundingClientRect(); return { x: Math.round(r.left + Math.min(120, r.width / 2)), y: Math.round(r.top + Math.min(24, r.height / 2)) }; });
    await page.waitForTimeout(600);

    // A hold is.
    await hold(again.x, again.y, 800);
    await page.waitForTimeout(500);
    const up = await pill();
    must(Boolean(up) && up.buttons.includes("Copy"), `holding a prayer raises Purify's own pill (${up ? up.buttons.join(", ") || "no buttons" : "nothing"})`);
    must(Boolean(up) && up.held === 1, `and marks the prayer that is held (${up ? up.held : 0})`);
    must((await selected()) === "", `the system selected nothing (${JSON.stringify((await selected()).slice(0, 40))})`);
    await page.screenshot({ path: path.join(SHOTS, "hold-prayer-phone.png") });
    if (up) {
      await tap(page.locator("[role=dialog] button", { hasText: /^Copy$/ }));
      await page.waitForTimeout(300);
      const clip = await page.evaluate(() => navigator.clipboard.readText()).catch((e) => "could not read: " + e);
      const norm = (t) => t.replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
      must(norm(clip) === norm(prayer.words), `Copy puts the whole prayer on the clipboard (${clip.length} characters, the prayer is ${prayer.words.length}: "${clip.slice(0, 44).replace(/\n/g, " ")}")`);
      await page.waitForTimeout(1600);
      const gone = await page.evaluate(() => ({ pill: [...document.querySelectorAll("[role=dialog]")].some((x) => x.getAttribute("aria-label") === "Actions for this text"), held: document.querySelectorAll("[data-press-held]").length }));
      must(!gone.pill && gone.held === 0, `and the pill puts itself away (${gone.pill ? "still up" : "gone"}, ${gone.held} still marked)`);
    }
  }

  // A verse has tools of its own, and they now carry Copy.
  await go(page, "/bible/john/1/");
  await page.waitForFunction(() => document.body.innerText.includes("In the beginning was the Word"), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const verse = await page.evaluate(() => {
    const el = document.querySelector("[data-own-press]");
    if (!el) return null;
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + Math.min(140, r.width / 2)), y: Math.round(r.top + r.height / 2) };
  });
  must(Boolean(verse), "a verse marks its words as having their own hold");
  if (verse) {
    await page.waitForTimeout(500);
    const at = await page.evaluate(() => { const r = document.querySelector("[data-own-press]").getBoundingClientRect(); return { x: Math.round(r.left + Math.min(140, r.width / 2)), y: Math.round(r.top + r.height / 2) }; });
    await hold(at.x, at.y, 800);
    await page.waitForTimeout(600);
    // The verse's focus (his pick C of 2026-11-08): named for the verse, the
    // colours above the card, its tools below in their words.
    await page.waitForTimeout(500);
    const tools = await page.evaluate(() => {
      const d = document.querySelector("[data-verse-focus]");
      if (!d || !/John 1:/.test(d.getAttribute("aria-label") || "")) return null;
      const rs = [...d.querySelectorAll('[role="menu"] button')].map((b) => ({ text: (b.innerText || "").replace(/\s+/g, " ").trim(), r: b.getBoundingClientRect() }));
      const card = d.querySelector(".verse-focus-card")?.getBoundingClientRect();
      const colours = d.querySelector("[data-hl-swatch]")?.getBoundingClientRect();
      return {
        buttons: rs.map((b) => b.text),
        left: Math.round(Math.min(...rs.map((b) => b.r.left))),
        right: Math.round(Math.max(...rs.map((b) => b.r.right))),
        order: Boolean(card && colours && rs.length) && colours.bottom <= card.top + 1 && rs[0].r.top >= card.bottom - 1,
        ready: d.hasAttribute("data-ready"),
        vw: innerWidth,
      };
    });
    must(Boolean(tools) && tools.buttons.includes("Copy"), `holding a verse raises the verse's focus, with Copy in it (${tools ? tools.buttons.join(", ") : "no focus"})`);
    must((await pill()) === null, "and not the general one as well");
    must((await selected()) === "", "the system selected nothing there either");
    must(Boolean(tools) && tools.left >= 0 && tools.right <= tools.vw, `every tool of the focus is on the screen (${tools ? tools.left + ".." + tools.right + " of " + tools.vw : "no focus"})`);
    must(Boolean(tools) && tools.order && tools.ready, `the colours above the verse's card and the tools below it, its motion begun (${tools ? (tools.order ? "in order" : "out of order") + (tools.ready ? ", ready" : ", not ready") : "no focus"})`);
    await page.screenshot({ path: path.join(SHOTS, "hold-verse-phone.png") });
    if (tools && tools.buttons.includes("Copy")) {
      await tap(page.locator("[data-verse-focus] button", { hasText: /^Copy$/ }));
      await page.waitForTimeout(400);
      const clip = await page.evaluate(() => navigator.clipboard.readText()).catch((e) => "could not read: " + e);
      must(/\nJohn 1:\d+$/.test(clip) && clip.length > 30, `Copy puts the verse and where it is from on the clipboard ("${clip.replace(/\n/g, " / ").slice(0, 90)}")`);
    }
  }

  // Build 88 note 1: a hold on a phone also sends the page a contextmenu
  // (Android's WebView), which opened the computer's right-click menu over
  // the verse's own tools. The headless hold makes no contextmenu of its own,
  // so one is sent after it, as a phone's would be.
  const verseMenu = () => page.evaluate(() => !!document.querySelector('[role="menu"][aria-label="Verse actions"]'));
  await page.keyboard.press("Escape").catch(() => {});
  await page.waitForTimeout(400);
  const words = await page.evaluate(() => {
    const el = document.querySelector("[data-own-press]");
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + Math.min(140, r.width / 2)), y: Math.round(r.top + r.height / 2) };
  });
  await page.waitForTimeout(500);
  await hold(words.x, words.y, 800);
  await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: x, clientY: y })), words);
  await page.waitForTimeout(500);
  const afterHold = { strip: await page.evaluate(() => !!document.querySelector("[data-verse-focus]")), menu: await verseMenu() };
  must(afterHold.strip && !afterHold.menu, `a hold and the contextmenu a phone sends with it open the verse's tools and not the computer's menu (tools ${afterHold.strip ? "up" : "not up"}, menu ${afterHold.menu ? "up" : "shut"})`);
  await page.keyboard.press("Escape").catch(() => {});
  await page.waitForTimeout(500);

  // Build 88 note 2: a touch on a page still moving is the scroll's. Build 90
  // note 10 made the gestures what they are now: a lone tap opens nothing, a
  // double tap highlights the verse in the colour picked last, and a hold
  // opens its window (held above). The page is kept scrolling a step every
  // 30ms while a finger double-taps a verse: nothing is marked or opened.
  // Then on a page at rest: a lone tap, nothing; a double tap, the highlight;
  // a second double tap takes it off, leaving the page as it was found.
  const tapAt = async ({ x, y }) => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await page.waitForTimeout(60);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const doubleTapAt = async (at) => {
    await tapAt(at);
    await page.waitForTimeout(110);
    await tapAt(at);
  };
  const aVerse = () =>
    page.evaluate(() => {
      const el = document.querySelector("[data-own-press]");
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left + Math.min(140, r.width / 2)), y: Math.round(r.top + Math.min(20, r.height / 2)), id: el.closest("[id^='v']")?.id ?? null };
    });
  const marked = (id) =>
    page.evaluate((id) => ({
      any: document.querySelectorAll("[id^='v'][data-hl='true']").length,
      hl: id ? document.getElementById(id)?.getAttribute("data-hl") === "true" : false,
      tools: !!document.querySelector("[data-verse-focus]"),
    }), id);
  await page.evaluate(() => { window.__glide = setInterval(() => window.scrollBy(0, 2), 30); });
  await page.waitForTimeout(200);
  await doubleTapAt(await aVerse());
  await page.evaluate(() => clearInterval(window.__glide));
  await page.waitForTimeout(500);
  const onGlide = await marked(null);
  must(onGlide.any === 0 && !onGlide.tools, `a double tap on a page still gliding marks nothing and opens nothing (${onGlide.any} marked, ${onGlide.tools ? "the tools opened" : "no tools"})`);
  await page.waitForTimeout(400);
  const still = await aVerse();
  await tapAt(still);
  await page.waitForTimeout(600);
  const lone = await marked(still.id);
  must(!lone.hl && !lone.tools, `a lone tap on a page at rest opens nothing and marks nothing (${lone.hl ? "marked" : "not marked"}, ${lone.tools ? "the tools opened" : "no tools"})`);
  await doubleTapAt(still);
  await page.waitForTimeout(600);
  const twice = await marked(still.id);
  must(twice.hl && !twice.tools, `a double tap on a page at rest highlights the verse, with no window (${twice.hl ? "highlighted" : "not highlighted"}, ${twice.tools ? "the tools opened" : "no tools"})`);
  await doubleTapAt(still);
  await page.waitForTimeout(600);
  must(!(await marked(still.id)).hl, "and a second double tap takes it off");
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();

  // And outside the shell, a browser keeps what a browser has.
  const web = await open({ width: 1366, height: 900, phone: false });
  await go(web.page, "/prayers/morning/");
  await web.page.waitForTimeout(2000);
  const webCss = await web.page.evaluate(() => getComputedStyle(document.body).userSelect);
  must(webCss !== "none", `outside the shell the page is selectable as any page is (user-select: ${webCss})`);
  await web.ctx.close();
});

// ---- 11. The phones open one document (1.5.2).
// Capacitor answers every address without an extension with the front door's
// index.html, so the bundle carries that one and no other
// (scripts/native-build.mjs, prunePageDocuments: 1,922 files and 219 MB the
// shells never served). Three things hold that up: the bundle really has one,
// nothing in this whole walk asked for another, and the only document any
// context opened was the front door. If a tool or a page ever asks for a
// page's own index.html, it shows here before it ships.
await section(11, async () => {
  console.log("\n11. The phones open one document");
  const documents = [];
  (function find(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) find(p);
      else if (e.name === "index.html") documents.push(path.relative(OUT, p).split(path.sep).join("/"));
    }
  })(OUT);
  must(documents.includes("index.html"), "the front door's document is in the bundle");
  must(documents.length === 1, `and it is the only one (${documents.length}${documents.length > 1 ? ", such as " + documents.filter((d) => d !== "index.html").slice(0, 3).join(", ") : ""})`);
  const inner = everyDocument.filter((d) => d !== "/");
  must(everyDocument.length > 0 && inner.length === 0, `every cold load in this walk was the front door (${everyDocument.length} of them${inner.length ? "; also " + [...new Set(inner)].slice(0, 3).join(", ") : ""})`);
  must(everyPageFile.length === 0, `no page's own index.html was asked for (${everyPageFile.length}${everyPageFile.length ? ": " + [...new Set(everyPageFile)].slice(0, 3).join(", ") : ""})`);

  // A hard load of an inner address. The shell hands over the front door
  // for it, as for every address; before 1.5.2 the app then sat on Today
  // under the chapter's address. It asks the router for the screen the
  // address names now (lib/nav/entry.ts).
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  await page.goto(`${ORIGIN}/bible/john/1/?x=1#v3`, { waitUntil: "load" });
  await page.waitForFunction(() => document.body.innerText.includes("In the beginning was the Word"), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  const hard = await page.evaluate(() => ({ address: location.pathname + location.search + location.hash, chapter: document.body.innerText.includes("In the beginning was the Word"), today: /VERSE OF THE DAY/i.test(document.body.innerText) }));
  must(hard.chapter && !hard.today, `a hard load of an inner address ends on that screen (${hard.chapter ? "the chapter" : hard.today ? "Today" : "neither"})`);
  must(hard.address === "/bible/john/1/?x=1#v3", `with its address, its query and its # kept (${hard.address})`);

  // And an address the bundle has no screen for. The router answers a missing
  // payload with a hard load of the same address, which would be this again
  // for ever; the second time it is given up on, and the reader is at the
  // front door, address and all.
  const loadsBefore = everyDocument.length;
  await page.goto(`${ORIGIN}/no/such/screen/`, { waitUntil: "load" });
  await page.waitForTimeout(7000);
  const lost = await page.evaluate(() => ({ path: location.pathname, drawn: document.body.innerText.length > 200 }));
  const loads = everyDocument.length - loadsBefore;
  must(lost.path === "/" && lost.drawn, `an address with no screen ends at the front door (${lost.path})`);
  must(loads >= 1 && loads <= 3, `and stops there: ${loads} loads, not a loop`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 13. With no signal (1.6).
// This whole walk answers nothing from outside the bundle, so every check
// above is already the app with no network. What none of them asked is what
// a reader is TOLD. Measured on 2026-10-11: all 34 screens tried drew, and
// the shop said "Failed to fetch", the engine's words, to a reader with no
// signal. Here the phone also says it is offline, the three things a reader
// opens the app for are opened, and the two places that need the network
// have to say so in plain words of ours.
await section(13, async () => {
  console.log("\n13. With no signal");
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, "onLine", { configurable: true, get: () => false }));
  const reads = async (to, words, first = async () => {}) => {
    await go(page, to);
    await first();
    await page
      .waitForFunction((w) => w.every((x) => document.body.innerText.toLowerCase().includes(x.toLowerCase())), words, { timeout: 20000 })
      .catch(() => {});
    await page.waitForTimeout(600);
    return page.evaluate(() => document.body.innerText);
  };
  const has = (text, words) => words.every((w) => text.toLowerCase().includes(w.toLowerCase()));
  const ENGINE = /failed to fetch|load failed|networkerror|net::err/i;

  // Each thing on it is asked for by itself in section 23.
  const TODAY = ["Begin", "Epistle", "Gospel", "Verse of the Day"];
  const today = await reads("/", TODAY);
  must(has(today, TODAY), "Today draws its prayer, its readings and its verse");
  // A prayer's words are read where a reader reads them: in its own screen, at Begin (2.1).
  const rule = await reads("/prayers/morning/", ["In the name of the Father"], () => beginPrayer(page));
  must(has(rule, ["In the name of the Father"]), "the Morning Rule opens with its prayers");
  const chapter = await reads("/bible/john/1/", ["In the beginning was the Word"]);
  must(has(chapter, ["In the beginning was the Word"]), "a chapter of the Bible opens");

  if (inBundle(OUT, "/shop/")) {
    const shop = await reads("/shop/", ["couldn't reach the shop"]);
    must(has(shop, ["couldn't reach the shop"]), "the shop says it could not be reached, and why");
    must(!ENGINE.test(shop), `and not in the engine's words${ENGINE.test(shop) ? ` (it says "${ENGINE.exec(shop)[0]}")` : ""}`);
  }
  if (inBundle(OUT, "/community/")) {
    const community = await reads("/community/", ["could not load"]);
    must(has(community, ["could not load"]) && !ENGINE.test(community), "Community says it could not load, in plain words");
  }
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 14. One search (1.6).
// The magnifier on every screen opened a search that knew the books, the
// saints and the prayer rules, and nothing else: not a verse, not a work of
// the Fathers, not the journal, not one setting. The owner's test for 1.6 is
// that a reader finds prayers, saints, verses and settings from that one
// box. This opens it the way a thumb does and asks it for each.
await section(14, async () => {
  console.log("\n14. One search");
  // The list is one file for every shell, and this shell leaves some screens
  // out. A row for one of those would open the front door instead.
  const listFile = path.join(OUT, "search-corpus.json");
  const list = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, "utf8")) : [];
  const nowhere = list.filter((row) => !inBundle(OUT, `${row.href.split(/[?#]/)[0]}/`));
  must(list.length > 450, `the list is in the bundle (${list.length} rows)`);
  must(nowhere.length === 0, `every row opens a screen this bundle carries${nowhere.length ? ` (${nowhere.length} do not: ${nowhere.slice(0, 3).map((r) => r.href).join(", ")})` : ""}`);
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  await go(page, "/");
  // The tap waits for the button, so it also waits for Today to be drawn.
  const openSearch = async () => {
    await page.locator('button[aria-label="Search"]:visible').first().click();
    await page.locator("[data-search-screen]:not([hidden]) input").waitFor({ timeout: 10000 });
  };
  // The rows on screen once one of them reads as expected (the list and the
  // reference reader are both fetched on first open, so the first answer
  // can be a moment behind the typing).
  const finds = async (query, expected) => {
    await page.locator("[data-search-screen] input").fill(query);
    await page
      .waitForFunction(
        (e) => [...document.querySelectorAll("[data-search-screen] [data-idx]")].some((b) => b.innerText.includes(e)),
        expected,
        { timeout: 8000 },
      )
      .catch(() => {});
    return page.evaluate(() =>
      [...document.querySelectorAll("[data-search-screen] [data-idx]")].map((b) => b.innerText.trim().replace(/\s*\n\s*/g, " / ")),
    );
  };
  const tap = async (label) => {
    await page.locator("[data-search-screen] [data-idx]", { hasText: label }).first().click();
    await page.waitForTimeout(400);
  };

  await openSearch();
  const verse = await finds("john 3:16", "John 3:16");
  must(verse[0]?.startsWith("John 3:16"), `a typed verse leads the results (${verse[0] ?? "nothing"})`);
  const spaced = await finds("rom 8 28", "Romans 8:28");
  must(spaced[0]?.startsWith("Romans 8:28"), `a verse typed with a space for its colon leads them too (${spaced[0] ?? "nothing"})`);
  const several = await finds("John 3:16, Ps 23", "Open 2 references");
  must(several[0]?.startsWith("Open 2 references"), `several references are offered as one page (${several[0] ?? "nothing"})`);
  const named = await finds("susanna", "Susanna");
  must(named.some((r) => r.startsWith("Susanna") && r.includes("Daniel 13")), `a passage known by name is found, with where it lives (${named[0] ?? "nothing"})`);
  const work = await finds("incarnation", "On the Incarnation");
  must(work.some((r) => r.startsWith("On the Incarnation")), "a work of the Fathers is found by its title");
  const screen = await finds("journal", "Your journal");
  must(screen.some((r) => r.startsWith("Your journal")), "a screen is found by its name");
  const mode = await finds("dark mode", "Reading mode");
  must(mode.length === 1 && mode[0].startsWith("Reading mode"), `a setting is found by the words a reader has for it (${mode.join("; ") || "nothing"})`);

  // And the rows go where they say.
  await finds("old calendar", "Calendar you follow");
  await tap("Calendar you follow");
  await page.waitForFunction(() => location.pathname.startsWith("/settings") && document.body.innerText.includes("Calendar you follow"), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(900);
  const settings = await page.evaluate(() => {
    const row = [...document.querySelectorAll("[data-route-content] :is(p, span, label)")].find((p) => p.textContent.trim() === "Calendar you follow" && p.getClientRects().length > 0);
    const top = row ? Math.round(row.getBoundingClientRect().top) : null;
    return { at: location.pathname + location.hash, top, tall: innerHeight, open: !!document.querySelector("[data-search-screen]:not([hidden])") };
  });
  must(settings.at.startsWith("/settings") && settings.top !== null && !settings.open, `the setting's row opens Settings (${settings.at})`);
  // Settings is three screens long on a phone and this one is in the middle.
  must(settings.top !== null && settings.top > 0 && settings.top < settings.tall, `with that setting on screen, not somewhere below (${settings.top} of ${settings.tall})`);

  await go(page, "/");
  await openSearch();
  await finds("john 3:16", "John 3:16");
  await tap("John 3:16");
  await page.waitForFunction(() => document.body.innerText.includes("For God so loved the world"), null, { timeout: 20000 }).catch(() => {});
  const chapter = await page.evaluate(() => ({ at: location.pathname + location.hash, text: document.body.innerText.includes("For God so loved the world") }));
  must(/^\/bible\/john\/3\/?#v16$/.test(chapter.at) && chapter.text, `the verse's row opens the chapter at that verse (${chapter.at})`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});
// ---- 15. The front door is the app's (1.6).
// The apps load one document, and it is the website's front door. Until 1.6
// it carried the website's whole front page too: the phone was handed it,
// drew it behind the splash, fetched its pictures, and then dropped it for
// Today. The export leaves it out now (app/page.tsx). If it comes back, the
// document grows and the pictures are asked for again, and both show here.
await section(15, async () => {
  console.log("\n15. The front door is the app's");
  const door = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
  const WEBSITE = /\/marketing\/|_widget_v2\.png|data-phone-pages/;
  must(!WEBSITE.test(door), `the one document does not carry the website's front page${WEBSITE.test(door) ? ` (it has "${WEBSITE.exec(door)[0]}")` : ""}`);
  must(door.includes("data-front-door"), "and still carries the mark that says it is the front door");
  const { ctx, page, asked, errors } = await open({ width: 390, height: 844, phone: true });
  await go(page, "/");
  await page
    .waitForFunction(() => document.body.innerText.toLowerCase().includes("verse of the day"), null, { timeout: 20000 })
    .catch(() => {});
  await page.waitForTimeout(2500);
  const today = await page.evaluate(() => document.body.innerText.toLowerCase().includes("verse of the day"));
  must(today, "Today is drawn on a cold open");
  const strays = asked.filter((p) => WEBSITE.test(p));
  must(strays.length === 0, `no picture of the website's front page is asked for${strays.length ? ` (${strays.slice(0, 3).join(", ")})` : ""}`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});
// ---- 16. A phone set to another language (1.6).
// 1.6 is built around Greek, Romanian and Filipino. On first open the app
// takes the phone's language, and the one search answers in it: a book is
// named and found as the reader's own Bible names it, a setting as the
// reader's Settings screen does. The words expected are read from the
// catalogs, so this follows them when a translation is corrected.
await section(16, async () => {
  console.log("\n16. A phone set to another language");
  const words = (code) => JSON.parse(fs.readFileSync(path.resolve(`lib/i18n/messages/${code}.json`), "utf8"));
  const rowsFor = (page) =>
    page.evaluate(() => [...document.querySelectorAll('[role="dialog"] button[data-idx]')].map((b) => b.innerText.replace(/\s*\n\s*/g, " / ")));
  const typed = async (page, query, expected) => {
    await page.locator('[role="dialog"] input').fill(query);
    await page
      .waitForFunction((e) => [...document.querySelectorAll('[role="dialog"] button[data-idx]')].some((b) => b.innerText.includes(e)), expected, { timeout: 8000 })
      .catch(() => {});
    return rowsFor(page);
  };
  const inTheBar = (page, word) =>
    page
      .waitForFunction((w) => [...document.querySelectorAll("nav a, nav button")].some((n) => n.innerText.trim() === w), word, { timeout: 20000 })
      .then(() => true)
      .catch(() => false);

  // Greek: the app comes up in Greek, and the search reads and answers in it.
  {
    const el = words("el");
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, locale: "el-GR" });
    await go(page, "/");
    must(await inTheBar(page, el["nav.today"]), `a phone set to Greek opens in Greek (the tab reads "${el["nav.today"]}")`);
    await page.locator(`button[aria-label="${el["search.open"]}"]:visible`).first().click();
    await page.locator('[role="dialog"] input').waitFor({ timeout: 10000 });
    const book = el["bible.books.john"];
    const verse = await typed(page, `${book} 3:16`, `${book} 3:16`);
    must(verse[0]?.startsWith(`${book} 3:16`), `a verse typed by the book's Greek name leads the results (${verse[0] ?? "nothing"})`);
    const setting = await typed(page, el["nav.settings"], el["nav.settings"]);
    must(setting.some((r) => r.startsWith(el["nav.settings"])), `Settings is found by its Greek name (${setting[0] ?? "nothing"})`);
    const english = await typed(page, "psalms", el["bible.books.psalms"]);
    must(english.some((r) => r.startsWith(el["bible.books.psalms"])), `and a book is still found by its English name, shown in Greek (${english[0] ?? "nothing"})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Filipino, from a phone that still calls it Tagalog.
  {
    const fil = words("fil");
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, locale: "tl-PH" });
    await go(page, "/");
    must(await inTheBar(page, fil["nav.today"]), `a phone that says Tagalog opens in Filipino (the tab reads "${fil["nav.today"]}")`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 17. Start here, and a verse as a picture (1.6; the card and its picture 1.8).
// Two things for the reader who is new, or who wants to send a verse to
// someone. Start here is seven doors to screens the app already has, so the
// check is that there are seven and that the first one opens. The Verse of
// the Day is the owner's pick B of round 10, flat since 2.1: the whole verse and
// three round actions, Save, Listen (only where the chapter has a recording)
// and Share, with a small ••• beside them. Share opens the verse picture's
// sheet (his "mix of A and B" of round 11): the picture drawn on the phone,
// its Look, Words and Size. With no share sheet in this browser Save
// downloads it, and what comes out has to be a real PNG of the size chosen.
/**
 * What draws a light over a verse's card, by its computed style: a pool behind
 * it, a halo round a mark, a glow round its words ("No spotlight, no glow").
 */
const litIn = (root) =>
  [root, ...root.querySelectorAll("*")]
    .filter((el) => {
      const s = getComputedStyle(el);
      return s.backgroundImage.includes("radial-gradient") || s.filter.includes("drop-shadow") || s.textShadow !== "none";
    })
    .map((el) => el.getAttribute("class") || el.tagName.toLowerCase());
await section(17, async () => {
  console.log("\n17. Start here, and a verse as a picture");
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  await go(page, "/discover/");
  await page.waitForFunction(() => document.body.innerText.includes("Start here"), null, { timeout: 20000 }).catch(() => {});
  const door = await page.evaluate(() => !!document.querySelector('a[href^="/start"]'));
  must(door, "Discover has the way in to Start here");
  // A test build has the seven questions in its place (section 96).
  if (!TEST_EXPORT) {
  await go(page, "/start/");
  await page.waitForFunction(() => document.querySelectorAll("ol > li").length >= 7, null, { timeout: 20000 }).catch(() => {});
  const steps = await page.evaluate(() => [...document.querySelectorAll("ol > li a")].map((a) => a.getAttribute("href")));
  must(steps.length === 7, `Start here lists its seven steps (${steps.length})`);
  must(steps.every((href) => inBundle(OUT, href.endsWith("/") ? href : `${href}/`)), "and every step is a screen this bundle carries");
  // 1.7: a phone page. Its own bar alone, the Pantocrator whole at the top,
  // and after the steps the door to Your first Liturgy.
  const frame = await page.evaluate(() => {
    const img = document.querySelector("[data-route-content] header img");
    const ol = document.querySelector("[data-route-content] ol");
    const door = document.querySelector('[data-route-content] a[href^="/start/first-liturgy"]');
    return {
      bars: document.querySelectorAll("[data-mobile-topbar]").length,
      backBar: !!document.querySelector("div.topbar-safe:not([data-mobile-topbar]) > button[aria-label]"),
      icon: img ? { ok: img.complete && img.naturalWidth > 0, src: img.getAttribute("src"), w: Math.round(img.getBoundingClientRect().width), natural: img.naturalWidth } : null,
      guide: !!door,
      guideAfterSteps: !!(ol && door && ol.compareDocumentPosition(door) & Node.DOCUMENT_POSITION_FOLLOWING),
    };
  });
  must(frame.bars === 1 && !frame.backBar, `Start here has its own bar and no second one (${frame.bars} bar${frame.bars === 1 ? "" : "s"}${frame.backBar ? ", and the back bar" : ""})`);
  must(Boolean(frame.icon) && frame.icon.ok && frame.icon.src === "/sections/prayers.v4.jpg" && frame.icon.w * 2 <= frame.icon.natural + 2, `the Pantocrator at the top, cut close to the face, never enlarged past its pixels (${frame.icon ? `${frame.icon.w}px wide of ${frame.icon.natural}` : "none"})`);
  must(frame.guide && frame.guideAfterSteps, "after the steps, the door to Your first Liturgy");
  await page.screenshot({ path: path.join(SHOTS, "start-phone.png"), fullPage: true });
  await page.locator("ol > li a").first().click();
  await page.waitForFunction(() => location.pathname.startsWith("/prayers/learning/"), null, { timeout: 15000 }).catch(() => {});
  const first = await page.evaluate(() => location.pathname);
  must(first.startsWith("/prayers/learning/what-is-prayer"), `the first step opens the first lesson (${first})`);
  }

  await go(page, "/");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const recorded = JSON.parse(fs.readFileSync(path.resolve("data/readAloud/index.json"), "utf8"));
  await page.waitForFunction(() => [...document.querySelectorAll("article")].some((a) => /verse of the day/i.test(a.innerText)), null, { timeout: 20000 }).catch(() => {});
  const card = page.locator("article", { hasText: en["today.verseOfDay"] }).first();
  const seen = await card
    .evaluate((a) => ({
      actions: [...a.querySelectorAll("button[aria-label]")].map((b) => b.getAttribute("aria-label")),
      href: a.querySelector("a[href^='/bible/']")?.getAttribute("href") ?? "",
      clamped: !!a.querySelector("[class*='line-clamp']"),
    }))
    .catch(() => ({ actions: [], href: "", clamped: true }));
  const glow = await card.evaluate(litIn).catch(() => ["no card"]);
  must(glow.length === 0, `the verse card stands on the page's flat ground, no light behind it or round its cross (${glow.join("; ") || "none"})`);
  const [, vodBook, vodChapter] = /^\/bible\/([a-z0-9-]+)\/(\d+)/.exec(seen.href) ?? [];
  const heard = recorded.includes(`${vodBook}/${vodChapter}`);
  const wantActions = [en["common.save"], ...(heard ? [en["readAloud.listen"]] : []), en["common.share"], en["today.verse.moreActions"]];
  must(
    JSON.stringify(seen.actions) === JSON.stringify(wantActions),
    `the verse card's actions are ${wantActions.join(", ")}, Listen ${heard ? "with" : "without"} a recording of ${vodBook} ${vodChapter} (${seen.actions.join(", ") || "none"})`,
  );
  must(!seen.clamped, "and its verse is whole, never cut to a few lines");

  // A PNG says its own size in bytes 16 to 23.
  const savePicture = async (sheet, label) => {
    const saved = await Promise.all([
      page.waitForEvent("download", { timeout: 20000 }),
      sheet.getByRole("button", { name: en["common.save"], exact: true }).click(),
    ]).then(([d]) => d).catch(() => null);
    if (!saved) return null;
    const to = path.join(SHOTS, `verse-picture-${label}.png`);
    await saved.saveAs(to);
    const png = fs.readFileSync(to);
    const isPng = png.subarray(1, 4).toString("latin1") === "PNG";
    return { name: saved.suggestedFilename(), width: isPng ? png.readUInt32BE(16) : 0, height: isPng ? png.readUInt32BE(20) : 0, kb: Math.round(png.length / 1024) };
  };
  // Painted, and not only sized: its ground is solid where nothing was before.
  const previewIs = (w, h) =>
    page
      .waitForFunction(([pw, ph]) => {
        const c = document.querySelector('[role="dialog"] canvas[role="img"]');
        return !!c && c.width === pw && c.height === ph && c.getContext("2d").getImageData(Math.floor(pw / 2), 2, 1, 1).data[3] === 255;
      }, [w, h], { timeout: 15000 })
      .then(() => true)
      .catch(() => false);

  await tap(card.getByRole("button", { name: en["common.share"], exact: true }));
  const sheet = page.getByRole("dialog", { name: en["picture.title"] });
  await sheet.waitFor({ timeout: 15000 }).catch(() => {});
  const drawn = await previewIs(540, 960);
  const opened = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"]');
    return {
      tabs: [...(d?.querySelectorAll('[role="tab"]') ?? [])].map((b) => (b.textContent ?? "").trim()),
      // The Look row (its first group); the tab's other rows press too.
      looks: d?.querySelector('[role="tabpanel"] [role="group"]')?.querySelectorAll(':scope > button[aria-pressed]').length ?? 0,
    };
  });
  must(
    JSON.stringify(opened.tabs) === JSON.stringify([en["picture.tab.look"], en["picture.tab.words"], en["ui.size"]]) && opened.looks === 6,
    `Share opens the verse picture: its tabs ${opened.tabs.join(", ") || "none"}, and ${opened.looks} looks`,
  );
  must(drawn, "and the picture is drawn as a story, 9 by 16");
  const story = await savePicture(sheet, "story");
  must(Boolean(story) && story.width === 1080 && story.height === 1920, `Save makes a PNG of a story's size (${story ? `${story.width} by ${story.height}, ${story.kb} KB` : "nothing came out"})`);
  must(Boolean(story) && /^purify-[a-z0-9-]+\.png$/.test(story.name), `named for its verse (${story?.name ?? "none"})`);
  await page.screenshot({ path: path.join(SHOTS, "verse-picture-sheet.png") });

  // The Christ look in a square: the icon from the bundle above, the verse under it.
  await tap(sheet.getByRole("button", { name: en["picture.look.christ"], exact: true }));
  await tap(sheet.getByRole("tab", { name: en["ui.size"] }));
  await tap(sheet.getByRole("button", { name: new RegExp(`^${en["picture.shape.square"]}`) }));
  must(await previewIs(540, 540), "the Christ look as a square is drawn");
  const square = await savePicture(sheet, "christ-square");
  must(Boolean(square) && square.width === 1080 && square.height === 1080, `and comes out a square (${square ? `${square.width} by ${square.height}, ${square.kb} KB` : "nothing came out"})`);
  await page.screenshot({ path: path.join(SHOTS, "verse-picture-christ.png") });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);

  // What the card's ••• offered stays one tap away, beside the three.
  await tap(card.getByRole("button", { name: en["today.verse.moreActions"] }));
  await page.waitForTimeout(600);
  const more = await page.evaluate(() =>
    [...(document.querySelector('[role="dialog"]')?.querySelectorAll("button") ?? [])].map((b) => (b.textContent ?? "").trim()).filter(Boolean),
  );
  must(
    ["today.verse.openChapter", "today.verse.copyVerseText", "today.verse.copyLink"].every((k) => more.includes(en[k])),
    `its ••• keeps the chapter, the copy and the link (${more.join(", ") || "nothing"})`,
  );
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});
// ---- 18. The start does not read every saint's life (1.6).
// lib/saints/saints.ts is every profile with its life, 484 KB of source, and
// until 1.6 the calendar imported it, so the code a cold open reads carried
// all of it. The calendar reads the saints in brief now (lib/saints/brief.ts).
// The unit test follows the imports. This opens the app and reads the files
// the start asked for, looking for a line that only a life has, and then
// opens the saints screen to be sure the line can be found at all.
await section(18, async () => {
  console.log("\n18. The start, and the saints' lives");
  const registry = fs.readFileSync(path.resolve("lib/saints/saints.ts"), "utf8");
  // Sixty letters, spaces and commas from the first life: plain enough that
  // no bundler writes them any other way.
  const mark = (registry.slice(registry.indexOf("life: [")).match(/[A-Za-z][A-Za-z ,]{58}[A-Za-z]/) ?? [""])[0];
  must(mark.length === 60, `a line from a saint's life to look for ("${mark.slice(0, 36)}...")`);
  const carriesLives = (p) => {
    const file = path.join(OUT, p);
    return p.endsWith(".js") && fs.existsSync(file) && fs.readFileSync(file, "utf8").includes(mark);
  };
  const { ctx, page, asked, errors } = await open({ width: 390, height: 844, phone: true });
  // What a start needs, and not what the app makes ready in its idle moments after it: from 2.1 that begins 400 ms after
  // the load and reads the saints' own page ahead (lib/nav/readyAhead.ts). It waits for a reader who is still, and
  // this one never is.
  await ctx.addInitScript(() => setInterval(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" })), 100));
  await go(page, "/");
  await page.waitForFunction(() => document.body.innerText.toLowerCase().includes("verse of the day"), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const atStart = asked.filter((p) => p.endsWith(".js"));
  const withLives = atStart.filter(carriesLives);
  must(atStart.length > 10 && withLives.length === 0, `the cold open read ${atStart.length} script files and none carries the lives${withLives.length ? ": " + withLives.join(", ") : ""}`);

  // The calendar still knows its saints. November 13 is St. John Chrysostom,
  // a fixed day: his name links his profile and his icon is drawn.
  await go(page, "/calendar/?m=2026-11&d=2026-11-13");
  await page.waitForFunction(() => !!document.querySelector('a[href^="/saints/john-chrysostom"]'), null, { timeout: 20000 }).catch(() => {});
  const kept = await page.evaluate(() => {
    const link = document.querySelector('a[href^="/saints/john-chrysostom"]');
    const icon = [...document.querySelectorAll("img")].some((img) => (img.getAttribute("src") ?? "").includes("john-chrysostom"));
    return { link: !!link, name: link?.textContent ?? "", icon };
  });
  must(kept.link && kept.icon, `the calendar keeps St. John Chrysostom on November 13, with his icon and the way to his profile (${kept.name.trim().slice(0, 40)})`);
  const stillNone = asked.filter(carriesLives);
  must(stillNone.length === 0, `and the calendar did not read the lives to do it${stillNone.length ? ": " + stillNone.join(", ") : ""}`);

  const before = asked.length;
  await go(page, "/saints/");
  await page.waitForFunction(() => document.querySelectorAll('a[href^="/saints/"]').length > 20, null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1500);
  // A set: the router asks for a screen's script files twice over.
  const later = [...new Set(asked.slice(before))].filter(carriesLives);
  must(later.length > 0, `the saints screen reads them when it is opened, so the line can be found (in ${later.length} file, ${Math.round(fs.statSync(path.join(OUT, later[0] ?? "")).size / 1024)} KB)`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});
// ---- 19. The splash is not lifted onto the wrong language (1.6).
// The apps are built in English and corrected on the device. Until 1.6 the
// splash lifted before that was done, so a phone set to Greek showed Today in
// English for a moment on every cold start. The first screen now waits for its
// language (lib/i18n/launchLanguage.ts) and so does the splash. The bridge
// says when it lifts it, data-launch on <html>, and this reads the screen on
// that frame: what a reader sees the instant the logo goes.
await section(19, async () => {
  console.log("\n19. The splash, and the language under it");
  const words = (code) => JSON.parse(fs.readFileSync(path.resolve(`lib/i18n/messages/${code}.json`), "utf8"));
  const english = words("en")["nav.today"];
  // Every frame from the first: the first tab's word and the page's language,
  // noted when either changes, and the frame the splash is lifted on.
  const watch = () => {
    const log = { frames: [], lift: null };
    window.__launch = log;
    const frame = () => {
      const root = document.documentElement;
      if (root) {
        const word = document.querySelector("[data-tab-label]")?.textContent?.trim() ?? "";
        const last = log.frames[log.frames.length - 1];
        if (!last || last[0] !== word || last[1] !== root.lang) log.frames.push([word, root.lang]);
        if (log.lift === null && root.dataset.launch === "ready") log.lift = { word, lang: root.lang, today: !!document.querySelector("[data-route-content]") };
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  const launch = async ({ locale, set }) => {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, locale, set });
    await ctx.addInitScript(watch);
    await go(page, "/");
    await page.waitForFunction(() => window.__launch?.lift, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const log = await page.evaluate(() => window.__launch);
    await ctx.close();
    return { log, errors };
  };

  const greek = words("el")["nav.today"];
  {
    const { log, errors } = await launch({ locale: "el-GR" });
    const shown = log.frames.map(([word]) => word).filter(Boolean);
    must(log.lift?.today && log.lift.word === greek && log.lift.lang === "el", `a phone set to Greek: the splash lifts onto Greek (the first tab reads "${log.lift?.word}", lang="${log.lift?.lang}")`);
    must(shown.length > 0 && !shown.includes(english), `and the tab bar was never drawn in English first (${shown.join(", ") || "nothing drawn"})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  }
  {
    // The reader chose English on this phone. The phone's own language must not overrule that.
    const { log } = await launch({ locale: "el-GR", set: { "CapacitorStorage.purify_locale": "en" } });
    must(log.lift?.today && log.lift.word === english && log.lift.lang === "en", `a Greek phone whose reader chose English stays in English (the first tab reads "${log.lift?.word}")`);
  }
  {
    // And the other way: Romanian chosen on a phone set to English.
    const romanian = words("ro")["nav.today"];
    const { log } = await launch({ locale: "en-US", set: { "CapacitorStorage.purify_locale": "ro" } });
    const shown = log.frames.map(([word]) => word).filter(Boolean);
    must(log.lift?.today && log.lift.word === romanian && !shown.includes(english), `an English phone whose reader chose Romanian opens in Romanian, never English first (the first tab reads "${log.lift?.word}")`);
  }
  {
    const { log } = await launch({ locale: "en-US" });
    must(log.lift?.today && log.lift.word === english, `a phone set to English: the splash lifts onto Today as before (the first tab reads "${log.lift?.word}")`);
  }
  {
    // A language the app does not carry: it opens as built, and it does open.
    const { log } = await launch({ locale: "ja-JP" });
    must(log.lift?.today && log.lift.word === english, `a phone set to a language the app does not carry opens in English (the first tab reads "${log.lift?.word}")`);
  }
});
// ---- 20. The screens a server wrote in English follow the phone's language (1.6).
// A server component that looks a phrase up writes a string into the page, and
// in the export the server ran once, in English. Until 1.6 that froze the
// Discover tab, the reading room and a dozen headings in English on every
// phone, though each line was already translated. They are <T> islands now
// (components/i18n/T.tsx). The unit test holds the source; this opens the
// screens on a phone set to Greek and reads them.
await section(20, async () => {
  console.log("\n20. Discover and the reading room, on a phone set to Greek");
  const words = (code) => JSON.parse(fs.readFileSync(path.resolve(`lib/i18n/messages/${code}.json`), "utf8"));
  const en = words("en");
  const el = { ...en, ...words("el") };
  // Only lines Greek has its own words for can show which language is drawn.
  const told = (keys) => keys.filter((k) => el[k] && el[k] !== en[k]);
  // A heading set in capitals is read back in capitals, and Greek capitals
  // drop their accents, so both sides are compared without case or accent.
  const fold = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const read = async (page, to, keys) => {
    await go(page, to);
    const first = el[told(keys)[0]];
    await page.waitForFunction((w) => document.body.innerText.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().includes(w), fold(first), { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    const text = fold(await page.evaluate(() => document.querySelector("[data-route-content]")?.innerText ?? document.body.innerText));
    const has = (w) => text.includes(fold(w));
    return { greek: told(keys).filter((k) => has(el[k])), english: told(keys).filter((k) => has(en[k]) && !has(el[k])), of: told(keys).length };
  };
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, locale: "el-GR" });

  // 1.7: the library first (the owner's pick of 2026-10-15). The plate's
  // sentence, the History band and the reading-room card left the screen;
  // the search field and the Reading and Walkthroughs tiles came.
  // 2.1 (the fifty, 10): the search field left Discover; the bar's search is its one search.
  // 2.1: the doors are tiles, each its name and, for a reader who has not said they are Orthodox, its line.
  const discover = await read(page, "/discover/", [
    "discover.tile.saints", "discover.tile.reading", "discover.tile.history", "discover.tile.councils",
    "discover.tile.theology", "discover.tile.calendar", "nav.discoverMenu.walkthroughs", "discover.tile.start",
    "discover.tile.parishes", "nav.shop", "nav.community",
    "discover.tile.saintsBlurb", "discover.tile.readingBlurb", "discover.tile.historyBlurb", "discover.tile.councilsBlurb",
    "discover.tile.theologyBlurb", "discover.tile.chantsBlurb", "discover.tile.calendarBlurb", "discover.tile.walkthroughsBlurb",
    ...(TEST_EXPORT ? [] : ["discover.tile.startBlurb"]), "discover.tile.parishesBlurb", "community.subtitle",
  ]);
  must(discover.of >= 11 && discover.greek.length === discover.of, `Discover: ${discover.greek.length} of ${discover.of} lines are in Greek`);
  must(discover.english.length === 0, `and none is still in English${discover.english.length ? ": " + discover.english.join(", ") : ""}`);

  // 1.7: the reading room is rows of covers (the owner's note 18): their
  // names, the passions on their row, and the rest of the library.
  const reading = await read(page, "/reading/", [
    "reading.row.begin", "reading.row.passions", "reading.row.virtues", "reading.row.life", "reading.row.short",
    "reading.theme.gluttony", "reading.theme.anger", "reading.tradition.greek", "reading.tradition.latin",
    "reading.row.alsoInLibrary", "reading.surface.councils", "reading.surface.councilsBlurb", "reading.surface.topics", "reading.surface.topicsBlurb",
  ]);
  must(reading.of >= 8 && reading.greek.length === reading.of, `the reading room: ${reading.greek.length} of ${reading.of} lines are in Greek`);
  must(reading.english.length === 0, `and none is still in English${reading.english.length ? ": " + reading.english.join(", ") : ""}`);

  // The heading alone since 2.1 (round 12, 14): "Lives and writings" no longer stands over it.
  const saints = await read(page, "/saints/", ["saints.h1"]);
  must(saints.of >= 1 && saints.greek.length === saints.of, `the saints' heading is in Greek (${saints.greek.length} of ${saints.of})`);
  // The page's name alone as its title since 2.1 (round 12, 14 and 15, the Theology chat): no second heading under it.
  const councils = await read(page, "/councils/", ["councils.eyebrow"]);
  must(councils.of >= 1 && councils.greek.length === councils.of, `the councils' heading is in Greek (${councils.greek.length} of ${councils.of})`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();

  // And a phone set to English reads what it always read.
  {
    const { ctx, page } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/discover/");
    await page.waitForFunction((w) => document.body.innerText.includes(w), en["discover.tile.saints"], { timeout: 20000 }).catch(() => {});
    const text = await page.evaluate(() => document.body.innerText);
    // 1.7: the library first (the owner's pick of 2026-10-15).
    const lines = ["discover.tile.saints", "discover.tile.reading", "discover.tile.calendar", "nav.discoverMenu.walkthroughs", "discover.tile.start", "nav.community"];
    const there = lines.filter((k) => text.toLowerCase().includes(en[k].toLowerCase()));
    must(there.length === lines.length, `a phone set to English: Discover reads as it should (${there.length} of ${lines.length} lines)`);
    // The History band and the reading room's card left the screen: History
    // and Reading are tiles now.
    const cta = en["study.history.exploreTimeline"];
    must(!text.toLowerCase().includes(cta.toLowerCase()) && !text.includes(en["reading.enterReadingRoom"]), `and the History band and the reading-room card are gone ("${cta}")`);
    await ctx.close();
  }
});
// ---- 21. What every page of the export carries (1.6).
// Whatever a layout, the not-found page or the root metadata writes is
// written into EVERY page's payload, so a kilobyte there is two megabytes of
// the app. Three such things were found in 1.6 and came out: the names of
// thirty-six components (now two frames), the whole "page not found" screen
// (now one reference), and the website's link-preview tags (now a title).
// The unit tests hold the source. This reads the built files, with no
// browser, so the gain cannot quietly go back.
await section(21, async () => {
  console.log("\n21. What every page carries");
  // The layout's and the head's own files leave the bundle since 1.9
  // (scripts/native-build.mjs, pruneRouterFiles), which keeps John 1's copies
  // in .release-logs/router-files/ for this check. An older export still
  // holds them beside the page.
  const at = (file) => {
    const inBundleFile = path.join(OUT, "bible", "john", "1", file);
    return fs.readFileSync(fs.existsSync(inBundleFile) ? inBundleFile : path.resolve(".release-logs/router-files", file), "utf8");
  };
  const routerFiles = ["__next._index.txt", "__next._tree.txt", "__next._head.txt"].filter((f) => fs.existsSync(path.join(OUT, "bible", "john", "1", f)) || fs.existsSync(path.join(OUT, f)));
  must(routerFiles.length === 0, `no page carries the router files that only led to pruned segment files${routerFiles.length ? ": " + routerFiles.join(", ") : ""} (they were 7.0 MB packed)`);
  // One line of a payload per client component it names.
  const named = (text) => text.split("\n").filter((row) => /^[0-9a-f]+:I\[/.test(row)).map((row) => (row.match(/"([^"]*)"\]$/) ?? [])[1] ?? "");
  const layout = named(at("__next._index.txt"));
  must(layout.includes("RootFrame") && layout.length <= 8, `the root layout's file names ${layout.length} components, the frame among them (it was 26)`);
  const page = at("index.txt");
  const inPage = named(page);
  must(inPage.includes("AppFrame") && !inPage.includes("MobileTabBar") && !inPage.includes("PrayerSyncBridge"), "a chapter names the two frames and not the parts inside them");
  must(inPage.includes("NotFoundScreen") && !page.includes("min-h-screen bg-night flex items-center justify-center"), "and carries a reference to the not-found screen, not the screen");
  // Next 16.4 writes no head file: the head's rows (its meta, then its title
  // with the manifest and icon links) are in the page's own payload, and are
  // read from there, whole, against the same three conditions.
  const headFile = ["bible/john/1/__next._head.txt", "__next._head.txt"].some((f) => fs.existsSync(path.join(OUT, f))) || fs.existsSync(path.resolve(".release-logs/router-files", "__next._head.txt"));
  const head = headFile ? at("__next._head.txt") : page.split("\n").filter((row) => /^[0-9a-f]+:\[\["\$","(title|meta)",/.test(row)).join("\n");
  // The manifest and icon links stay: Next writes those itself, from the files of those names.
  must(head.includes("John 1") && !/og:|twitter:|"keywords"|"canonical"|"description"|"author"/.test(head) && head.length < 2000, `its head is its title, with none of the website's link-preview tags (${(head.length / 1024).toFixed(1)} KB, it was 3.6 KB)`);
  const websiteOnly = ["opengraph-image.png", "sitemap.xml", "robots.txt", "llms.txt"].filter((f) => fs.existsSync(path.join(OUT, f)));
  must(websiteOnly.length === 0, `the bundle holds none of the files only a website needs${websiteOnly.length ? ": " + websiteOnly.join(", ") : ""}`);
  // Nor the content package: 32.7 MB of the app's text for an on-device store
  // that no screen reads. The layer is switched off (lib/content/enabled.ts).
  must(!fs.existsSync(path.join(OUT, "content")), "nor the content package no screen reads (it was 32.7 MB)");
  // The fourth (1.6): a chapter drew twenty-six client components straight
  // from its page, on each of 1,362 chapters. They are one screen now
  // (components/bible/ChapterScreen.tsx), and the page names it, the reader,
  // the rail, and the phone's round plates with the buttons they hold (1.8).
  const gone = ["ReaderPrefsProvider", "BookSwitcher", "TranslationSwitcher", "ChapterEnd", "BibleSearch", "BookChapterSidebar", "ChapterDiscussions"].filter((n) => inPage.includes(n));
  must(inPage.includes("ChapterScreen") && gone.length === 0, `a chapter names its screen and not the parts inside it${gone.length ? " (still named: " + gone.join(", ") + ")" : ""}`);
  must(inPage.length <= 20, `it names ${inPage.length} client components in all (it was 38)`);
  must(page.length < 40 * 1024, `John 1 is ${(page.length / 1024).toFixed(1)} KB to read (it was 68.1 KB at 1.5.2, and 51.1 before the screen)`);
  // The fifth (2.1): the eight pre-paint scripts of app/layout.tsx run once,
  // from the front door's document; an inner page carries their tags and not
  // their words (scripts/lib/prepaint-words.mjs; 7.5 MB packed on 2026-12-09).
  // The step's own reading says what is left to empty: nothing in a page,
  // everything in the front door's payload, which keeps them.
  const left = (file) => {
    const { inline, texts } = blankPrepaint(fs.readFileSync(path.join(OUT, file)));
    return inline + texts;
  };
  const inner = ["bible/john/1/index.txt", "saints/basil-the-great/index.txt", "prayers/index.txt"].filter((f) => fs.existsSync(path.join(OUT, f)));
  const carrying = inner.filter((f) => left(f) > 0);
  must(inner.length === 3 && carrying.length === 0, `a page carries the pre-paint scripts' tags and not their words${carrying.length ? " (still carried: " + carrying.join(", ") + ")" : ""}`);
  must(left("index.txt") >= 8, "and the front door's own payload keeps all eight");
});
// ---- 22. The day's readings, the calendar's date and a saint's feast day, in the reader's language (1.6).
// Three things a screen drew straight from English data, whatever the phone
// was set to: a reading's reference ("Luke 13:31-35"), the long date over the
// calendar's feast panel ("Friday · November 13, 2026") and a saint's feast
// day ("Εορτή August 9": the label from the catalog, the date not). The book
// is named from the catalog now (referenceIn, lib/bible/books.ts) and the
// dates are written by the device (formatLongDateDual, lib/saints/feastDay.ts).
// The unit tests hold the rules. This opens the screens on a phone set to
// Greek, on a fixed day, and reads them.
await section(22, async () => {
  console.log("\n22. Readings, the calendar's date and feast days, on a phone set to Greek");
  const words = (code) => JSON.parse(fs.readFileSync(path.resolve(`lib/i18n/messages/${code}.json`), "utf8"));
  const en = words("en");
  const el = { ...en, ...words("el") };
  const fold = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const plain = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const ENGLISH_DAY = new RegExp(`(${MONTHS.join("|").toLowerCase()}) \\d`);
  // Friday, November 13, 2026: Saint John Chrysostom, with readings of his own.
  const NOW = new Date("2026-11-13T10:30:00");
  const start = async (options) => {
    const opened = await open({ width: 390, height: 844, phone: true, ...options });
    await opened.page.clock.setFixedTime(NOW);
    return opened;
  };

  // Every link into a chapter at a verse, with the book its address names.
  const readingsOn = async (page, to) => {
    await go(page, to);
    await page.waitForFunction(() => document.querySelector('a[href*="/bible/"][href*="#v"]'), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(900);
    return page.evaluate(() =>
      [...document.querySelectorAll('a[href*="/bible/"][href*="#v"]')].map((a) => ({
        slug: (a.getAttribute("href").match(/\/bible\/([^/]+)\//) ?? [])[1] ?? "",
        text: (a.textContent ?? "").replace(/\s+/g, " ").trim(),
      })),
    );
  };
  // Sorted by the name each reference opens with: the reader's own, or English.
  const sorted = (refs, names) => {
    const own = [];
    const english = [];
    for (const r of refs) {
      const mine = names[`bible.books.${r.slug}`];
      const eng = en[`bible.books.${r.slug}`];
      if (!mine || !eng) continue;
      const text = fold(r.text);
      if (new RegExp(`${plain(fold(mine))} \\d`).test(text)) own.push(r.text);
      else if (new RegExp(`(^|[^a-z])${plain(fold(eng))} \\d`).test(text)) english.push(r.text);
    }
    return { own, english };
  };
  // The date as the screen's own engine writes it, so this does not depend
  // on Node and the phone agreeing about Greek.
  const longDate = (page, locale, old) =>
    page.evaluate(
      ([l, isOld, at]) => {
        const d = new Date(at);
        const day = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12));
        const weekday = new Intl.DateTimeFormat(l, { weekday: "long", timeZone: "UTC" }).format(day);
        if (!isOld) return `${weekday} · ${new Intl.DateTimeFormat(l, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(day)}`;
        const julian = new Date(day);
        julian.setUTCDate(julian.getUTCDate() - 13);
        const dayOf = new Intl.DateTimeFormat(l, { month: "long", day: "numeric", timeZone: "UTC" });
        return `${weekday} · ${dayOf.format(day)} / ${dayOf.format(julian)}, ${day.getUTCFullYear()}`;
      },
      [locale, old, NOW.getTime()],
    );
  const screenReads = async (page, wanted) => {
    await page.waitForFunction((w) => document.body.innerText.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().includes(w), fold(wanted), { timeout: 20000 }).catch(() => {});
    return fold(await page.evaluate(() => document.body.innerText)).includes(fold(wanted));
  };

  const { ctx, page, errors } = await start({ locale: "el-GR" });

  const today = sorted(await readingsOn(page, "/"), el);
  must(today.own.length >= 2 && today.english.length === 0, `Today names the book of each reading in Greek (${today.own.length}: ${today.own.slice(0, 2).join(" | ")})${today.english.length ? ", but not: " + today.english.join(" | ") : ""}`);
  // A book's Greek name is longer than its English one. A reference too long
  // for its row goes onto a second line; it is not cut short with three dots,
  // which hid the verses.
  const cutShort = (page) =>
    page.evaluate(() =>
      [...document.querySelectorAll('a[href*="/bible/"][href*="#v"] span')]
        .filter((s) => s.scrollWidth > s.clientWidth + 1 && getComputedStyle(s).overflowX !== "visible")
        .map((s) => (s.textContent ?? "").trim()),
    );
  const cut = await cutShort(page);
  must(cut.length === 0, `and none is cut short on its row${cut.length ? ": " + cut.join(" | ") : ""}`);
  // A browser may break a line after a hyphen, which left "24-" at the end
  // of one line and "28" alone on the next. Each range of verses is kept
  // whole (components/bible/Reference.tsx): outside those kept parts, no
  // reference has a hyphen between two digits left.
  const looseRanges = (page) =>
    page.evaluate(() =>
      [...document.querySelectorAll('a[href*="/bible/"][href*="#v"]')]
        .map((a) => {
          const copy = a.cloneNode(true);
          for (const kept of copy.querySelectorAll("span.whitespace-nowrap")) kept.remove();
          return { whole: (a.textContent ?? "").trim(), rest: (copy.textContent ?? "").trim() };
        })
        .filter((r) => /\d-\d/.test(r.rest))
        .map((r) => r.whole),
    );
  const loose = await looseRanges(page);
  must(loose.length === 0, `and no range of verses can be broken at its hyphen${loose.length ? ": " + loose.join(" | ") : ""}`);
  {
    const narrow = await start({ locale: "el-GR", width: 360 });
    const rows = await readingsOn(narrow.page, "/");
    const cutNarrow = await cutShort(narrow.page);
    must(rows.length >= 2 && cutNarrow.length === 0, `nor on a narrow phone, 360 wide (${rows.length} readings)${cutNarrow.length ? ": " + cutNarrow.join(" | ") : ""}`);
    // On the same narrow phone a saint's row keeps its feast day on one
    // line. With the month in full, 117 of 157 cards put it on two (the
    // list's cards until 2026-12-18; its rows since, the page in three layers).
    await go(narrow.page, "/saints/");
    await narrow.page.waitForFunction(() => document.querySelectorAll(".cv-row a").length > 50, null, { timeout: 20000 }).catch(() => {});
    await narrow.page.waitForTimeout(900);
    const feastRows = await narrow.page.evaluate(() => {
      const out = { cards: 0, twoLines: [] };
      for (const card of document.querySelectorAll(".cv-row a")) {
        // Lay the row out though it is off the screen.
        card.parentElement.style.contentVisibility = "visible";
        const feast = card.querySelector("[data-saint-feast]");
        if (!feast) continue;
        out.cards += 1;
        const line = parseFloat(getComputedStyle(feast).lineHeight) || 16;
        if (Math.round(feast.getBoundingClientRect().height / line) > 1) out.twoLines.push((feast.textContent ?? "").trim());
      }
      return out;
    });
    must(feastRows.cards >= 100 && feastRows.twoLines.length === 0, `and there each saint's row keeps its feast day on one line (${feastRows.cards} rows)${feastRows.twoLines.length ? ", but " + feastRows.twoLines.length + " take two: " + feastRows.twoLines.slice(0, 2).join(" | ") : ""}`);
    await narrow.ctx.close();
  }
  const bible = sorted(await readingsOn(page, "/bible/"), el);
  must(bible.own.length >= 1 && bible.english.length === 0, `the Bible tab's reading for the day is named in Greek (${bible.own.length}: ${bible.own[0] ?? "none"})${bible.english.length ? ", but not: " + bible.english.join(" | ") : ""}`);
  const bibleLoose = await looseRanges(page);
  const calendar = sorted(await readingsOn(page, "/calendar/"), el);
  const calendarLoose = await looseRanges(page);
  must(calendar.own.length >= 2 && calendar.english.length === 0, `and so are the calendar's (${calendar.own.length})${calendar.english.length ? ", but not: " + calendar.english.join(" | ") : ""}`);
  must(bibleLoose.length === 0 && calendarLoose.length === 0, `on the Bible tab and the calendar no range of verses can be broken either${bibleLoose.length + calendarLoose.length ? ": " + [...bibleLoose, ...calendarLoose].slice(0, 2).join(" | ") : ""}`);

  const greekDate = await longDate(page, "el", false);
  const englishDate = await longDate(page, "en", false);
  must(await screenReads(page, greekDate), `the calendar's date is written in Greek ("${greekDate}")`);
  must(!fold(await page.evaluate(() => document.body.innerText)).includes(fold(englishDate)), `and not in English ("${englishDate}")`);

  // The saints' list: every card whose feast is a fixed day gives it in Greek.
  const briefs = JSON.parse(fs.readFileSync(path.resolve("data/calendar/profiled-saints.json"), "utf8"));
  const dayOf = (feast) => {
    const found = /^([A-Z][a-z]+) (\d{1,2})$/.exec(feast);
    return found && MONTHS.includes(found[1]) ? [MONTHS.indexOf(found[1]), Number(found[2])] : null;
  };
  const fixed = briefs.filter((b) => dayOf(b.feastDays[0])).map((b) => ({ slug: b.slug, day: dayOf(b.feastDays[0]) }));
  await go(page, "/saints/");
  await page.waitForFunction(() => document.querySelectorAll('a[href^="/saints/"]').length > 50, null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(900);
  const cards = await page.evaluate(
    ([list, label]) => {
      const squash = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ");
      // The card abbreviates the month: its last row has two more things on it.
      const write = new Intl.DateTimeFormat("el", { month: "short", day: "numeric", timeZone: "UTC" });
      const out = { drawn: 0, greek: 0, missed: [] };
      for (const { slug, day } of list) {
        const card = document.querySelector(`a[href="/saints/${slug}/"], a[href="/saints/${slug}"]`);
        if (!card) continue;
        const text = squash(card.textContent);
        // The card set above the list (the Theotokos) gives no feast day.
        if (!text.includes(`${squash(label)} `)) continue;
        out.drawn += 1;
        const wanted = squash(`${label} ${write.format(new Date(Date.UTC(2028, day[0], day[1], 12)))}`);
        if (text.includes(wanted)) out.greek += 1;
        else out.missed.push(slug);
      }
      return out;
    },
    [fixed, el["saints.feastLabel"]],
  );
  must(cards.drawn >= 100 && cards.greek === cards.drawn, `the saints' list gives ${cards.greek} of ${cards.drawn} feast days in Greek${cards.missed.length ? " (not: " + cards.missed.slice(0, 4).join(", ") + ")" : ""}`);
  const listText = fold(await page.evaluate(() => [...document.querySelectorAll('a[href^="/saints/"]')].map((a) => a.textContent).join("\n")));
  const stillEnglish = listText.match(new RegExp(`${plain(fold(el["saints.feastLabel"]))} ${ENGLISH_DAY.source}`, "g")) ?? [];
  must(stillEnglish.length === 0, `and none with an English month${stillEnglish.length ? ": " + stillEnglish.slice(0, 3).join(", ") : ""}`);

  // One saint's own screen: the feast days among the facts under the name.
  const chrysostom = briefs.find((b) => b.slug === "john-chrysostom");
  await go(page, "/saints/john-chrysostom/");
  await page.waitForFunction(() => document.querySelector("dl dd"), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(900);
  const facts = await page.evaluate(
    ([days]) => {
      const write = new Intl.DateTimeFormat("el", { month: "long", day: "numeric", timeZone: "UTC" });
      const wanted = days.map(([m, d]) => write.format(new Date(Date.UTC(2028, m, d, 12)))).join(" · ");
      const drawn = [...document.querySelectorAll("dl dd")].map((dd) => (dd.textContent ?? "").replace(/\s+/g, " ").trim());
      return { wanted, drawn };
    },
    [chrysostom.feastDays.map(dayOf)],
  );
  must(chrysostom.feastDays.every(dayOf) && facts.drawn.includes(facts.wanted), `a saint's own screen gives his feast days in Greek ("${facts.wanted}")`);
  must(!facts.drawn.includes(chrysostom.feastDays.join(" · ")), `and not as the profile wrote them ("${chrysostom.feastDays.join(" · ")}")`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();

  // The Old Calendar keeps both reckonings in its date, in Greek too.
  {
    const { ctx, page } = await start({ locale: "el-GR", set: { "purify:calendar.style": "old" } });
    await go(page, "/calendar/");
    const both = await longDate(page, "el", true);
    must(both.includes(" / ") && (await screenReads(page, both)), `on the Old Calendar the date gives both reckonings in Greek ("${both}")`);
    await ctx.close();
  }

  // A phone whose engine cannot write dates in its language keeps the English
  // a screen already has. Asked anyway, the engine answers with a bare
  // pattern: this browser has no Georgian, and wrote "M11 13" and "Fri".
  // Should a later browser learn Georgian, the same checks expect Georgian.
  {
    const { ctx, page } = await start({ locale: "ka-GE" });
    const ka = { ...en, ...words("ka") };
    await go(page, "/calendar/");
    const knows = await page.evaluate(() => Intl.DateTimeFormat.supportedLocalesOf(["ka"]).length > 0);
    const date = knows ? await longDate(page, "ka", false) : "Friday · November 13, 2026";
    must(await screenReads(page, date), `a phone set to Georgian, which this browser ${knows ? "can" : "cannot"} write: the calendar's date reads "${date}"`);
    await go(page, "/saints/");
    await page.waitForFunction(() => document.querySelectorAll('a[href^="/saints/"]').length > 50, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(900);
    const text = await page.evaluate(() => [...document.querySelectorAll('a[href^="/saints/"]')].map((a) => (a.textContent ?? "").replace(/\s+/g, " ")).join("\n"));
    const bare = text.match(/\bM\d\d \d{1,2}\b/g) ?? [];
    must(text.includes(ka["saints.feastLabel"]) && bare.length === 0, `and no saint's feast day is a bare pattern${bare.length ? ": " + bare.slice(0, 3).join(", ") : ""}`);
    // On November 13 St John Chrysostom leads the page and leaves the list (the fifty, 36): St Basil's card is read.
    const basilKa = briefs.find((b) => b.slug === "basil-the-great");
    if (!knows) must(text.includes(`${ka["saints.feastLabel"]} ${basilKa.feastDays[0]}`), `it keeps the English there: "${ka["saints.feastLabel"]} ${basilKa.feastDays[0]}"`);
    // The screens with no English of their own to keep hand the device a
    // language it can write (dateLocale, lib/i18n/deviceDates.ts). Before,
    // this phone read "M11 13, FRI" on Today, "FRI · 2026 M11 13" on the
    // Prayers tab, "M11 2026" over the calendar and "M11 11, Wed" in the
    // fasting record: 22 such lines on these five screens.
    const patterns = [];
    for (const to of ["/", "/prayers/", "/calendar/", "/fasting/", "/catechism/"]) {
      await go(page, to);
      await page.waitForTimeout(2200);
      const lines = await page.evaluate(() => document.body.innerText.split("\n").map((l) => l.trim()).filter((l) => /\bM\d\d\b/.test(l)));
      for (const line of lines) patterns.push(`${to} "${line.slice(0, 40)}"`);
    }
    must(patterns.length === 0, `Today, the Prayers tab, the calendar, the fasting record and the catechism show no month as a bare pattern${patterns.length ? ": " + patterns.slice(0, 3).join(", ") : ""}`);
    await ctx.close();
  }

  // And a phone set to English reads what it always read.
  {
    const { ctx, page } = await start({});
    const today = sorted(await readingsOn(page, "/"), en);
    must(today.own.length >= 2, `a phone set to English: Today's readings are named as they were (${today.own.slice(0, 2).join(" | ")})`);
    const cutEnglish = await cutShort(page);
    must(cutEnglish.length === 0, `and the long one is whole, where it used to end in three dots${cutEnglish.length ? ": " + cutEnglish.join(" | ") : ""}`);
    const looseEnglish = await looseRanges(page);
    must(looseEnglish.length === 0, `with each range of verses kept on one line${looseEnglish.length ? ": " + looseEnglish.join(" | ") : ""}`);
    await go(page, "/calendar/");
    must(await screenReads(page, "Friday · November 13, 2026"), 'the calendar\'s date reads "Friday · November 13, 2026"');
    await go(page, "/saints/");
    await page.waitForFunction(() => document.querySelectorAll('a[href^="/saints/"]').length > 50, null, { timeout: 20000 }).catch(() => {});
    // 2.1 (the fifty, 36): on November 13 St John Chrysostom leads the page as the saint of the day and
    // leaves the grid, so the grid's card read is St Basil's.
    const basil = briefs.find((b) => b.slug === "basil-the-great");
    const card = await page.evaluate(() => (document.querySelector('a[href="/saints/basil-the-great/"], a[href="/saints/basil-the-great"]')?.textContent ?? "").replace(/\s+/g, " "));
    must(card.includes(`${en["saints.feastLabel"]} ${basil.feastDays[0]}`), `and a saint's card reads "${en["saints.feastLabel"]} ${basil.feastDays[0]}"`);
    await ctx.close();
  }
});
// ---- 23. Today, and what a reader must be able to do there (2.1, his notes 5, 32, 33 and 34: components/today/FirstScreen.tsx
// and the cards under it). One question for each thing, asked with no network, by the thing itself: a tap, and where it
// leads. Until January 2, 2027 this section asked for the page before it (three bands under "The Church today"), and the
// questions that no longer had a page to ask hid what the new one did. Begin itself is asked in sections 39 and 92.
await section(23, async () => {
  console.log("\n23. Today: what a reader must be able to do there");
  const words = (code) => JSON.parse(fs.readFileSync(path.resolve(`lib/i18n/messages/${code}.json`), "utf8"));
  const en = words("en");
    /** Today on a day, by the clock on the wall, once its day's row stands. */
  const todayOn = async (at, set = {}) => {
    const opened = await open({ width: 390, height: 844, phone: true, set });
    await opened.page.clock.setFixedTime(new Date(at));
    await go(opened.page, "/");
    await opened.page.locator("#today-first [data-readings]:visible").first().waitFor({ state: "visible", timeout: 20000 }).catch(() => {});
    await opened.page.waitForTimeout(900);
    return opened;
  };
  const closed = async ({ ctx, errors }, what) => {
    must(errors.length === 0, `${what}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  };
  const at = (page) => page.evaluate(() => location.pathname.replace(/(.)\/$/, "$1") + location.hash);
  const arrives = (page, to) => page.waitForFunction((to) => location.pathname.replace(/(.)\/$/, "$1") + location.hash === to, to, { timeout: 15000 }).catch(() => {});
  /** What the first screen says and where each thing on it leads, as a reader sees it. */
  const first = (page) =>
    page.evaluate(() => {
      const seen = (sel) => [...document.querySelectorAll(`#today-first ${sel}`)].filter((e) => e.getClientRects().length);
      const text = (e) => (e?.innerText ?? "").replace(/\s+/g, " ").trim();
      const bare = (a) => (a?.getAttribute("href") ?? "").replace(/(.)\/(?=$|[?#])/, "$1");
      const saint = seen(".tf-saint")[0];
      const face = saint?.querySelector(".tf-icon img");
      const cross = saint?.querySelector(".tf-cross");
      const over = face && cross ? [face, cross].map((e) => e.getBoundingClientRect()) : null;
      return {
        line: text(seen("#today-first-line")[0]),
        doors: seen("#today-first-line a").map(bare),
        title: text(seen("#today-dateline")[0]),
        titleDoor: bare(seen('[data-f="feast-door"]')[0]),
        saint: saint ? { text: text(saint), href: bare(saint), story: saint.getAttribute("data-story") } : null,
        face: face ? { src: face.getAttribute("src"), ok: face.complete && face.naturalWidth > 0, whole: !!over && over[0].width >= over[1].width && over[0].height >= over[1].height && Number(getComputedStyle(face).opacity) === 1 } : null,
        readings: seen(".tf-part").map((a) => ({ text: text(a), href: bare(a) })),
        broken: [...document.querySelectorAll("main img")].filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute("src") && i.getClientRects().length).map((i) => i.getAttribute("src")),
      };
    });
  /** The day's readings as the bar at a reading's foot walks them: each name in turn, and how the last one ends. */
  const walkOn = async (page) => {
    const bar = page.locator('[data-screen-edge="bottom"]').filter({ hasText: /\d+ of \d+/ }).first();
    const names = [];
    for (let i = 0; i < 12; i += 1) {
      await bar.waitFor({ state: "visible", timeout: 15000 }).catch(() => {});
      const [count = "", name = ""] = await bar.locator("p").allInnerTexts().catch(() => []);
      if (!names.some((n) => n.count === count && n.name === name)) names.push({ count, name });
      const next = bar.getByRole("button", { name: /^Next: / });
      if (!(await next.count())) return { names, done: (await bar.getByRole("button", { name: en["readingsFlow.done"], exact: true }).count()) === 1 };
      if (!(await tap(next))) break;
      await page.waitForTimeout(1500);
    }
    return { names, done: false };
  };

  // ---- A great feast: the Entry of the Theotokos, a Saturday in 2026.
  {
    const day = await todayOn("2026-11-21T10:30:00");
    const { page } = day;
    const s = await first(page);
    must(s.title === "Entrance of the Most Holy Theotokos into the Temple" && s.titleDoor === "/saints/theotokos" && s.saint === null, `on a great feast the feast is the page's title and opens its own page, and no saint stands beside it ("${s.title}", ${s.titleDoor || "no door"})`);
    must(s.readings.map((r) => r.href).join(" ") === "/bible/hebrews/9#v1 /bible/luke/10#v38", `its Epistle and Gospel stand on the first screen (${s.readings.map((r) => r.text).join(", ") || "none"})`);
    await tap(page.locator("#today-first .tf-part:visible").first());
    await arrives(page, "/bible/hebrews/9#v1");
    const walk = await walkOn(page);
    must(
      walk.names.map((n) => n.name).join(" | ") === "Hebrews 9:1-7 | Luke 10:38-42; 11:27-28 | Galatians 1:3-10 | Luke 9:57-62" && walk.names[0].count.startsWith("1 of 4") && walk.done,
      `a tap on it begins the day's readings, the feast's pair and then the Saturday's, and the last of them ends in "${en["readingsFlow.done"]}" (${walk.names.map((n) => n.name).join(" | ") || "no bar"})`,
    );
    await closed(day, "on a great feast");
  }

  // ---- An ordinary day with a saint: St. John Chrysostom, a Friday, in the week before the Nativity Fast.
  {
    const day = await todayOn("2026-11-13T10:30:00");
    const { page } = day;
    const s = await first(page);
    must(s.doors.join(" ") === "/calendar /fasting" && s.line.includes(en["today.fastPlain.label"]), `the day's line opens the calendar and the fast's own page, and says the Friday's fast in words ("${s.line}", ${s.doors.join(", ")})`);
    must(s.line !== "" && !s.line.includes("until Pascha"), `no count to Pascha 170 days out, before the Triodion ("${s.line}")`);
    must(s.saint?.text.includes("St. John Chrysostom") && s.saint.text.includes("Golden-Mouth") && s.saint.href === "/saints/john-chrysostom" && s.saint.story === null, `the day's saint stands under Begin with his name and his title, and opens his page ("${s.saint?.text ?? "nobody"}", ${s.saint?.href ?? ""})`);
    must(s.face?.src === "/saints/icons/john-chrysostom.v2.jpg" && s.face.ok && s.face.whole && s.broken.length === 0, `with no signal his picture is the icon the app carries, whole and over the cross, and no picture on the page is broken (${s.face?.src ?? "no picture"}${s.broken.length ? "; broken: " + s.broken.join(", ") : ""})`);
    must(s.readings.map((r) => r.href).join(" ") === "/bible/1-thessalonians/5#v9 /bible/luke/13#v31", `the day's Epistle and Gospel open at their verses (${s.readings.map((r) => r.text).join(", ") || "none"})`);
    must(!(await page.evaluate(() => document.body.textContent ?? "")).includes(en["bible.readForDay"]), `nothing is headed "${en["bible.readForDay"]}"`);

    // Listen, beside them: what is not saved needs a connection, and the page says so where it was asked.
    await tap(page.getByRole("button", { name: en["readAloud.listen"] }).first());
    await page.locator(".tf-unheard:visible").first().waitFor({ state: "visible", timeout: 15000 }).catch(() => {});
    must((await page.locator(".tf-unheard:visible").count()) === 1, `Listen, with no connection, says "${en["chants.needsConnection"]}" under the readings`);

    // One card asks at a time: in the week before the fast, its path.
    const asks = await page.evaluate(() => [...document.querySelectorAll(".one-ask a, .one-ask button")].filter((e) => e.getClientRects().length).map((e) => (e.getAttribute("href") ?? e.textContent ?? "").replace(/(.)\/$/, "$1")));
    must(asks.join(" ") === "/reading/paths/nativity", `in the week before the Nativity Fast the one card that asks opens its path (${asks.join(", ") || "no card"})`);

    // The verse of the day: its four buttons.
    const verse = page.locator(".vod-acts");
    const learn = page.locator("[data-learn-card]");
    must((await verse.getByRole("button").count()) >= 3 && (await learn.count()) === 0, `the verse of the day has its buttons under it, and nothing to learn before one is kept (${await verse.getByRole("button").count()} buttons)`);
    const save = verse.getByRole("button", { name: en["common.save"], exact: true });
    await tap(save);
    await learn.first().waitFor({ state: "visible", timeout: 8000 }).catch(() => {});
    must((await learn.count()) === 1 && (await page.evaluate(() => /bible-verse/.test(localStorage.getItem("purify:bookmarks") ?? ""))), "Save keeps the verse, and the card that asks it from memory comes under it");
    await tap(verse.getByRole("button", { name: en["common.share"], exact: true }));
    await page.locator('[role="dialog"]').first().waitFor({ state: "visible", timeout: 10000 }).catch(() => {});
    must((await page.locator('[role="dialog"]:visible').count()) === 1, "Share makes a picture of it");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector('[role="dialog"]'), null, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(400);

    // The word at the page's foot: its picture, and the book it stands in.
    const word = page.locator("[data-today-saying]");
    must((await word.count()) === 1, "one word of the Fathers ends the page");
    await tap(word.locator("[data-saying-share]"));
    await page.locator('[role="dialog"]').first().waitFor({ state: "visible", timeout: 10000 }).catch(() => {});
    must((await page.locator('[role="dialog"]:visible').count()) === 1, "its share mark makes a picture of it");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector('[role="dialog"]'), null, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(400);
    const source = bare(await word.locator("[data-cite]").first().getAttribute("href").catch(() => ""));
    if (source && inBundle(OUT, slashed(source.split("#")[0]))) {
      await tap(word.locator("[data-cite]").first());
      await arrives(page, source);
      must((await at(page)) === source, `the line under it opens the book at those words (${source})`);
    } else must(false, `the word at the page's foot says where it stands, in a book the app carries (${source || "no line"})`);
    await closed(day, "on an ordinary day");
  }

  // ---- His readings come after the day's: the walk behind the Epistle has all four.
  {
    const day = await todayOn("2026-11-13T10:30:00");
    const { page } = day;
    await tap(page.locator("#today-first .tf-part:visible").first());
    await arrives(page, "/bible/1-thessalonians/5#v9");
    const walk = await walkOn(page);
    must(walk.names.length === 4 && walk.names[2].name.startsWith("Hebrews 7") && walk.names[3].name.startsWith("John 10") && walk.done, `the day's readings lead on to the saint's own, Hebrews 7 and John 10 (${walk.names.map((n) => n.name).join(" | ") || "no bar"})`);
    await closed(day, "through the day's readings");
  }

  // ---- A saint who tells his story: St. Anthony, on January 17.
  {
    const day = await todayOn("2027-01-17T09:20:00");
    const { page } = day;
    const s = await first(page);
    const head = JSON.parse(fs.readFileSync("lib/today/stories/heads.json", "utf8"))["anthony-the-great"];
    const cards = JSON.parse(fs.readFileSync("lib/today/stories/told/anthony-the-great.json", "utf8")).cards;
    must(s.saint?.story === "new" && s.saint.text.includes(head.hook), `his story's first line stands under his name ("${s.saint?.text ?? "nobody"}")`);
    await tap(page.locator("#today-first .tf-saint:visible").first());
    const story = page.locator('.story[role="dialog"]');
    await story.waitFor({ state: "visible", timeout: 10000 }).catch(() => {});
    const count = () => story.locator('.story-top [role="img"]').getAttribute("aria-label", { timeout: 3000 }).catch(() => "");
    const opened = await count();
    // The first by the very words that say to tap: they stood outside what answers one until January 2, 2027.
    await tap(story.locator(".story-foot .story-quiet"));
    await page.waitForTimeout(450);
    must((await count()) === `2 / ${cards.length}`, `a tap on the words "${en["todayNew.tap"]}" goes on (${await count()})`);
    for (let i = 2; i < cards.length; i += 1) {
      await page.touchscreen.tap(330, 420);
      await page.waitForTimeout(450);
    }
    const end = await story.evaluate((e) => ({ kind: e.getAttribute("data-card"), doors: [...e.querySelectorAll(".story-foot a")].map((a) => a.textContent.trim()) })).catch(() => null);
    must(opened === `1 / ${cards.length}` && (await count()) === `${cards.length} / ${cards.length}` && end?.kind === "end", `a tap tells it over Today, and a tap at the side turns each of its ${cards.length} cards (${opened || "no story"}, then ${await count()})`);
    must(end?.doors.length === 2 && end.doors[1] === en["todayNew.thenGospel"], `its last card opens one book, and the day's Gospel after it (${end?.doors.join(", ") || "no doors"})`);
    await tap(story.locator(".story-close"));
    await story.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
    const after = await first(page);
    must((await story.count()) === 0 && after.saint?.story === "read" && after.saint.text.includes(head.kept), `closed, Today keeps what it left with the reader ("${after.saint?.text ?? "nobody"}")`);
    await closed(day, "through a saint's story");
  }

  // ---- The same saint on another of his days: the story names the first one, so it is not told here.
  {
    const day = await todayOn("2027-07-19T09:20:00");
    const s = await first(day.page);
    must(s.saint?.href === "/saints/seraphim-of-sarov" && s.saint.story === null, `on July 19 St. Seraphim's row opens his page, for his story tells of January 2 (${s.saint?.text ?? "nobody"})`);
    await closed(day, "on a saint's second day");
  }

  // ---- The lines whose English he approved on 2026-10-12, Start here and Find a parish, are in the reader's language: until
  // then they were English in every language on purpose.
  const el = { ...en, ...words("el") };
  const fold = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, locale: "el-GR" });
    const told = (keys) => keys.filter((k) => el[k] && el[k] !== en[k]);
    const read = async (to, keys) => {
      await go(page, to);
      await page.waitForFunction((w) => document.body.innerText.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().includes(w), fold(el[told(keys)[0]]), { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(600);
      const text = fold(await page.evaluate(() => document.body.innerText));
      return { greek: told(keys).filter((k) => text.includes(fold(el[k]))).length, of: told(keys).length };
    };
    // In a test build its new words are English alone until his priest has read them (lib/i18n/waiting).
    if (!TEST_EXPORT) {
      const start = await read("/start/", ["start.title", "start.intro", "start.step.prayer.title", "start.step.cross.title", "start.step.cross.body", "start.step.parish.body", "start.closing"]);
      must(start.of >= 6 && start.greek === start.of, `Start here, on a phone set to Greek: ${start.greek} of ${start.of} lines are in Greek`);
    }
    const parishes = await read("/parishes/", ["parishes.title", "parishes.intro", "parishes.leaving", "parishes.region.northAmerica", "parishes.region.westernEurope"]);
    must(parishes.of >= 4 && parishes.greek === parishes.of, `Find a parish: ${parishes.greek} of ${parishes.of} lines are in Greek`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 24. Open almost at once (1.6), on the horizon (1.8).
// The one document the apps load carries Purify's intro, with no words in it,
// and a few lines that lift the phone's logo screen once it is painted
// (lib/platform/launchFrame.ts). This reads the document, then watches a cold
// start frame by frame: the intro is up before the app has drawn anything,
// the logo screen is asked to go once and by the document itself, the intro
// covers the page until the app says it is ready AND it has played, and then
// it is gone and the tab bar answers a tap. That first cold start of the day
// plays the slow pace; a second the same day plays the quick one, and the
// first of a new day is slow again (the owner, 2026-10-28). Last, with the
// app's code held back altogether, the intro still comes up, and still goes.
//
// What this cannot see is the phone's own logo screen going. A browser has
// none. That part needs a real phone.
await section(24, async () => {
  console.log("\n24. Open almost at once: the intro before the app");
  const doc = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
  const at = doc.indexOf("data-launch-frame");
  must(at > 0, "the apps' document carries the intro");
  const scriptAt = doc.indexOf("<script", at);
  const outline = at > 0 ? doc.slice(doc.lastIndexOf("<div", at), scriptAt).replace(/data:image\/png;base64,[A-Za-z0-9+/=]+/, "") : "";
  must(outline.length > 200 && outline.replace(/<[^>]+>/g, "").trim() === "", `and it has no words in it (${outline.length} bytes of shapes)`);
  must(at > 0 && doc.slice(scriptAt, scriptAt + 1200).includes("nativePromise"), "the lines that lift the logo screen follow it in the document");
  // The lines that choose its pace by the reader's day (the owner,
  // 2026-10-28: slow on the day's first cold start, quick on every later one)
  // come just before it, so it is never in the page on the wrong one.
  const paceAt = at > 0 ? doc.lastIndexOf("<script", at) : -1;
  const paceLines = paceAt > 0 ? doc.slice(paceAt, doc.lastIndexOf("<div", at)) : "";
  must(paceLines.includes("data-intro-pace") && paceLines.includes("purify.intro.day"), "the lines that choose its pace come just before it in the document");
  // The intro's builds as the document carries them (lib/platform/launchFrame.ts
  // INTRO_BUILD_MS on the day's first cold start, INTRO_QUICK_BUILD_MS on every
  // later one), how long the cover takes to go on each, and how long the
  // horizon takes to rise on each (app/globals.css).
  const builds = /setTimeout\(played,d\.getAttribute\('data-intro-pace'\)==='quick'\?(\d+):(\d+)\)/.exec(doc.slice(scriptAt, scriptAt + 1200));
  const quickMs = Number(builds?.[1] ?? NaN);
  const buildMs = Number(builds?.[2] ?? NaN);
  must(buildMs >= 900 && quickMs >= 600 && quickMs < buildMs, `the document plays the intro for ${buildMs} ms on the day's first cold start, ${quickMs} ms on every later one`);
  const css = fs.readFileSync("app/globals.css", "utf8");
  const leaveMs = Number(/\[data-launch-frame\] \{\s*transition:[^;]*visibility 0s linear (\d+)ms;/.exec(css)?.[1] ?? 600);
  const quickLeaveMs = Number(/html\[data-intro-pace="quick"\] \[data-launch-frame\] \{\s*transition-duration:[^;]*;\s*transition-delay: \d+ms, (\d+)ms;/.exec(css)?.[1] ?? 360);
  const riseMs = Number(/\n\.launch-horizon \{\s*animation: launch-rise (\d+)ms/.exec(css)?.[1] ?? NaN);
  const quickRiseMs = Number(/html\[data-intro-pace="quick"\] \.launch-horizon \{\s*animation-duration: (\d+)ms;/.exec(css)?.[1] ?? NaN);

  // Every frame from the first. The shell's own handle is stood in for, so a
  // call to it is seen: only the document's lines use it here, because the
  // app's own call goes through the plugin, which in a browser does nothing.
  const watch = () => {
    const log = { asks: [], first: null, frame: null, ready: null, played: null, leaving: null, covered: [], words: [], pace: null, rise: null };
    window.__open = log;
    window.Capacitor = {
      nativePromise: (plugin, method) => {
        log.asks.push([Math.round(performance.now()), plugin, method]);
        return Promise.resolve();
      },
    };
    const tick = () => {
      const root = document.documentElement;
      const el = document.querySelector("[data-launch-frame]");
      if (root && el) {
        const now = Math.round(performance.now());
        const style = getComputedStyle(el);
        const up = style.visibility !== "hidden" && Number(style.opacity) > 0.99;
        const state = root.dataset.launch ?? "";
        const today = !!document.querySelector("[data-route-content]");
        // The pace on the first frame, and how long the stylesheet gives the
        // horizon to rise on it.
        if (log.pace === null) {
          log.pace = root.dataset.introPace ?? "";
          const horizon = el.querySelector(".launch-horizon");
          log.rise = horizon ? Math.round(parseFloat(getComputedStyle(horizon).animationDuration) * 1000) : null;
        }
        if (up && log.first === null) log.first = now;
        if (!up && log.first !== null && log.leaving === null) log.leaving = now;
        if (state === "frame" && log.frame === null) log.frame = { at: now, today };
        if (state === "ready" && log.ready === null) log.ready = { at: now, today };
        const played = root.dataset.intro === "played";
        if (played && log.played === null) log.played = now;
        // Until it starts to go: from that instant the taps go through to
        // the app, on purpose, while the fade is still at its first frame.
        if (up && !(state === "ready" && played)) {
          // Nine points across the screen: each belongs to the intro.
          let mine = 0;
          for (const x of [0.1, 0.5, 0.9]) for (const y of [0.1, 0.5, 0.9]) {
            const hit = document.elementFromPoint(innerWidth * x, innerHeight * y);
            if (hit && el.contains(hit)) mine++;
          }
          log.covered.push(mine);
          const text = (el.innerText || "").trim();
          if (text) log.words.push(text);
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const outlineNow = () => {
    const el = document.querySelector("[data-launch-frame]");
    if (!el) return null;
    const style = getComputedStyle(el);
    const hit = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    return { visibility: style.visibility, opacity: Number(style.opacity), takesTheMiddle: !!hit && el.contains(hit), state: document.documentElement.dataset.launch ?? "" };
  };

  // A cold start, as it goes. A new phone's first, so the first of its day.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await ctx.addInitScript(watch);
    await go(page, "/");
    await page.waitForFunction(() => window.__open?.ready && window.__open?.played, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(leaveMs + 400);
    const log = await page.evaluate(() => window.__open);
    must(log.pace === "slow" && log.rise === riseMs, `the first cold start of the day plays the slow pace (marked "${log.pace}", the horizon rising in ${log.rise} ms of ${riseMs})`);
    must(log.first !== null && log.ready && log.first < log.ready.at, `the intro is painted before the app is ready (at ${log.first} ms; the app says ready at ${log.ready?.at} ms)`);
    must(log.asks.length === 1 && log.asks[0][1] === "SplashScreen" && log.asks[0][2] === "hide", `the document asks the phone to lift its logo screen, once (${log.asks.map((a) => `${a[1]}.${a[2]} at ${a[0]} ms`).join(", ") || "never"})`);
    must(log.frame && log.ready && log.frame.at <= log.ready.at && log.asks[0]?.[0] <= log.ready.at, `and it asks before the app is ready (marked at ${log.frame?.at} ms)`);
    must(log.covered.length > 0 && log.covered.every((n) => n === 9), `while it is up it covers the page (${log.covered.length} frames, least ${Math.min(...log.covered, 9)} of 9 points)`);
    must(log.words.length === 0, `and shows no words${log.words.length ? ": " + log.words[0].slice(0, 60) : ""}`);
    must(log.ready?.today === true, "when the app says ready, Today is under it");
    // The intro plays in full: marked played a whole build after the logo
    // was asked to go (lib/platform/launchFrame.ts INTRO_BUILD_MS), and the
    // cover does not start to go before it is both played and ready.
    const build = log.played !== null && log.asks[0] ? log.played - log.asks[0][0] : null;
    must(build !== null && build >= buildMs - 20 && build <= buildMs + 200, `it plays in full: marked played ${build} ms after the logo was asked to go (its build is ${buildMs} ms)`);
    must(log.leaving !== null && log.leaving >= Math.max(log.ready?.at ?? 0, log.played ?? 0) - 20, `and it goes only once the app is ready and it has played (starts to go at ${log.leaving} ms)`);
    const after = await page.evaluate(outlineNow);
    must(after && after.visibility === "hidden" && after.opacity === 0 && !after.takesTheMiddle, `then the intro is gone (visibility ${after?.visibility}, opacity ${after?.opacity})`);
    await tap(page.locator("[data-tab-label]").nth(1));
    await page.waitForFunction(() => location.pathname !== "/", null, { timeout: 15000 }).catch(() => {});
    must(new URL(page.url()).pathname !== "/", `and the tab bar answers a tap (went to ${new URL(page.url()).pathname})`);
    say("  intro painted, ms", log.first);
    say("  logo asked to go, ms", log.asks[0]?.[0] ?? "never");
    say("  app ready, ms", log.ready?.at ?? "never");
    say("  intro played, ms", log.played ?? "never");
    say("  intro starts to go, ms", log.leaving ?? "never");

    // A second cold start the same day: the quick pace, the intro's first.
    // Not go(), which moves within the app: the document is loaded again, as
    // a phone loads it when the app is opened after it was closed.
    await page.goto(`${ORIGIN}/`, { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => window.__open?.ready && window.__open?.played, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(quickLeaveMs + 400);
    const again = await page.evaluate(() => window.__open);
    must(again.pace === "quick" && again.rise === quickRiseMs, `a second cold start the same day plays the quick pace (marked "${again.pace}", the horizon rising in ${again.rise} ms of ${quickRiseMs})`);
    const quickBuild = again.played !== null && again.asks[0] ? again.played - again.asks[0][0] : null;
    must(quickBuild !== null && quickBuild >= quickMs - 20 && quickBuild <= quickMs + 200, `and plays in full on it: marked played ${quickBuild} ms after the logo was asked to go (its build is ${quickMs} ms)`);
    must(again.covered.length > 0 && again.covered.every((n) => n === 9) && again.words.length === 0, `and while it is up it covers the page, with no words (${again.covered.length} frames)`);
    must(again.leaving !== null && again.leaving >= Math.max(again.ready?.at ?? 0, again.played ?? 0) - 20, `and it goes only once the app is ready and it has played (starts to go at ${again.leaving} ms)`);
    const gone = await page.evaluate(outlineNow);
    must(gone && gone.visibility === "hidden" && gone.opacity === 0 && !gone.takesTheMiddle, `then it is gone, ${quickLeaveMs} ms after it starts to go (visibility ${gone?.visibility}, opacity ${gone?.opacity})`);
    say("  second cold start: intro played, ms", again.played ?? "never");
    say("  second cold start: intro starts to go, ms", again.leaving ?? "never");

    // The day it keeps is the phone's own. Put back a day, as the next
    // morning finds it, and the next cold start is slow again.
    const day = await page.evaluate(() => {
      const t = new Date();
      const two = (n) => String(n).padStart(2, "0");
      return { kept: localStorage.getItem("purify.intro.day"), today: `${t.getFullYear()}-${two(t.getMonth() + 1)}-${two(t.getDate())}` };
    });
    must(day.kept === day.today, `the day it keeps is the reader's own (${day.kept}; the phone says ${day.today})`);
    await page.evaluate(() => localStorage.setItem("purify.intro.day", "2000-01-01"));
    await page.goto(`${ORIGIN}/`, { waitUntil: "load", timeout: 120000 });
    const next = await page.evaluate(() => ({ pace: document.documentElement.dataset.introPace ?? "", kept: localStorage.getItem("purify.intro.day") }));
    must(next.pace === "slow" && next.kept === day.today, `and the first cold start of a new day is slow again (marked "${next.pace}", the day kept now ${next.kept})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The app's code held back altogether: what the phone has at first paint.
  // And the intro's picture, measured: the cross where and as large as the
  // phone's own logo screen draws it, so the hand-over cannot be seen, and
  // the horizon risen to below it.
  {
    const { ctx, page } = await open({ width: 390, height: 844, phone: true });
    await ctx.addInitScript(watch);
    await page.route(/\/_next\/static\/.*\.js(\?.*)?$/, (route) => route.abort());
    await page.goto(`${ORIGIN}/`, { waitUntil: "commit", timeout: 120000 });
    await page.waitForFunction(() => document.documentElement.dataset.launch === "frame", null, { timeout: 20000 }).catch(() => {});
    const held = await page.evaluate(outlineNow);
    const log = await page.evaluate(() => window.__open);
    must(held && held.state === "frame" && held.visibility === "visible" && held.takesTheMiddle, "with the app's code held back, the intro is still on the screen");
    must(log.asks.length === 1, `and the logo screen has still been asked to go (${log.asks.length} time${log.asks.length === 1 ? "" : "s"})`);
    await page.waitForFunction(() => document.documentElement.dataset.intro === "played", null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(200);
    const fit = await page.evaluate(() => {
      const cross = document.querySelector("[data-launch-frame] img");
      const r = cross?.getBoundingClientRect();
      return {
        drawn: !!cross?.complete && cross.naturalWidth > 0,
        cx: r ? r.left + r.width / 2 : null,
        cy: r ? r.top + r.height / 2 : null,
        tall: r?.height ?? null,
        crest: document.querySelector("[data-launch-frame] .launch-horizon")?.getBoundingClientRect().top ?? null,
      };
    });
    const near = (a, b, by) => a !== null && b !== null && Math.abs(a - b) <= by;
    must(fit.drawn, "the cross is drawn, from the document itself");
    must(near(fit.cx, 195, 0.5) && near(fit.cy, 422, 0.5), `the cross sits in the middle of the screen, as on the phone's logo screen (${fit.cx}, ${fit.cy})`);
    must(near(fit.tall, 80, 0.5), `and is 80 px tall, as the logo screen's is (${fit.tall} px)`);
    must(fit.crest !== null && fit.crest > (fit.cy ?? 0) + 40 + 80, `the horizon has risen to below it (its crest ${fit.crest} px down)`);
    await page.screenshot({ path: path.join(SHOTS, "open-intro-phone.png") });
    // And it never stays for good: past its limit the document says ready itself.
    await page.waitForFunction(() => document.documentElement.dataset.launch === "ready", null, { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(leaveMs + 300);
    const gone = await page.evaluate(outlineNow);
    must(gone && gone.state === "ready" && gone.visibility === "hidden", `and with no app at all it takes itself away at its limit (state "${gone?.state}", visibility ${gone?.visibility})`);
    await ctx.close();
  }

  // Frames that never come. A web view may hold its frames back while the
  // phone's own logo screen is up. It is not known that any phone does, and
  // a computer cannot say, so neither the document's lines nor the app's own
  // lift may depend on a frame: each has a net under its two frames
  // (LIFT_ANYWAY_MS). Without the nets this open would last until the app's
  // 4 second limit. The page here is never handed a frame at all.
  {
    const { ctx, page } = await open({ width: 390, height: 844, phone: true });
    await ctx.addInitScript(() => {
      const log = { asks: [], frame: null, today: null, ready: null, played: null };
      window.__still = log;
      window.requestAnimationFrame = () => 0;
      window.cancelAnimationFrame = () => {};
      window.Capacitor = {
        nativePromise: (plugin, method) => {
          log.asks.push([Math.round(performance.now()), plugin, method]);
          return Promise.resolve();
        },
      };
      setInterval(() => {
        const now = Math.round(performance.now());
        const state = document.documentElement?.dataset.launch ?? "";
        if (state === "frame" && log.frame === null) log.frame = now;
        if (log.today === null && document.querySelector("[data-route-content]")) log.today = now;
        if (state === "ready" && log.ready === null) log.ready = now;
        if (document.documentElement?.dataset.intro === "played" && log.played === null) log.played = now;
      }, 10);
    });
    // Not go(): it waits on frames, and so does a wait with no polling time.
    await page.goto(`${ORIGIN}/`, { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => window.__still?.ready && window.__still?.played, null, { timeout: 20000, polling: 100 }).catch(() => {});
    await page.waitForTimeout(leaveMs + 400);
    const log = await page.evaluate(() => window.__still);
    const gone = await page.evaluate(outlineNow);
    must(log.asks.length === 1 && log.frame !== null && log.frame < 2000, `with no frames at all, the document still asks the phone to lift its logo screen, once (${log.asks.length} time${log.asks.length === 1 ? "" : "s"}, marked at ${log.frame} ms)`);
    must(log.today !== null && log.ready !== null && log.ready - log.today < 1500, `and the app still says ready once Today is in the page, not at its 4 second limit (Today at ${log.today} ms, ready at ${log.ready} ms)`);
    must(gone && gone.state === "ready" && gone.visibility === "hidden", `and the intro goes (visibility ${gone?.visibility})`);
    await ctx.close();
  }

  // The same intro on the light palette, where it stays the night, and on a
  // tablet, for the eye.
  for (const [name, size, set] of [
    ["open-intro-light.png", { width: 390, height: 844 }, { "purify.reader.theme": "parchment" }],
    ["open-intro-tablet.png", { width: 820, height: 1180 }, {}],
  ]) {
    const { ctx, page } = await open({ ...size, phone: true, set });
    await page.route(/\/_next\/static\/.*\.js(\?.*)?$/, (route) => route.abort());
    await page.goto(`${ORIGIN}/`, { waitUntil: "commit", timeout: 120000 });
    await page.waitForFunction(() => document.documentElement.dataset.intro === "played", null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(200);
    if (set["purify.reader.theme"]) {
      const ground = await page.evaluate(() => [document.documentElement.dataset.readingMode ?? "", getComputedStyle(document.querySelector("[data-launch-frame]")).backgroundColor]);
      must(ground[0] === "parchment" && ground[1] === "rgb(16, 16, 19)", `on the light palette the intro is still the night (${ground[0]}: ${ground[1]})`);
    }
    await page.screenshot({ path: path.join(SHOTS, name) });
    await ctx.close();
  }
});
// ---- 25. The bar's five icons, at one size (1.6; drawn anew in 2.1, note 79).
// The glyphs were once drawn at different times and the row was six sizes:
// the sun small and high, the church tall. The five are one set now
// (components/ui/icons/tab/BarIcon.tsx). This measures them as the built app
// draws them, their lines' thickness included, in the units of a 24-unit
// drawing: about 20 along the long side, open or not, and centred. At rest
// each is one path of strong lines; open, a solid shape. It also holds what
// the owner asked for on 2026-10-13: the three-bar cross on Discover and
// praying hands on Prayers.
await section(25, async () => {
  console.log("\n25. The bar's five icons at one size");
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  const measure = () =>
    page.evaluate(() =>
      [...document.querySelectorAll("[data-tab-label]")].map((label) => {
        const li = label.closest("li");
        const svg = li.querySelector("svg");
        const own = Number(svg.getAttribute("stroke-width") ?? "1");
        let [x0, y0, x1, y1] = [99, 99, -99, -99];
        for (const shape of svg.querySelectorAll("path")) {
          const b = shape.getBBox();
          const edge = shape.getAttribute("stroke") === "none" ? 0 : Number(shape.getAttribute("stroke-width") ?? own) / 2;
          // The half drawn again as its mirror image, across the middle of the 24.
          const left = shape.closest("g") ? 24 - b.x - b.width : b.x;
          [x0, y0, x1, y1] = [Math.min(x0, left - edge), Math.min(y0, b.y - edge), Math.max(x1, left + b.width + edge), Math.max(y1, b.y + b.height + edge)];
        }
        const ink = (el) => Number(/^rgba\(.*, ([\d.]+)\)$|\/ ([\d.]+)\)$/.exec(getComputedStyle(el).color)?.slice(1).find(Boolean) ?? "1");
        return {
          tab: label.textContent.trim(),
          lit: li.querySelector("a")?.dataset.tabLink === "lit",
          w: x1 - x0,
          h: y1 - y0,
          lines: own,
          // How far the drawing's middle is from the middle of its 24.
          off: Math.max(Math.abs((x0 + x1) / 2 - 12), Math.abs((y0 + y1) / 2 - 12)),
          size: svg.getBoundingClientRect().width,
          solid: svg.querySelectorAll('path[fill="currentColor"]').length,
          weight: getComputedStyle(label).fontWeight,
          ink: ink(li.querySelector("a")),
          paths: svg.querySelectorAll("path").length,
          first: svg.querySelector("path")?.getAttribute("d") ?? "",
        };
      }),
    );
  await go(page, "/");
  await page.waitForFunction(() => document.documentElement.dataset.launch === "ready", null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1200);
  const onToday = await measure();
  await page.screenshot({ path: path.join(SHOTS, "tab-bar-phone.png"), clip: { x: 0, y: 844 - 110, width: 390, height: 110 } });
  await go(page, "/bible/");
  await page.waitForTimeout(1500);
  const onBible = await measure();
  // Each glyph idle: Today's from the Bible screen, the rest from Today.
  const idle = onToday.map((g, i) => (g.lit ? onBible[i] : g));
  const long = (g) => Math.max(g.w, g.h);
  const fmt = (n) => n.toFixed(1);
  must(idle.length >= 5 && idle.every((g) => !g.lit), `the bar has ${idle.length} glyphs, each measured idle`);
  // Each one open: its own page, by way of the bar's own addresses.
  const opened = [onToday[0], onBible[1]];
  for (const [i, to] of [[2, "/discover/"], [3, "/prayers/"], [4, "/account/"]]) {
    await go(page, to);
    await page.waitForTimeout(1200);
    opened.push((await measure())[i]);
  }
  const say = (all) => all.map((g) => `${g.tab} ${fmt(g.w)} x ${fmt(g.h)}`).join(", ");
  must([...idle, ...opened].every((g) => long(g) > 19.4 && long(g) < 21 && Math.abs(g.size - 26) < 0.1), `each is about 20 along its long side, lines included (at rest: ${say(idle)}; open: ${say(opened)})`);
  must([...idle, ...opened].every((g) => g.off < 0.75), `and every one is centred in its box (furthest off: ${fmt(Math.max(...[...idle, ...opened].map((g) => g.off)))} units)`);
  must(idle.every((g) => g.paths === 1 && g.solid === 0 && g.lines >= 2), `at rest each is one path of strong lines (${idle.map((g) => g.lines).join(", ")})`);
  must(opened.length === 5 && opened.every((g) => g.lit && (g.solid > 0 || g.lines >= 3)), `open each is a solid shape, the cross a stronger one (${opened.map((g) => (g.solid ? `${g.solid} filled` : `lines of ${g.lines}`)).join(", ")})`);
  must([...idle, ...opened].every((g) => g.weight === "600") && idle.every((g) => Math.abs(g.ink - 0.7) < 0.02) && opened.every((g) => g.ink === 1), `the words are as strong as the icons, and both take one ink (${idle.map((g) => g.ink).join(", ")} at rest)`);
  must(idle[2]?.first.startsWith("M12 2.9 V21.1 M9 6.4 H15 M4.8 10.7 H19.2 M8.5 15.4"), "Discover wears the three-bar cross, its lower bar falling to the right");
  must(idle[3]?.first.startsWith("M12 5.5 C12 4") && opened[3]?.paths === 4, "Prayers wears the praying hands, open two solid hands with their cuffs");
  await go(page, "/");
  await page.waitForTimeout(600);

  // Five tabs (the owner's yes of 2026-10-13). Shop and Chat are tiles on
  // Discover, You is back, and the bar still lights a tab wherever a
  // reader is.
  const litTabs = () => page.evaluate(() => [...document.querySelectorAll("[data-tab-label]")].filter((l) => l.closest("a")?.dataset.tabLink === "lit").map((l) => l.textContent.trim()));
  const words = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const want = ["nav.today", "nav.bible", "nav.discover", "nav.prayers", "nav.you"].map((k) => words[k]);
  must(JSON.stringify(idle.map((g) => g.tab)) === JSON.stringify(want), `the bar reads ${idle.map((g) => g.tab).join(", ")}`);
  await go(page, "/discover/");
  await page.waitForFunction((w) => document.body.innerText.includes(w), words["discover.tile.saints"], { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(600);
  const tiles = await page.evaluate(() => [...document.querySelectorAll('[data-route-content] a[href]')].map((a) => [a.getAttribute("href").replace(/\/$/, ""), (a.textContent ?? "").replace(/\s+/g, " ").trim()]));
  const tile = (href) => tiles.find(([h]) => h === href)?.[1] ?? "";
  // 1.8: the tiles are a gallery's bands, each its name and then its line,
  // so a band's words start with its name. 2.1 (round 12, 2): a tile is its
  // picture and its name alone.
  must(tile("/shop").startsWith(words["nav.shop"]) && tile("/community").startsWith(words["nav.community"]), `Discover has a ${tile("/shop").slice(0, 40) || "(no)"} tile and a ${tile("/community").slice(0, 40) || "(no)"} tile`);
  must(!tiles.some(([h]) => h === "/account"), "and no longer ends on a Settings row");
  await page.screenshot({ path: path.join(SHOTS, "discover-tiles-phone.png"), fullPage: true });
  // The bands' start corners are as dark as their shade (the owner's build
  // 80 note 1, "a thin sliver shows with no shadow, as if trimmed off"). Read
  // along each band's top and bottom start curves with cornerLift (above):
  // the lift a tenth of the curve's pixels reach may be 6 levels at most.
  // 1.8's own walk had the picture showing round the shade there, 30 to 55
  // levels lighter on every band. This read the curve's single lightest
  // pixel until the first build with the fix, where a speck of the Reading
  // band's own picture read 12 while the corner, drawn six times over,
  // showed no line at all. components/ui/GalleryBand.tsx and .band-picture
  // in globals.css; lib/ui/__tests__/galleryBand.test.ts holds the source.
  //
  // 2.1 (N26): the doors are windows, shaded from the bottom, and the bands
  // stand in Arrange sections' list. So the windows' lower corners are read
  // the same way first, where their shade is, then the bands' start corners
  // in the list.
  try {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page
      .waitForFunction(() => [...document.querySelectorAll("[data-door-tiles] img")].slice(0, 4).every((img) => img.complete && img.naturalWidth > 0), null, { timeout: 10000 })
      .catch(() => {});
    await page.waitForTimeout(300);
    const tileCorners = [];
    // The first door is the great picture, from edge to edge, and has no corner. The next three are windows.
    for (const href of ["/reading", "/history", "/councils", "/theology"]) {
      const lift = await cornerLift(page, `[data-door-tiles] > [data-door="${href}"] a > span`, ["bottom-start", "bottom-end"]);
      tileCorners.push({ href, lift: lift.lift, most: lift.most });
    }
    must(
      tileCorners.length === 4 && tileCorners.every((c) => c.lift <= 6),
      `the windows' lower corners are as dark as their shade, with no line of the picture round them (${tileCorners.map((c) => `${c.href} ${c.lift} (${Math.round(c.most)} at its lightest)`).join(", ")} levels over the tile inside along the curve)`,
    );
  } catch (e) {
    must(false, `the windows' corners could not be measured: ${firstLine(e)}`);
  }
  try {
    await page.tap("[data-arrange-open]");
    await page.waitForFunction(() => document.querySelectorAll("[data-door-list] > [data-door]").length >= 10, null, { timeout: 10000 });
    await page.waitForTimeout(600);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page
      .waitForFunction(() => [...document.querySelectorAll("[data-route-content] a.press-card[href] img")].slice(0, 4).every((img) => img.complete && img.naturalWidth > 0), null, { timeout: 10000 })
      .catch(() => {});
    await page.waitForTimeout(300);
    const bands = await page.evaluate(() =>
      // The bands are GalleryBand's (.press-card), in a list in 1.8 and in Discover's door grid in 2.0.
      [...document.querySelectorAll("[data-route-content] a.press-card[href]")]
        .map((a) => ({ href: a.getAttribute("href") ?? "", r: a.getBoundingClientRect(), radius: parseFloat(getComputedStyle(a).borderTopLeftRadius) || 0, img: !!a.querySelector("img") }))
        .filter((b) => b.img && b.radius > 0 && b.r.height > 80 && b.r.top >= 0 && b.r.bottom <= innerHeight - 120)
        .slice(0, 4)
        .map((b) => ({ href: b.href, left: b.r.left, top: b.r.top, height: b.r.height, radius: b.radius })),
    );
    const corners = [];
    for (const b of bands) {
      const lift = await cornerLift(page, `[data-route-content] a.press-card[href="${b.href}"]`, ["top-start", "bottom-start"]);
      corners.push({ href: b.href, lift: lift.lift, most: lift.most });
    }
    must(
      corners.length >= 3 && corners.every((c) => c.lift <= 6),
      `the bands' start corners are as dark as their shade, with no line of the picture round them (${corners.map((c) => `${c.href} ${c.lift} (${Math.round(c.most)} at its lightest)`).join(", ") || "no bands measured"} levels over the band inside along the curve)`,
    );
  } catch (e) {
    must(false, `the bands' start corners could not be measured: ${firstLine(e)}`);
  }
  // /settings/ among them: its tab was written without the closing slash the
  // apps' addresses have, so the one screen every row of You leads to lit
  // nothing. Seen in this walk's own picture of Settings. The reading plans
  // and the journal light Bible (1.7): they are reached from the Bible tab.
  for (const [to, tab] of [["/shop/", words["nav.discover"]], ["/community/", words["nav.discover"]], ["/account/", words["nav.you"]], ["/saved/", words["nav.you"]], ["/settings/", words["nav.you"]], ["/prayers/", words["nav.prayers"]], ["/plans/", words["nav.bible"]], ["/journal/", words["nav.bible"]]]) {
    await go(page, to);
    await page.waitForTimeout(900);
    const on = await litTabs();
    must(on.length === 1 && on[0] === tab, `${to} lights ${tab}, and only it (${on.join(", ") || "nothing"})`);
  }
  await go(page, "/");
  await page.waitForTimeout(600);
  await tap(page.locator("[data-tab-label]").last());
  await page.waitForFunction(() => location.pathname.startsWith("/account"), null, { timeout: 15000 }).catch(() => {});
  must(new URL(page.url()).pathname.startsWith("/account"), `the last tab, ${want[4]}, opens the reader's own screen (${new URL(page.url()).pathname})`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});
// ---- 26. The small labels, in the reader's language (1.6).
// Forty-five lines that were written into the screens in English and so were
// English on every phone: the palettes' names and what each one is, the
// saints' groups, the four feasts that move with Pascha, the FAQ's questions,
// two lines of the support screen and the shop's line for no connection. The
// owner approved their translations on 2026-10-13 and they read from the
// catalogs now. The unit test holds the keys; this opens the screens on a
// phone set to Greek and reads them, the support and FAQ pages through their
// islands among them, which only a built app can show.
await section(26, async () => {
  console.log("\n26. The small labels, on a phone set to Greek");
  const words = (code) => JSON.parse(fs.readFileSync(path.resolve(`lib/i18n/messages/${code}.json`), "utf8"));
  const en = words("en");
  const el = { ...en, ...words("el") };
  const fold = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  // Only a line Greek has its own words for can show which language is drawn.
  const told = (keys) => keys.filter((k) => el[k] && el[k] !== en[k]);
  // What a screen says: its words, and what its controls say of themselves.
  // A palette's one line is a chip's title, read out and shown on a long
  // press, and is not among the words drawn.
  const said = () => document.body.innerText + " " + [...document.querySelectorAll("[title]")].map((e) => e.getAttribute("title")).join(" ");
  const read = async (page, to, keys, table) => {
    await go(page, to);
    const first = fold(table[told(keys)[0]]);
    await page.waitForFunction((w) => (document.body.innerText + " " + [...document.querySelectorAll("[title]")].map((e) => e.getAttribute("title")).join(" ")).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().includes(w), first, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(700);
    const text = fold(await page.evaluate(said));
    return { there: told(keys).filter((k) => text.includes(fold(table[k]))).length, of: told(keys).length, english: told(keys).filter((k) => text.includes(fold(en[k])) && !text.includes(fold(el[k]))) };
  };
  const SCREENS = [
    ["the FAQ's questions", "/faq/", ["faq.orthodox.q", "faq.bible.q", "faq.fasting.q", "faq.free.q", "faq.data.q"]],
    ["the saints' groups", "/saints/", ["saints.group.apostles", "saints.group.martyrs", "saints.group.hierarchs", "saints.group.wonderworkers", "saints.group.women"]],
    ["what each palette is, in Settings", "/settings/", ["settings.paletteDarkHint", "settings.paletteLightHint", "settings.paletteTrueBlackHint"]],
    ["the support screen's two lines", "/support/", ["support.title", "support.gladYouAreHere"]],
    // The walk has no network, so the shop shows its line for no connection.
    ["the shop's line for no connection", "/shop/", ["shop.couldntReachTheShop"]],
    ["a feast that moves with Pascha, on St Mary of Egypt's page", "/saints/mary-of-egypt/", ["saints.movableFeast.fifthSundayOfLent"]],
  ];
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, locale: "el-GR" });
    for (const [name, to, keys] of SCREENS) {
      const got = await read(page, to, keys, el);
      must(got.of >= 1 && got.there === got.of && got.english.length === 0, `${name}: ${got.there} of ${got.of} in Greek${got.english.length ? ", still English: " + got.english.join(", ") : ""}`);
    }
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  {
    // And a phone set to English reads every one as it always did.
    const { ctx, page } = await open({ width: 390, height: 844, phone: true });
    let there = 0;
    let of = 0;
    for (const [, to, keys] of SCREENS) {
      await go(page, to);
      await page.waitForFunction((w) => (document.body.innerText + " " + [...document.querySelectorAll("[title]")].map((e) => e.getAttribute("title")).join(" ")).toLowerCase().includes(w), en[keys[0]].toLowerCase(), { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(500);
      const text = (await page.evaluate(said)).toLowerCase();
      of += keys.length;
      there += keys.filter((k) => text.includes(en[k].toLowerCase())).length;
    }
    must(there === of, `a phone set to English reads them as it always did (${there} of ${of} lines)`);
    await ctx.close();
  }
});

// ---- 27. The Bible tab opens the chapter; /bible is the whole list.
// The owner's pick A of r3-20, "Straight into the book" (his note 65: "just
// go straight into the book when you click the Bible"): the Bible tab opens
// the chapter the reader left, at the verse, and John 1 with nothing read;
// the chapter's title and the name on its pill open one picker (since 2.1
// components/bible/picker/, his note 4: the picked book on top with its icon,
// both Testaments as one list, the picked book's chapters beside it, one
// field for a book or a verse, today's readings at its foot); and
// /bible stays the whole list, its picture, the day's readings and every
// book, the two Testaments side by side, with no switch between them. And his note 68: the verse a reader stopped at is
// kept, leaving by any tap writes nothing, and a landing keeps its verse.
// The source is held by lib/bible/__tests__/lastRead.test.ts,
// booksSheet.test.ts and bibleAddresses.test.ts, lib/ui/__tests__/
// bibleIndex.test.ts and ownScroll.test.ts; what the phone does, only a
// built app can say.
await section(27, async () => {
  console.log("\n27. The Bible tab opens the chapter, and /bible is the whole list");
  const words = (code) => JSON.parse(fs.readFileSync(path.resolve(`lib/i18n/messages/${code}.json`), "utf8"));
  const en = words("en");
  const el = { ...en, ...words("el") };
  const squeeze = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
  // The verse over the reading line, the middle of what can be seen between
  // the bars standing at the top and at the foot (lib/ui/readingPlace.ts,
  // KEPT_AT), and how far verse n's middle is from that line.
  const atLine = (page, n) =>
    page.evaluate((n) => {
      const h = innerHeight;
      let top = 0;
      let bottom = h;
      for (const e of document.querySelectorAll("[data-screen-edge]")) {
        const s = getComputedStyle(e);
        const r = e.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0 || s.visibility === "hidden" || parseFloat(s.opacity) <= 0) continue;
        if (e.getAttribute("data-screen-edge") === "top" && r.bottom > 0 && r.top < h / 2) top = Math.max(top, Math.min(r.bottom, h));
        if (e.getAttribute("data-screen-edge") === "bottom" && r.top < h && r.bottom > h / 2) bottom = Math.min(bottom, Math.max(r.top, 0));
      }
      const line = (top + bottom) / 2;
      const verses = [...document.querySelectorAll("[data-verse][id^='v']")];
      let at = verses[0];
      for (const v of verses) if (v.getBoundingClientRect().top <= line) at = v;
      const want = document.getElementById(`v${n}`)?.getBoundingClientRect();
      return { verse: at ? Number(at.id.slice(1)) : 0, off: want ? Math.round((want.top + want.bottom) / 2 - line) : null };
    }, n);
  const kept = (page) => page.evaluate(() => { try { return JSON.parse(localStorage.getItem("purify:bible:last") ?? "null"); } catch { return null; } });
  const versesDrawn = (page) => page.waitForFunction(() => document.querySelectorAll("[data-verse][id^='v']").length > 10, null, { timeout: 20000 }).catch(() => {});
  /**
   * The reader's own scroll (a wheel), until verse n is over the line, read
   * down as a reader reads. The bars go on the way down and come back on the
   * way up, and the line moves with them (65px on a phone), so a walk that
   * steps up and down past the verse never settles: build 86's first walk
   * swung between 13 and 15 six times. So the bars are sent away first, and
   * every step is measured against the room they leave; a step past the
   * verse goes up well clear of it and comes down again, which leaves the
   * bars away and the verse where the measure said.
   */
  const readTo = async (page, n) => {
    await page.mouse.move(195, 420);
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(600);
    for (let i = 0; i < 6; i++) {
      const { off } = await atLine(page, n);
      if (off === null || Math.abs(off) <= 6) break;
      if (off > 0) {
        await page.mouse.wheel(0, off);
      } else {
        await page.mouse.wheel(0, off - 400);
        await page.waitForTimeout(600);
        await page.mouse.wheel(0, 400);
      }
      await page.waitForTimeout(600);
    }
    // One more touch of the wheel with the bars away, so the page reads the
    // place against the same room this walk does.
    await page.mouse.wheel(0, 2);
    await page.waitForTimeout(400);
  };
  const bibleTab = (page) => page.locator("[data-tab-bar] a").nth(1);
  const where = (page) => page.evaluate(() => ({ path: location.pathname, hash: location.hash }));

  {
    // A phone that has read nothing: the tab is John 1.
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/");
    await page.waitForFunction(() => document.documentElement.dataset.launch === "ready", null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const href = await bibleTab(page).getAttribute("href");
    must(/^\/bible\/john\/1\/?$/.test(href ?? ""), `with nothing read the Bible tab opens John 1 (${href})`);
    await tap(bibleTab(page));
    await page.waitForFunction(() => location.pathname.startsWith("/bible/john/1"), null, { timeout: 15000 }).catch(() => {});
    await versesDrawn(page);
    await page.waitForTimeout(900);
    const first = await page.evaluate(() => ({
      path: location.pathname,
      title: (document.querySelector("#chapter-title h1")?.textContent ?? "").replace(/\s+/g, " ").trim(),
      chevron: !!document.querySelector("#chapter-title h1 svg"),
      button: (() => { const b = document.querySelector("[data-title-books]"); return b ? getComputedStyle(b).display !== "none" : false; })(),
      lit: document.querySelector("[data-tab-bar] a[aria-current='page'] [data-tab-label]")?.textContent?.trim() ?? "",
      back: document.querySelector("[data-plates-row] a")?.getAttribute("href") ?? "",
    }));
    must(/^\/bible\/john\/1\/?$/.test(first.path), `and lands there (${first.path})`);
    must(first.title.startsWith(en["bible.books.john"]) && first.title.includes(en["bible.chapterN"].replace("{n}", "1")) && first.chevron && first.button, `John 1 opens on its title, with the chevron that says the title opens the books (${first.title})`);
    must(first.lit === en["nav.bible"], `with the Bible tab lit (${first.lit})`);
    must(/^\/bible\/?$/.test(first.back), `and the way back at the top left still goes to the whole list (${first.back})`);
    const opened = await kept(page);
    must(opened?.book === "john" && opened?.chapter === 1 && opened?.verse === 1, `the place is John 1 from its top (${JSON.stringify(opened)})`);
    await page.screenshot({ path: path.join(SHOTS, "bible-tab-first.png") });

    // The picker from the title (note 4): John on top with its icon, every book beside its chapters, John 1 lit.
    const PICKER = "[data-books-sheet] [data-open-book]";
    const picker = () =>
      page.evaluate(() => {
        const d = document.querySelector("[data-books-sheet]")?.closest("[role=dialog]");
        if (!d) return null;
        const list = d.querySelector("[data-books-sheet]");
        const chapters = d.querySelector("[data-book-chapters]");
        const seen = (el, box) => {
          const r = el?.getBoundingClientRect();
          const b = box?.getBoundingClientRect();
          return !!r && !!b && r.top >= b.top - 1 && r.bottom <= b.bottom + 1;
        };
        const open = list.querySelector("[data-open-book]");
        const lit = chapters?.querySelector("[aria-current='page']");
        return {
          title: d.getAttribute("aria-label"),
          name: d.querySelector("h2")?.textContent.trim() ?? "",
          icon: [...d.querySelectorAll(".bp-icon img")].every((i) => i.complete && i.naturalWidth > 0),
          field: !!d.querySelector("[data-search-field] input"),
          version: !!d.querySelector("[data-books-version]"),
          headings: [...list.querySelectorAll("h3")].map((h) => h.textContent.trim()),
          switch: d.querySelectorAll("[role=tablist], [role=tab]").length,
          books: list.querySelectorAll("[data-book]").length,
          open: open?.getAttribute("data-book") ?? null,
          openSeen: seen(open, list),
          chapters: chapters?.getAttribute("data-book-chapters") ?? null,
          count: chapters?.querySelectorAll("ol button").length ?? 0,
          lit: lit?.textContent?.trim() ?? null,
          litSeen: seen(lit, chapters),
          beside: !!chapters && chapters.getBoundingClientRect().left >= list.getBoundingClientRect().right - 1,
          doors: [...d.querySelectorAll("[data-books-doors] a")].map((a) => ({ href: a.getAttribute("href"), text: a.textContent.trim() })),
        };
      });
    await tap(page.locator("[data-title-books]"));
    await page.waitForFunction((s) => document.querySelector(s), PICKER, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(700);
    const sheet = await picker();
    must(!!sheet && sheet.title === `${en["bible.books.john"]} 1` && sheet.name === en["bible.books.john"] && sheet.icon && sheet.field && sheet.version, `the title opens the picker on John, its icon there, with one field and the version (${sheet?.title}; ${sheet?.name})`);
    must(!!sheet && sheet.headings.join(" | ") === `${en["bible.oldTestamentShort"]} | ${en["bible.newTestamentShort"]}` && sheet.switch === 0 && sheet.books === 78, `both Testaments as one list, all 78 books, and no switch (${sheet?.headings.join(" | ")}; ${sheet?.books} books; ${sheet?.switch} tabs)`);
    must(!!sheet && sheet.open === "john" && sheet.openSeen && sheet.chapters === "john" && sheet.count === 21 && sheet.beside && sheet.lit === "1" && sheet.litSeen, `John picked in the list and its 21 chapters beside it, the one being read lit (${sheet?.open}, ${sheet?.count}, ${sheet?.lit})`);
    must(!!sheet && sheet.doors.length === 1 && /^\/bible\/[a-z0-9-]+\/\d+\/?#v\d+$/.test(sheet.doors[0].href) && sheet.doors[0].text.startsWith(en["readingsFlow.startLabel"]), `at its foot today's readings alone (${sheet?.doors.map((d) => `${d.text} ${d.href}`).join(", ")})`);
    await page.screenshot({ path: path.join(SHOTS, "bible-books-sheet.png") });

    // Another book lays its chapters beside the list, and a chapter goes there.
    await tap(page.locator("[data-books-sheet] [data-book='romans']"));
    await page.waitForTimeout(500);
    const romans = await picker();
    must(romans?.name === en["bible.books.romans"] && romans.chapters === "romans" && romans.count === 16 && romans.lit === null, `a tap on Romans names it on top and lays its 16 chapters beside the list, none lit (${romans?.name}, ${romans?.count}, ${romans?.lit})`);
    await tap(page.locator(`[data-book-chapters='romans'] button[aria-label="${en["bible.chapterN"].replace("{n}", "8")}"]`));
    await page.waitForFunction(() => location.pathname.startsWith("/bible/romans/8"), null, { timeout: 15000 }).catch(() => {});
    must((await where(page)).path.startsWith("/bible/romans/8"), `and 8 goes to Romans 8 (${(await where(page)).path})`);

    // And from the pill's name, the same sheet, now on Romans 8.
    await versesDrawn(page);
    await page.waitForTimeout(900);
    const pillName = en["bible.pickChapterCurrentAria"].replace("{book}", en["bible.books.romans"]).replace("{chapter}", "8");
    await tap(page.locator(`[data-reader-pill] button[aria-label="${pillName}"]`));
    await page.waitForFunction((s) => document.querySelector(s), PICKER, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(600);
    const fromPill = await picker();
    must(fromPill?.open === "romans" && fromPill.lit === "8", `the pill's name opens the same picker, on Romans 8 (${fromPill?.open} ${fromPill?.lit})`);
    // The field: where the reader was first, then the verse that is typed, and a tap lands on it.
    await tap(page.locator("[role=dialog] [data-search-field] input"));
    await page.waitForTimeout(500);
    const was = await page.evaluate(() => [...document.querySelectorAll("[data-book-found] li")].map((li) => li.textContent.replace(/\s+/g, " ").trim()));
    must(was.length > 0 && was[0].startsWith(`${en["bible.books.john"]} 1`), `the field, before a word, shows where the reader was (${was.join(" | ")})`);
    await page.keyboard.type("jn 3 16");
    await page.waitForTimeout(300);
    const hit = page.locator("[data-book-hit]").first();
    must((await hit.textContent().catch(() => "")).includes(`${en["bible.books.john"]} 3:16`), `"jn 3 16" finds John 3:16 (${squeeze(await hit.textContent().catch(() => ""))})`);
    await tap(hit);
    await page.waitForFunction(() => location.pathname.startsWith("/bible/john/3") && document.getElementById("v16"), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const landed = await atLine(page, 16);
    must((await where(page)).path.startsWith("/bible/john/3") && landed.off !== null && Math.abs(landed.off) < 420, `and a tap lands on it (${(await where(page)).path}, the verse ${landed.off}px from the line)`);
    await page.keyboard.press("Escape");
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  {
    // John 3 read down to verse 14, left by Today, and come back to by the tab.
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/bible/john/3/");
    await versesDrawn(page);
    await page.waitForTimeout(1200);
    await readTo(page, 14);
    await page.waitForTimeout(1000);
    const read = await atLine(page, 14);
    const before = await kept(page);
    must(read.verse === 14 && before?.book === "john" && before?.chapter === 3 && before?.verse === 14, `read down to verse 14 by hand, the place is John 3:14 (at the line ${read.verse}, kept ${before?.verse})`);
    await go(page, "/");
    await page.waitForTimeout(1200);
    const left = await kept(page);
    must(left?.chapter === 3 && left?.verse === 14, `leaving by Today keeps verse 14, not verse 1 (${left?.verse})`);
    const href = await bibleTab(page).getAttribute("href");
    must(/^\/bible\/john\/3\/?#v14$/.test(href ?? ""), `the Bible tab now opens John 3 at verse 14 (${href})`);
    await tap(bibleTab(page));
    await page.waitForFunction(() => location.pathname.startsWith("/bible/john/3") && location.hash === "#v14", null, { timeout: 15000 }).catch(() => {});
    await versesDrawn(page);
    await page.waitForTimeout(2600);
    const back = await atLine(page, 14);
    const after = await kept(page);
    must(back.verse === 14, `it lands with verse 14 at the reading place (the verse there ${back.verse}, its middle ${back.off}px from the line)`);
    must(after?.verse === 14, `and the landing keeps 14 (${after?.verse})`);
    await page.screenshot({ path: path.join(SHOTS, "bible-tab-return.png") });

    // A return that lands on verse 16 keeps 16: build 85 kept 13.
    await go(page, "/");
    await page.waitForTimeout(600);
    await go(page, "/bible/john/3/#v16");
    await versesDrawn(page);
    await page.waitForTimeout(2600);
    const sixteen = await kept(page);
    const there = await atLine(page, 16);
    must(sixteen?.verse === 16 && there.verse === 16, `a link to John 3:16 lands on it and keeps it (kept ${sixteen?.verse}, at the line ${there.verse})`);

    // The read-aloud's Read (lib/player/steps.ts, readHref) opens its
    // chapter at the verse being read, as before.
    await go(page, "/bible/colossians/4/#v7");
    await versesDrawn(page);
    await page.waitForTimeout(2600);
    const aloud = await atLine(page, 7);
    must(aloud.verse === 7 && (await kept(page))?.verse === 7, `the read-aloud's address lands on its verse and keeps it (Colossians 4:7, at the line ${aloud.verse})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // /bible, the whole list, one page for every width (note 70): the picture, the day's readings with one way to begin, the
  // reader's own place, then every book by its name, the Old Testament and the New side by side. The owner said of this screen on
  // 2026-10-13: "this design has way too much stuff going on here": the first book began 1007 px down a phone 844 tall.
  const look = (page) =>
    page.evaluate(() => {
      const front = document.querySelector("[data-route-content] .bf");
      if (!front) return null;
      const seen = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
      const flat = (n) => (n?.textContent ?? "").replace(/\s+/g, " ").trim();
      const bar = document.querySelector("[data-tab-label]")?.closest("nav");
      const picture = front.querySelector(".bf-pic img");
      const place = front.querySelector("[data-bible-continue]");
      const begin = front.querySelector("[data-bible-begin]");
      const lists = ["#ot", "#nt"].map((id) => front.querySelector(id));
      const books = lists.flatMap((l) => [...l.querySelectorAll("a")]).filter((a) => !a.closest(".bf-named"));
      return {
        picture: !!picture && picture.complete && picture.naturalWidth > 0,
        names: [...document.querySelectorAll("h1")].filter(seen).map(flat),
        heading: flat(front.querySelector("#bible-today")),
        readings: [...front.querySelectorAll("[data-bible-readings] li a")].map((a) => ({ href: a.getAttribute("href"), kind: flat(a.children[0]), ref: flat(a.children[1]) })),
        begin: begin ? { href: begin.getAttribute("href"), text: flat(begin) } : null,
        place: seen(place) ? { href: place.getAttribute("href"), name: flat(place.children[0]), line: flat(place.children[1]) } : null,
        study: [...front.querySelectorAll("[data-bible-study] a")].map((a) => ({ href: a.getAttribute("href"), text: flat(a) })),
        testaments: lists.map((l) => flat(l.querySelector("h2"))),
        books: books.length,
        first: lists.map((l) => { const a = l.querySelector("a"); return { href: a.getAttribute("href"), text: flat(a), top: Math.round(a.getBoundingClientRect().top) }; }),
        named: [...front.querySelectorAll(".bf-named a")].map((a) => a.getAttribute("href")),
        low: books.filter((a) => a.getBoundingClientRect().height < 43.5).map(flat),
        cut: books.filter((a) => a.scrollWidth > a.clientWidth + 1).map(flat),
        switch: document.querySelectorAll("[data-route-content] [role=tablist]").length,
        // Anything drawn in another look: the old band, a tinted card or tile, a pill, gold.
        others: [...front.querySelectorAll(".ui-card, [class*='premium'], [class*='gold'], [class*='rounded-pill']")].filter((e) => seen(e) && !e.closest("[data-tab-topbar]")).length,
        barTop: Math.round(bar ? bar.getBoundingClientRect().top : innerHeight),
      };
    });
  const openList = async (page) => {
    await go(page, "/bible/");
    await page.waitForFunction(() => document.querySelector("[data-bible-readings] li a") && document.querySelector("[data-bible-continue][data-known]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
  };
  const READING = /^\/bible\/[a-z0-9-]+\/\d+\/?#v\d+$/;
  {
    // A phone that has read nothing.
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await openList(page);
    const got = await look(page);
    must(!!got && got.picture && got.names.join(" | ") === en["nav.bible"], `/bible opens on its picture, and its bar alone says its name (${got?.names.join(" | ")})`);
    must(
      !!got && got.readings.length >= 1 && got.readings.length <= 6 && got.readings.every((r) => READING.test(r.href) && /\d/.test(r.ref) && [en["bible.kindGospelLong"], en["bible.kindEpistleLong"], en["bible.kindOtLong"]].includes(r.kind)),
      `the day's readings follow, each with which reading it is and its reference (${got?.readings.map((r) => `${r.kind} / ${r.ref}`).join(", ")})`,
    );
    must(got?.heading === en["readingsFlow.startLabel"], `under their heading (${got?.heading})`);
    must(!!got?.begin && got.begin.href === got.readings[0]?.href && got.begin.text === en["today.prayNow.begin"], `and one button that begins the first of them (${got?.begin?.text}, to ${got?.begin?.href})`);
    must(!!got?.place && /^\/bible\/john\/1\/?$/.test(got.place.href) && got.place.name === `${en["bible.books.john"]} 1` && got.place.line === en["onboard.day1.startHere.title"], `with nothing read the reader's place is John 1, as the tab's is (${got?.place?.name} / ${got?.place?.line})`);
    must(!!got && got.study.length === 2 && got.study[0].href.replace(/\/$/, "") === "/plans" && got.study[1].href.replace(/\/$/, "") === "/journal" && got.study[0].text === en["plans.title"] && got.study[1].text === en["journal.title"], "Reading plans and Your journal are two rows under the books");
    must(!!got && got.switch === 0 && got.testaments.join(" | ") === `${en["bible.oldTestamentShort"]} | ${en["bible.newTestamentShort"]}` && got.books === 78, `the books are both Testaments, all 78, with no switch (${got?.testaments.join(" | ")}; ${got?.books} rows; ${got?.switch} switches)`);
    must(!!got && /^\/bible\/genesis\/1\/?$/.test(got.first[0].href) && got.first[0].text === en["bible.books.genesis"] && /^\/bible\/matthew\/1\/?$/.test(got.first[1].href), `in the Church's order, Genesis first in the one and Matthew in the other (${got?.first.map((f) => f.text).join(", ")})`);
    must(!!got && got.first[0].top === got.first[1].top && got.first[0].top + 44 <= got.barTop, `side by side, and both on the first screen (their first rows at ${got?.first.map((f) => f.top).join(" and ")} px, the bar at ${got?.barTop}; Genesis stood at 1007 once)`);
    must(!!got && got.named.some((h) => /^\/bible\/daniel\/13\/?$/.test(h)), `Susanna has her own door under Daniel (${got?.named.join(", ")})`);
    must(!!got && got.low.length === 0 && got.cut.length === 0, `every book's row is a finger tall and none is cut short${got?.low.length || got?.cut.length ? `: ${[...got.low, ...got.cut].slice(0, 3).join(", ")}` : ""}`);
    must(!!got && got.others === 0, `nothing under the header is drawn in another look: no band, tinted card, pill or gold (${got?.others})`);
    await page.screenshot({ path: path.join(SHOTS, "bible-tab-phone.png") });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  {
    // A phone part way through a chapter.
    const { ctx, page } = await open({ width: 390, height: 844, phone: true, set: { "purify:bible:last": JSON.stringify({ book: "john", bookName: "John", chapter: 3, verse: 16, totalVerses: 36, ts: 1 }) } });
    await openList(page);
    const got = await look(page);
    must(!!got?.place && /^\/bible\/john\/3\/?#v16$/.test(got.place.href) && got.place.name === `${en["bible.books.john"]} 3` && got.place.line === squeeze(en["bible.continueAtVerseOf"].replace("{verse}", "16").replace("{total}", "36")), `a phone part way through a chapter goes back to the verse (${got?.place?.name} / ${got?.place?.line}, to ${got?.place?.href})`);
    const href = await page.locator("[data-tab-bar] a").nth(1).getAttribute("href");
    must(/^\/bible\/john\/3\/?#v16$/.test(href ?? ""), `and the Bible tab goes there too (${href})`);
    await page.screenshot({ path: path.join(SHOTS, "bible-tab-phone-continue.png") });
    await ctx.close();
  }
  {
    // A phone set to Greek, at the top of a chapter whose book has a long name.
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, locale: "el-GR", set: { "purify:bible:last": JSON.stringify({ book: "1-thessalonians", bookName: "1 Thessalonians", chapter: 5, verse: 1, totalVerses: 28, ts: 1 }) } });
    await openList(page);
    const got = await look(page);
    must(!!got?.place && /^\/bible\/1-thessalonians\/5\/?$/.test(got.place.href) && got.place.name === `${el["bible.books.1-thessalonians"]} 5` && got.place.line === el["bible.continueReading"], `a phone set to Greek names the book and the way back in Greek (${got?.place?.name} / ${got?.place?.line})`);
    must(!!got && got.heading === el["readingsFlow.startLabel"] && got.readings.every((r) => [el["bible.kindGospelLong"], el["bible.kindEpistleLong"], el["bible.kindOtLong"]].includes(r.kind)), `and the readings' heading and kinds (${got?.heading}: ${got?.readings.map((r) => r.kind).join(", ")})`);
    must(!!got && got.study.length === 2 && got.study[0].text === el["plans.title"] && got.study[1].text === el["journal.title"], `and the two tools (${got?.study.map((s) => s.text).join(", ")})`);
    must(!!got && got.testaments.join(" | ") === `${el["bible.oldTestamentShort"]} | ${el["bible.newTestamentShort"]}` && got.first[0].top === got.first[1].top && got.cut.length === 0, `and the two Testaments, their books still beginning on one line (${got?.testaments.join(" | ")})`);
    await page.screenshot({ path: path.join(SHOTS, "bible-tab-phone-el.png") });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// ---- 28. One Settings.
// The owner, of the You tab's list on his own phone, 2026-10-13: "there is
// technically 3 sections that all have similar names. profile, settings,
// account. like it needs to be even more simplified. if you have to delete
// sections and add them into one then do that". It was eleven rows that led
// into each other, a dashboard of four tabs behind one of them, and a
// Settings screen whose last group led back into the dashboard. Now the You
// tab keeps the reader's own rows and one door, and Settings holds the rest
// once. A built app shows it signed out. Signed in it is shown with a
// session that is only a name in the phone's storage: the screens read who
// is there without asking anyone, and the walk has no network to ask.
await section(28, async () => {
  console.log("\n28. One Settings");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const flat = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
  const youRows = (page) =>
    page.evaluate(() => {
      const rows = [...document.querySelectorAll("[data-you-rows] li")].map((li) => ({ href: li.querySelector("a")?.getAttribute("href") ?? "", label: (li.querySelector(".ui-words")?.firstChild?.textContent ?? "").trim() }));
      // 1.7: the screen's bar is the one every tab wears, so a second way to
      // Settings in it would be a bar unlike the other four.
      const door = document.querySelector("[data-tab-topbar] a[href^='/settings']");
      const box = document.querySelector("[data-you-rows]");
      return { rows, door: door ? { href: door.getAttribute("href"), says: door.getAttribute("aria-label") } : null, onlyTheList: !!box && box.children.length === 1 && box.firstElementChild.tagName === "UL" };
    });
  const groups = (page) =>
    page.evaluate(() => {
      const seen = (el) => !!el && el.getClientRects().length > 0;
      return {
        // Each group: its heading, and its rows by address.
        groups: [...document.querySelectorAll("article section")].map((s) => ({
          id: s.id,
          heading: (s.querySelector("h2")?.textContent ?? "").trim(),
          rows: [...s.querySelectorAll("a[href]")].map((a) => ({ href: a.getAttribute("href"), label: (a.querySelector(".ui-words > span, p")?.textContent ?? a.querySelector(".ui-words")?.textContent ?? a.textContent ?? "").trim() })),
        })),
        // The names of the screen that can be seen: the bar's, and no other.
        headings: [...document.querySelectorAll("h1")].filter(seen).map((h) => (h.textContent ?? "").trim()),
        back: document.querySelector("[data-mobile-topbar] a[aria-label]")?.getAttribute("href") ?? "",
        // A way back that is the way the reader came (1.8), not a link.
        backButton: !!document.querySelector("[data-mobile-topbar] button[aria-label]"),
      };
    });
  {
    // Signed out, which is what a built app with no network is.
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/account/");
    await page.waitForFunction(() => document.querySelector("[data-you-rows] li"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const you = await youRows(page);
    // 1.8, note 71 (r3-25 A): Sign in left the list for the name's place on
    // the Ladder, and the Purify Premium row went, the pill in the bar being
    // the subscription's one door. Section 46 walks the rest of the tab.
    // 1.9, build 93 note 9: the journal and the Florilegium lead the list,
    // always there, written in or not (lib/journal/__tests__/waysIn.test.ts).
    // 2.0: Your books leads (his yes, 2026-12-03); Your rule and campaigns left the list (his order, 2026-11-29, b8325151).
    // 2.1 (round 12, 19, his yes of 2026-12-20): with no verse chosen and none kept, Learn by heart is the first row, a
    // button that opens the sheet that chooses, where it was a large card holding only its way in.
    const want = ["/reading/books", "/journal", "/florilegium", "/settings"];
    const links = you.rows.slice(1);
    must(
      you.rows.length === 5 && you.rows[0].href === "" && you.rows[0].label === en["you.verse.learn"] && links.every((r) => want.includes(bare(r.href))) && bare(you.rows.at(-1).href) === "/settings",
      `the You tab's list is Learn by heart, the reader's own rows and one door (${you.rows.map((r) => r.label).join(", ")})`,
    );
    must(
      bare(links[0].href) === "/reading/books" && bare(links[1].href) === "/journal" && links[1].label === en["journal.title"] && bare(links[2].href) === "/florilegium" && links[2].label === en["community.yourFlorilegium"],
      `then Your books, the journal and the Florilegium, for a reader who has written and gathered nothing (${links.slice(0, 3).map((r) => r.label).join(", ")})`,
    );
    must(you.rows.at(-1).label === en["settings.title"] && !you.door, `the door is Settings, the list's last row, and the bar is the tabs' own with no second door (${you.door ? "a door in the bar" : "none in the bar"})`);
    must(you.onlyTheList, "with no heading over the list");
    await page.evaluate(() => document.querySelector("[data-you-rows]")?.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SHOTS, "you-rows-phone.png") });

    // The apps' own back bar follows the five tabs. Its list of tab roots is
    // hand-written and was left at six when the bar became five: the You tab
    // wore a chevron that led out of the tab, and the shop and Chat, tapped
    // into from Discover, had none.
    const backBar = async (to) => {
      await go(page, to);
      await page.waitForTimeout(1000);
      return page.evaluate(() => !!document.querySelector("div.topbar-safe:not([data-mobile-topbar]) > button[aria-label]"));
    };
    const bars = { you: await backBar("/account/"), bible: await backBar("/bible/"), shop: await backBar("/shop/"), chat: await backBar("/community/"), saints: await backBar("/saints/") };
    must(!bars.you && !bars.bible, "a tab's own screen has no back bar: not You, not the Bible");
    must(bars.shop && bars.chat && bars.saints, "the shop and Chat, tapped into from Discover, have one, as the saints' list does");
    // A saint's own page wears its own bar from 1.7, the way back in it, and
    // so no second one.
    await go(page, "/saints/john-chrysostom/");
    await page.waitForTimeout(1000);
    const saintBar = await page.evaluate(() => ({
      backBar: !!document.querySelector("div.topbar-safe:not([data-mobile-topbar]) > button[aria-label]"),
      own: !!document.querySelector("[data-mobile-topbar] > button[aria-label]"),
    }));
    must(!saintBar.backBar && saintBar.own, `a saint's page has its own bar with the way back, and no second one (${saintBar.own ? "its own" : "none of its own"}${saintBar.backBar ? ", and the back bar too" : ""})`);

    await go(page, "/settings/");
    await page.waitForFunction(() => document.querySelector("#reading") && document.querySelector("#about a"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(900);
    const set = await groups(page);
    const ids = set.groups.map((g) => g.id).filter(Boolean);
    // 2.3 (his notes 10 and 11): every setting of a choice or two is on Settings itself, in these groups, and a page is
    // kept for what fills one (lib/settings/parts.ts; lib/nav/__tests__/oneSettings.test.ts).
    must(ids.join(" ") === "you reading text prayers calendar device about", `Settings is one page, in the order a reader comes for it (${ids.join(", ")})`);
    const you0 = set.groups[0];
    must(!you0.heading && you0.rows.map((r) => bare(r.href)).join(" ") === "/signin?next=/settings /settings/space" && !!(await page.locator("#you [data-language-picker]").count()), `its head is Sign in, Your space and the language (${you0.rows.map((r) => r.label).join(", ")})`);
    // The pages that came home keep their address: a letter's, or an update's list of what is new.
    for (const [old, id] of [["calendar", "calendar"], ["prayers", "prayers"], ["language", "language"], ["data", "device"], ["about", "about"]]) {
      await go(page, `/settings/${old}/`);
      await page.waitForFunction((at) => location.hash === `#${at}` && document.getElementById(at), id, { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(600);
      const at = await page.evaluate((to) => ({ hash: location.hash, top: Math.round(document.getElementById(to)?.getBoundingClientRect().top ?? -1), high: innerHeight }), id);
      must(at.hash === `#${id}` && at.top >= 0 && at.top < at.high, `/settings/${old} leads to its section, in sight (${at.hash}, ${at.top}px from the top)`);
    }
    const toPart = async (part) => {
      await go(page, `/settings/${part}/`);
      await page.waitForFunction(() => document.querySelector("article section a, article section button"), null, { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(700);
      return groups(page);
    };
    const accountPage = await toPart("account");
    const account = accountPage.groups.find((g) => g.id === "account");
    must(!!account && !account.heading && accountPage.headings.join(" | ") === en["settings.account"] && account.rows.length === 1 && bare(account.rows[0].href) === "/signin?next=/settings" && account.rows[0].label === en["common.signIn"], "signed out, Your account is its own page, named once by its bar, and one row: Sign in");
    // 1.9, build 93 note 9 put the journal and the Florilegium under the account here as well as on You.
    // 2.1 (the fifty, 28, his yes of 2026-12-14, the newer word): Settings holds settings; the two are on You alone.
    const journal = accountPage.groups.find((g) => g.id === "journal");
    const kept = [...set.groups, ...accountPage.groups].flatMap((g) => g.rows).filter((r) => ["/journal", "/florilegium"].includes(bare(r.href)));
    must(!journal && kept.length === 0, `Settings holds settings: the journal and the Florilegium are on You alone (${kept.map((r) => r.label).join(", ") || "none here"})`);
    const data = set.groups.find((g) => g.id === "device");
    must(!!data && data.rows.map((r) => bare(r.href)).join(" ") === "/settings/storage /account/export", `On this device is the downloads and Export your library, with nothing to delete (${data?.rows.map((r) => r.label).join(", ")})`);
    const about = set.groups.find((g) => g.id === "about");
    // And from 2.1 the Discord, which What's new offered in a small post until then (round 12, 8). Purify 2026 Wrapped stands
    // under What's new from the day it opens, and before that in a build for Ven's own phone (lib/wrapped/dates.ts).
    const abouts = about?.rows.map((r) => bare(r.href)) ?? [];
    must(
      abouts.filter((h, i) => !(h === "/wrapped" && abouts[i - 1] === "/whats-new")).join(" ") === "/privacy /support /whats-new /about https://discord.gg/VzBYYUsNJ6" && about.rows.at(-1)?.label === en["settings.joinDiscord"],
      `Purify is Privacy, Support Purify, What's new, About and Join the Discord (${about?.rows.map((r) => r.label).join(", ")})`,
    );
    // From 1.8 (F-47, F-48) Settings goes back the way the reader came: its
    // bar's way back is a button that falls back to You when nothing is
    // behind it (backFallback "/account"), not a link to You.
    must(
      set.headings.length === 1 && set.headings[0] === en["settings.title"] && set.backButton && !set.back,
      `the screen is named once, in its bar, whose way back is the way the reader came (${set.headings.join(" | ")}${set.back ? `; a link to ${set.back}` : ""}${set.backButton ? "" : "; no back button"})`,
    );
    await toPart("account");
    must(!(await page.locator("[data-sign-out]").count()), "and there is no Sign out with nobody signed in");
    await go(page, "/settings/");
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(SHOTS, "settings-phone-signed-out.png") });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  {
    // Signed in: the rows that differ, and one account screen as a phone draws it.
    const session = JSON.stringify({ access_token: "walk", token_type: "bearer", user: { id: "00000000-0000-4000-8000-000000000000", email: "reader@example.com", created_at: "2026-01-01T00:00:00Z", identities: [], user_metadata: {} } });
    const { ctx, page } = await open({ width: 390, height: 844, phone: true, set: { "sb-walk-auth-token": session } });
    await go(page, "/settings/account/");
    await page.waitForFunction(() => document.querySelector("[data-sign-out]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(900);
    const set = await groups(page);
    const account = set.groups.find((g) => g.id === "account");
    // 2.0 (E), his word of 2026-12-05: the account switcher leads the account. The account in use
    // with its tick (a row, not a link), then Add account, which in the apps is the sign-in page
    // that returns to Settings (lib/accounts/switch.ts, signInHref). Its screens are the next group (2.3).
    const screens = set.groups[set.groups.indexOf(account) + 1];
    must(
      !!account &&
        account.rows.map((r) => `${r.label} ${bare(r.href)}`).join(" | ") === `${en["settings.addAccount"]} /signin?next=%2Fsettings` &&
        screens?.rows.map((r) => `${r.label} ${bare(r.href)}`).join(" | ") === `${en["account.tabs.profile"]} /account/profile | ${en["account.tabs.security"]} /account/security`,
      `signed in, the account is Add account, then its screens, each named for what it holds (${[account, screens].flatMap((g) => g?.rows ?? []).map((r) => `${r.label} ${bare(r.href)}`).join(", ")})`,
    );
    const inUse = await page.evaluate((word) => {
      const sec = document.querySelector("article section#account");
      const tick = sec?.querySelector(`[role="img"][aria-label="${word}"]`);
      return { tick: !!tick, inLink: !!tick?.closest("a"), email: (sec?.textContent ?? "").includes("reader@example.com") };
    }, en["settings.accountInUse"]);
    must(inUse.tick && !inUse.inLink && inUse.email, `and above them the account in use, its address shown, marked ${en["settings.accountInUse"]} (${inUse.tick ? (inUse.inLink ? "the mark inside a link" : "marked") : "no mark"}${inUse.email ? "" : ", no address"})`);
    const last = set.groups.at(-1);
    must(
      !!last && !last.heading && last.rows.map((r) => bare(r.href)).join(" ") === "/signout /account/data#danger" && flat(last.rows[0].label) === en["common.signOut"] && flat(last.rows[1].label) === en["account.deleteAccount"],
      "and Your account's page ends on Sign out, and Delete account, which opens the danger zone",
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(SHOTS, "settings-account-phone-signed-in.png") });
    await go(page, "/settings/");
    await page.waitForTimeout(700);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(SHOTS, "settings-phone-signed-in.png") });

    await go(page, "/account/security/");
    await page.waitForFunction(() => document.querySelector("[data-security-devices]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(900);
    const sec = await page.evaluate(() => {
      const seen = (el) => !!el && el.getClientRects().length > 0;
      return {
        headings: [...document.querySelectorAll("h1")].filter(seen).map((h) => (h.textContent ?? "").trim()),
        // A link to Settings, or (2.0, components/account/AccountTopBar.tsx) a back button for a reader who came from a page, falling back to it.
        back: ((b) => (b ? (b.getAttribute("href") ?? "back") : ""))(document.querySelector("[data-mobile-topbar] a[aria-label], [data-mobile-topbar] button[aria-label]")),
        tabs: seen(document.querySelector("[data-account-dashboard]")),
        devices: seen(document.querySelector("[data-security-devices]")),
      };
    });
    must(sec.headings.length === 1 && sec.headings[0] === en["account.tabs.security"] && (bare(sec.back) === "/settings" || sec.back === "back"), `an account screen wears its own name and goes back to Settings (${sec.headings.join(" | ")}, back to ${sec.back})`);
    must(!sec.tabs && sec.devices, "with no row of tabs, and where the account is signed in under how it signs in");
    await page.screenshot({ path: path.join(SHOTS, "account-security-phone.png") });
    // 2.3 (his note 40): no form stands open; the password's is a sheet over its row.
    must((await page.locator("input[type=password]").count()) === 0, "no box for a password stands on the page");
    await page.locator("#change-password button").first().click();
    await page.waitForTimeout(700);
    must((await page.locator("[role=dialog] input[type=password]").count()) === 3, "the password's row opens its sheet: the old one, the new one, and the new one again");
    await page.screenshot({ path: path.join(SHOTS, "account-password-phone.png") });
    await ctx.close();
  }
});

// ---- 46. You: the Ladder, then the day (1.8, note 71).
// The owner's pick A of r3-25, 2026-10-31: "A, the ladder, then the day"
// (Homebase/boards/purify-master/variants/r3-25-you.html). The Ladder of
// Divine Ascent from the top of the screen under the clear bar, the reader on
// it (signed out, Sign in in the name's place), the prayer rope where the red
// flame card was, one lit card for where they left off, the kept verse in the
// Light with its two actions as one bar, what they kept as covers, and the
// rows last. One name for the subscription, Plus: the pill alone, and no
// Premium on the screen. Signed in is a session that is only a name in the
// phone's storage, as section 28's; the badges are the ones the device keeps,
// since the walk has no network to ask. The covers are the website's, which
// the walk refuses, so the books' stand on their bundled plate and a saint's
// on the cross. lib/you/__tests__/youTab.test.ts holds the source.
await section(46, async () => {
  console.log("\n46. You: the Ladder, then the day");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const fill = (s, vars) => Object.entries(vars).reduce((out, [k, v]) => out.replaceAll(`{${k}}`, String(v)), s);
  const UID = "00000000-0000-4000-8000-000000000000";
  const session = JSON.stringify({ access_token: "walk", token_type: "bearer", user: { id: UID, email: "reader@example.com", created_at: "2026-01-01T00:00:00Z", identities: [], user_metadata: {} } });
  const JOHN_3_16 = "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.";
  const kept = () => {
    const now = Date.now();
    return {
      "sb-walk-auth-token": session,
      "purify:bookmarks": JSON.stringify([
        { id: "walk-john-3-16", addedAt: now - 60_000, label: "John 3:16", kind: "bible-verse", book: "john", bookName: "John", chapter: 3, verse: 16 },
        { id: "walk-priesthood", addedAt: now - 3_600_000, label: "On the Priesthood, Book I", kind: "writing-section", saintSlug: "john-chrysostom", saintName: "St. John Chrysostom", workSlug: "on-the-priesthood", workTitle: "On the Priesthood", sectionN: 1, sectionTitle: "Book I" },
      ]),
      "purify:remember": JSON.stringify({ entries: {}, texts: { "john/3/16": JOHN_3_16 } }),
      "purify:bible:last": JSON.stringify({ book: "john", bookName: "John", chapter: 3, verse: 16, totalVerses: 36, ts: now - 30_000 }),
      "purify:reading-history": JSON.stringify([{ kind: "work", href: "/saints/john-chrysostom/on-the-priesthood", label: "On the Priesthood", at: now - 86_400_000 }]),
      "purify.myBadges": JSON.stringify({ uid: UID, ids: ["plus", "psalter", "first_share"], at: now }),
    };
  };
  /** The tab as the walk measures it. */
  const measure = (page) =>
    page.evaluate(() => {
      const box = (el) => {
        const r = el?.getBoundingClientRect();
        return r ? { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height } : null;
      };
      const hero = document.querySelector("[data-you-hero]");
      const picture = hero?.querySelector(".you-hero-picture");
      const img = picture?.querySelector("img");
      const bar = document.querySelector("[data-route-content] [data-tab-topbar]") ?? document.querySelector("[data-tab-topbar]");
      const rope = hero?.querySelector("button.you-rope");
      const route = document.querySelector("[data-route-content]") ?? document.body;
      return {
        picture: box(picture),
        img: img ? { src: img.getAttribute("src") ?? "", natural: img.naturalWidth, complete: img.complete, animation: getComputedStyle(img).animationName } : null,
        barGround: bar ? getComputedStyle(bar).backgroundColor : "",
        barBox: box(bar),
        solid: document.documentElement.hasAttribute("data-bar-solid"),
        signIn: (() => {
          const a = document.querySelector("[data-you-signin]");
          return a ? { href: a.getAttribute("href") ?? "", text: (a.textContent ?? "").replace(/\s+/g, " ").trim(), box: box(a) } : null;
        })(),
        who: (hero?.querySelector("[data-you-who]")?.textContent ?? "").replace(/\s+/g, " ").trim(),
        identity: (() => {
          const a = document.querySelector("[data-you-identity]");
          return a
            ? { href: a.getAttribute("href") ?? "", name: (a.querySelector("[data-reader-name]")?.textContent ?? "").trim(), text: (a.textContent ?? "").replace(/\s+/g, " ").trim(), box: box(a) }
            : null;
        })(),
        badges: [...document.querySelectorAll("[data-you-badges] [role=img]")].map((li) => ({ label: li.getAttribute("aria-label") ?? "", color: getComputedStyle(li).color })),
        // With no day kept, nothing in the rope's place (2.1; round 3 of the fifteen screens put an invitation there).
        invite: (hero?.querySelector("[data-rope-invite]")?.textContent ?? "").replace(/\s+/g, " ").trim(),
        text: (route.innerText ?? "").replace(/\s+/g, " "),
        rope: rope ? { box: box(rope), knots: rope.querySelectorAll("span.rounded-full").length, says: rope.getAttribute("aria-label") ?? "" } : null,
        // The old card's red: its classes, and the flame's own.
        red: /\b(?:text|bg|border|ring|from|to)-(?:streak|crimson)\b|streak-pulse|streak-flicker/.test(route.innerHTML),
        premium: /premium/i.test(route.innerText),
        pill: (document.querySelector("[data-tab-actions] > span > *")?.textContent ?? "").trim(),
        rows: [...document.querySelectorAll("[data-you-rows] li a")].map((a) => a.getAttribute("href") ?? ""),
        empty: (document.querySelector("[data-you-kept]")?.textContent ?? "").replace(/\s+/g, " ").trim(),
      };
    });
  /**
   * The bar over a page's picture as it stands now: whether the picture's
   * foot has gone up past the bar's, whether the page marked the bar solid
   * (components/mobile/barOverPicture.ts), and the bar's ground.
   */
  const barNow = (page) =>
    page.evaluate(() => {
      const bar = document.querySelector("[data-route-content] [data-tab-topbar]") ?? document.querySelector("[data-tab-topbar]");
      const picture = document.querySelector("[data-you-hero] .you-hero-picture");
      const ground = bar ? getComputedStyle(bar).backgroundColor : "";
      return {
        y: Math.round(scrollY),
        // How far the page can scroll at all.
        room: Math.max(0, Math.round(document.scrollingElement.scrollHeight - innerHeight)),
        passed: !!bar && !!picture && picture.getBoundingClientRect().bottom <= bar.getBoundingClientRect().bottom + 0.5,
        // Since 1.9 the bar is solid again as soon as the words standing on the picture reach it
        // (the reader's name), so two names never cross.
        reached: (() => {
          const words = document.querySelector("[data-you-words]");
          return !!bar && !!words && words.getBoundingClientRect().top < bar.getBoundingClientRect().bottom;
        })(),
        solid: document.documentElement.hasAttribute("data-bar-solid"),
        clear: ground === "rgba(0, 0, 0, 0)",
        ground,
      };
    });
  /** Scrolled on as far as 600 px, or as far as the page goes. */
  const scrollOn = async (page, to = 600) => {
    await page.evaluate((y) => window.scrollTo(0, y), to);
    await page.waitForTimeout(700);
    return barNow(page);
  };

  {
    // Signed out, a new reader on this device.
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify.motion": "on" } });
    await go(page, "/account/");
    await page.waitForFunction(() => !!document.querySelector("[data-you-signin]") && !!document.querySelector("[data-you-hero] img")?.complete, null, { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1600);
    const m = await measure(page);
    must(!!m.picture && Math.abs(m.picture.top) <= 1 && m.picture.height >= 330, `the Ladder runs from the very top of the screen, under the bar (top ${m.picture ? Math.round(m.picture.top) : "none"}, ${m.picture ? Math.round(m.picture.height) : 0} tall)`);
    must(!!m.img && /\/sections\/you\.v2\.jpg$/.test(m.img.src) && m.img.natural === 1170, `and is the square cut, sharp on a 3x phone (${m.img?.src ?? "no picture"}, ${m.img?.natural ?? 0} wide)`);
    must(m.barGround === "rgba(0, 0, 0, 0)" && !m.solid, `the bar is clear over it (${m.barGround})`);
    must(
      !!m.signIn && bare(m.signIn.href) === "/signin?next=/account" && m.signIn.text.startsWith(en["common.signIn"]) && m.signIn.text.includes(en["streak.onEveryDevice"]) && !!m.picture && m.signIn.box.top < m.picture.bottom,
      `signed out, Sign in stands on the picture where the name stands (${m.signIn ? `"${m.signIn.text}" at ${Math.round(m.signIn.box.top)}` : "none"})`,
    );
    // 2.1 (round 12, 18, his yes of 2026-12-20): Sign in says it once, so the line over it ("Private on this device ·
    // no account needed") is gone with its wash.
    must(!m.who.includes("Private on this device"), `and no line over it on where things are kept (${m.who.slice(0, 80)})`);
    // 2.1, his yes of 2026-12-14 to the minimalist batch (1): no "Start your streak" either.
    must(!m.rope && !m.invite && !m.text.includes(en["streak.start"]), `no day kept yet, so nothing stands at the picture's foot: no invitation, no rope of open knots (${m.invite ? `"${m.invite}"` : "no invitation"}${m.rope ? `, a rope of ${m.rope.knots} knots` : ""})`);
    must(!m.red, "and no red and no flame anywhere on the tab");
    must(!m.premium && m.pill === en["nav.premium"] && en["nav.premium"] === "Plus", `one name for the subscription: the pill says Plus and nothing says Premium (pill "${m.pill}")`);
    must(
      m.rows.every((h) => ["/reading/books", "/journal", "/florilegium", "/settings"].includes(bare(h))) && bare(m.rows[0]) === "/reading/books" && bare(m.rows[1]) === "/journal" && bare(m.rows[2]) === "/florilegium" && bare(m.rows.at(-1)) === "/settings",
      `the rows: Your books, the journal, the Florilegium and Settings (${m.rows.map(bare).join(", ")})`,
    );
    must(m.empty === "", `nothing kept yet, and nothing empty is drawn under the invitation ("${m.empty}")`);
    must(m.img?.animation === "none", `the picture is there as the tab arrives, and does not fade in after it (${m.img?.animation}; 2.1, section 83)`);
    await page.screenshot({ path: path.join(SHOTS, "you-ladder-signed-out.png") });
    // A new reader's tab is one screen on this phone: build 87's walk found
    // it 844 tall in an 844 window, so it does not scroll, the picture never
    // goes up under the bar, and the bar is right to stay clear over it. On a
    // page that does go past the picture the bar turns solid (signed in,
    // below, and Prayers).
    // Since 1.9 it is solid again too once the words on the picture have reached it, on a
    // page that scrolls that far and no further.
    const down = await scrollOn(page);
    must(
      down.passed || down.reached ? down.solid && !down.clear : !down.solid && down.clear,
      `${down.passed ? "scrolled past the picture, the bar is solid again" : down.reached ? "the words on the picture have reached the bar, so it is solid again" : "the tab is one screen, so the bar stays clear over the picture"} (scrolled ${down.y} of ${down.room}; ${down.ground})`,
    );
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  {
    // Signed in, with a verse, a work and a chapter on the device.
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: kept() });
    await go(page, "/account/");
    await page.waitForFunction(() => !!document.querySelector("[data-you-identity]") && !!document.querySelector("[data-you-pickup]") && !!document.querySelector("[data-you-verse]"), null, { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1600);
    const m = await measure(page);
    must(!!m.identity && bare(m.identity.href) === "/account/profile" && m.identity.name === "Reader" && m.identity.text.includes(en["profile.yourProfile"]) && !!m.picture && m.identity.box.top < m.picture.bottom, `signed in, the reader's name stands on the picture and opens their profile ("${m.identity?.text ?? "none"}")`);
    const neutral = (c) => {
      const [r, g, b] = (c.match(/\d+(\.\d+)?/g) ?? []).map(Number);
      return Math.max(r, g, b) - Math.min(r, g, b) <= 12;
    };
    must(
      m.badges.map((b) => b.label).join(" | ") === [en["profile.badge.plus"], en["profile.badge.psalter"], en["profile.badge.first_share"]].join(" | ") && m.badges.every((b) => neutral(b.color)),
      `their badges under it, in the house greys (${m.badges.map((b) => `${b.label} ${b.color}`).join(", ")})`,
    );
    must(!m.premium && !m.red, "no Premium, no red");
    const card = await page.evaluate(() => {
      const box = document.querySelector("[data-you-pickup] .you-pickup");
      const first = box?.querySelector("a[data-pickup-first]");
      const bar = first?.querySelector("[data-pickup-far]");
      return {
        links: box ? box.querySelectorAll("a").length : 0,
        first: first ? { href: first.getAttribute("href") ?? "", text: (first.textContent ?? "").replace(/\s+/g, " ").trim(), go: first.querySelector("[data-pickup-go]")?.getBoundingClientRect().width ?? 0 } : null,
        far: bar ? bar.getBoundingClientRect().width / bar.parentElement.getBoundingClientRect().width : null,
        work: !!box?.querySelector("a[data-pickup='work']"),
      };
    });
    must(
      !!card.first && card.first.href.startsWith("/bible/john/3") && card.first.text.includes(fill(en["bible.continueAtVerseOf"], { verse: 16, total: 36 })) && card.first.go >= 43 && card.links === 2 && card.work,
      `where you left off is one card: John 3 large with its way in, the work under it (${card.first?.text.slice(0, 60) ?? "none"}; ${card.links} links)`,
    );
    must(card.far !== null && Math.abs(card.far - 16 / 36) < 0.03, `and how far in, v16 of 36 (${card.far === null ? "no bar" : Math.round(card.far * 100) + "%"})`);
    // This tab is longer than the screen: scrolled on, the picture goes up
    // under the bar and the bar is solid; back at the top, clear again.
    const on = await scrollOn(page);
    must(on.passed && on.solid && !on.clear, `scrolled past the picture, the bar is solid again (scrolled ${on.y} of ${on.room}; ${on.ground})`);
    const top = await scrollOn(page, 0);
    must(!top.passed && !top.solid && top.clear, `and back at the top it is clear over the picture again (${top.ground})`);
    await page.evaluate(() => document.querySelector("[data-you-verse]")?.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    const verse = await page.evaluate(() => {
      const box = (el) => el?.getBoundingClientRect();
      const learn = document.querySelector("[data-you-learn]");
      const share = document.querySelector("[data-you-share]");
      const card = document.querySelector("[data-you-verse] .ui-card");
      return {
        text: (document.querySelector("[data-you-verse]")?.textContent ?? "").replace(/\s+/g, " "),
        flat: !!document.querySelector("[data-you-verse] .ui-card svg"),
        oneBar: !!learn && !!share && learn.parentElement === share.parentElement && Math.abs(box(learn).top - box(share).top) < 1 && box(share).bottom <= box(card).bottom + 1,
        learn: (learn?.textContent ?? "").replace(/\s+/g, " ").trim(),
        share: (share?.textContent ?? "").trim(),
      };
    });
    const lit = await page.locator("[data-you-verse]").first().evaluate(litIn).catch(() => ["no card"]);
    must(verse.text.includes(JOHN_3_16.slice(0, 40)) && verse.flat && lit.length === 0, `the verse kept, on one flat ground: the cross over it, with no light (${lit.join("; ") || "none"})`);
    must(verse.oneBar && verse.learn.endsWith(en["you.verse.learn"]) && verse.learn.startsWith("FG") && verse.share === en["common.share"], `Learn by heart and Share are one bar at its foot ("${verse.learn}" | "${verse.share}")`);
    await page.screenshot({ path: path.join(SHOTS, "you-verse-and-kept.png") });
    const shelf = await page.evaluate(() => {
      const tiles = [...document.querySelectorAll("[data-you-kept] a[data-kept]:not([data-kept='all'])")];
      const all = document.querySelector("[data-you-kept] a[data-kept='all']");
      return {
        tiles: tiles.map((a) => ({ kind: a.getAttribute("data-kept"), height: Math.round(a.getBoundingClientRect().height), width: Math.round(a.getBoundingClientRect().width), text: (a.textContent ?? "").replace(/\s+/g, " ").trim() })),
        all: all ? (all.textContent ?? "").replace(/\s+/g, " ").trim() : "",
        broken: [...document.querySelectorAll("[data-you-kept] img, [data-you-pickup] img")].filter((i) => i.complete && i.naturalWidth === 0).length,
      };
    });
    must(
      shelf.tiles.map((t) => t.kind).join(" ") === "verses writings" && shelf.tiles.every((t) => t.height === 130 && Math.abs(t.width - (390 - 40 - 18) / 3) <= 1),
      `what was kept, as covers three across, each 130 tall (${shelf.tiles.map((t) => `${t.kind} ${t.width}x${t.height}`).join(", ")})`,
    );
    must(shelf.tiles[0]?.text.startsWith("1") && shelf.all.startsWith(en["common.seeAll"]) && shelf.all.endsWith("2"), `each with its count, and See all with the total ("${shelf.tiles[0]?.text}"; "${shelf.all}")`);
    must(shelf.broken === 0, `no cover is a broken picture with no signal (${shelf.broken})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The five everyday palettes: the reader's name in the palette's own ink,
  // and nothing gold or yellow in the tab's own chrome; motion off, the
  // picture is simply there.
  for (const theme of ["default", "parchment", "black", "candlelight", "monastery"]) {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { ...kept(), "purify.reader.theme": theme, "purify.motion": "off" } });
    await go(page, "/account/");
    await page.waitForFunction(() => !!document.querySelector("[data-you-identity]") && !!document.querySelector("[data-you-hero] img")?.complete, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const seen = await page.evaluate(() => {
      const ink = getComputedStyle(document.documentElement).getPropertyValue("--color-paper").trim();
      const probe = document.createElement("span");
      probe.style.color = ink;
      document.body.append(probe);
      const inkRgb = getComputedStyle(probe).color;
      probe.remove();
      const name = document.querySelector("[data-you-identity] [data-reader-name]");
      // Gold and yellow: a warm hue with real colour in it, in the tab's own text and grounds.
      const gold = [];
      for (const el of document.querySelectorAll("[data-you-hero] *, [data-you-pickup] *, [data-you-verse] *, [data-you-kept] > div *, [data-you-rows] *")) {
        if (el.closest("img, [data-kept] ")) continue;
        const s = getComputedStyle(el);
        for (const c of [s.color, s.backgroundColor, s.borderTopColor]) {
          const [r, g, b, a = 1] = (c.match(/\d+(\.\d+)?/g) ?? []).map(Number);
          if (a === 0 || r === undefined) continue;
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          if (max - min > 40 && r >= g && g > b && (g - b) > (r - g)) gold.push(`${el.tagName.toLowerCase()} ${c}`);
        }
      }
      return {
        mode: document.documentElement.dataset.readingMode ?? "",
        ink: inkRgb,
        name: name ? getComputedStyle(name).color : "",
        gold: gold.slice(0, 3),
        animation: getComputedStyle(document.querySelector("[data-you-hero] img")).animationName,
      };
    });
    must(seen.name === seen.ink && seen.gold.length === 0, `${theme}: the name in the palette's ink and nothing gold (${seen.mode || "default"}; name ${seen.name}, ink ${seen.ink}${seen.gold.length ? `; gold: ${seen.gold.join(", ")}` : ""})`);
    must(seen.animation === "none", `${theme}: with motion off the picture is simply there (${seen.animation})`);
    await page.screenshot({ path: path.join(SHOTS, `you-ladder-${theme}.png`) });
    must(errors.length === 0, `${theme}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// ---- 29. The tab bar's words are whole.
// Seen in section 27's own picture of a Greek phone: the word under Discover
// was drawn "Ανακαλύψ…". The bar chose one size for the row by asking whether
// each word fits its own cell, and measured word and cell in whole pixels: a
// 65.7 px cell counted as 66, and a word 66.03 px wide "fitted". The same
// rule cut the Filipino for Prayers at every size, in a cell with room on
// both sides of it. The row is fitted by neighbours now (lib/ui/
// tabLabelFit.ts): a word may reach into the room the words beside it leave.
// Only a browser can say what a word's width comes to, so only a built app
// can show it. Georgian is left out: this browser has no Georgian letters,
// and what it draws in their place is not what a phone draws.
await section(29, async () => {
  console.log("\n29. The tab bar's words are whole");
  const row = (page) =>
    page.evaluate(() => {
      const labels = [...document.querySelectorAll("[data-tab-label]")];
      const range = document.createRange();
      const bar = labels[0].closest("[data-tab-bar]").getBoundingClientRect();
      const words = labels.map((label) => {
        range.selectNodeContents(label);
        const box = label.getBoundingClientRect();
        // The word's own width against the room it was given: over it, the
        // browser draws an ellipsis.
        return { word: (label.textContent ?? "").trim(), text: range.getBoundingClientRect().width, left: box.left, right: box.right, width: box.width };
      });
      const across = [...words].sort((a, b) => a.left - b.left);
      let nearest = Infinity;
      for (let i = 0; i + 1 < across.length; i++) nearest = Math.min(nearest, across[i + 1].left - across[i].right);
      return {
        size: parseFloat(getComputedStyle(labels[0]).fontSize),
        cut: words.filter((w) => w.text > w.width + 0.1).map((w) => w.word),
        nearest,
        inside: across[0].left >= bar.left && across.at(-1).right <= bar.right,
        words: words.map((w) => w.word),
      };
    });
  for (const [locale, name] of [["en-US", "English"], ["el-GR", "Greek"], ["ro-RO", "Romanian"], ["fil-PH", "Filipino"], ["ru-RU", "Russian"], ["fr-FR", "French"], ["hu-HU", "Hungarian"], ["ar-SA", "Arabic"]]) {
    const { ctx, page } = await open({ width: 390, height: 844, phone: true, locale });
    await go(page, "/");
    await page.waitForFunction(() => document.querySelectorAll("[data-tab-label]").length === 5 && document.documentElement.dataset.launch === "ready", null, { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200);
    const got = await row(page);
    must(
      got.cut.length === 0 && got.nearest >= 4 && got.inside,
      `${name}: every word is whole at ${got.size} px and the nearest two are ${got.nearest.toFixed(1)} px apart (${got.words.join(", ")})${got.cut.length ? `, cut: ${got.cut.join(", ")}` : ""}`,
    );
    if (locale === "el-GR" || locale === "fil-PH") await page.screenshot({ path: path.join(SHOTS, `tab-bar-${locale.slice(0, 2)}.png`), clip: { x: 0, y: 844 - 110, width: 390, height: 110 } });
    await ctx.close();
  }
});
// ---- 30. Content packs: what the website sends reaches the app (lib/packs).
// The app asks the website for packs a few seconds after it opens. Here the
// website is played by the walk: one context gets nothing (no signal, as in
// every other section) and shows the build's own verse; one gets a good pack
// and shows the pack's verse on Today and its board message in the bell;
// one gets a pack whose verse leads somewhere it must not and shows the
// build's verse again. Nothing here reaches any real website.
await section(30, async () => {
  console.log("\n30. Content packs: the website's verse, board message and covers reach the app");
  const release = fs.readFileSync("lib/whatsNew/version.ts", "utf8").match(/CURRENT_VERSION = "([^"]+)"/)?.[1] ?? "0";
  const DAY = "2026-11-13";
  // Made now: the app trusts only a pack made after the build it runs (lib/packs/types.ts,
  // packsTrusted), and a pack dated the 13th of November was older than 2.0's builds, so every
  // pack here was set aside as stale (the 2.0 gate, 2026-12-04).
  const MADE = new Date().toISOString();
  const pack = (verse) => ({
    format: 1,
    release,
    made: MADE,
    packs: {
      "verse-of-day": { schema: 1, days: { [DAY]: verse } },
      board: {
        schema: 1,
        message: { week: "2026-W46", date: "2026-11-12", eyebrow: "This week at Purify", headline: "A message from the walk", body: ["Published after the build was made."] },
      },
      // The covers pack (1.9): John's books wear the Patmos icon, a figure
      // the build has, so the walk needs no new picture to see the map move.
      covers: {
        schema: 1,
        books: { john: "johnPatmos" },
        figures: { johnPatmos: { file: "/covers/johnPatmos.v1.jpg", names: { en: "St John the Theologian, on Patmos" } } },
      },
    },
  });
  const psalm = { label: "Psalm 23:1", text: "The LORD is my shepherd; I shall not want.", href: "/bible/psalms/23#v1", source: "related", book: "psalms", bookName: "Psalms", chapter: 23, verse: 1 };
  const verseCard = (page) =>
    page.evaluate(() => {
      const card = [...document.querySelectorAll("article")].find((a) => /verse of the day/i.test(a.innerText));
      return card ? card.innerText.replace(/\s+/g, " ") : "";
    });
  const run = async (answer) => {
    const opened = await open({ width: 390, height: 844, phone: true });
    const asks = [];
    if (answer !== undefined) {
      // Registered after the shell's own route, so it is asked first.
      await opened.ctx.route(/\/api\/packs$/, (route) => {
        asks.push(route.request());
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: { "Access-Control-Allow-Origin": ORIGIN, Vary: "Origin" },
          body: JSON.stringify(answer),
        });
      });
    }
    await opened.page.clock.setFixedTime(new Date(`${DAY}T10:30:00`));
    await go(opened.page, "/");
    await opened.page.waitForFunction(() => /verse of the day/i.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {});
    // The ask waits four seconds after the app opens (components/native/PackBridge.tsx).
    await opened.page.waitForTimeout(7000);
    return { ...opened, asks, card: await verseCard(opened.page) };
  };

  const none = await run(undefined);
  must(none.card.length > 20 && !none.card.includes("my shepherd"), `with no signal, Today shows the build's own verse: "${none.card.slice(0, 90)}"`);
  await none.ctx.close();

  const good = await run(pack(psalm));
  must(good.asks.length === 1, `the app asked the website once (${good.asks.length})`);
  must(good.asks.every((r) => !r.headers().authorization && !r.headers().cookie), "and sent no account with the ask");
  must(good.card.includes("The LORD is my shepherd") && good.card.includes("Psalm 23:1"), `with a pack, Today shows the pack's verse: "${good.card.slice(0, 90)}"`);
  await good.page.screenshot({ path: path.join(SHOTS, "packs-today.png") });
  // The board message left the top of What's New for the bell on 2026-11-29,
  // and the bell too on 2026-12-05 at his word: "Throw away the weekly notes"
  // (components/nav/NotificationsSheet.tsx; lib/notifications/__tests__/
  // bell.test.ts). The pack still carries it, for the store builds before 2.0,
  // which show it; this app reads the bell's own news and shows no weekly note.
  await good.page.locator('button[aria-haspopup="dialog"][aria-label^="Notifications"]').first().tap().catch(() => {});
  await good.page.waitForFunction(() => [...document.querySelectorAll("[role=dialog]")].some((d) => /^Notifications/.test(d.getAttribute("aria-label") ?? "") && d.getClientRects().length > 0), null, { timeout: 15000 }).catch(() => {});
  await good.page.waitForTimeout(1200);
  const bell = await good.page.evaluate(() => {
    const d = [...document.querySelectorAll("[role=dialog]")].find((x) => /^Notifications/.test(x.getAttribute("aria-label") ?? "") && x.getClientRects().length > 0);
    return d ? { open: true, text: d.innerText } : { open: false, text: "" };
  });
  must(bell.open && !bell.text.includes("A message from the walk"), `the bell opens, and shows no weekly board message, not even one a pack brings (${bell.open ? "open" : "the bell did not open"})`);
  await good.page.keyboard.press("Escape").catch(() => {});
  await go(good.page, "/");
  await good.page.waitForTimeout(1500);
  must(good.asks.length === 1, `moving around the app does not ask again (${good.asks.length})`);
  // The covers pack: the plans page's John plans ask the website for the
  // pack's figure, not the build's. The walk has no website, so each picture
  // then shows the plate it falls back on; what was asked is the proof.
  const coverAsks = [];
  good.page.on("request", (r) => {
    if (/\/covers\//.test(r.url())) coverAsks.push(new URL(r.url()).pathname);
  });
  await go(good.page, "/plans/");
  await good.page.waitForTimeout(2500);
  must(coverAsks.includes("/covers/johnPatmos.v1.jpg") && !coverAsks.includes("/covers/john.v1.jpg"), `the covers pack reaches the plans page: John's plans ask for the pack's figure (${[...new Set(coverAsks)].join(", ")})`);
  await good.page.screenshot({ path: path.join(SHOTS, "packs-covers.png") });
  must(good.errors.length === 0, `no page errors${good.errors.length ? ": " + good.errors.slice(0, 2).join(" | ") : ""}`);
  await good.ctx.close();

  const bad = await run(pack({ ...psalm, href: "javascript:alert(1)" }));
  must(bad.asks.length === 1 && !bad.card.includes("my shepherd") && bad.card === none.card, "a pack whose verse leads outside the Bible is thrown away, and the build's verse stays");
  await bad.ctx.close();
});
// ---- 31. Scrolling a work and the shop on Android (2026-10-14).
// The owner's Android phone, and not his iPad, showed the shop and a saint's
// work jumping and stuttering under the thumb. Four causes were found and
// fixed, and this holds each: the work's reading bar moved through React with
// an eased fill restarted on every frame; opening a work fetched font files
// for ‹ › ☆ and laid the whole work out again; a saved place took a reader
// who had already started scrolling somewhere else; and the shop's grid rose
// with the scroll, which only Chromium (Android) runs.
await section(31, async () => {
  console.log("\n31. Scrolling a work and the shop");
  const WORK = "/saints/anthony-the-great/life-of-antony/";
  {
    const { ctx, page, asked } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/");
    await page.waitForTimeout(1500);
    const before = asked.length;
    await go(page, WORK);
    await page.waitForFunction(() => document.documentElement.scrollHeight > 20000, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const fonts = asked.slice(before).filter((p) => /\.woff2?$/.test(p));
    must(fonts.length === 0, `opening a work fetches no font file (${fonts.length ? fonts.join(", ") : "none"})`);
    // Since 1.8's round 6 (r3-29 A) a work reads as the Bible does: no bar,
    // the reading line along the top of the screen, and over the pill a
    // running line that opens once the chapter's head has gone up (one
    // opening, its rows and its opacity). That is the one transition a
    // work's scroll may start, and only once. The reading line starts none,
    // as before, and nothing else starts one at all: a scroll the page makes
    // itself does not step the plates, the pill or the tab bar away.
    const bar = await page.evaluate(async () => {
      const fill = document.querySelector("[data-work-progress] [class*='origin-left']");
      const reading = fill?.closest("[data-work-progress]") ?? null;
      const runs = [];
      document.addEventListener("transitionrun", (e) => runs.push({ el: e.target, prop: e.propertyName }), true);
      for (let y = 600; y <= 4800; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
      const scale = fill ? Number((getComputedStyle(fill).transform.match(/matrix\(([^,]+)/) || [])[1]) : NaN;
      const want = window.scrollY / (document.documentElement.scrollHeight - innerHeight);
      const isName = (el) => el instanceof Element && el.matches("[data-running-line]");
      const named = (r) => `${r.el.tagName?.toLowerCase() ?? "?"}.${String(r.el.className ?? "").split(" ")[0]} ${r.prop}`;
      return {
        found: Boolean(reading),
        inBar: runs.filter((r) => reading?.contains(r.el)).length,
        name: runs.filter((r) => isName(r.el)).length,
        others: runs.filter((r) => !reading?.contains(r.el) && !isName(r.el)).map(named),
        scale,
        want,
      };
    });
    must(bar.found && bar.inBar === 0, `the reading bar starts no transition as the work scrolls (${bar.found ? bar.inBar : "no reading bar"})`);
    must(Math.abs(bar.scale - bar.want) < 0.01, `and its fill is where the reader is (${bar.scale.toFixed(3)} for ${bar.want.toFixed(3)})`);
    must(bar.others.length === 0 && bar.name <= 2, `nothing else on the page starts one but the running line over the pill, opening once as the chapter's head goes (${bar.name} for the line${bar.others.length ? "; also " + [...new Set(bar.others)].slice(0, 3).join(", ") + `, ${bar.others.length} in all` : ""})`);
    await ctx.close();
  }
  const HOMILIES = "/saints/john-chrysostom/homilies-on-1-corinthians/";
  const saved = { "purify.reader.position.john-chrysostom/homilies-on-1-corinthians": JSON.stringify({ sectionN: 6, savedAt: Date.now() }) };
  const visit = async (touch) => {
    const opened = await open({ width: 390, height: 844, phone: true, set: saved });
    // The text arrives a moment after the page, as on a slower phone.
    await opened.ctx.route((url) => url.pathname.startsWith("/saints-data/"), async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      return route.fallback();
    });
    await go(opened.page, HOMILIES);
    await opened.page.waitForTimeout(300);
    if (touch) {
      const cdp = await opened.ctx.newCDPSession(opened.page);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 195, y: 600 }] });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }
    await opened.page.waitForFunction(() => document.querySelector("[data-chapter]"), null, { timeout: 20000 }).catch(() => {});
    await opened.page.waitForTimeout(1500);
    const at = await opened.page.evaluate(() => ({ y: Math.round(window.scrollY), chapter: document.querySelector("[data-chapter]")?.getAttribute("data-chapter") ?? null }));
    await opened.ctx.close();
    return at;
  };
  const resumed = await visit(false);
  // Since 1.8's round 6 (r3-29 A) each homily is a page of its own: a place
  // saved before then has no paragraph, so the saved homily opens at its top.
  must(resumed.chapter === "6" && resumed.y < 100, `a reader who has not touched the work is taken to their saved homily, at its head (chapter ${resumed.chapter}, y ${resumed.y})`);
  const left = await visit(true);
  must(left.chapter === "6" && left.y < 100, `a reader who touched the page before the text arrived opens the same homily and is not moved (chapter ${left.chapter}, y ${left.y})`);
  const css = fs.readdirSync(path.join(OUT, "_next/static/chunks")).filter((f) => f.endsWith(".css")).map((f) => fs.readFileSync(path.join(OUT, "_next/static/chunks", f), "utf8")).join("\n");
  must(!css.includes(".shop-rise"), "the shop's grid carries no scroll-driven rise");
});
// ---- 32. One top bar (1.7).
// The owner, 2026-10-16 (Homebase/boards/purify-master/r17/BRAINSTORM.md,
// notes 10 to 14): the five tabs each drew their top right differently, the
// Premium pill sat on the left of Today and on the right elsewhere, Support
// did nothing useful there, and the pill's star was a vibe-coded symbol. One
// bar now (components/mobile/MobileHeader.tsx): the tab's name, then the
// pill, search and the bell, the same on all five. The streak's flame and
// count rode between them from 1.7.1 and left in 1.8 (his pick A of round 15,
// "Lighter, no streak"; the streak is Today's prayer rope now), so the bar
// holds those three and nothing else. This opens each tab on the
// narrow Android width and on an iPhone's, in English, Greek and Arabic
// (Arabic has the longest tab name in the bar's type, its Bible, "الكتاب
// المقدس", 121px at 19px; Filipino's "Mga Panalangin" was the longest until
// it became "Panalangin" on 2026-11-10, when the tab bar's words were fitted
// to a 320px phone), and measures the bar: the name whole, the pill and the
// two buttons where they are on every other tab and one even step apart, no
// Support and no star, and all of it inside the screen. A right-to-left bar
// is measured from its own side: its boxes are mirrored before they are
// compared, so the same rules hold. Then
// Today's pill, which left the screen for /pricing until 1.7, opens the
// upgrade sheet as the other four do. lib/nav/__tests__/oneTopBar.test.ts
// holds the source.
await section(32, async () => {
  console.log("\n32. One top bar");
  const words = (code) => ({ ...JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8")), ...JSON.parse(fs.readFileSync(path.resolve(`lib/i18n/messages/${code}.json`), "utf8")) });
  const TABS = [["/", "nav.today"], ["/bible/", "nav.bible"], ["/discover/", "nav.discover"], ["/prayers/", "nav.prayers"], ["/account/", "nav.you"]];
  const measure = (page) =>
    page.evaluate(() => {
      const bar = document.querySelector("[data-route-content] [data-tab-topbar]");
      const h1 = bar?.querySelector("h1");
      // The pill, search and the bell stand in data-tab-actions; a section's "i" (2.0) may stand between it and the name.
      const cluster = bar?.querySelector("[data-tab-actions]") ?? h1?.nextElementSibling;
      if (!bar || !h1 || !cluster) return null;
      // Arabic's bar runs from the right: each box is read from that side.
      const rtl = getComputedStyle(bar).direction === "rtl";
      const box = (n) => {
        const r = n?.getBoundingClientRect();
        if (!r) return null;
        const [left, right] = rtl ? [innerWidth - r.right, innerWidth - r.left] : [r.left, r.right];
        return { left, right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      };
      // The pill's 44px box first, then search and the bell, and nothing
      // else: the streak left the bar in 1.8 (round 15 A).
      const kids = [...cluster.children];
      const [wrap, search, bell] = [kids[0], kids[kids.length - 2], kids[kids.length - 1]];
      const pill = wrap?.firstElementChild ?? null;
      const outside = [...bar.querySelectorAll("*")].filter((n) => {
        const r = n.getBoundingClientRect();
        return r.width > 0 && (r.right > innerWidth + 0.5 || r.left < -0.5);
      }).length;
      return {
        title: (h1.textContent ?? "").trim(),
        cut: h1.scrollWidth > h1.clientWidth,
        bar: box(bar),
        pill: box(pill),
        painted: box(pill?.firstElementChild),
        search: box(search),
        bell: box(bell),
        searchSays: search?.getAttribute("aria-label") ?? "",
        support: !!bar.querySelector("a[href^='/support']"),
        star: !!pill && [...pill.querySelectorAll("*")].some((n) => getComputedStyle(n).clipPath !== "none" || n.tagName === "svg"),
        kids: kids.length,
        // The streak's count, by the words its button was named with.
        streak: [...cluster.querySelectorAll("[aria-label]")].some((n) => /\bstreak\b|\d+-day/i.test(n.getAttribute("aria-label") ?? "")),
        outside,
        vw: innerWidth,
      };
    });
  const near = (a, b, by = 1) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= by;
  for (const size of [{ width: 360, height: 780 }, { width: 390, height: 844 }]) {
    for (const [locale, code] of [["en-US", "en"], ["el-GR", "el"], ["ar", "ar"]]) {
      const w = words(code);
      const { ctx, page, errors } = await open({ ...size, phone: true, locale });
      const seen = [];
      for (const [to, key] of TABS) {
        await go(page, to);
        await page.waitForFunction((want) => document.querySelector("[data-route-content] [data-tab-topbar] h1")?.textContent?.trim() === want, w[key], { timeout: 20000 }).catch(() => {});
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(700);
        seen.push({ to, key, got: await measure(page) });
      }
      const where = `${code} at ${size.width}px`;
      must(seen.every((s) => s.got && s.got.title === w[s.key]), `${where}: each tab's bar is named for its tab (${seen.map((s) => s.got?.title ?? "no bar").join(", ")})`);
      must(seen.every((s) => s.got && !s.got.cut), `${where}: and every name is whole${seen.some((s) => s.got?.cut) ? `, cut: ${seen.filter((s) => s.got?.cut).map((s) => s.got.title).join(", ")}` : ""}`);
      const first = seen[0].got;
      const same = (pick) => seen.every((s) => s.got && first && near(pick(s.got), pick(first)));
      must(
        !!first && same((g) => g.pill?.right) && same((g) => g.search?.left) && same((g) => g.bell?.left) && same((g) => g.bell?.right) && same((g) => g.bar?.bottom),
        `${where}: the pill ends where it does on every tab, search and the bell stand in one place, and the bar is one height (pill ends at ${seen.map((s) => Math.round(s.got?.pill?.right ?? -1)).join(", ")}; bar ends at ${seen.map((s) => Math.round(s.got?.bar?.bottom ?? -1)).join(", ")})`,
      );
      must(seen.every((s) => s.got && s.got.searchSays === w["search.open"] && s.got.search && s.got.bell && s.got.search.width >= 44 && s.got.search.height >= 44 && s.got.bell.width >= 44 && s.got.bell.height >= 44 && s.got.pill && s.got.pill.height >= 44), `${where}: search, the bell and the pill's box are 44px on every tab`);
      // One even step between the three boxes (the owner's build 80 note 5:
      // search touched the bell while the pill stood 2px off, which showed
      // on Prayers' round plates). The row's own 8px, on every tab.
      const steps = (g) => (g?.pill && g.search && g.bell ? [g.search.left - g.pill.right, g.bell.left - g.search.right] : null);
      must(
        seen.every((s) => {
          const st = steps(s.got);
          return !!st && near(st[0], st[1], 0.5) && st[0] >= 7.5;
        }),
        `${where}: the pill, search and the bell stand one even step apart (${seen.map((s) => steps(s.got)?.map((v) => v.toFixed(1)).join(" and ") ?? "?").join("; ")} px)`,
      );
      must(seen.every((s) => s.got && s.got.painted && near(s.got.painted.height, seen[0].got.painted?.height, 0.5)), `${where}: the pill is one size on every tab (${seen.map((s) => Math.round(s.got?.painted?.height ?? -1)).join(", ")} px tall)`);
      must(seen.every((s) => s.got && !s.got.support && !s.got.star), `${where}: no Support in the bar and no star in the pill`);
      must(
        seen.every((s) => s.got && s.got.kids === 3 && !s.got.streak),
        `${where}: the pill, search and the bell, and no streak in the bar (round 15 A; ${seen.map((s) => `${s.to} ${s.got?.kids ?? "?"}${s.got?.streak ? " with a streak" : ""}`).join(", ")})`,
      );
      must(seen.every((s) => s.got && s.got.outside === 0), `${where}: and all of it inside the screen${seen.some((s) => s.got?.outside) ? ` (${seen.filter((s) => s.got?.outside).map((s) => s.to).join(", ")} reach past it)` : ""}`);
      if (size.width === 360 && code === "ar") {
        await go(page, "/bible/");
        await page.waitForTimeout(600);
        await page.screenshot({ path: path.join(SHOTS, "top-bar-ar-360.png"), clip: { x: 0, y: 0, width: 360, height: 120 } });
      }
      must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
      await ctx.close();
    }
  }
  {
    // Today's pill opens the upgrade sheet over Today, and the screen stays.
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/");
    const pill = page.locator("[data-route-content] [data-tab-topbar] h1 + div > :first-child > *").first();
    await pill.waitFor({ timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    await pill.tap().catch(() => {});
    await page.waitForFunction(() => document.querySelector("[role=dialog]"), null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(500);
    const after = await page.evaluate(() => ({ at: location.pathname, sheet: !!document.querySelector("[role=dialog]") }));
    must(after.sheet && after.at === "/", `Today's Premium pill opens the upgrade sheet and Today stays (${after.sheet ? "a sheet" : "no sheet"} on ${after.at})`);
    await page.screenshot({ path: path.join(SHOTS, "today-premium-sheet.png") });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 33. The reader on a phone and a tablet (1.8, "The page").
// The owner's pick B of round 2, locked 2026-10-27 (Homebase/boards/
// purify-master/variants/02-bible): no bar at all, only round buttons over
// the page, the way back on one side and ••• on the other; the
// chapter opens like a book, on its words, the book's name over its chapter
// and a short rule; the pill at the foot turns the chapter and ends in
// Listen; the pill and the round buttons step away as the reader reads on
// and come back on a scroll up. What stood above the title and in the 1.7
// bar is in the one sheet under ••• (2.1, his note 23): Focus, the one search,
// the version and the bookmark as tiles, then the size, the letters and every
// look, with the chapter over it in full light, and the Greek.
// Its second search, "Search Purify", and its Book row went in build 87 (the
// owner's note 82): the same screen twice, and the title's own job. On a
// tablet one centred column with the Fathers in the sheet, and focus mode's
// way out at the foot, out of the top right. This opens John
// 1 and Genesis 1 (the Greek offered) on the narrow Android width and on an
// iPhone's with its status bar and home indicator stood in, then John 1 on
// an iPad's two orientations, and walks focus mode on a phone and a tablet.
// lib/bible/__tests__/readerScreen.test.ts holds the source.
await section(33, async () => {
  console.log("\n33. The reader on a phone and a tablet");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const names = { back: en["nav.back"], settings: en["bible.readerSettings"], more: en["bible.moreActions"], sound: en["ambience.title"], listen: en["readAloud.listen"], focus: en["bible.focusReading"] };
  const looks = (w) => {
    const title = document.getElementById("chapter-title");
    const h1 = title?.querySelector("h1");
    const column = title?.parentElement;
    const shown = (n) => {
      if (!n) return false;
      const b = n.getBoundingClientRect();
      const s = getComputedStyle(n);
      return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none";
    };
    const box = (n) => {
      if (!n) return null;
      const b = n.getBoundingClientRect();
      return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width, height: b.height };
    };
    // The book's name as it is drawn: its words, not its block.
    const nameWords = (() => {
      const span = h1?.firstElementChild;
      if (!span) return null;
      const r = document.createRange();
      r.selectNodeContents(span);
      return box(r);
    })();
    const top = document.querySelector("[data-mobile-topbar]");
    const plates = top ? [...top.querySelectorAll("a, button")].filter(shown) : [];
    const wrap = document.querySelector("[data-reader-pill]");
    const pill = wrap?.querySelector(":scope > div") ?? null;
    const controls = pill ? [...pill.querySelectorAll("a, button")].filter(shown) : [];
    const last = controls[controls.length - 1];
    const buttons = [...document.querySelectorAll("button")].filter(shown);
    return {
      h1: (h1?.textContent ?? "").replace(/\s+/g, " ").trim(),
      name: nameWords,
      column: box(column),
      rule: box(title?.querySelector(".page-open-rule")),
      bar: top ? { plates: top.hasAttribute("data-plates"), heading: !!top.querySelector("h1, [data-topbar-title]"), pad: getComputedStyle(top).paddingTop, ground: getComputedStyle(top).backgroundImage } : null,
      plates: plates.map((p) => ({ ...box(p), name: p.getAttribute("aria-label") ?? "", round: parseFloat(getComputedStyle(p).borderTopLeftRadius) >= p.getBoundingClientRect().height / 2 - 0.5 })),
      pill: pill && shown(wrap) ? box(pill) : null,
      last: last ? { ...box(last), name: last.getAttribute("aria-label") ?? "", text: (last.innerText ?? "").trim(), listen: last.hasAttribute("data-read-aloud-play") } : null,
      sound: controls.findIndex((c) => c.getAttribute("aria-label") === w.sound),
      v1: box(document.getElementById("v1")),
      // The Hebrew's own note over an Old Testament chapter, with the originals on (1.9, components/bible/HebrewNote.tsx).
      hebrewHead: shown(document.querySelector("[data-hebrew-head]")),
      // The Hebrew's verse map credited at the chapter's foot (2.1, his yes of 2026-12-10).
      hebrewCredit: !!document.querySelector("[data-hebrew-credit]") && /Copenhagen Alliance/.test(document.querySelector("[data-hebrew-credit]")?.textContent ?? ""),
      asides: [...document.querySelectorAll("aside")].filter(shown).length,
      toolbar: buttons.filter((b) => (b.getAttribute("aria-label") ?? "") === w.focus).length,
      settings: buttons.filter((b) => (b.getAttribute("aria-label") ?? "") === w.settings).length,
      readerPill: buttons.filter((b) => (b.textContent ?? "").trim() === "Reader").length,
      // The words' size: Large for a reader who has never chosen one (1.8).
      size: (() => {
        const article = document.getElementById("v1")?.closest("article");
        return article ? getComputedStyle(article).fontSize : null;
      })(),
      vw: innerWidth,
      vh: innerHeight,
    };
  };
  const spread = (xs) => Math.max(...xs) - Math.min(...xs);
  const opened = (page, want) => page.waitForFunction((w) => document.getElementById("chapter-title")?.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim() === w, want, { timeout: 20000 }).catch(() => {});
  // The panel of the sheet named so, or holding those words, through a box
  // of display: contents (section 8).
  const sheetNamed = (page, test) =>
    page.evaluate((t) => {
      const d = [...document.querySelectorAll("[role=dialog]")].find((x) => new RegExp(t).test(x.getAttribute("aria-label") ?? "") || new RegExp(t).test(x.textContent ?? ""));
      if (!d) return null;
      let p = d.lastElementChild;
      while (p && getComputedStyle(p).display === "contents") p = p.lastElementChild;
      const r = p.getBoundingClientRect();
      return { name: d.getAttribute("aria-label"), modal: d.getAttribute("aria-modal"), left: Math.round(r.left), right: Math.round(r.right), bottom: Math.round(r.bottom), width: Math.round(r.width), middle: Math.round((r.left + r.right) / 2), vw: innerWidth, vh: innerHeight };
    }, test);
  // A phone's status bar and home indicator, as its WebView reports them.
  const statusBar = async (ctx, page, top, bottom) => {
    try {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, topMax: top, bottom, bottomMax: bottom, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
    } catch (e) {
      must(false, `the phone's status bar stood in: ${firstLine(e)}`);
    }
  };

  // The phones: no bar, two round buttons (the way back and •••, the
  // owner's pick B of 2026-10-28, "Aa inside •••"), the book's name over
  // its chapter, the words near the top at Large, and the pill ending in
  // Listen.
  for (const size of [{ width: 360, height: 780, inset: [0, 0] }, { width: 390, height: 844, inset: [47, 34] }]) {
    const { ctx, page, errors } = await open({ width: size.width, height: size.height, phone: true, set: { "purify:interlinear": "1" } });
    if (size.inset[0]) await statusBar(ctx, page, size.inset[0], size.inset[1]);
    for (const [to, book] of [["/bible/john/1/", "John"], ["/bible/genesis/1/", "Genesis"]]) {
      await go(page, to);
      await opened(page, `${book} Chapter 1`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1500);
      const got = await page.evaluate(looks, names);
      const where = `${book} 1 at ${size.width}px`;
      must(got.h1 === `${book} Chapter 1`, `${where}: one heading names the book over its chapter, "${got.h1}"`);
      const middle = got.column ? (got.column.left + got.column.right) / 2 : -1;
      must(Boolean(got.name) && Math.abs((got.name.left + got.name.right) / 2 - middle) <= 2 && Boolean(got.rule) && got.rule.width > 20 && got.rule.width < 40 && Math.abs((got.rule.left + got.rule.right) / 2 - middle) <= 1.5, `${where}: the name and its short rule stand in the middle (${got.name ? Math.round((got.name.left + got.name.right) / 2) : "?"} and ${got.rule ? Math.round((got.rule.left + got.rule.right) / 2) : "?"} against ${Math.round(middle)})`);
      must(Boolean(got.bar) && got.bar.plates && !got.bar.heading, `${where}: no bar, only the plates (${got.bar ? (got.bar.heading ? "a title in it" : "no title") : "nothing"})`);
      must(got.plates.map((p) => p.name).join(" | ") === [names.back, names.more].join(" | "), `${where}: the way back, then ••• (${got.plates.map((p) => p.name).join(" | ")})`);
      must(got.plates.length === 2 && got.plates.every((p) => p.round && p.width >= 40 && p.height >= 40 && p.left >= 0 && p.right <= got.vw && p.top >= size.inset[0]), `${where}: each a round plate, inside the screen and under the status bar (${got.plates.map((p) => `${Math.round(p.width)}px at ${Math.round(p.top)}`).join(", ")})`);
      must(got.settings === 0, `${where}: no round Aa of its own: the settings are inside ••• (${got.settings} Aa)`);
      must(got.size === "19px", `${where}: a reader who has never chosen a size reads Large, 19px as drawn (${got.size})`);
      must(got.plates.length > 0 && spread(got.plates.map((p) => p.top)) <= 1, `${where}: in one row`);
      // With the originals on, an Old Testament chapter carries the Hebrew's own
      // note over its words (1.9): the Hebrew is a study aid and the Church's
      // Old Testament is the Septuagint, said wherever the Hebrew stands, so it
      // is never read as the Church's text (docs/editorial-standards.md). Its
      // verse map's credit stands at the chapter's foot since 2.1 (his yes of
      // 2026-12-10), where with the note it put the first verse two thirds down
      // (537 of 780, 568 of 844). Then the chapter still opens on its words:
      // the first verse's first line in the screen's top two thirds, over the
      // pill. The reading view, the originals off, is held to the top three
      // fifths, as 1.8 drew it, just below.
      if (got.hebrewHead) {
        // The verse's own box holds its Greek and Hebrew rows, so it is its first line that is read: 30px from its top.
        must(
          Boolean(got.v1) && Boolean(got.pill) && got.plates.length > 0 && got.v1.top >= Math.max(...got.plates.map((p) => p.bottom)) && got.v1.top < (got.vh * 2) / 3 && got.v1.top + 30 <= got.pill.top,
          `${where}, the originals on: the Hebrew's note over the chapter, and the first verse in the screen's top two thirds, over the pill (at ${got.v1 ? Math.round(got.v1.top) : "?"}px of ${got.vh}, the pill at ${got.pill ? Math.round(got.pill.top) : "?"})`,
        );
        must(got.hebrewCredit, `${where}, the originals on: the Hebrew's verse map is credited at the chapter's foot`);
      } else {
        must(Boolean(got.v1) && got.plates.length > 0 && got.v1.top >= Math.max(...got.plates.map((p) => p.bottom)) && got.v1.top < got.vh * 0.6, `${where}: the chapter opens on its words, the first verse at ${got.v1 ? Math.round(got.v1.top) : "?"}px of ${got.vh} (it was at the foot of the first screen in 1.7)`);
      }
      must(Boolean(got.pill) && got.pill.left >= -0.5 && got.pill.right <= got.vw + 0.5 && got.pill.bottom <= got.vh - size.inset[1], `${where}: the pill is inside the screen, clear of the home indicator (${got.pill ? `${Math.round(got.pill.left)}..${Math.round(got.pill.right)}, foot at ${Math.round(got.pill.bottom)} of ${got.vh}` : "no pill"})`);
      if (book === "John") {
        const l = got.last;
        must(Boolean(l) && l.listen && l.name === names.listen && l.height >= 40 && (size.width < 390 || l.text === names.listen), `${where}: the pill ends in Listen${size.width < 390 ? ", its mark alone on a narrow phone" : ", with its word"} (${l ? `"${l.name}", "${l.text}", ${Math.round(l.width)}x${Math.round(l.height)}` : "nothing"})`);
        must(got.sound >= 0, `${where}: the sound button is on the pill, before Listen`);
      }
      if (size.inset[0] && book === "John") {
        must(Boolean(got.bar) && got.bar.pad === `${size.inset[0]}px` && /gradient/.test(got.bar.ground), `${where}: the strip under the clock is the page's ground, so the words never run under it (${got.bar ? `${got.bar.pad}, ${got.bar.ground.slice(0, 40)}` : "no bar"})`);
        await page.screenshot({ path: path.join(SHOTS, "reader-john1-390.png") });

        // Reading on puts the plates, the pill and the tab bar away; a scroll
        // up brings them back (the tab bar with them from 1.8's second round).
        const state = () =>
          page.evaluate(() => {
            const bar = document.querySelector("[data-tab-bar]");
            return {
              away: document.body.hasAttribute("data-reader-away"),
              pill: getComputedStyle(document.querySelector("[data-reader-pill]")).visibility,
              plates: getComputedStyle(document.querySelector("[data-plates-row]")).visibility,
              tabs: bar ? getComputedStyle(bar).visibility : "none",
              y: Math.round(scrollY),
            };
          });
        await page.mouse.move(size.width / 2, size.height / 2);
        await page.mouse.wheel(0, 900);
        await page.waitForTimeout(700);
        const down = await state();
        must(down.away && down.pill === "hidden" && down.plates === "hidden", `${where}: reading on, the plates and the pill step away (scrolled to ${down.y}px; pill ${down.pill}, plates ${down.plates})`);
        must(down.tabs === "hidden", `${where}: and the tab bar with them (${down.tabs})`);
        await page.screenshot({ path: path.join(SHOTS, "reader-away-390.png") });
        await page.mouse.wheel(0, -160);
        await page.waitForTimeout(700);
        const up = await state();
        must(!up.away && up.pill === "visible" && up.plates === "visible", `${where}: a scroll up brings them back (at ${up.y}px; pill ${up.pill}, plates ${up.plates})`);
        must(up.tabs === "visible", `${where}: the tab bar too (${up.tabs})`);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(500);

        // ••• holds what stood above the title and in the bar.
        await tap(page.getByRole("button", { name: names.more }));
        await page.waitForFunction(() => [...document.querySelectorAll("[role=dialog]")].some((d) => d.getAttribute("aria-label") === "John 1"), null, { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(700);
        const more = await page.evaluate(() => {
          const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getAttribute("aria-label") === "John 1");
          if (!d) return null;
          const rows = [...d.querySelectorAll("button")].map((b) => (b.innerText ?? "").replace(/\s+/g, " ").trim());
          const current = d.querySelector('a[aria-current="page"]');
          const panel = d.querySelector(".ui-sheet").getBoundingClientRect();
          const scrim = d.querySelector(":scope > button") ?? d.querySelector("button[tabindex='-1']");
          return {
            rows,
            tiles: [...d.querySelectorAll("[data-reader-tile]")].map((b) => b.getAttribute("data-reader-tile")),
            version: d.querySelector("[data-reader-tile='version']")?.innerText.trim() ?? "",
            bookmark: d.querySelector("[data-reader-tile='bookmark']")?.getAttribute("aria-label") ?? "",
            doors: [...d.querySelectorAll("[data-search-door]")].map((b) => b.getAttribute("data-search-door")),
            size: d.querySelector('input[type="range"], [role="slider"]')?.getAttribute("aria-valuetext") ?? "",
            looks: [...d.querySelectorAll(".rs-look")].filter((b) => b.offsetWidth > 0).length,
            top: Math.round(panel.top),
            dark: scrim ? getComputedStyle(scrim).backgroundColor : "none",
            current: current ? { text: current.textContent.trim() } : null,
          };
        });
        const has = (start, holds = "") => Boolean(more) && more.rows.some((t) => t.startsWith(start) && t.includes(holds));
        // No row of chapters since 2.1 (the fifty, 21, his yes of 2026-12-14): the title opens them as a grid.
        must(Boolean(more) && !more.current, `${where}: ••• opens a sheet with no row of chapters (${more ? `a chapter row ${more.current ? `lit at ${more.current.text}` : "none"}` : "no sheet"})`);
        // Since 2.1 it is one sheet (his note 23): what a reader does with the chapter as four tiles, then how the
        // page looks, and it stands low over a page in full light, which is its preview.
        must(Boolean(more) && more.tiles.join(",") === "focus,search,version,bookmark" && more.version === "KJV" && more.bookmark === en["bible.bookmarkThisChapter"], `${where}: first Focus, the search, the version and the bookmark, as four tiles (${more ? `${more.tiles.join(", ")}; ${more.version}; ${more.bookmark}` : "no sheet"})`);
        must(has(en["bible.interlinearGreek"]) && more.size === en["settings.sizeLarge"] && more.looks >= 21, `${where}: then the size, at Large as the page is drawn, every look, and the Greek (${more ? `${more.size}; ${more.looks} looks` : "no sheet"})`);
        must(Boolean(more) && more.top >= size.height * 0.4 && /rgba\(0, 0, 0, 0\)|transparent/.test(more.dark), `${where}: the chapter over it keeps its light and the larger part of the screen (the sheet from ${more?.top}px of ${size.height}; over the page ${more?.dark})`);
        // Build 87, the owner's note 82: one search, the Bible's, and no row
        // doing the title's job (the title opens the books).
        must(Boolean(more) && more.doors.length === 0 && !has(en["search.ariaLabel"]) && !has(`${en["bible.bookLabel"]} `, "John"), `${where}: one search in it, and no Book row (${more ? more.rows.filter(Boolean).join(" | ") : "no sheet"})`);
        await page.screenshot({ path: path.join(SHOTS, "reader-more-sheet-390.png") });
        // A larger letter, seen on the chapter while the sheet is up, and back.
        const letter = () => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("#v3 p") ?? document.getElementById("v3")).fontSize));
        const drawn = await letter();
        await tap(page.locator("[role=dialog] .rs-a[data-large]").first());
        await page.waitForTimeout(500);
        const larger = await letter();
        await tap(page.locator("[role=dialog] .rs-a:not([data-large])").first());
        await page.waitForTimeout(500);
        const again = await letter();
        must(larger > drawn && again === drawn, `${where}: one tap on the large A and the chapter's letters are larger, with the sheet up (${drawn} to ${larger}, and back to ${again})`);
        // The version opens in a sheet of its own.
        await tap(page.locator("[role=dialog] [data-reader-tile='version']").first());
        await page.waitForFunction(() => [...document.querySelectorAll("[role=dialog]")].some((d) => /King James Version/.test(d.textContent ?? "")), null, { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(700);
        const sheet = await sheetNamed(page, "King James Version");
        const stillMore = await page.evaluate(() => [...document.querySelectorAll("[role=dialog]")].some((x) => x.getAttribute("aria-label") === "John 1"));
        must(Boolean(sheet) && sheet.modal === "true" && sheet.bottom >= sheet.vh - 1 && !stillMore, `${where}: the version's tile opens a sheet from the foot that holds the KJV, and ••• goes first (${sheet ? `${sheet.left}..${sheet.right}, foot at ${sheet.bottom} of ${sheet.vh}` : "no sheet"}${stillMore ? "; ••• still open" : ""})`);
        await page.screenshot({ path: path.join(SHOTS, "reader-translation-sheet-390.png") });
        await page.keyboard.press("Escape");
        await page.waitForTimeout(700);

        // The reader's own rule ends with the reader: on another screen the bar keeps the rule of every long page
        // (2.1, round 12: away as it is read down, lib/ui/scrollAway.ts, useBarsAway), and the first scroll up brings it.
        await go(page, "/discover/");
        await page.waitForFunction(() => location.pathname === "/discover/", null, { timeout: 20000 }).catch(() => {});
        await page.waitForTimeout(1200);
        await page.mouse.move(size.width / 2, size.height / 2);
        await page.mouse.wheel(0, 900);
        await page.waitForTimeout(700);
        const readOn = await page.evaluate(() => Math.round(scrollY));
        await page.mouse.wheel(0, -160);
        await page.waitForTimeout(700);
        const elsewhere = await page.evaluate(() => {
          const bar = document.querySelector("[data-tab-bar]");
          return { screen: document.body.hasAttribute("data-reader-screen"), away: document.body.hasAttribute("data-reader-away"), tabs: bar ? getComputedStyle(bar).visibility : "none", opacity: bar ? getComputedStyle(bar).opacity : "none", y: Math.round(scrollY) };
        });
        must(!elsewhere.screen && !elsewhere.away && elsewhere.tabs === "visible" && elsewhere.opacity === "1", `${where}: on Discover the reader's rule is gone, and the tab bar stands at the first scroll up (from ${readOn} to ${elsewhere.y}px; ${elsewhere.tabs}, opacity ${elsewhere.opacity})`);
      }
      if (to === "/bible/genesis/1/" && size.width === 360) await page.screenshot({ path: path.join(SHOTS, "reader-genesis1-360.png") });
    }
    must(errors.length === 0, `${size.width}px: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
    // The reading view of an Old Testament chapter, the originals off: Genesis 1 opens on its words as John 1 does.
    {
      const plain = await open({ width: size.width, height: size.height, phone: true, set: { "purify:interlinear": "0" } });
      if (size.inset[0]) await statusBar(plain.ctx, plain.page, size.inset[0], size.inset[1]);
      await go(plain.page, "/bible/genesis/1/");
      await opened(plain.page, "Genesis Chapter 1");
      await plain.page.evaluate(() => document.fonts.ready);
      await plain.page.waitForTimeout(1500);
      const got = await plain.page.evaluate(looks, names);
      must(
        !got.hebrewHead && Boolean(got.v1) && got.plates.length > 0 && got.v1.top >= Math.max(...got.plates.map((p) => p.bottom)) && got.v1.top < got.vh * 0.6,
        `Genesis 1 at ${size.width}px, the originals off: the chapter opens on its words, the first verse at ${got.v1 ? Math.round(got.v1.top) : "?"}px of ${got.vh}`,
      );
      must(plain.errors.length === 0, `Genesis 1 at ${size.width}px, the originals off: no page errors${plain.errors.length ? ": " + plain.errors.slice(0, 2).join(" | ") : ""}`);
      await plain.ctx.close();
    }
  }

  // An iPad, both ways round: one centred column, the round buttons as on a
  // phone, no rail beside it, the Fathers in the sheet, and each sheet a panel.
  for (const size of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }]) {
    const { ctx, page, asked, errors } = await open({ ...size, phone: true });
    await go(page, "/bible/john/1/");
    await opened(page, "John Chapter 1");
    await page.waitForTimeout(1500);
    const got = await page.evaluate(looks, names);
    const where = `John 1 at ${size.width}x${size.height}`;
    const middle = got.column ? (got.column.left + got.column.right) / 2 : -1;
    must(Math.abs(middle - got.vw / 2) <= 2, `${where}: the text's column stands in the middle (${Math.round(middle)} against ${got.vw / 2})`);
    must(Boolean(got.bar) && got.bar.plates && got.plates.length === 2, `${where}: the two round buttons over the page, as on a phone (${got.plates.map((p) => p.name).join(" | ")})`);
    must(got.asides === 0 && got.toolbar === 0, `${where}: no rail and no computer's toolbar (${got.asides} aside, ${got.toolbar} Focus pill)`);
    must(got.settings === 0 && got.readerPill === 0, `${where}: the reader's settings are inside •••, and no Reader pill (${got.settings} Aa, ${got.readerPill} Reader pill)`);
    must(Boolean(got.pill) && Math.abs((got.pill.left + got.pill.right) / 2 - got.vw / 2) <= 2, `${where}: the pill stands in the middle at the foot`);
    await page.screenshot({ path: path.join(SHOTS, `reader-john1-tablet-${size.width}.png`) });
    const mark = page.locator("button[aria-label*='ommentary']").filter({ visible: true }).first();
    if (await mark.count()) {
      await mark.scrollIntoViewIfNeeded();
      await tap(mark);
      await page.waitForTimeout(1800);
      must(data(asked).includes("/bible-data/commentary/john/1.json"), `${where}: a verse's mark opens the Fathers in the sheet, which reads the commentary file`);
      const panel = await page.evaluate(() => {
        const d = document.querySelector("[role=dialog][aria-labelledby='commentary-sheet-title']");
        if (!d) return null;
        let p = d.lastElementChild;
        while (p && getComputedStyle(p).display === "contents") p = p.lastElementChild;
        const r = p.getBoundingClientRect();
        return { width: Math.round(r.width), middle: Math.round((r.left + r.right) / 2), text: (d.textContent ?? "").length };
      });
      must(Boolean(panel) && panel.width > 0 && panel.width <= 681 && Math.abs(panel.middle - got.vw / 2) <= 2 && panel.text > 40, `${where}: the Fathers' sheet takes the column's width, in the middle (${panel ? `${panel.width}px at ${panel.middle}` : "no sheet"})`);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(700);
    } else must(false, `${where}: found a commentary mark to tap`);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    await tap(page.getByRole("button", { name: names.more }));
    await page.waitForTimeout(800);
    await tap(page.locator("[role=dialog] [data-reader-tile='version']").first());
    await page.waitForTimeout(900);
    const sheet = await sheetNamed(page, "King James Version");
    must(Boolean(sheet) && sheet.width > 0 && sheet.width <= 561 && Math.abs(sheet.middle - got.vw / 2) <= 2, `${where}: the translation sheet, from •••, is a centred panel, not a bar across the screen (${sheet ? `${sheet.width}px at ${sheet.middle}` : "no sheet"})`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Focus mode, the first tile under •••, on a phone and an iPad.
  for (const size of [{ width: 390, height: 844 }, { width: 1180, height: 820 }]) {
    const { ctx, page, errors } = await open({ ...size, phone: true });
    await go(page, "/bible/john/1/");
    await opened(page, "John Chapter 1");
    await page.waitForTimeout(1200);
    const where = `focus at ${size.width}px`;
    await page.getByRole("button", { name: names.more }).tap().catch(() => {});
    await page.waitForTimeout(700);
    await page.locator("[role=dialog] [data-reader-tile='focus']").first().tap().catch(() => {});
    await page.waitForFunction(() => document.documentElement.classList.contains("reader-focus"), null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1100);
    const exitNow = () =>
      page.evaluate(() => {
        const b = document.querySelector("[data-reader-exit]");
        if (!b) return null;
        const r = b.getBoundingClientRect();
        return { top: Math.round(r.top), bottom: Math.round(r.bottom), middle: Math.round((r.left + r.right) / 2), opacity: Number(getComputedStyle(b).opacity), vw: innerWidth, vh: innerHeight };
      });
    const bars = await page.evaluate(() => {
      const shown = (n) => !!n && n.getBoundingClientRect().height > 0 && getComputedStyle(n).display !== "none";
      return {
        focus: document.documentElement.classList.contains("reader-focus"),
        bar: shown(document.querySelector("[data-mobile-topbar]")),
        pill: shown(document.querySelector("[aria-label='Chapter switcher']")),
        books: shown(document.querySelector("[data-title-books]")),
        // Just the text (his note 67): what stands before the first verse, and the numbers' red with its dots.
        rest: [...document.querySelectorAll("[data-before-you-read], [data-bible-hint], [data-fathers-dot]")].filter(shown).length,
        numbers: [...new Set([...document.querySelectorAll("[data-fathers-mark] :is(a, button)")].filter(shown).map((n) => getComputedStyle(n).color))],
        quiet: (() => {
          const probe = document.createElement("i");
          probe.className = "text-quiet";
          document.body.append(probe);
          const c = getComputedStyle(probe).color;
          probe.remove();
          return c;
        })(),
      };
    });
    must(bars.rest === 0 && bars.numbers.every((c) => c === bars.quiet), `${where}: only the text stands: nothing over the first verse, and every number quiet (${bars.rest} left; ${bars.numbers.join(", ") || "no marks"} against ${bars.quiet})`);
    must(bars.focus && !bars.bar && !bars.pill && !bars.books, `${where}: the round buttons, the chapter pill and the title's way to the books are put away (focus ${bars.focus}, plates ${bars.bar}, pill ${bars.pill}, books ${bars.books})`);
    const exit = await exitNow();
    must(Boolean(exit) && exit.opacity > 0.95 && exit.top >= exit.vh - 140 && exit.bottom <= exit.vh && Math.abs(exit.middle - exit.vw / 2) <= 2, `${where}: the way out is at the foot, in the middle, in sight as focus begins (${exit ? `${exit.top}..${exit.bottom} of ${exit.vh}, opacity ${exit.opacity}` : "none"})`);
    await page.screenshot({ path: path.join(SHOTS, `reader-focus-${size.width}.png`) });
    await page.waitForTimeout(4200);
    const resting = await exitNow();
    must(Boolean(resting) && resting.opacity < 0.05, `${where}: it fades once the reader is reading (opacity ${resting ? resting.opacity : "none"})`);
    const at = await page.evaluate(() => {
      const r = document.querySelector("#chapter-title h1")?.getBoundingClientRect();
      return r ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null;
    });
    if (at) await page.touchscreen.tap(at.x, at.y);
    await page.waitForTimeout(600);
    const woken = await exitNow();
    must(Boolean(woken) && woken.opacity > 0.95, `${where}: and a tap brings it back (opacity ${woken ? woken.opacity : "none"})`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(900);
    const after = await page.evaluate(() => ({ focus: document.documentElement.classList.contains("reader-focus"), bar: !!document.querySelector("[data-mobile-topbar]") && getComputedStyle(document.querySelector("[data-mobile-topbar]")).display !== "none" }));
    must(!after.focus && after.bar, `${where}: Escape leaves focus and the round buttons are back`);
    must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 34. Chants, where the Kitchen was (1.7).
// The owner, 2026-10-16 (Homebase/boards/purify-master/r17/BRAINSTORM.md,
// notes 15, 26 and 28): the Kitchen comes off every reader surface and Chants
// takes its tile; every chant has one page (what it is, where it comes from,
// its versions); chant audio streams from the website and never ships inside
// the app. This walk has no network, so it is also the app with no signal:
// the Anthem's three versions must say they play with a connection, never
// offer a button that does nothing. The library opens with one chant, so the
// home must read as finished with it: no row with nothing in it.
await section(34, async () => {
  console.log("\n34. Chants");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  must(!inBundle(OUT, "/kitchen/") && !inBundle(OUT, "/kitchen/recipe/") && !inBundle(OUT, "/kitchen/new/"), "the Kitchen's screens are not in the bundle");
  must(!fs.existsSync(path.join(OUT, "kitchen-photos")), "nor its photos: they stay on the website");
  must(!fs.existsSync(path.join(OUT, "audio", "chants")), "no chant recording or takedown list ships inside the app");
  must(fs.existsSync(path.join(OUT, "chants-index.json")), "the library's index ships, so Pray with chant lists it with no signal");
  must(inBundle(OUT, "/chants/") && inBundle(OUT, "/chants/prayer-rope-anthem/"), "Chants and the Anthem's page are in the bundle");
  must(!inBundle(OUT, "/prayers/anthem/"), "and the Anthem's old page is not");

  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });

  // Discover: the Chants tile in the Kitchen's place, after Theology.
  await go(page, "/discover/");
  await page.waitForFunction((w) => document.body.innerText.includes(w), en["discover.tile.saints"], { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(600);
  const tiles = await page.evaluate(() => [...document.querySelectorAll("[data-route-content] a[href]")].map((a) => (a.getAttribute("href") ?? "").replace(/\/$/, "")));
  must(tiles.includes("/chants") && !tiles.some((h) => h.startsWith("/kitchen")), `Discover has a Chants tile and no Kitchen (${tiles.filter((h) => /chants|kitchen/.test(h)).join(", ") || "neither"})`);
  must(tiles.indexOf("/chants") === tiles.indexOf("/theology") + 1, "in the Kitchen's place, after Theology");

  // The home (1.8, the six chants of 2026-10-30): the chant at the top has a
  // cover (the Prayer Rope Anthem, the one with an icon), except the Paschal
  // Canon on its own days, the night of Pascha through Bright Week
  // (lib/chants/select.ts); every row drawn holds a chant; every chant is in
  // All chants; and no cover is an empty box: a chant with none has the
  // plate, the cross glowing white (components/ui/CrossPlate.tsx).
  const library = JSON.parse(fs.readFileSync(path.join(OUT, "chants-index.json"), "utf8"));
  must(library.every((c) => inBundle(OUT, `/chants/${c.slug}/`)), `every chant's page is in the bundle (${library.length}: ${library.map((c) => c.slug).join(", ")})`);

  // Build 86 note 78: on the owner's phone Psalm 135 and Psalm 117 were not
  // timed, because the apps asked the website for each timing file and the
  // website still ran an older build. Every version with a recording now
  // carries its timing in the export (app/chant-timing), line for line its
  // words (data/chants, the words the pages were built from) and word for
  // word where it times words. Since build 93 (b8d715316, the arbiter's rule
  // on the owner's "the lyrics on some of the chants is wrong") a line whose
  // words could not be confirmed in the singing is hidden: off the page and
  // out of the timing the app is given alike, so the two are line for line
  // the words a page shows.
  const words = (s) => s.split(/\s+/).filter(Boolean);
  const timingProblems = [];
  let timedVersions = 0;
  let hiddenLines = 0;
  const noneShown = [];
  for (const c of library) {
    const data = JSON.parse(fs.readFileSync(path.resolve("data", "chants", `${c.slug}.json`), "utf8"));
    for (const v of c.variants) {
      const ref = `${c.slug}/${v.id}`;
      if (!v.audio?.src) continue;
      if (!v.timing) {
        timingProblems.push(`${ref}: no timing`);
        continue;
      }
      const file = path.join(OUT, v.timing.replace(/^\//, ""));
      if (!fs.existsSync(file)) {
        timingProblems.push(`${ref}: ${v.timing} not in the export`);
        continue;
      }
      let t = null;
      try {
        t = JSON.parse(fs.readFileSync(file, "utf8"));
      } catch {}
      const every = data.variants.find((x) => x.id === v.id)?.lines ?? [];
      const lines = every.filter((l) => !l.hidden);
      hiddenLines += every.length - lines.length;
      if (every.length > 0 && lines.length === 0) noneShown.push(ref);
      if (!t || (t.v !== 1 && t.v !== 2) || !Array.isArray(t.lines)) timingProblems.push(`${ref}: ${v.timing} does not read`);
      else if (t.lines.length !== lines.length) timingProblems.push(`${ref}: ${t.lines.length} timed lines to ${lines.length} words`);
      else {
        const off = t.lines.findIndex((l, i) => l.text !== lines[i].text || (l.words && l.words.length !== words(l.text).length));
        if (off >= 0) timingProblems.push(`${ref}: line ${off + 1} is not its words`);
        else timedVersions++;
      }
    }
  }
  must(timingProblems.length === 0, `every version with a recording has its timing in the export, line for line the words it shows (${timedVersions} versions; ${hiddenLines} lines hidden from page and timing alike${noneShown.length ? `, every line in ${noneShown.join(", ")}` : ""}${timingProblems.length ? `; ${timingProblems.join("; ")}` : ""})`);
  await go(page, "/chants/");
  await page.waitForFunction(() => document.querySelector("[data-route-content] section[aria-labelledby=chants-featured] [data-cover]"), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const home = await page.evaluate(() => {
    const root = document.querySelector("[data-route-content]");
    const featured = root?.querySelector("section[aria-labelledby=chants-featured]");
    return {
      text: root?.innerText ?? "",
      featured: featured
        ? {
            title: (featured.querySelector("h2")?.textContent ?? "").trim(),
            cover: featured.querySelector("[data-cover]")?.getAttribute("data-cover") ?? null,
            plays: featured.querySelectorAll("button").length,
          }
        : null,
      // Each icon on the wall under it, by the chant it opens (2.2, N15; components/chants/ChantsHome.tsx).
      wall: [...(root?.querySelectorAll(".chants-wall a[href*='/chants/']") ?? [])].map((a) => new URL(a.href).pathname.split("/")[2]),
      pills: root?.querySelectorAll(".ui-chip, .ui-choice").length ?? 0,
      covers: [...(root?.querySelectorAll("[data-cover]") ?? [])].map((c) =>
        c.getAttribute("data-cover") === "img" ? Boolean(c.querySelector("img")) : Boolean(c.querySelector("svg line")),
      ),
    };
  });
  must(
    Boolean(home.featured) && (home.featured.cover === "img" || home.featured.title === en["chants.item.paschalCanon.title"]),
    `the Chants home opens on a chant with a cover, or on the Paschal Canon in its season (${home.featured ? `${home.featured.title}, ${home.featured.cover}` : "nothing at the top"})`,
  );
  must(home.featured?.plays === 1 && home.pills === 0, `with one Play, and no pill on the page (${home.featured?.plays ?? 0} buttons, ${home.pills} pills)`);
  must(home.text.includes(en["chants.needsConnection"]), "and with no signal it says they play with a connection");
  const placed = new Set(home.wall).size + (home.featured ? 1 : 0);
  must(home.wall.length > 0 && new Set(home.wall).size === home.wall.length && placed === library.length, `every chant stands once, the one at the top and the icons under it (${placed} of ${library.length})`);
  must(home.covers.length > 0 && home.covers.every(Boolean), `no cover is an empty box: each is an icon or the plate's cross (${home.covers.filter(Boolean).length} of ${home.covers.length})`);
  await page.screenshot({ path: path.join(SHOTS, "chants-home-phone.png"), fullPage: true });

  // A chant's own page (2.2, N49; components/chants/ChantPage.tsx): the icon
  // whole, its name and who sings it under it, one button at the foot over the
  // tab bar and never under it, then Words and About, the language it is sung
  // in, and the words in the page itself. Begun, it folds to the singing
  // (scripts/gate/chant-follow.mjs walks that, with its recording). Every
  // control keeps its place from the first frame (the owner's note 61): its
  // box is recorded on every frame from the first one the page draws, and
  // once everything has answered it must be where it was. Frames count only
  // once the address is the chant being watched, and each watch keeps its own
  // list and ends the one before: the walk moves in place (go, the router),
  // and in build 86's first walk the Canon's recorder, still running, wrote
  // the Canon's last frames into the Anthem's list as its first.
  const chantLabels = { share: en["common.share"], back: en["nav.back"], play: en["prayers.play"] };
  const watchChant = (at) =>
    page.evaluate(({ labels, at }) => {
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return [r.left, r.top, r.width, r.height].map((v) => Math.round(v)).join(",");
      };
      const seen = () => {
        const bar = document.querySelector("[data-mobile-topbar]");
        const named = (label) => (bar ? ([...bar.querySelectorAll("button, a")].find((b) => b.getAttribute("aria-label") === label) ?? null) : null);
        const q = (s) => document.querySelector(`[data-route-content] ${s}`);
        return {
          back: box(named(labels.back)),
          share: box(named(labels.share)),
          icon: box(q(".chant-picture")),
          name: box(q('[data-chant-control="name"]')),
          doors: box(q(".chant-row")),
          switch: box(q('[data-chant-control="words-view"]')),
          words: box(q("[data-sung-look=page]")),
          dock: box(q('[data-chant-control="dock"]')),
          play: box(q(".chant-begin")),
        };
      };
      window.__chantSeen = seen;
      const frames = (window.__chantFrames = []);
      const watch = (window.__chantWatch = (window.__chantWatch ?? 0) + 1);
      let n = 0;
      const tick = () => {
        if (window.__chantWatch !== watch) return;
        const here = location.pathname.replace(/\/$/, "") === at;
        if (here && document.querySelectorAll("[data-route-content] .chant-row").length === 1) frames.push(seen());
        if (++n < 300) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { labels: chantLabels, at });
  const chantNow = () => page.evaluate(() => (window.__chantSeen ? window.__chantSeen() : null));
  const moved = (a, b, keys = Object.keys(a)) => keys.filter((k) => a[k] !== b[k]).map((k) => `${k} ${a[k]} to ${b[k]}`);
  const chantFoot = () =>
    page.evaluate(() => {
      const dock = document.querySelector('[data-route-content] [data-chant-control="dock"]')?.getBoundingClientRect();
      const tabs = document.querySelector("[data-tab-bar] > div")?.getBoundingClientRect();
      const mini = document.querySelector("[data-mini-player]");
      return {
        dock: dock ? { top: Math.round(dock.top), bottom: Math.round(dock.bottom) } : null,
        tabs: tabs ? Math.round(tabs.top) : null,
        mini: Boolean(mini),
        height: innerHeight,
        scrolls: document.documentElement.scrollHeight - innerHeight,
      };
    });

  // Psalm 135, opened from Chants: the first frame and every one after.
  await watchChant("/chants/psalm-135");
  await go(page, "/chants/psalm-135/");
  await page.waitForTimeout(2500);
  const psalmFrames = await page.evaluate(() => window.__chantFrames ?? []);
  const firstFrame = psalmFrames[0];
  must(Boolean(firstFrame && firstFrame.doors && firstFrame.dock && firstFrame.share), `Psalm 135 draws its controls in its first frame (${psalmFrames.length} frames: ${firstFrame ? Object.keys(firstFrame).filter((k) => firstFrame[k]).join(", ") : "none"})`);
  if (firstFrame) {
    const changed = moved(firstFrame, psalmFrames.at(-1));
    must(changed.length === 0, `and nothing moves after it, the list of recordings and the icon answered (${changed.join("; ") || `${psalmFrames.length} frames, every box held`})`);
  }
  const psalmFoot = await chantFoot();
  must(
    Boolean(psalmFoot.dock) && psalmFoot.dock.top >= 0 && (psalmFoot.tabs === null || psalmFoot.dock.bottom <= psalmFoot.tabs),
    `the player is docked over the tab bar, never under it (dock ${psalmFoot.dock ? `${psalmFoot.dock.top} to ${psalmFoot.dock.bottom}` : "none"}, tab bar from ${psalmFoot.tabs ?? "none"})`,
  );
  must(psalmFoot.scrolls > 100, `and the words are the page's own, read on down it (${psalmFoot.scrolls}px past the screen)`);
  const psalm = await page.evaluate(() => ({
    title: document.querySelector("[data-route-content] h1")?.textContent?.trim() ?? "",
    tabs: [...document.querySelectorAll("[data-route-content] [role=tab]")].map((t) => (t.textContent ?? "").trim()),
    parts: document.querySelectorAll('[data-route-content] [data-chant-control="words-view"] [role=radio]').length,
    language: document.querySelector("[data-route-content] button.chant-language")?.textContent?.trim() ?? "",
    dock: document.querySelector('[data-route-content] [data-chant-control="dock"]')?.innerText ?? "",
    play: document.querySelector("[data-route-content] .chant-begin")?.disabled ?? null,
  }));
  must(psalm.title === en["chants.item.psalm135.title"], `the page is named under its icon (${psalm.title})`);
  must(psalm.tabs.join("|") === [en["chants.tab.words"], en["chants.tab.about"]].join("|") && psalm.language === "English", `with its two parts, Words and About, and the language it is sung in (${psalm.tabs.join(", ")}; ${psalm.language})`);
  must(psalm.parts === 0, `and no switch over words whose sound is not written out (${psalm.parts} parts)`);
  must(psalm.play === true && psalm.dock.trim() === en["chants.needsConnection"], `and its one button waits for a connection, saying so (${psalm.dock.replace(/\s+/g, " ").trim()})`);
  // Note 78: the lines drawn are the lines the app's own timing file times,
  // read from the bundle with no signal.
  const drawnLines = await page.evaluate(() => document.querySelectorAll("[data-route-content] [data-sung-look=page] ol > li").length);
  let timedLines = null;
  try {
    timedLines = JSON.parse(fs.readFileSync(path.join(OUT, "chant-timing", "psalm-135", "en.json"), "utf8")).lines.length;
  } catch {}
  must(timedLines !== null && drawnLines === timedLines, `its English words drawn are the lines its bundled timing times (${drawnLines} drawn, ${timedLines ?? "no file"} timed)`);
  await page.screenshot({ path: path.join(SHOTS, "chants-psalm-135-phone.png") });

  // Each of its four versions, chosen in the list its language opens: the words
  // take the English's place, and no control moves (note 61: choosing Ελληνικά
  // moved Share 43px). The switch stands over the words whose sound is written out.
  for (const [label, sound] of [["العربية", true], ["Ελληνικά", true], ["Srpski", false], ["English", false]]) {
    await tap(page.locator("[data-route-content] button.chant-language").first());
    await page.waitForTimeout(700);
    await tap(page.locator("[role=dialog] .ui-row[aria-pressed]", { hasText: label }).first());
    await page.waitForTimeout(1100);
    const now = await chantNow();
    const parts = await page.evaluate(() => [...document.querySelectorAll('[data-route-content] [data-chant-control="words-view"] [role=radio]')].map((r) => r.disabled));
    const door = await page.evaluate(() => location.hash);
    const changed = now && firstFrame ? moved(firstFrame, now, ["back", "share", "icon", "doors", "dock", "play"]) : ["nothing measured"];
    must(door === "" && changed.length === 0, `${label}: back on Words with every control where it was (${changed.join("; ") || "held"})`);
    must(sound ? parts.length === 3 && !parts.some(Boolean) : parts.length === 0, `${label}: its sound and both ${sound ? "offered" : "not spoken of"} (${parts.length} parts)`);
  }

  // About, kept in the address, and the way back out.
  await page.getByRole("tab", { name: en["chants.tab.about"] }).tap().catch(() => {});
  await page.waitForTimeout(600);
  const about = await page.evaluate(() => ({ hash: location.hash, text: document.querySelector("[data-route-content] #chant-panel-about")?.innerText ?? "" }));
  must(about.hash === "#about", `About is kept in the address, so Back finds it (${about.hash || "no #"})`);
  must(
    about.text.includes(en["chants.about.what"]) && about.text.includes(en["chants.about.history"]) && about.text.includes(en["chants.about.when"]),
    "About says what it is, where it comes from and when it is sung",
  );
  await page.screenshot({ path: path.join(SHOTS, "chants-psalm-135-about-phone.png") });
  await tap(page.locator(`[data-mobile-topbar] button[aria-label="${en["nav.back"]}"]`).first());
  await page.waitForFunction(() => location.pathname.replace(/\/$/, "") === "/chants", null, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(150);
  const back = await page.evaluate(() => ({
    at: location.pathname,
    cover: (() => {
      const img = document.querySelector("[data-route-content] section[aria-labelledby=chants-featured] [data-cover] img");
      return img ? { whole: img.complete && img.naturalWidth > 0, shown: getComputedStyle(img).opacity } : null;
    })(),
  }));
  must(back.at.replace(/\/$/, "") === "/chants", `Back leaves the page for Chants in one step, through no door (${back.at})`);
  must(!back.cover || (back.cover.whole && back.cover.shown === "1"), `and Chants comes back whole, its cover drawn at once (${back.cover ? `${back.cover.whole ? "whole" : "not yet"}, opacity ${back.cover.shown}` : "no picture"})`);

  // The Paschal Canon: one version, no switch, its hymns lit at their own size.
  await watchChant("/chants/paschal-canon");
  await go(page, "/chants/paschal-canon/");
  await page.waitForTimeout(2000);
  const canonFrames = await page.evaluate(() => window.__chantFrames ?? []);
  const canon = await page.evaluate((wordsLabel) => ({
    title: document.querySelector("[data-route-content] h1")?.textContent?.trim() ?? "",
    switch: Boolean(document.querySelector('[data-route-content] [data-chant-control="words-view"]')),
    lines: document.querySelectorAll("[data-route-content] [data-sung-look=page] li[data-sung]").length,
    long: document.querySelectorAll("[data-route-content] [data-sung-look=page] li[data-sung-long]").length,
    // Where its words come from, said under the last line, or alone when no line is shown.
    source: [...document.querySelectorAll("[data-route-content] #chant-panel-words dl dt")].some((dt) => dt.textContent?.trim() === wordsLabel),
  }), en["chants.tab.words"]);
  must(canon.title === en["chants.item.paschalCanon.title"] && !canon.switch, `the Paschal Canon: named, and no switch for words it has only in English (${canon.title})`);
  // Build 93 hid all 53 of its lines (Hapgood's English; the recording sings a
  // modern translation in every hymn). A long hymn lights at its own size again
  // once confirmed words bring its lines back.
  const canonEvery = JSON.parse(fs.readFileSync(path.resolve("data", "chants", "paschal-canon.json"), "utf8")).variants.flatMap((v) => v.lines);
  const canonShown = canonEvery.filter((l) => !l.hidden).length;
  if (canonShown === 0) must(canon.lines === 0 && canon.source, `its ${canonEvery.length} lines all hidden, it draws no line and where its words come from alone (${canon.lines} lines drawn, that line ${canon.source ? "shown" : "missing"})`);
  else must(canon.lines === canonShown && canon.long > 0, `its ${canonShown} shown lines drawn, its long hymns marked to light at their own size (${canon.lines} drawn, ${canon.long} long)`);
  if (canonFrames[0]) {
    const changed = moved(canonFrames[0], canonFrames.at(-1));
    must(changed.length === 0, `and nothing moves after its first frame (${changed.join("; ") || "held"})`);
  }
  const canonFoot = await chantFoot();
  must(Boolean(canonFoot.dock) && (canonFoot.tabs === null || canonFoot.dock.bottom <= canonFoot.tabs), `its player over the tab bar (${canonFoot.dock ? canonFoot.dock.bottom : "none"} over ${canonFoot.tabs ?? "none"})`);
  await page.screenshot({ path: path.join(SHOTS, "chants-canon-phone.png") });

  // The Anthem's page: its name, the words on the page with no signal, its
  // three versions in their list, each naming who sings it or that nobody is known.
  await watchChant("/chants/prayer-rope-anthem");
  await go(page, "/chants/prayer-rope-anthem/");
  await page.waitForTimeout(2000);
  const anthemFrames = await page.evaluate(() => window.__chantFrames ?? []);
  const anthem = await page.evaluate(() => ({
    title: document.querySelector("[data-route-content] h1")?.textContent?.trim() ?? "",
    lines: document.querySelectorAll("[data-route-content] [data-sung-look=page] ol > li").length,
  }));
  if (anthemFrames[0]) {
    const changed = moved(anthemFrames[0], anthemFrames.at(-1));
    must(changed.length === 0, `and nothing moves after its first frame (${changed.join("; ") || "held"})`);
  }
  await page.screenshot({ path: path.join(SHOTS, "chants-anthem-phone.png") });
  await tap(page.locator("[data-route-content] button.chant-language").first());
  await page.waitForTimeout(700);
  anthem.versions = await page.evaluate(() => [...document.querySelectorAll("[role=dialog] .ui-row[aria-pressed]")].map((row) => (row.innerText ?? "").replace(/\s+/g, " ").trim()));
  must(anthem.title === en["chants.item.prayerRopeAnthem.title"], `the Anthem's page is named (${anthem.title})`);
  must(anthem.lines === 24, `the English words on the page, all 24 lines, with no signal (${anthem.lines})`);
  must(anthem.versions.length === 3 && anthem.versions.every((v) => v.includes(en["chants.performerUnknown"])), `three versions, each saying no singer is known, none invented (${anthem.versions.length})`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});
// ---- 35. The read-aloud covers and the ambience sheet (1.7).
// The owner's notes 9 and 25 of 2026-10-16 (Homebase/boards/purify-master/
// r17/BRAINSTORM.md): an icon of the book's saint on the read-aloud cover,
// for every book, and ambience out of the reader's settings into a sound
// button by the chapter pager that opens a sheet of its own. From 1.8 the
// pill ends in Listen, with the sound button just before it (the owner's
// pick B of round 2, "The page"; section 33). The covers stay
// on the website (lib/media/streamed.ts), and this walk has no network, so it
// is also the app with no signal: Now Playing must show the bundled plate in
// the cover's place, never a broken picture. lib/readAloud/__tests__/
// covers.test.ts holds the map and the files.
//
// From 1.9 the apps carry a short list of covers as well as the website
// (lib/media/carriedCovers.json, lib/media/__tests__/carried.test.ts): note
// 3's pictures, the seven councils' portraits, the five read-aloud covers
// new in 1.9 (his yes of 2026-11-10) and the three read-aloud covers the
// Florilegium's starters wear (F4, 2026-11-11). Exactly that list ships, each
// cover as its AVIF alone from 2.1 (docs/plans/v2.1/size.md, fix 3; its JPEG
// is the website's), the read-aloud covers as the JPEG alone (the player
// offers no AVIF), and nothing else under /covers/; every other cover is
// still the website's.
//
// From 1.8's second round (the owner's "add everything we left out" of
// 2026-10-28), the player's controls round 8 A drew and the first build left
// out: previous and next (the chapters either side that have a recording),
// Speed (the reader's own, kept on the device, and never on a chant), Read
// (the text being played) and ••• (Save for offline, the sleep timer,
// Ambience and Share). lib/player/__tests__/steps.test.ts and speed.test.ts
// hold the rules; a chant cannot play in this walk, which has no network.
await section(35, async () => {
  console.log("\n35. The read-aloud covers and the ambience sheet");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const carriedJson = JSON.parse(fs.readFileSync(path.resolve("lib/media/carriedCovers.json"), "utf8"));
  const carriedList = [...carriedJson.covers.map((jpg) => jpg.replace(/\.jpg$/, ".avif")), ...carriedJson.jpegOnly].sort();
  // A build for his own phone carries besides what the website does not have yet, and names it in its own code
  // (NEXT_PUBLIC_CARRIED_TOO, lib/media/carried.ts). A store's names nothing (scripts/store-ready.mjs).
  must(besidesTheList() !== null, "the build says in its own code what it carries besides the list");
  const notLive = (besidesTheList() ?? []).filter((f) => f.startsWith("/covers/"));
  const shippedCovers = [];
  const listCovers = (dir, rel) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) listCovers(path.join(dir, e.name), `${rel}/${e.name}`);
      else shippedCovers.push(`${rel}/${e.name}`);
    }
  };
  if (fs.existsSync(path.join(OUT, "covers"))) listCovers(path.join(OUT, "covers"), "/covers");
  const moreCovers = shippedCovers.filter((f) => !carriedList.includes(f) && !notLive.includes(f));
  const missingCovers = carriedList.filter((f) => !shippedCovers.includes(f));
  must(
    moreCovers.length === 0 && missingCovers.length === 0,
    `exactly the carried covers ship inside the app, ${carriedList.length} files${notLive.length ? ` and the ${notLive.length} a test build brings because the website has none yet` : ""}, and every other cover stays on the website ` +
      `(${moreCovers.length ? `more: ${moreCovers.slice(0, 3).join(", ")}` : "none more"}; ${missingCovers.length ? `missing: ${missingCovers.slice(0, 3).join(", ")}` : "none missing"})`,
  );
  must(fs.existsSync(path.join(OUT, "sections", "bible.jpg")), "and the plate a cover falls back to does");

  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  await go(page, "/bible/john/1/");
  await page.waitForFunction(() => document.getElementById("chapter-title")?.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim() === "John Chapter 1", null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1200);

  // The sound button, on the chapter pill after the arrows, just before Listen at its end.
  const button = await page.evaluate((name) => {
    const pill = document.querySelector("[aria-label='Chapter switcher']");
    if (!pill) return null;
    const controls = [...pill.querySelectorAll("a, button")];
    const b = controls.find((x) => x.getAttribute("aria-label") === name);
    if (!b) return null;
    const r = b.getBoundingClientRect();
    const next = controls[controls.indexOf(b) + 1];
    return { width: Math.round(r.width), height: Math.round(r.height), beforeListen: Boolean(next && next.hasAttribute("data-read-aloud-play") && next === controls[controls.length - 1]), popup: b.getAttribute("aria-haspopup") };
  }, en["ambience.title"]);
  must(Boolean(button) && button.beforeListen && button.height >= 40 && button.popup === "dialog", `the sound button is on the chapter pill, just before Listen at its end (${button ? `${button.width}x${button.height}, before Listen ${button.beforeListen}` : "none"})`);

  // It opens the ambience sheet, drawn anew in 2.1 (N36): the chosen sound's picture on its stage, and every sound small
  // under it. A build for Ven's own phone has ten of them, any other the six he has heard (lib/ambience/ambience.ts).
  await page.locator(`[aria-label='Chapter switcher'] button[aria-label="${en["ambience.title"]}"]`).first().tap().catch(() => {});
  await page.waitForFunction((t) => [...document.querySelectorAll("[role=dialog]")].some((d) => d.getAttribute("aria-label") === t), en["ambience.title"], { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(700);
  const sheet = await page.evaluate((t) => {
    const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getAttribute("aria-label") === t);
    if (!d) return null;
    const whole = (img) => Boolean(img?.complete && img.naturalWidth > 0);
    const stage = d.querySelector("[data-ambience-stage]");
    return {
      stage: stage ? { h: Math.round(stage.getBoundingClientRect().height), whole: whole(stage.querySelector("img")) } : null,
      play: d.querySelector("[data-ambience-play]")?.getAttribute("data-ambience-play") ?? null,
      sounds: [...d.querySelectorAll("button[data-ambience-tile]")].map((b) => ({ id: b.dataset.ambienceTile, name: b.getAttribute("aria-label"), word: (b.textContent ?? "").trim(), whole: whole(b.querySelector("img")), h: Math.round(b.getBoundingClientRect().height) })),
    };
  }, en["ambience.title"]);
  const sounds = ["bell", "peal", "rain", "sea", "wind", "birds"];
  must(
    Boolean(sheet?.stage) && sheet.stage.whole && sheet.stage.h >= 140 && sheet.play !== null,
    `the ambience sheet opens on its stage, a picture whole, with the one button that plays it (${sheet?.stage ? `${sheet.stage.h}px tall, ${sheet.stage.whole ? "whole" : "not drawn"}, ${sheet.play}` : "no stage"})`,
  );
  must(
    Boolean(sheet) && [6, 10].includes(sheet.sounds.length) && sounds.every((id) => sheet.sounds.some((s) => s.id === id && s.name === en[`ambience.${id}`])) && sheet.sounds.every((s) => s.whole && s.word && s.h >= 44),
    `and every sound under it, small, its picture whole and one word (${sheet ? sheet.sounds.map((s) => `${s.word} ${s.h}px${s.whole ? "" : " no picture"}`).join(", ") : "no sheet"})`,
  );
  await page.screenshot({ path: path.join(SHOTS, "ambience-sheet-390.png") });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);

  // The reader's settings, under ••• (one sheet since 2.1, his note 23): the
  // sound is the pill's own button, and stands there once.
  await page.getByRole("button", { name: en["bible.moreActions"] }).first().tap().catch(() => {});
  await page.waitForTimeout(800);
  const settings = await page.evaluate((w) => {
    const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.querySelector("[data-rs]"));
    if (!d) return null;
    const texts = [...d.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim());
    return { row: texts.filter((t) => t.startsWith(w.ambience)).length, sounds: texts.filter((t) => t === w.rain || t === w.birds || t === w.bell).length };
  }, { ambience: en["ambience.title"], rain: en["ambience.rain"], birds: en["ambience.birds"], bell: en["ambience.bell"] });
  must(Boolean(settings) && settings.row === 0 && settings.sounds === 0, `the reader's settings leave the sound to the pill's own button (${settings ? `${settings.row} row, ${settings.sounds} sounds` : "no sheet"})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);

  // Listen with no signal: the cover is drawn from the bundle, and St John is named under the title.
  await page.getByRole("button", { name: en["readAloud.listen"] }).first().tap().catch(() => {});
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: new RegExp(`^${en["prayers.nowPlaying"]}`) }).first().tap().catch(() => {});
  await page.waitForTimeout(1500);
  const cover = await page.evaluate((t) => {
    const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getAttribute("aria-label") === t);
    if (!d) return null;
    const img = [...d.querySelectorAll("img")].find((i) => {
      const r = i.getBoundingClientRect();
      return r.width >= 200 && r.width <= 400;
    });
    return { src: img ? img.currentSrc || img.src : null, ok: Boolean(img && img.complete && img.naturalWidth > 0), text: d.textContent ?? "" };
  }, en["prayers.nowPlaying"]);
  // St John's read-aloud cover is carried in the apps from 1.9 (F4, the Florilegium's starters wear it:
  // lib/media/carriedCovers.json, jpegOnly), so with no signal it is drawn from the bundle; a cover the
  // apps do not carry falls back to the plate. Either way, a picture, never a grey hole.
  const johnCarried = carriedJson.jpegOnly.includes("/covers/john.v1.jpg");
  const coverWanted = johnCarried ? /\/covers\/john\.v1\.jpg$/ : /\/sections\/bible\.jpg$/;
  must(
    Boolean(cover) && cover.ok && coverWanted.test(cover.src ?? ""),
    `with no signal, Now Playing shows ${johnCarried ? "St John's cover, carried in the app" : "the plate in the cover's place"} (${cover ? cover.src : "no Now Playing"})`,
  );
  must(Boolean(cover) && cover.text.includes(en["readAloud.cover.john"]), `and names ${en["readAloud.cover.john"]} under the title`);
  await page.screenshot({ path: path.join(SHOTS, "now-playing-cover-offline-390.png") });

  // The player's controls, as round 8 A drew them.
  const fill = (s, vars) => Object.entries(vars).reduce((out, [k, v]) => out.replaceAll(`{${k}}`, String(v)), s);
  const NP = `[role=dialog][aria-label="${en["prayers.nowPlaying"]}"]`;
  const player = () =>
    page.evaluate((w) => {
      const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getAttribute("aria-label") === w.np);
      if (!d) return null;
      const labels = [...d.querySelectorAll("button, a")].map((b) => b.getAttribute("aria-label") ?? "");
      const read = [...d.querySelectorAll("a")].find((a) => (a.getAttribute("aria-label") ?? "").startsWith(`${w.read}: `));
      const play = [...d.querySelectorAll("button")].find((b) => b.getAttribute("aria-label") === w.pause || b.getAttribute("aria-label") === w.play);
      const ends = (name) => {
        const b = [...d.querySelectorAll("button")].find((x) => x.getAttribute("aria-label") === name);
        return b ? b.getBoundingClientRect() : null;
      };
      const prev = ends(w.previous);
      const next = ends(w.next);
      const p = play?.getBoundingClientRect();
      return {
        title: d.querySelector("h2")?.textContent?.trim() ?? "",
        labels,
        speed: labels.find((l) => l.startsWith(`${w.speed}: `)) ?? null,
        read: read ? read.getAttribute("href") : null,
        more: labels.includes(w.more),
        // Previous and next at the two ends of the controls, Play between them.
        row: prev && next && p ? { prev: Math.round(prev.left), play: Math.round((p.left + p.right) / 2), next: Math.round(next.right), vw: innerWidth, sameLine: Math.abs(prev.top + prev.height / 2 - (p.top + p.height / 2)) < 2 } : null,
      };
    }, w);
  const w = {
    np: en["prayers.nowPlaying"],
    read: en["player.read"],
    speed: en["player.speed"],
    more: en["bible.moreActions"],
    play: en["prayers.play"],
    pause: en["prayers.pause"],
    previous: fill(en["bible.previousTargetAria"], { book: "Luke", chapter: 24 }),
    next: fill(en["bible.nextTargetAria"], { book: "John", chapter: 2 }),
  };
  const before = await player();
  must(Boolean(before) && before.labels.includes(w.previous) && before.labels.includes(w.next), `previous and next step to the chapters either side that have a recording (${before ? before.labels.filter((l) => /:/.test(l)).join(", ") : "no Now Playing"})`);
  must(Boolean(before?.row) && before.row.sameLine && before.row.prev < before.row.play && before.row.play < before.row.next && Math.abs(before.row.play - before.row.vw / 2) <= 2, `at the two ends of the controls, Play in the middle (${before?.row ? `${before.row.prev}, ${before.row.play}, ${before.row.next} of ${before.row.vw}` : "not drawn"})`);
  must(before?.speed === `${w.speed}: 1×`, `Speed is among the choices, at 1 until the reader chooses (${before?.speed ?? "no Speed"})`);
  must(Boolean(before?.read) && /^\/bible\/john\/1\/?(#v\d+)?$/.test(before.read), `Read opens the chapter being read (${before?.read ?? "no Read"})`);
  must(Boolean(before?.more), "••• stands in the top bar");
  await page.screenshot({ path: path.join(SHOTS, "now-playing-controls-390.png") });

  // Speed goes up a step at a tap, and is kept on the device.
  await tap(page.locator(`${NP} button[aria-label^="${w.speed}: "]`).first());
  await page.waitForTimeout(400);
  const faster = await player();
  const kept = await page.evaluate(() => window.localStorage.getItem("purify:player.speed"));
  must(faster?.speed === `${w.speed}: 1.25×` && kept === "1.25", `a tap on Speed reads at 1.25, kept on the device (${faster?.speed ?? "no Speed"}, stored ${kept})`);

  // ••• holds Save for offline, the sleep timer, Ambience and Share.
  await tap(page.locator(`${NP} button[aria-label="${w.more}"]`).first());
  await page.waitForTimeout(900);
  const menu = await page.evaluate((title) => {
    const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getAttribute("aria-label") === title);
    return d ? [...d.querySelectorAll("button")].map((b) => (b.innerText ?? "").replace(/\s+/g, " ").trim()).filter(Boolean) : null;
  }, "John 1");
  const rows = [fill(en["player.offline.save"], { book: "John" }), en["player.sleep"], en["ambience.title"], en["common.share"]];
  must(Boolean(menu) && rows.every((r) => menu.some((t) => t.startsWith(r))), `••• opens a sheet over the player: Save for offline, the sleep timer, Ambience and Share (${menu ? menu.join(" | ") : "no sheet"})`);
  await page.screenshot({ path: path.join(SHOTS, "now-playing-more-390.png") });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  must(Boolean(await player()), "Escape puts ••• away and leaves the player open");

  // Next: John 2, at the reader's speed, and from there back to John 1.
  await tap(page.locator(`${NP} button[aria-label="${w.next}"]`).first());
  await page.waitForFunction((np) => {
    const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getAttribute("aria-label") === np);
    return d?.querySelector("h2")?.textContent?.trim() === "John 2";
  }, w.np, { timeout: 8000 }).catch(() => {});
  const two = await player();
  must(two?.title === "John 2" && two.speed === `${w.speed}: 1.25×` && two.labels.includes(fill(en["bible.previousTargetAria"], { book: "John", chapter: 1 })), `next plays John 2, at the speed kept (${two ? `${two.title}, ${two.speed}` : "no Now Playing"})`);

  // Read: the player goes, and the chapter being read opens.
  await tap(page.locator(`${NP} a[aria-label^="${w.read}: "]`).first());
  await page.waitForFunction(() => location.pathname === "/bible/john/2/", null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(900);
  const after = await page.evaluate((np) => ({ path: location.pathname, open: [...document.querySelectorAll("[role=dialog]")].some((x) => x.getAttribute("aria-label") === np) }), w.np);
  must(after.path === "/bible/john/2/" && !after.open, `Read closes the player and opens John 2 (${after.path}${after.open ? ", the player still open" : ""})`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 36. A saint on a phone (1.7, and its doors and web of 1.8).
// The owner's note 19 of 2026-10-16: a saint's page "reads like the desktop
// page shrunk". Now his icon is at the top (full width where a sharp picture
// of him is on the website; this walk has no network, so the bundled icon
// stands in the same box), his name with one line under it, one row with the
// request as a clear pill, then, from 1.8 (round 3b D, "Fade and doors"), the
// doors to his Life, Writings, Web and Hymns, only those he has, and the
// page's own bar, whose name arrives once his has scrolled away. The Web door
// opens the saint web: one screen, a Web / Timeline switch in its bar.
// lib/saints/__tests__/saintPage.test.ts reads the source; this is how the
// built app draws it.
await section(36, async () => {
  console.log("\n36. A saint on a phone");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const GLYPHS = [0x2192, 0x2713, 0x2020, 0x25b3, 0x25b2].map((c) => String.fromCharCode(c));
  for (const size of [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    const { ctx, page, errors } = await open({ ...size, phone: true });
    await go(page, "/saints/john-chrysostom/");
    await page.waitForFunction(() => !!document.querySelector("h1#saint-name"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const top = await page.evaluate((labels) => {
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const bars = document.querySelectorAll("[data-mobile-topbar]");
      const bar = bars[0];
      const hero = document.querySelector("[data-saint-hero]");
      const h1 = document.querySelector("h1#saint-name");
      const pill = [...document.querySelectorAll("a, button")].find((b) => (b.textContent ?? "").trim() === labels.ask);
      // Share is in the page's bar since 2.1 (his word of 2026-12-26), and nothing stands between his title and the doors.
      const actions = [...(bar?.querySelectorAll("button") ?? [])].find((b) => b.getAttribute("aria-label") === labels.share);
      const under = document.querySelector("[data-saint-actions]");
      const title = bar?.querySelector("[data-topbar-title]");
      const group = [...document.querySelectorAll("[role=group]")].find((g) => g.getAttribute("aria-label") === labels.doors);
      const tabs = group ? [...group.children].map((t) => (t.textContent ?? "").trim()) : [];
      const r = (el) => (el ? el.getBoundingClientRect() : null);
      return {
        bars: bars.length,
        backBar: !!document.querySelector("div.topbar-safe:not([data-mobile-topbar]) > button[aria-label]"),
        overlay: bar?.hasAttribute("data-overlay") ?? false,
        hero: hero ? { kind: hero.getAttribute("data-saint-hero"), left: Math.round(r(hero).left), right: Math.round(r(hero).right), top: Math.round(r(hero).top) } : null,
        vw,
        h1: h1 ? Math.round(r(h1).bottom) : null,
        // 2.1 (his yes of 2026-12-14, the minimalist batch, 6): the request is in the Writings, not under the name.
        askInHead: Boolean(pill?.closest("header")) || Boolean(document.querySelector("header [data-saint-explainer]")),
        actions: actions && r(actions).height > 0 ? Math.round(r(actions).bottom) : null,
        under: under ? Math.round(r(under).height) : 0,
        vh,
        title: title ? getComputedStyle(title).opacity : null,
        tabs,
        h1s: document.querySelectorAll("h1").length,
      };
    }, { ask: en["saints.ask.label"], doors: en["saints.sectionSwitcher"], share: en["common.share"] });
    must(top.bars === 1 && !top.backBar, `${size.width}px: one bar, the page's own (${top.bars} bar${top.bars === 1 ? "" : "s"}${top.backBar ? ", and the back bar" : ""})`);
    must(top.overlay && Boolean(top.hero) && top.hero.kind === "picture" && top.hero.left === 0 && top.hero.right === top.vw && top.hero.top <= 0, `${size.width}px: the picture spans the screen from its top, under the clear bar (${top.hero ? `${top.hero.left}..${top.hero.right} of ${top.vw}, top ${top.hero.top}` : "no picture"})`);
    must(top.h1s === 1 && top.h1 !== null && top.h1 < top.vh && top.actions !== null && top.actions < top.vh, `${size.width}px: the name and Share are on the first screen, and the name is the one heading (name ends ${top.h1}, Share ends ${top.actions}, of ${top.vh})`);
    must(top.under === 0, `${size.width}px: Share is in the bar, and no row stands under his title (${top.under}px)`);
    must(!top.askInHead, `${size.width}px: no request for his writings under his name (it is in the Writings)`);
    must(top.title === "0", `${size.width}px: the bar keeps its name back at the top (opacity ${top.title})`);
    must(top.tabs.join(",") === [en["saints.tab.life"], en["saints.writings"], en["saints.door.web"]].join(","), `${size.width}px: St John Chrysostom has three doors, Life, Writings and Web (${top.tabs.join(", ") || "no doors"})`);
    await page.screenshot({ path: path.join(SHOTS, `saint-top-${size.width}.png`) });

    // Past the name, the bar is solid with it.
    await page.evaluate(() => window.scrollBy(0, document.querySelector("h1#saint-name").getBoundingClientRect().bottom + 40));
    await page.waitForTimeout(700);
    const scrolled = await page.evaluate(() => {
      const bar = document.querySelector("[data-mobile-topbar]");
      return { revealed: bar?.hasAttribute("data-revealed") ?? false, title: getComputedStyle(bar.querySelector("[data-topbar-title]")).opacity };
    });
    must(scrolled.revealed && scrolled.title === "1", `${size.width}px: once the name has scrolled away the bar shows it (revealed ${scrolled.revealed}, opacity ${scrolled.title})`);
    await page.screenshot({ path: path.join(SHOTS, `saint-scrolled-${size.width}.png`) });

    // Writings: the cover rows, and the Life put away.
    await tap(page.locator("#saint-door-writings"));
    await page.waitForTimeout(800);
    const writings = await page.evaluate(() => {
      const panel = document.querySelector("#saint-panel-writings");
      const life = document.querySelector("#saint-panel-life");
      const rows = panel ? [...panel.querySelectorAll("a[href^='/saints/john-chrysostom/']")].filter((a) => a.getClientRects().length > 0) : [];
      return { rows: rows.length, lifeHidden: life ? life.hidden : null, hash: location.hash };
    });
    must(writings.rows === 19 && writings.lifeHidden === true && writings.hash === "#writings", `${size.width}px: Writings shows the nineteen works as rows and puts the Life away (${writings.rows} rows, Life hidden ${writings.lifeHidden}, ${writings.hash || "no #"})`);
    // The request for more of his writings, at their foot (2.1): after the last work, a thumb's height.
    const ask = await page.evaluate((label) => {
      const panel = document.querySelector("#saint-panel-writings");
      const at = panel?.querySelector("[data-saint-ask]");
      const works = panel ? [...panel.querySelectorAll("a[href^='/saints/john-chrysostom/']")].filter((a) => a.getClientRects().length > 0) : [];
      const pill = at ? [...at.querySelectorAll("a, button")].find((b) => (b.textContent ?? "").trim() === label) : null;
      const last = works.at(-1);
      return {
        here: Boolean(at),
        afterWorks: Boolean(at && last && last.compareDocumentPosition(at) & Node.DOCUMENT_POSITION_FOLLOWING),
        pill: pill ? Math.round(pill.getBoundingClientRect().height) : null,
        explain: Boolean(at?.querySelector("[data-saint-explainer]")),
      };
    }, en["saints.ask.label"]);
    must(ask.here && ask.afterWorks && ask.pill !== null && ask.pill >= 44 && ask.explain, `${size.width}px: the request for more of his writings stands at their foot, with what asking means (${ask.here ? `${ask.afterWorks ? "after the works" : "not after the works"}, pill ${ask.pill ?? "none"}px, i ${ask.explain}` : "not in the Writings"})`);
    await page.screenshot({ path: path.join(SHOTS, `saint-writings-${size.width}.png`) });
    const text = await page.evaluate(() => document.body.innerText);
    const drawn = GLYPHS.filter((g) => text.includes(g));
    must(drawn.length === 0, `${size.width}px: no arrow, check, dagger or triangle set as a character${drawn.length ? ": " + drawn.join(" ") : ""}`);

    // A work, and back: Writings is still open, the row where the thumb left it.
    const link = page.locator("#saint-panel-writings a[href^='/saints/john-chrysostom/']").nth(6);
    // In the middle of the screen, clear of the bar and the pinned switch.
    await link.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(400);
    const href = await link.getAttribute("href");
    const before = await link.evaluate((el) => Math.round(el.getBoundingClientRect().top));
    await tap(link);
    await page.waitForTimeout(2200);
    const away = await page.evaluate(() => location.pathname);
    await page.goBack();
    await page.waitForTimeout(2200);
    const back = await page.evaluate((h) => {
      const el = [...document.querySelectorAll("a")].find((a) => a.getAttribute("href") === h && a.getClientRects().length > 0);
      return { path: location.pathname, hash: location.hash, top: el ? Math.round(el.getBoundingClientRect().top) : null };
    }, href);
    must(away !== back.path && back.hash === "#writings" && back.top !== null && Math.abs(back.top - before) <= 40, `${size.width}px: back from a work, Writings is open and the work is where it was (${back.top}px from the top, was ${before}px; ${back.path}${back.hash})`);
    must(errors.length === 0, `${size.width}px: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A saint with his life alone: no doors, his icon at its own size, the bar solid.
  {
    const { ctx, page } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/saints/sava-of-serbia/");
    await page.waitForFunction(() => !!document.querySelector("h1#saint-name"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const lone = await page.evaluate(() => {
      const img = document.querySelector("[data-saint-hero='plate'] img");
      return {
        tabs: document.querySelectorAll("[id^='saint-door-']").length,
        plate: img ? { h: Math.round(img.getBoundingClientRect().height), natural: img.naturalHeight } : null,
        overlay: document.querySelector("[data-mobile-topbar]")?.hasAttribute("data-overlay") ?? null,
      };
    });
    must(lone.tabs === 0, `a saint with his life alone has no doors (${lone.tabs})`);
    must(Boolean(lone.plate) && lone.plate.h <= 260 && lone.overlay === false, `and his icon stands at its own size on the plate under a solid bar (${lone.plate ? `${lone.plate.h}px tall, ${lone.plate.natural}px in the file` : "no icon"})`);
    await page.screenshot({ path: path.join(SHOTS, "saint-life-only-390.png") });
    await ctx.close();
  }

  // The request's "i" opens the sheet the owner liked, inside the screen.
  {
    const { ctx, page } = await open({ width: 360, height: 740, phone: true });
    await go(page, "/saints/anthony-the-great/");
    await page.waitForFunction(() => !!document.querySelector("[data-saint-explainer]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(900);
    const parts = await page.evaluate(() => ({
      doors: [...document.querySelectorAll("[id^='saint-door-']")].map((t) => (t.textContent ?? "").trim()),
      miracles: !!document.querySelector("#saint-panel-life #miracles h2"),
    }));
    must(!parts.doors.includes(en["saints.miracles"]) && parts.miracles, `St Anthony's Miracles are at the end of his Life, not a door (${parts.doors.join(", ")}; in the Life: ${parts.miracles})`);
    // Since 2.1 the request is in the Writings (at the foot of the Life where there are none).
    if (await page.locator("#saint-door-writings").count()) {
      await tap(page.locator("#saint-door-writings"));
      await page.waitForTimeout(800);
    }
    const shown = page.locator("[data-saint-explainer]:visible").first();
    await shown.scrollIntoViewIfNeeded();
    await tap(shown);
    await page.waitForTimeout(900);
    const sheet = await page.evaluate((title) => {
      const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getAttribute("aria-label") === title);
      return d ? (d.textContent ?? "").includes("editorial") : null;
    }, en["saints.bump.whatRequesting"]);
    must(sheet === true, `the round i opens what asking does, in the same sheet (${sheet === null ? "no sheet" : "its words there"})`);
    await ctx.close();
  }

  // The saint web (1.8, round 1 A and B): the Web door opens it, one screen
  // with a Web / Timeline switch in the bar, the same people both ways.
  for (const size of [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    const { ctx, page, errors } = await open({ ...size, phone: true });
    await go(page, "/saints/john-chrysostom/");
    await page.waitForFunction(() => !!document.querySelector("h1#saint-name"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(900);
    await tap(page.locator("a[href$='/saints/john-chrysostom/web'], a[href$='/saints/john-chrysostom/web/']").first());
    await page.waitForFunction(() => location.pathname.replace(/\/$/, "").endsWith("/web"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const web = await page.evaluate(() => {
      const bar = document.querySelector("[data-mobile-topbar]");
      const views = bar ? [...bar.querySelectorAll("[role=tablist] [role=tab]")].map((t) => (t.textContent ?? "").trim()) : [];
      const nodes = [...document.querySelectorAll("[data-saint-web-canvas] button[aria-pressed]")];
      const sheet = document.querySelector(".saint-web-sheet");
      return {
        path: location.pathname,
        views,
        nodes: nodes.length,
        sheet: sheet ? Math.round(sheet.getBoundingClientRect().bottom) : null,
        vh: window.innerHeight,
        wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    must(web.views.join(",") === [en["saints.door.web"], en["saints.web.timeline"]].join(","), `${size.width}px: the Web door opens the saint web, its switch in the bar (${web.path}; ${web.views.join(", ") || "no switch"})`);
    must(web.nodes >= 9 && web.sheet !== null && web.sheet <= web.vh, `${size.width}px: St John's web has its nine saints and the sheet on the screen (${web.nodes} nodes, sheet ends ${web.sheet} of ${web.vh})`);
    must(web.wide <= 0, `${size.width}px: the web is no wider than the phone (${web.wide}px over)`);
    await page.screenshot({ path: path.join(SHOTS, `saint-web-${size.width}.png`) });
    await tap(page.locator("[data-mobile-topbar] [role=tab]").nth(1));
    await page.waitForTimeout(700);
    const line = await page.evaluate(() => ({
      hash: location.hash,
      rows: document.querySelectorAll("#saint-web-view ol > li").length,
      people: document.querySelectorAll("#saint-web-view a[href^='/saints/']").length,
    }));
    must(line.hash === "#timeline" && line.rows > 3 && line.people >= 9, `${size.width}px: Timeline is his life year by year with the same people (${line.hash || "no #"}, ${line.rows} moments, ${line.people} saints)`);
    await page.screenshot({ path: path.join(SHOTS, `saint-web-timeline-${size.width}.png`) });
    must(errors.length === 0, `${size.width}px: no page errors on the web${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 37. Your first Liturgy (1.7).
// The owner's note 27 of 2026-10-16 (Homebase/boards/purify-master/r17/
// BRAINSTORM.md, with "Added to 27" and his answers): a guide for an inquirer
// going to a first Divine Liturgy, one card at a time. It asks whether they
// are going and what kind of church it is (a pick, never a search), walks
// before, arriving, during and after, then that kind of parish's customs, and
// ends on a checklist the reader keeps. A reminder waits on Today that week.
// Everything is on the device. lib/start/__tests__/firstLiturgy.test.ts holds
// the words; this walks the built app with no network.
await section(37, async () => {
  console.log("\n37. Your first Liturgy");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const el = { ...en, ...JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/el.json"), "utf8")) };
  const GLYPHS = [0x2192, 0x2713, 0x2020, 0x25b3, 0x25b2, 0x2014].map((c) => String.fromCharCode(c));
  must(inBundle(OUT, "/start/first-liturgy/"), "the guide is in the bundle");
  const heading = (page) => page.evaluate(() => document.querySelector("#liturgy-step-title")?.textContent?.trim() ?? "");
  // The footer's Next names the card it opens: "Next: Before you go".
  const next = async (page, partKey) => {
    await tap(page.locator("button", { hasText: en["start.liturgy.ui.nextTo"].replace("{part}", en[partKey]) }).first());
    await page.waitForTimeout(700);
  };
  const scale = (t) => Number(/scaleX\(([\d.]+)\)/.exec(t ?? "")?.[1] ?? NaN);

  // A test build has the guide of 2.1 in its place (section 97); everybody else has this one until his priest has read that.
  for (const size of TEST_EXPORT ? [] : [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    const { ctx, page, errors } = await open({ ...size, phone: true });
    await go(page, "/start/");
    await page.waitForFunction(() => !!document.querySelector('[data-route-content] a[href^="/start/first-liturgy"]'), null, { timeout: 20000 }).catch(() => {});
    await tap(page.locator('[data-route-content] a[href^="/start/first-liturgy"]').first());
    await page.waitForFunction((w) => document.querySelector("#liturgy-step-title")?.textContent?.trim() === w, en["start.liturgy.intro.title"], { timeout: 20000 }).catch(() => {});
    const intro = await page.evaluate(() => ({
      bars: document.querySelectorAll("[data-mobile-topbar]").length,
      backBar: !!document.querySelector("div.topbar-safe:not([data-mobile-topbar]) > button[aria-label]"),
      title: document.querySelector("[data-mobile-topbar] h1")?.textContent?.trim() ?? "",
    }));
    must((await heading(page)) === en["start.liturgy.intro.title"], `${size.width}px: Start here's door opens the guide on its question`);
    must(intro.bars === 1 && !intro.backBar && intro.title === en["start.liturgy.title"], `${size.width}px: one bar, named ${intro.title || "nothing"}`);
    await page.screenshot({ path: path.join(SHOTS, `liturgy-intro-${size.width}.png`), fullPage: true });

    await tap(page.locator("button", { hasText: en["start.liturgy.intro.yes"] }).first());
    await page.waitForTimeout(700);
    const kinds = await page.evaluate(() => [...document.querySelectorAll("[role=radiogroup] [role=radio]")].map((r) => (r.textContent ?? "").trim()));
    must((await heading(page)) === en["start.liturgy.kind.title"] && kinds.length === 12, `${size.width}px: then which kind of church, from twelve (${kinds.length})`);
    must(!kinds.some((k) => /Assyrian|Coptic|Armenian|Oriental/.test(k)), `${size.width}px: no Church outside the Orthodox communion on the list`);
    const waits = await page.evaluate((label) => [...document.querySelectorAll("button")].find((b) => (b.textContent ?? "").trim() === label)?.disabled ?? null, en["start.liturgy.ui.nextTo"].replace("{part}", en["start.liturgy.step.when"]));
    must(waits === true, `${size.width}px: Next waits for a choice`);
    await tap(page.getByRole("radio", { name: en["start.liturgy.kind.unsure.name"] }));
    await page.waitForTimeout(500);
    const unsure = await page.evaluate(() => document.querySelector("[data-route-content]")?.textContent ?? "");
    must(unsure.includes(en["start.liturgy.unsure.ask"]) && unsure.includes("Assyrian Church of the East"), `${size.width}px: Not sure gets the gentle note: ask which bishop, compare with the list`);
    await tap(page.getByRole("radio", { name: en["start.liturgy.kind.greek.name"] }));
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SHOTS, `liturgy-kind-${size.width}.png`), fullPage: true });
    await next(page, "start.liturgy.step.when");

    must((await heading(page)) === en["start.liturgy.when.title"], `${size.width}px: then the day`);
    await tap(page.getByRole("radio").first());
    await page.waitForTimeout(400);
    await next(page, "start.liturgy.part.before.title");

    // Where the reader is, and the line that the scroll fills.
    const before = await page.evaluate(() => ({
      text: document.querySelector("[data-guide-progress]")?.textContent ?? "",
      fill: document.querySelector("[data-guide-progress] [style*='scaleX']")?.style.transform ?? "",
    }));
    must((await heading(page)) === en["start.liturgy.part.before.title"] && before.text.includes("3 of 8"), `${size.width}px: Before you go, 3 of 8 (${before.text.slice(0, 40)})`);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(500);
    const after = await page.evaluate(() => document.querySelector("[data-guide-progress] [style*='scaleX']")?.style.transform ?? "");
    must(scale(after) > scale(before.fill), `${size.width}px: the line fills as the card is read (${before.fill} to ${after})`);
    await page.screenshot({ path: path.join(SHOTS, `liturgy-before-${size.width}.png`), fullPage: true });
    await next(page, "start.liturgy.part.arrive.title");

    // A why: the Council's own words, in English, in the movable sheet.
    await tap(page.locator("button", { hasText: en["start.liturgy.ui.why"] }).nth(1));
    await page.waitForTimeout(900);
    const why = await page.evaluate((decree) => {
      const d = document.querySelector("[role=dialog]");
      return {
        title: d?.getAttribute("aria-label") ?? "",
        quote: [...(d?.querySelectorAll("blockquote[lang=en]") ?? [])].map((q) => q.textContent ?? "").join(" "),
        door: d?.querySelector(decree)?.getAttribute("href") ?? null,
      };
    }, linkTo("/councils/second-nicaea/the-decree-on-the-holy-icons"));
    const words = why.quote.includes("honour which is paid to the image passes on");
    must(why.title === en["start.liturgy.arrive.honour.title"] && words && Boolean(why.door), `${size.width}px: why people kiss icons opens the Seventh Council's words, and a door to its decree (${why.title || "no sheet"}; ${words ? "the words" : "not the words"}; ${why.door ?? "no door"})`);
    await page.screenshot({ path: path.join(SHOTS, `liturgy-why-${size.width}.png`) });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(700);

    await next(page, "start.liturgy.part.during.title");
    must((await heading(page)) === en["start.liturgy.part.during.title"], `${size.width}px: During the Liturgy`);
    await next(page, "start.liturgy.part.after.title");
    await next(page, "start.liturgy.step.customs");
    const customs = await page.evaluate(() => document.querySelector("[data-route-content]")?.textContent ?? "");
    must((await heading(page)) === en["start.liturgy.kind.greek.see"] && customs.includes(en["start.liturgy.custom.pews"]), `${size.width}px: then what you may see in a Greek parish`);
    await page.screenshot({ path: path.join(SHOTS, `liturgy-customs-${size.width}.png`), fullPage: true });
    await next(page, "start.liturgy.ready.title");

    // The end: the plan, the checklist kept on the device, what next.
    must((await heading(page)) === en["start.liturgy.ready.title"], `${size.width}px: and ends ready`);
    const boxes = page.getByRole("checkbox");
    must((await boxes.count()) === 6, `${size.width}px: a checklist of six`);
    await tap(boxes.nth(1));
    await page.waitForTimeout(400);
    await page.reload({ waitUntil: "load" });
    await page.waitForFunction(() => document.querySelectorAll("[role=checkbox]").length === 6, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    const kept = await page.evaluate(() => ({
      on: [...document.querySelectorAll("[role=checkbox]")].map((b) => b.getAttribute("aria-checked")),
      text: document.querySelector("[data-route-content]")?.textContent ?? "",
    }));
    must(kept.on[1] === "true" && kept.text.includes("1 of 6 ready"), `${size.width}px: and keeps what was ticked after a reload (${kept.on.join(",")})`);
    const text = await page.evaluate(() => document.body.innerText);
    const drawn = GLYPHS.filter((g) => text.includes(g));
    must(drawn.length === 0, `${size.width}px: no arrow, check, dagger, triangle or em dash set as a character${drawn.length ? ": " + drawn.join(" ") : ""}`);
    const out = await page.evaluate(sticksOut);
    must(out.length === 0, `${size.width}px: nothing wider than the phone${out.length ? ": " + out.join(" | ") : ""}`);
    await page.screenshot({ path: path.join(SHOTS, `liturgy-ready-${size.width}.png`), fullPage: true });
    must(errors.length === 0, `${size.width}px: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Today, that week: the reminder under the day's word, and the way back in.
  {
    const plan = { v: 1, going: true, kind: "greek", date: "2026-10-18", step: "ready", furthest: 8, done: true, checked: ["time"], hiddenFor: null };
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify:firstLiturgy": JSON.stringify(plan) } });
    await page.clock.setFixedTime(new Date("2026-10-14T10:30:00"));
    await go(page, "/");
    await page.waitForFunction(() => !!document.querySelector("#first-liturgy-reminder"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    const card = await page.evaluate((guide) => {
      const c = document.querySelector("#first-liturgy-reminder")?.closest("section");
      const verse = document.querySelector('a[href*="/bible/"]');
      return {
        text: c?.textContent ?? "",
        door: c?.querySelector(guide)?.getAttribute("href") ?? null,
        afterVerse: !!(c && verse && verse.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING),
      };
    }, linkTo(TEST_EXPORT ? "/start/first-liturgy/you-are-ready" : "/start/first-liturgy"));
    must(card.text.includes(en["start.liturgy.title"]) && card.text.includes(en["start.liturgy.kind.greek.name"]) && card.text.includes("1 of 6 ready") && Boolean(card.door), `on the Wednesday before, Today holds the reminder, and its door to the guide (${card.door ?? "no door"}): ${card.text.slice(0, 80)}`);
    must(card.afterVerse, "under the day's word, so the verse stays first");
    await page.screenshot({ path: path.join(SHOTS, "liturgy-today-reminder.png") });
    await tap(page.getByRole("button", { name: en["start.liturgy.today.hide"] }));
    await page.waitForTimeout(600);
    must(!(await page.evaluate(() => !!document.querySelector("#first-liturgy-reminder"))), "and the reader can put it away for that day");
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  {
    // Eleven days before, nothing.
    const plan = { v: 1, going: true, kind: "greek", date: "2026-10-25", step: "ready", furthest: 8, done: true, checked: [], hiddenFor: null };
    const { ctx, page } = await open({ width: 390, height: 844, phone: true, set: { "purify:firstLiturgy": JSON.stringify(plan) } });
    await page.clock.setFixedTime(new Date("2026-10-14T10:30:00"));
    await go(page, "/");
    await page.waitForTimeout(3500);
    must(!(await page.evaluate(() => !!document.querySelector("#first-liturgy-reminder"))), "eleven days before, Today shows no reminder");
    await ctx.close();
  }

  // A phone set to Greek: the guide is in Greek.
  if (!TEST_EXPORT) {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, locale: "el-GR" });
    await go(page, "/start/first-liturgy/");
    await page.waitForFunction((w) => document.querySelector("#liturgy-step-title")?.textContent?.trim() === w, el["start.liturgy.intro.title"], { timeout: 20000 }).catch(() => {});
    must((await heading(page)) === el["start.liturgy.intro.title"], `in Greek: ${await heading(page)}`);
    await page.screenshot({ path: path.join(SHOTS, "liturgy-intro-el.png"), fullPage: true });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// ---- 38. The walkthroughs (1.7).
// The owner's note 24 of 2026-10-16 (Homebase/boards/purify-master/r17/
// BRAINSTORM.md): "good concept, but the execution feels vibe coded: the
// star, the animations, the custom drawings, the line". Built again on the
// app's own pieces. Since note 74 (2026-12-27) a book's page is its story: the
// icon whole (the website's file, fetched by the apps; with no signal, as
// here, the plate with the cross stands in its place), how far the reader is,
// one way on, the parts of the book, the one in hand open, and the reader's
// own sentences at the foot. While Job is alone the walkthroughs' address
// opens his page itself (lib/walkthroughs/bookPage.ts, onlyWalk). A chapter is its verses with each note's name under its verse, a
// note opens in the movable sheet and nothing rises by itself, the line under
// the bar fills as the chapter is read, and the chapter ends in three short
// steps and a quiet finish with the way on. lib/walkthroughs/__tests__/
// screens.test.ts reads the source; this walks the built app with no network.
await section(38, async () => {
  console.log("\n38. The walkthroughs");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const el = { ...en, ...JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/el.json"), "utf8")) };
  const TITLE = "Walking with Job";
  const GLYPHS = [0x2190, 0x2192, 0x2713, 0x2726, 0x2605, 0x2606, 0x25b2, 0x25b3, 0x2014].map((c) => String.fromCharCode(c));
  for (const p of ["/walkthroughs/", "/walkthroughs/job/", "/walkthroughs/job/1/"]) must(inBundle(OUT, p), `${p} is in the bundle`);
  // What every walk screen must not have: a second bar, a character set as an
  // icon, a drawing (an svg on these screens is an icon of the set, 24 by 24 at
  // most), and a box past the phone's edge.
  const screen = (page) =>
    page.evaluate((glyphs) => {
      const content = document.querySelector("[data-route-content]") ?? document.body;
      const text = content.innerText ?? "";
      return {
        bars: document.querySelectorAll("[data-mobile-topbar]").length,
        backBar: !!document.querySelector("div.topbar-safe:not([data-mobile-topbar]) > button[aria-label]"),
        h1s: document.querySelectorAll("h1").length,
        glyphs: glyphs.filter((g) => text.includes(g)),
        // The cross on the app's own plate, where a picture is still to come, is no drawing.
        drawings: [...content.querySelectorAll("svg")].filter((s) => {
          const r = s.getBoundingClientRect();
          return (r.width > 28 || r.height > 28) && !s.closest('[data-cover="plate"]');
        }).length,
      };
    }, GLYPHS);
  const clean = (where, s, out) => {
    must(s.bars === 1 && !s.backBar, `${where}: one bar, the page's own (${s.bars} bar${s.bars === 1 ? "" : "s"}${s.backBar ? ", and the back bar" : ""})`);
    must(s.h1s === 1, `${where}: one heading names the page (${s.h1s} h1)`);
    must(s.glyphs.length === 0 && s.drawings === 0, `${where}: no drawing and no character set as an icon${s.glyphs.length ? ": " + s.glyphs.join(" ") : ""}${s.drawings ? `, ${s.drawings} drawing(s)` : ""}`);
    must(out.length === 0, `${where}: nothing wider than the phone${out.length ? ": " + out.join(" | ") : ""}`);
  };
  // The icon of Job when the website answers, the app's plate when it does not,
  // and never a broken picture. It is whole: as tall as it is wide.
  const icon = (page) =>
    page.evaluate(() => {
      const box = document.querySelector('[aria-labelledby="walk-book-title"] header .wk-icon');
      if (!box) return null;
      const r = box.getBoundingClientRect();
      const img = box.querySelector("img");
      return { square: Math.abs(r.width - r.height) < 2, wide: Math.round(r.width), plate: !!box.querySelector('[data-cover="plate"]'), src: img?.getAttribute("src") ?? "", ok: !img || (img.complete && img.naturalWidth > 1) || getComputedStyle(img).opacity === "0" };
    });
  const iconIsRight = (c) => Boolean(c) && c.square && c.plate && c.ok && (!c.src || /^https:\/\/.+\/covers\/job\.v1\.jpg$/.test(c.src));
  const fill = (page) =>
    page.evaluate(() => Number(/scaleX\(([\d.]+)\)/.exec(document.querySelector("[data-walk-progress] [style*='scaleX']")?.style.transform ?? "")?.[1] ?? NaN));
  // How far the note's sheet stands below its full height. A long note rests
  // part way up, as every long sheet does (components/ui/Sheet.tsx and
  // lib/ui/useDraggableSheet.ts), its last lines and Keep below the screen's
  // edge, and the reader's first swipe up on it opens it fully.
  const noteDown = (page) =>
    page.evaluate(() => {
      const panel = document.querySelector("[role=dialog] [data-walk-note-sheet]")?.closest(".rounded-t-3xl");
      if (!panel) return null;
      const t = getComputedStyle(panel).transform;
      return t === "none" ? 0 : Math.round(new DOMMatrixReadOnly(t).m42);
    });
  // A thumb up the note, quickly: real touch events, which the sheet's body
  // listens for.
  const swipeUp = async (page) => {
    const at = await page.evaluate(() => {
      const r = document.querySelector("[role=dialog] [data-walk-note-sheet]")?.getBoundingClientRect();
      return r ? { x: Math.round(innerWidth / 2), y: Math.round(Math.min(r.top + 120, innerHeight - 40)) } : null;
    });
    if (!at) return;
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: at.x, y: at.y }] });
    for (let i = 1; i <= 8; i++) {
      await page.waitForTimeout(20);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: at.x, y: at.y - i * 30 }] });
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await cdp.detach();
    await page.waitForTimeout(700);
  };

  for (const size of [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    const { ctx, page, errors } = await open({ ...size, phone: true });

    // The walkthroughs' own address opens the one walk there is: no list of one.
    await go(page, "/walkthroughs/");
    await page.waitForFunction(() => !!document.querySelector("h1#walk-book-title"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const door = await page.evaluate(() => ({ h1: document.querySelector("h1#walk-book-title")?.textContent?.trim() ?? "", hub: !!document.querySelector("#walk-hub-title"), begin: document.querySelector("[data-walk-resume]")?.getAttribute("href") ?? "" }));
    must(door.h1 === TITLE && !door.hub && bare(door.begin) === "/walkthroughs/job/1", `${size.width}px: the walkthroughs open Walking with Job itself (${door.h1 || "no heading"}, ${door.begin || "no button"})`);
    clean(`${size.width}px, the walkthroughs`, await screen(page), await page.evaluate(sticksOut));

    // The book's page: its icon, its name, how far, Begin, and its story.
    await go(page, "/walkthroughs/job/");
    await page.waitForFunction(() => !!document.querySelector("h1#walk-book-title"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    clean(`${size.width}px, Walking with Job`, await screen(page), await page.evaluate(sticksOut));
    const book = await page.evaluate(() => ({
      begin: document.querySelector("[data-walk-resume]")?.getAttribute("href") ?? "",
      beginText: (document.querySelector("[data-walk-resume]")?.textContent ?? "").trim(),
      rows: document.querySelectorAll('[data-route-content] ol a[href^="/walkthroughs/job/"]').length,
      parts: document.querySelectorAll(".wk-part").length,
      open: [...document.querySelectorAll(".wk-part[data-open] a")].filter((a) => a.getClientRects().length).length,
      seen: [...document.querySelectorAll(".wk-part a")].filter((a) => a.getClientRects().length).length,
      far: (document.querySelector(".wk-far")?.textContent ?? "").trim(),
      ends: document.querySelector("[data-walk-resume]")?.getBoundingClientRect().bottom ?? Infinity,
      bar: Math.min(innerHeight, ...[...document.querySelectorAll("nav")].map((n) => n.getBoundingClientRect()).filter((r) => r.height > 0 && r.top > innerHeight / 2).map((r) => r.top)),
    }));
    must(bare(book.begin) === "/walkthroughs/job/1" && book.beginText === en["walk.begin"], `${size.width}px: Begin opens chapter 1 (${book.beginText || "no button"}, ${book.begin})`);
    must(book.far.endsWith(en["walk.free"]), `${size.width}px: it says it is free (${book.far})`);
    must(book.ends <= book.bar, `${size.width}px: the way on is whole on the first screen, clear of the tab bar (${Math.round(book.ends)} of ${Math.round(book.bar)})`);
    must(book.parts === 10 && book.rows === 42 && book.open === 2 && book.seen === 2, `${size.width}px: the story in ten parts, the first open at its two chapters, all forty-two in the page (${book.parts} parts, ${book.rows} rows, ${book.seen} seen)`);
    const pictured = await icon(page);
    must(iconIsRight(pictured), `${size.width}px: his icon whole or, with no signal, the plate with the cross (${pictured ? `${pictured.wide}px, ${pictured.src || "the plate"}` : "no icon"})`);
    // A part opens at a tap, and the name tapped stays where it was.
    const last = page.locator(".wk-part-door").last();
    await last.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(300);
    const before = await last.evaluate((e) => e.getBoundingClientRect().top);
    await tap(last);
    await page.waitForTimeout(800);
    const turned = await last.evaluate((e) => ({ open: e.getAttribute("aria-expanded"), top: e.getBoundingClientRect().top, rows: [...e.closest(".wk-part").querySelectorAll("a")].filter((a) => a.getClientRects().length).length }));
    must(turned.open === "true" && turned.rows === 1 && Math.abs(turned.top - before) < 2, `${size.width}px: a tap opens the last part at chapter 42, and what was tapped stays under the finger (${turned.rows} row, moved ${Math.round(turned.top - before)}px)`);
    await page.screenshot({ path: path.join(SHOTS, `walk-book-${size.width}.png`), fullPage: true });
    await page.evaluate(() => window.scrollBy(0, document.querySelector("h1#walk-book-title").getBoundingClientRect().bottom + 40));
    await page.waitForTimeout(700);
    must(await page.evaluate(() => document.querySelector("[data-mobile-topbar]")?.hasAttribute("data-revealed") ?? false), `${size.width}px: once its name has scrolled away the bar shows it`);

    // A chapter: the Scripture is the page.
    await page.evaluate(() => window.scrollTo(0, 0));
    await tap(page.locator("[data-walk-resume]"));
    await page.waitForFunction(() => !!document.querySelector("h1#walk-chapter-title"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    clean(`${size.width}px, Job 1`, await screen(page), await page.evaluate(sticksOut));
    const chapter = await page.evaluate(() => ({
      title: document.querySelector("h1#walk-chapter-title")?.textContent?.trim() ?? "",
      where: document.querySelector("[data-walk-progress]")?.textContent ?? "",
      verses: document.querySelectorAll("[data-walk-text] > li[id^='v']").length,
      notes: [...document.querySelectorAll("[data-walk-note]")].map((b) => b.getAttribute("data-walk-note")),
      inVerse: [...document.querySelectorAll("[data-walk-note]")].every((b) => /^v\d+$/.test(b.closest("li")?.id ?? "")),
    }));
    must(chapter.title === "A righteous man in the land of Ausis" && chapter.where.includes("Chapter 1 of 42"), `${size.width}px: chapter 1 under "Chapter 1 of 42" (${chapter.title}; ${chapter.where.slice(0, 40)})`);
    must(chapter.verses === 22 && chapter.notes.join(",") === "job-1-1,job-1-5,job-1-12,job-1-21" && chapter.inVerse, `${size.width}px: its 22 verses, each note's name under its own verse (${chapter.verses} verses; ${chapter.notes.join(", ")})`);
    await page.screenshot({ path: path.join(SHOTS, `walk-chapter-${size.width}.png`) });

    // Reading: the line fills with the scroll, and no note rises by itself.
    const top = await fill(page);
    await page.locator('[data-walk-note="job-1-5"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    must((await page.locator("[role=dialog]").count()) === 0, `${size.width}px: resting by a verse with a note opens nothing`);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(600);
    const bottom = await fill(page);
    must(bottom > top && bottom > 0.9, `${size.width}px: the line under the bar fills as the chapter is read (${top} to ${bottom})`);

    // A note, in the movable sheet, and kept with one tap once it is open.
    await page.locator('[data-walk-note="job-1-5"]').scrollIntoViewIfNeeded();
    await tap(page.locator('[data-walk-note="job-1-5"]'));
    await page.waitForTimeout(900);
    const note = await page.evaluate(() => {
      const d = document.querySelector("[role=dialog]");
      return d
        ? { title: d.getAttribute("aria-label") ?? "", text: d.textContent ?? "", lines: d.querySelectorAll("blockquote").length, keep: d.querySelector("button[aria-pressed]")?.getAttribute("aria-pressed") ?? null }
        : null;
    });
    must(Boolean(note) && note.title === "A father's early prayer" && note.text.includes("Job 1:5") && note.text.includes(en["walk.carry"]) && note.lines === 1 && note.keep === "false", `${size.width}px: the note opens in the sheet, with the Father's line and the question to carry (${note ? note.title : "no sheet"})`);
    await page.screenshot({ path: path.join(SHOTS, `walk-note-${size.width}.png`) });
    const resting = await noteDown(page);
    if (resting > 0) await swipeUp(page);
    const lifted = await noteDown(page);
    must(resting !== null && lifted === 0, `${size.width}px: a swipe up opens the note fully, its question and Keep with it (${resting ?? "no sheet"}px below full at rest, ${lifted ?? "?"} after)`);
    await tap(page.locator("[role=dialog] button[aria-pressed]"));
    await page.waitForTimeout(500);
    const kept = await page.evaluate(() => ({
      pressed: document.querySelector("[role=dialog] button[aria-pressed]")?.getAttribute("aria-pressed") ?? null,
      saved: (localStorage.getItem("purify:bookmarks") ?? "").includes('"cardId":"job-1-5"'),
    }));
    must(kept.pressed === "true" && kept.saved, `${size.width}px: Keep saves the note to Saved (${kept.pressed}, ${kept.saved ? "in Saved" : "not saved"})`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(700);
    must((await page.locator("[role=dialog]").count()) === 0, `${size.width}px: and the sheet goes away`);

    // The book's chapters, in the sheet, the open one marked.
    await tap(page.locator("[data-walk-progress] button"));
    await page.waitForTimeout(900);
    const list = await page.evaluate(() => {
      const d = document.querySelector("[role=dialog]");
      return d ? { title: d.getAttribute("aria-label") ?? "", rows: d.querySelectorAll('a[href^="/walkthroughs/job/"]').length, here: d.querySelector("[aria-current=page]")?.getAttribute("href") ?? "" } : null;
    });
    must(Boolean(list) && list.title === en["walk.chapterNav"] && list.rows === 42 && bare(list.here) === "/walkthroughs/job/1", `${size.width}px: Chapters lists the forty-two, chapter 1 marked (${list ? `${list.rows} rows, ${list.here}` : "no sheet"})`);
    await page.screenshot({ path: path.join(SHOTS, `walk-chapters-${size.width}.png`) });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(700);

    // Gather up the chapter: nothing here can be failed. A wrong tap shows the verse.
    let wrong = 0;
    let echo = false;
    for (let guard = 0; guard < 40; guard++) {
      const left = await page.locator("[data-walk-choice]").count();
      if (left === 0) break;
      const placed = await page.locator("[data-walk-placed]").count();
      let moved = false;
      for (let i = 0; i < left && !moved; i++) {
        // The order glides by transform since 2.0 (lib/ui/glide.ts): the choice is
        // brought clear of the tab bar and tapped once the glide has come home.
        await page.locator("[data-walk-choice]").nth(i).evaluate((e) => e.scrollIntoView({ block: "center" }));
        await page.waitForTimeout(450);
        await tap(page.locator("[data-walk-choice]").nth(i));
        await page.waitForTimeout(450);
        moved = (await page.locator("[data-walk-placed]").count()) > placed;
        if (!moved) {
          wrong++;
          echo = echo || (await page.evaluate((w) => (document.querySelector("[data-walk-step=order]")?.textContent ?? "").includes(w), en["walk.orderLook"]));
        }
      }
      if (!moved) break;
    }
    const ordered = await page.locator("[data-walk-placed]").count();
    must(ordered === 5 && (wrong === 0 || echo), `${size.width}px: the five moments go in order, and a wrong tap shows the verse instead of a score (${ordered} placed, ${wrong} wrong tap${wrong === 1 ? "" : "s"})`);
    await page.waitForFunction(() => !!document.querySelector("[data-walk-step=who]"), null, { timeout: 5000 }).catch(() => {});
    const groups = await page.locator("[data-walk-step=who] [role=group]").count();
    for (let g = 0; g < groups; g++) {
      const pills = page.locator("[data-walk-step=who] [role=group]").nth(g).locator("button");
      const n = await pills.count();
      for (let i = 0; i < n; i++) {
        if (await pills.nth(i).isDisabled()) continue;
        await tap(pills.nth(i));
        await page.waitForTimeout(150);
        if ((await pills.nth(i).getAttribute("aria-pressed")) === "true") break;
      }
    }
    await page.waitForFunction(() => !!document.querySelector("[data-walk-step=ledger] textarea"), null, { timeout: 5000 }).catch(() => {});
    must((await page.locator("[data-walk-step=ledger] textarea").count()) === 1, `${size.width}px: who said it, then the ledger (${groups} line${groups === 1 ? "" : "s"} to place)`);
    const sentence = "To give thanks before anything is asked back.";
    await page.locator("[data-walk-step=ledger] textarea").fill(sentence);
    await tap(page.getByRole("button", { name: en["walk.finish"] }));
    await page.waitForTimeout(900);
    const finished = await page.evaluate((two) => {
      const s = document.querySelector("[data-walk-finished]");
      return s
        ? { text: s.textContent ?? "", next: s.querySelector(two)?.textContent?.trim() ?? "", focused: document.activeElement?.id ?? "", stored: JSON.parse(localStorage.getItem("purify:walk:job") ?? "{}") }
        : null;
    }, linkTo("/walkthroughs/job/2"));
    must(Boolean(finished) && finished.text.includes(en["walk.chapterWalked"].replace("{n}", "1")) && finished.text.includes(sentence) && finished.focused === "walk-finished", `${size.width}px: the finish is quiet and real: chapter 1 walked, the reader's sentence (${finished ? finished.text.slice(0, 60) : "no finish"})`);
    must(Boolean(finished) && finished.next === en["walk.nextChapter"].replace("{n}", "2") && Boolean(finished.stored?.done?.["1"]), `${size.width}px: and the way on, to chapter 2, with the chapter kept on the device`);
    await page.screenshot({ path: path.join(SHOTS, `walk-finished-${size.width}.png`) });

    // Back on the book's page: the walk in plain words, the sentence kept.
    await go(page, "/walkthroughs/job/");
    await page.waitForFunction(() => !!document.querySelector("h1#walk-book-title"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const after = await page.evaluate((one) => ({
      done: document.querySelector("[data-walk-done]")?.textContent?.trim() ?? "",
      resume: document.querySelector("[data-walk-resume]")?.getAttribute("href") ?? "",
      walked: (document.querySelector(`[data-route-content] ol ${one}`)?.textContent ?? "").trim(),
      ledger: document.querySelector('[aria-labelledby="walk-ledger"]')?.textContent ?? "",
      tabs: document.querySelectorAll("[role=tablist]").length,
    }), linkTo("/walkthroughs/job/1"));
    // The days in a row may stand after it.
    must(after.done.startsWith(en["walk.progressOf"].replace("{done}", "1").replace("{total}", "42")) && bare(after.resume) === "/walkthroughs/job/2", `${size.width}px: the book's page says "${after.done}" and continues with chapter 2 (${after.resume || "no button"})`);
    must(after.walked.endsWith(en["walk.walked"]), `${size.width}px: chapter 1 is marked walked (${after.walked.slice(-20)})`);
    must(after.tabs === 0 && after.ledger.includes(en["walk.yourLedger"]) && after.ledger.includes(sentence), `${size.width}px: the reader's ledger is the last part of the page, with the sentence, behind no switch`);
    await page.screenshot({ path: path.join(SHOTS, `walk-book-after-${size.width}.png`), fullPage: true });
    must(errors.length === 0, `${size.width}px: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A note kept in Saved opens on arrival.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/walkthroughs/job/1/#card-job-1-12");
    await page.waitForFunction(() => !!document.querySelector("[role=dialog]"), null, { timeout: 8000 }).catch(() => {});
    const title = await page.evaluate(() => document.querySelector("[role=dialog]")?.getAttribute("aria-label") ?? "");
    must(title === "The limit God draws", `a note's link from Saved opens it over its verse (${title || "nothing opened"})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A phone in Greek: the walk's own words are English for now, and it says so.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, locale: "el-GR" });
    await go(page, "/walkthroughs/job/");
    await page.waitForFunction(() => !!document.querySelector("h1#walk-book-title"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const greek = await page.evaluate(() => ({
      begin: (document.querySelector("[data-walk-resume]")?.textContent ?? "").trim(),
      text: document.querySelector("[data-route-content]")?.textContent ?? "",
    }));
    must(greek.begin === el["walk.begin"] && greek.text.includes(el["walk.englishForNow"]), `in Greek: ${greek.begin}, and "${el["walk.englishForNow"]}"`);
    await page.screenshot({ path: path.join(SHOTS, "walk-book-el.png"), fullPage: true });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 39. The pages under Prayers (1.7).
// The owner's notes 16 and 17 of 2026-10-16 (Homebase/boards/purify-master/r17/
// BRAINSTORM.md) and his word the same day on how a prayer reads: each page
// under Prayers is a phone page with its own bar; a prayer page has its icon,
// its name, its length and Begin at its head, then the prayer line by line,
// the line being read lit by the scroll (with motion on), the sign of the
// Cross drawn beside the lines its rubric names, Pray with (chant, and
// ambience with Plus), and Mark prayed with no count and no bar; the Hours are
// the day as a timeline with the hour lit; Learn to pray marks the lessons
// read and names the next; the Akathist is set stanza by stanza; and Your rule
// is built, prayed through, kept for the day, and led with on Today.
// Your rule since 1.8 is the owner's pick A of r3-27 (note 73 of build 86):
// measured empty and with a rule, its names, and in every palette
// (lib/prayers/__tests__/yourRulePage.test.ts reads its source).
// lib/prayers/__tests__/prayerPages.test.ts reads the source; this walks the
// built app with no network.
await section(39, async () => {
  console.log("\n39. The pages under Prayers");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const el = { ...en, ...JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/el.json"), "utf8")) };
  const GLYPHS = [0x2190, 0x2192, 0x2713, 0x25cb, 0x2726, 0x2605, 0x2606, 0x25be, 0x2014].map((c) => String.fromCharCode(c));
  for (const p of ["/prayers/hours/", "/prayers/hours/third-hour/", "/prayers/morning/", "/prayers/learning/", "/prayers/learning/what-is-prayer/", "/prayers/akathists/theotokos/", "/prayers/personal/", "/prayers/personal/morning/", "/prayers/today/"]) {
    must(inBundle(OUT, p), `${p} is in the bundle`);
  }
  // What no prayer page may have: a second bar, a second name, a character
  // set as an icon, a count or a bar of progress, a box past the phone's edge.
  const screen = (page) =>
    page.evaluate((glyphs) => {
      const content = document.querySelector("[data-route-content]") ?? document.body;
      const text = content.innerText ?? "";
      return {
        bars: document.querySelectorAll("[data-mobile-topbar]").length,
        backBar: !!document.querySelector("div.topbar-safe:not([data-mobile-topbar]) > button[aria-label]"),
        h1s: document.querySelectorAll("h1").length,
        glyphs: glyphs.filter((g) => text.includes(g)),
        score: !!content.querySelector("[role=progressbar], progress") || /\b\d+ (of|\/) \d+\b/.test(text),
      };
    }, GLYPHS);
  const clean = (where, s, out) => {
    must(s.bars === 1 && !s.backBar, `${where}: one bar, the page's own (${s.bars} bar${s.bars === 1 ? "" : "s"}${s.backBar ? ", and the back bar" : ""})`);
    must(s.h1s === 1, `${where}: one heading names the page (${s.h1s} h1)`);
    must(s.glyphs.length === 0 && !s.score, `${where}: no character set as an icon, no count and no bar${s.glyphs.length ? ": " + s.glyphs.join(" ") : ""}${s.score ? ", a score" : ""}`);
    must(out.length === 0, `${where}: nothing wider than the phone${out.length ? ": " + out.join(" | ") : ""}`);
  };
  const today = (page) =>
    page.evaluate(() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    });
  const kept = (page, id) => page.evaluate((k) => JSON.parse(localStorage.getItem(`purify.prayers.${k}.dates`) ?? "[]"), id);

  for (const size of [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    // Motion on, whatever the machine running the walk says: the lit line is a
    // thing of the motion switch.
    const { ctx, page, errors } = await open({ ...size, phone: true, set: { "purify.motion": "on" } });

    // The Hours (made anew for 2.1, N25): the drawing of their card whole at the head, one button that begins the Hour the
    // clock is in, and the five down the day, that one lit.
    await go(page, "/prayers/hours/");
    await page.waitForFunction(() => !!document.querySelector("h1#hours-title") && document.querySelectorAll('a[aria-current="time"]').length > 0, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    clean(`${size.width}px, the Hours`, await screen(page), await page.evaluate(sticksOut));
    const hours = await page.evaluate(() => ({
      rows: [...document.querySelectorAll('[data-route-content] ol a[href^="/prayers/hours/"]')].map((a) => a.getAttribute("href")),
      lit: [...document.querySelectorAll('a[aria-current="time"]')].map((a) => ({ id: a.closest("[data-way-row]")?.getAttribute("data-way-row"), says: (a.textContent ?? "").trim() })),
      begin: [...document.querySelectorAll("[data-begin-hour]")].filter((a) => getComputedStyle(a).visibility === "visible").map((a) => (a.textContent ?? "").trim()),
      sharp: [...document.querySelectorAll('[data-route-content] ol img[src^="/icons/prayer/"]')].filter((i) => i.complete && i.naturalWidth >= i.getBoundingClientRect().width * 2).length,
    }));
    must(hours.rows.length === 5 && hours.sharp === 5, `${size.width}px: the five Hours, each with its icon sharp at the phone's pixels (${hours.rows.length} rows, ${hours.sharp} sharp icons)`);
    must(hours.lit.length === 1 && hours.lit[0].says.includes(en["prayers.hoursIndex.nowMark"]), `${size.width}px: one Hour is lit, with the word for now (${hours.lit.length} lit: ${hours.lit[0]?.says.slice(0, 60) ?? "none"})`);
    must(
      hours.begin.length === 1 && hours.begin[0] === `${en["today.prayNow.begin"]}: ${en[`prayers.rule.${hours.lit[0]?.id}.title`]}`,
      `${size.width}px: and the page's one button begins that Hour (${hours.begin.join(", ") || "none"})`,
    );
    const hoursDrawing = await onTheIcon(page, ".prayer-drawing > img");
    must(hoursDrawing.stands && hoursDrawing.over.length === 0, `${size.width}px: the head's drawing stands clear of the bar, with no word and no button on it (${hoursDrawing.says}${hoursDrawing.over.length ? `; on it ${hoursDrawing.over.join(", ")}` : ""})`);
    await page.screenshot({ path: path.join(SHOTS, `prayers-hours-${size.width}.png`), fullPage: true });

    // An Hour: its head, then its prayers line by line.
    await go(page, "/prayers/hours/third-hour/");
    await page.waitForFunction(() => !!document.querySelector("h1#prayer-title") && document.querySelectorAll("[data-prayer-words] [data-line]").length > 5, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    clean(`${size.width}px, the Third Hour`, await screen(page), await page.evaluate(sticksOut));
    const head = await page.evaluate((at) => {
      const h = document.querySelector(at);
      const img = h?.querySelector('img[src^="/icons/prayer/"]');
      const group = h?.querySelector("[role=group]");
      return {
        title: document.querySelector("h1#prayer-title")?.textContent?.trim() ?? "",
        icon: img ? { src: img.getAttribute("src"), sharp: img.complete && img.naturalWidth >= img.getBoundingClientRect().width * 2 } : null,
        prayWith: group ? [...group.querySelectorAll("button")].map((b) => b.getAttribute("aria-label") || (b.textContent ?? "").trim()) : [],
      };
    }, PRAYER_HEAD);
    must(head.title === en["prayers.rule.third-hour.title"], `${size.width}px: the Hour is named by the catalog (${head.title})`);
    must(Boolean(head.icon) && head.icon.src === "/icons/prayer/pentecost.jpg" && head.icon.sharp, `${size.width}px: Pentecost at its head, sharp (${head.icon ? head.icon.src : "no icon"})`);
    must(
      head.prayWith.length === 2 && head.prayWith[0] === en["prayers.prayWith.chant"] && [en["ambience.title"], en["prayers.prayWith.ambienceLocked"]].includes(head.prayWith[1]),
      `${size.width}px: Pray with, chant and ambience in one control (${head.prayWith.join(", ")})`,
    );
    const hourIcon = await onTheIcon(page, "[data-prayer-head-picture]");
    must(hourIcon.whole && hourIcon.over.length === 0, `${size.width}px: it stands whole, with no word and no button on it (${hourIcon.says}${hourIcon.over.length ? `; on it ${hourIcon.over.join(", ")}` : ""})`);
    await page.screenshot({ path: path.join(SHOTS, `prayers-hour-head-${size.width}.png`) });
    // Chant opens the Chants library's picker, and nothing comes over it: the
    // once-a-day "Pray with chant?" (1.6 seconds after a prayer opens,
    // components/player/PrayWithChant.tsx) is answered by the reader's own
    // tap. In 1.7 it still rose, over the picker, when Chant came first.
    await tap(page.locator(`${PRAYER_HEAD} [role=group] button`).first());
    await page.waitForTimeout(2000);
    const sheets = await page.evaluate(() => [...document.querySelectorAll("[role=dialog]")].map((d) => d.getAttribute("aria-label") ?? ""));
    must(sheets.length === 1 && sheets[0] === en["chant.button"], `${size.width}px: Chant opens Pray with chant, and nothing over it (${sheets.join(", ") || "nothing"})`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(700);
    // Begin goes to the first prayer, and reading lights one line at a time.
    await tap(page.locator(`${PRAYER_HEAD} button`, { hasText: en["today.prayNow.begin"] }).first());
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.__room().scrollBy(0, Math.round(innerHeight * 0.8)));
    await page.waitForTimeout(900);
    const lit = await page.evaluate((name) => {
      const reader = document.querySelector("[data-prayer-reader]");
      const on = [...document.querySelectorAll("[data-line][data-lit]")];
      const off = [...document.querySelectorAll("[data-line]:not([data-lit])")];
      return {
        following: reader?.hasAttribute("data-following") ?? false,
        on: on.length,
        bright: on[0] ? Number(getComputedStyle(on[0]).opacity) : 0,
        back: off[0] ? Number(getComputedStyle(off[0]).opacity) : 1,
        // The step back is the palette's own (app/globals.css, "The rest dim"):
        // as far as each word still holds 4.5:1 and no further, 0.7 on Dark.
        // It was a fixed 0.55 in 1.7; one office (2.0, his word of 2026-11-30)
        // holds every unlit line at the palette's --prayer-unlit.
        unlit: Number(getComputedStyle(reader ?? document.documentElement).getPropertyValue("--prayer-unlit")) || 0,
        // In its own screen the prayer's name stands in the bar from the first.
        barTitle: document.querySelector("[data-prayer-screen][data-open] .prayer-screen-bar p") ? document.querySelector(".prayer-screen-bar p").textContent === name : (document.querySelector("[data-mobile-topbar]")?.hasAttribute("data-revealed") ?? false),
      };
    }, en["prayers.rule.third-hour.title"]);
    must(
      lit.following && lit.on === 1 && lit.bright > 0.95 && lit.unlit > 0 && lit.unlit < 0.95 && Math.abs(lit.back - lit.unlit) < 0.01,
      `${size.width}px: the line being read is lit and the rest step back to the palette's own dim (${lit.on} lit, ${lit.bright} against ${lit.back}, the palette's ${lit.unlit || "none"})`,
    );
    must(lit.barTitle, `${size.width}px: once the name has scrolled away the bar shows it`);
    await page.screenshot({ path: path.join(SHOTS, `prayers-hour-lines-${size.width}.png`) });
    // Reaching the end keeps the Hour for today (build 93 note 14: no Amen
    // button; every prayer counted as it is carried past the reading place).
    await page.evaluate(() => window.__room().scrollTo({ top: window.__room().scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(700);
    const day = await today(page);
    const done = await page.evaluate(
      (w) => ({ doxology: document.body.innerText.includes(w.complete), prayed: (document.querySelector(w.head)?.textContent ?? "").includes(w.prayed) }),
      { complete: en["prayers.reader.complete"], prayed: en["shop.prayedToday"], head: PRAYER_HEAD },
    );
    must(
      done.doxology && done.prayed && (await kept(page, "third-hour")).includes(day),
      `${size.width}px: every prayer marked keeps the Hour for today, and says so once (${done.doxology ? "doxology" : "no doxology"}, ${done.prayed ? "Prayed today" : "no mark"})`,
    );

    // The Morning Rule: the sign of the Cross beside its line.
    await go(page, "/prayers/morning/");
    await page.waitForFunction(() => document.querySelectorAll("[data-prayer-words] [data-line]").length > 5, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    clean(`${size.width}px, the Morning Rule`, await screen(page), await page.evaluate(sticksOut));
    const cross = await page.evaluate((label) => {
      const marks = [...document.querySelectorAll(`[data-line] svg[role=img][aria-label="${label}"]`)];
      return { n: marks.length, line: marks[0]?.closest("[data-line]")?.textContent?.trim() ?? "" };
    }, en["prayers.reader.signOfTheCross"]);
    must(cross.n >= 1 && cross.line.startsWith("In the name of the Father"), `${size.width}px: the drawn cross stands beside "In the name of the Father" (${cross.n} cross${cross.n === 1 ? "" : "es"})`);

    // The Akathist, stanza by stanza.
    await go(page, "/prayers/akathists/theotokos/");
    await page.waitForFunction(() => !!document.querySelector("h1#prayer-title"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    clean(`${size.width}px, the Akathist`, await screen(page), await page.evaluate(sticksOut));
    await beginPrayer(page);
    const akathist = await page.evaluate(() => ({ stanza: document.querySelector("#kontakion-1-title")?.textContent?.trim() ?? "", text: document.body.innerText }));
    must(
      akathist.stanza === en["prayers.akathist.kontakion"].replace("{n}", "1") && akathist.text.includes("Hail, O Bride Unwedded!"),
      `${size.width}px: the stanza is named by the Church's word, its refrain on a line of its own (${akathist.stanza})`,
    );

    // Learn to pray: the way in, the lessons each under its icon, a lesson read, the next one named.
    await go(page, "/prayers/learning/");
    await page.waitForFunction(() => !!document.querySelector("[data-learn-next]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    clean(`${size.width}px, Learn to pray`, await screen(page), await page.evaluate(sticksOut));
    must((await page.evaluate(() => document.querySelector("[data-learn-next]")?.textContent?.trim() ?? "")) === en["prayers.learning.start"], `${size.width}px: the way in starts with lesson 1`);
    const lessons = await page.evaluate(() => [...document.querySelectorAll('[data-way-row] a[href^="/prayers/learning/"] img')].filter((i) => i.complete && i.naturalWidth >= i.getBoundingClientRect().width * 2).map((i) => i.getAttribute("src")));
    must(lessons.length === 6 && new Set(lessons).size === 6, `${size.width}px: six lessons, each with an icon of its own, sharp (${lessons.length})`);
    await tap(page.locator("[data-learn-next]"));
    await page.waitForFunction(() => !!document.querySelector("[data-lesson-end]"), null, { timeout: 20000 }).catch(() => {});
    const lessonIcon = await onTheIcon(page, "[data-prayer-icon]");
    must(lessonIcon.whole && lessonIcon.over.length === 0, `${size.width}px: the lesson opens under its icon, whole, with no word and no button on it (${lessonIcon.says})`);
    await page.evaluate(() => document.querySelector("[data-lesson-end]")?.scrollIntoView({ block: "center" }));
    const wayOn = () => page.evaluate(() => Math.round(document.querySelector("[data-lesson-end] > a.ui-full")?.getBoundingClientRect().top ?? -1));
    await page.waitForTimeout(300);
    const unread = await wayOn();
    await page.waitForTimeout(2500);
    must(unread > 0 && (await wayOn()) === unread, `${size.width}px: and as it is marked read its way on does not move (${unread} to ${await wayOn()})`);
    must(
      await page.evaluate((w) => (document.querySelector("[data-lesson-end]")?.textContent ?? "").includes(w), en["prayers.learning.lessonRead"]),
      `${size.width}px: a lesson whose end has been read is marked read`,
    );
    await go(page, "/prayers/learning/");
    await page.waitForFunction(() => !!document.querySelector("[data-learn-next]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    const next = await page.evaluate(() => document.querySelector("[data-learn-next]")?.textContent?.trim() ?? "");
    must(next === en["prayers.learning.next"].replace("{title}", "The Sign of the Cross"), `${size.width}px: and the way in names the next lesson (${next})`);

    // Your rule, built from the morning rule, put in another order, prayed through and kept (2.1, N25: "i want a full
    // redesign"): Morning or Evening on one switch, the half's own icon whole under it, the page's name, one line and one
    // button; then the prayers as rows of one group, each with its number and its handle, and Add prayers the last of them.
    // Until 2.1 the icon filled the top of the screen and the name lay across Christ's mouth. Measured empty, then with a
    // rule. #morning, so the half is the same whatever the walk's hour.
    await go(page, "/prayers/personal/#morning");
    await page.waitForFunction(() => !!document.querySelector("h1#mine-title") && !!document.querySelector("[data-rule-icon] img[data-on]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    clean(`${size.width}px, Your rule`, await screen(page), await page.evaluate(sticksOut));
    const ruleHead = async () => ({
      ...(await page.evaluate(() => {
        const says = document.querySelector(".rule-says > [data-on]");
        return {
          half: document.querySelector("[data-rule-icon]")?.getAttribute("data-rule-icon") ?? "",
          tabs: [...document.querySelectorAll('[role="tablist"] [role="tab"]')].map((tab) => `${tab.id}:${tab.getAttribute("aria-selected")}`).join(" "),
          pray: says?.querySelector("[data-mine-pray]")?.getAttribute("href") ?? null,
          button: (says?.querySelector("a, button")?.textContent ?? "").trim(),
          buttons: says?.querySelectorAll("a, button").length ?? 0,
          line: (says?.querySelector("[data-rule-line]")?.textContent ?? "").trim(),
          hash: location.hash,
        };
      })),
      icon: await onTheIcon(page, "[data-rule-icon] img[data-on]"),
    });
    const onIt = (icon) => (icon.over.length ? `; on it ${icon.over.join(", ")}` : "");
    const empty = await ruleHead();
    must(
      empty.half === "morning" && empty.icon.src === "/icons/prayer/anastasis.jpg" && empty.icon.whole && empty.icon.over.length === 0,
      `${size.width}px: an empty Your rule opens on the morning's icon of the Resurrection, whole, with no word and no button on it (${empty.icon.src || "no picture"}, ${empty.icon.says}${onIt(empty.icon)})`,
    );
    must(empty.tabs === "mine-tab-morning:true mine-tab-evening:false" && empty.pray === null, `${size.width}px: Morning and Evening on one switch, Morning chosen, and no Pray my rule for an empty half (${empty.tabs})`);
    const under = await page.evaluate(() => [...document.querySelectorAll("#mine-panel-morning .ui-group > *")].map((el) => (el.textContent ?? "").replace(/\s+/g, " ").trim()));
    // The half's start once, its one button (build 93 note 16), and the other way in below.
    must(
      empty.button === en["prayers.mine.startFromMorning"] && empty.buttons === 1 && empty.line === en["prayersNew.ruleLine"] && under.length === 1 && under[0].includes(en["prayers.mine.addOneByOne"]),
      `${size.width}px: the empty half's start stands once, its one button, and Add prayers one by one below (${empty.button || "no start"}; ${under.join(" | ")})`,
    );
    await page.screenshot({ path: path.join(SHOTS, `prayers-mine-empty-${size.width}.png`), fullPage: true });

    await tap(page.locator(".rule-says > [data-on] [data-mine-start]"));
    await page.waitForTimeout(900);
    const rows = () => page.evaluate(() => [...document.querySelectorAll("#mine-panel-morning ol > li [data-step-title]")].map((title) => title.textContent?.trim() ?? ""));
    const built = await rows();
    const list = await page.evaluate(() => ({
      numbers: [...document.querySelectorAll("#mine-panel-morning ol > li .rule-number")].map((n) => (n.textContent ?? "").trim()).join(","),
      last: !!document.querySelector("#mine-panel-morning .ui-group > [data-mine-add]:last-child"),
      handles: document.querySelectorAll("#mine-panel-morning ol > li > [data-step-handle] svg").length,
    }));
    const withRule = await ruleHead();
    must(built.length === 10 && withRule.pray !== null && withRule.button === en["prayers.mine.pray"], `${size.width}px: starting from Morning prayers sets its ten prayers in the rule, and Pray my rule takes the start's place (${built.length} rows, "${withRule.button}")`);
    must(list.numbers === "1,2,3,4,5,6,7,8,9,10" && list.last && list.handles === 10, `${size.width}px: the prayers are numbered rows of one group, a handle on each, Add prayers the last of them (${list.numbers})`);
    const eightMin = `${en["today.minRead"].replace("{count}", "8")} · ${en["prayers.reader.prayerCount.other"].replace("{count}", "10")}`;
    must(withRule.line === eightMin, `${size.width}px: and its line says its length as the prayer book does, "${eightMin}" (${withRule.line})`);
    await tap(page.locator("#mine-panel-morning ol > li").first().locator("[data-step-open]"));
    await page.waitForTimeout(900);
    await tap(page.locator("[role=dialog] button", { hasText: en["prayers.mine.moveDown"] }));
    await page.waitForTimeout(500);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(700);
    const moved = await rows();
    must(moved[0] === built[1] && moved[1] === built[0], `${size.width}px: Move down puts the first prayer second (${moved.slice(0, 2).join(", ")})`);
    // And by a finger: held by its handle, a prayer is carried past the two under it and let go. Then carried back.
    const carry = async (from, to) => {
      await page.evaluate(() => document.querySelector("#mine-panel-morning ol > li:nth-child(2)")?.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForTimeout(500);
      const at = await page.evaluate(
        ([a, b]) => {
          const steps = [...document.querySelectorAll("#mine-panel-morning ol > li")];
          const grip = steps[a].querySelector("[data-step-handle]").getBoundingClientRect();
          return { x: Math.round(grip.left + grip.width / 2), y: Math.round(grip.top + grip.height / 2), by: Math.round(steps[b].getBoundingClientRect().top - steps[a].getBoundingClientRect().top) + (b > a ? 12 : -12) };
        },
        [from, to],
      );
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: at.x, y: at.y }] });
      for (let i = 1; i <= 12; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: at.x, y: Math.round(at.y + (at.by * i) / 12) }] });
        await page.waitForTimeout(24);
      }
      await page.waitForTimeout(120);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await cdp.detach().catch(() => {});
      await page.waitForTimeout(600);
    };
    await carry(0, 2);
    const carried = await rows();
    must(carried[0] === moved[1] && carried[1] === moved[2] && carried[2] === moved[0] && carried.length === 10, `${size.width}px: held by its handle and let go two rows down, a prayer stands third (${carried.slice(0, 3).join(", ")})`);
    await carry(2, 0);
    must((await rows()).join("|") === moved.join("|"), `${size.width}px: and carried back it stands first again`);
    await page.screenshot({ path: path.join(SHOTS, `prayers-mine-${size.width}.png`), fullPage: true });
    // The switch crosses to the evening's Pantocrator, keeps the half in the address, and comes back.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(300);
    await tap(page.locator("#mine-tab-evening"));
    await page.waitForTimeout(1000);
    const evening = await ruleHead();
    must(
      evening.half === "evening" && evening.icon.src.startsWith("/icons/prayer/christ-pantocrator.") && evening.icon.whole && evening.icon.over.length === 0 && evening.hash === "#evening" && evening.pray === null && evening.button === en["prayers.mine.startFromEvening"],
      `${size.width}px: Evening shows its own icon, the Pantocrator, whole and with nothing on it, and its empty half (${evening.icon.src || "no picture"}, ${evening.icon.says}${onIt(evening.icon)}; ${evening.hash})`,
    );
    await tap(page.locator("#mine-tab-morning"));
    await page.waitForTimeout(700);
    await tap(page.locator(".rule-says > [data-on] [data-mine-pray]"));
    // In a screen of its own it opens over Your rule, which stays where it is.
    await page.waitForFunction((over) => (over ? !!document.querySelector("[data-prayer-screen][data-open]") : location.pathname.startsWith("/prayers/personal/morning")) && document.querySelectorAll("[data-prayer-reader] section[id]").length > 0, PRAYER_SCREEN, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    if (PRAYER_SCREEN) must((await page.evaluate(() => location.pathname)).startsWith("/prayers/personal/") && !(await page.evaluate(() => location.pathname)).includes("morning"), `${size.width}px: Pray my rule opens it over Your rule, with no page between`);
    clean(`${size.width}px, Your morning rule`, await screen(page), await page.evaluate(sticksOut));
    const mine = await page.evaluate(() => ({
      title: (document.querySelector("[data-prayer-screen][data-open] .prayer-screen-bar p") ?? document.querySelector("h1#prayer-title"))?.textContent?.trim() ?? "",
      steps: [...document.querySelectorAll("[data-prayer-reader] section[id]")].map((s) => s.id),
    }));
    must(
      mine.title === en["prayers.mine.morningTitle"] && mine.steps.length === 10 && mine.steps[0] === "morning--glory-to-thee" && mine.steps[1] === "morning--sign-of-cross",
      `${size.width}px: Pray my rule opens Your morning rule, its ten prayers in the reader's order (${mine.steps.slice(0, 2).join(", ")})`,
    );
    // Reaching its end, as every rule's (build 93 note 14).
    await page.evaluate(() => window.__room().scrollTo({ top: window.__room().scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(700);
    must((await kept(page, "mine-morning")).includes(await today(page)), `${size.width}px: praying it through keeps the day under mine-morning, which the streak reads`);
    await page.screenshot({ path: path.join(SHOTS, `prayers-mine-reader-${size.width}.png`) });
    if (PRAYER_SCREEN) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(900);
      const prayed = await ruleHead();
      must(prayed.line.endsWith(en["shop.prayedToday"]) && prayed.button === en["prayers.prayAgain"], `${size.width}px: and Your rule under it says Prayed today, its button Pray again ("${prayed.line}", "${prayed.button}")`);
    }

    // Today leads with the reader's rule for the half the hour calls for: an evening half too, so either hour finds one.
    // The hour's prayer and its one Begin are in the day's lead (components/today/FirstScreen.tsx); the rest of the day's
    // prayers are on Prayers, and no list of them stands under it since 2.1.
    await page.evaluate(() => {
      const rule = JSON.parse(localStorage.getItem("purify.prayers.mine") ?? "{}");
      rule.evening = [{ kind: "prayer", rule: "evening", prayer: "trisagion" }];
      localStorage.setItem("purify.prayers.mine", JSON.stringify(rule));
    });
    await go(page, "/");
    await page.waitForFunction(() => !!document.querySelector("#today-first a[data-pray-hour]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const first = await page.evaluate(() => {
      const a = document.querySelector("#today-first a[data-pray-hour]");
      // The hour's name stands beside its Begin, in the same block.
      return { hour: Boolean(a), href: a?.getAttribute("href") ?? "", text: a?.closest(".tf-act")?.textContent ?? "" };
    });
    must(
      first.hour && first.href.startsWith("/prayers/personal/") && (first.text.includes(en["prayers.mine.morningTitle"]) || first.text.includes(en["prayers.mine.eveningTitle"])),
      `${size.width}px: Today's lead offers the reader's own rule as the hour's prayer (${first.href || "no Begin"})`,
    );
    await page.screenshot({ path: path.join(SHOTS, `prayers-today-mine-${size.width}.png`) });
    must(errors.length === 0, `${size.width}px: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Those you pray for (2.1, N25), a page of its own, where the names stood under Your rule: its icon, St John the
  // Forerunner, whole with nothing on it; the living, the reposed and the prayer wall's names, each a row with one line of
  // what it is; a repose written as a date; each wall name with the day it leaves; a name removed at once, with Undo and no
  // browser box; In which prayers one row opening lines to tick; the lists' lines naming Today in words; the note at the
  // foot naming the names. A link kept to where they stood opens it.
  {
    const now = new Date().toISOString();
    const until = new Date(Date.now() + 3 * 86_400_000).toISOString();
    const { ctx, page, errors } = await open({
      width: 390,
      height: 844,
      phone: true,
      set: {
        "purify.intentions.living": JSON.stringify([{ id: "a1111111-1111-4111-8111-111111111111", name: "Maria", relationship: "Mother", addedAt: now }]),
        "purify.intentions.departed": JSON.stringify([{ id: "a2222222-2222-4222-8222-222222222222", name: "George", repose: "2019-03-04", addedAt: now }]),
        "purify.prayers.wall": JSON.stringify([
          { id: "a3333333-3333-4333-8333-333333333333", name: "Anna", intention: "For my mother, who is ill", places: ["morning", "evening", "mine"], addedAt: now, until, doneAt: null, changedAt: now },
        ]),
      },
    });
    let boxes = 0;
    page.on("dialog", (d) => {
      boxes++;
      void d.dismiss().catch(() => {});
    });
    await go(page, "/prayers/personal/#names");
    await page.waitForFunction(() => /^\/prayers\/names\/?$/.test(location.pathname) && document.querySelectorAll("[data-name-row]").length >= 3, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    must(bare(await page.evaluate(() => location.pathname)) === "/prayers/names", `a link kept to the names on Your rule opens their own page`);
    clean("Those you pray for", await screen(page), await page.evaluate(sticksOut));
    const forerunner = await onTheIcon(page, "[data-prayer-icon]");
    must(forerunner.src === "/icons/prayer/whole/names.v1.webp" && forerunner.whole && forerunner.over.length === 0, `its icon stands whole, with no word and no button on it (${forerunner.says}${forerunner.over.length ? `; on it ${forerunner.over.join(", ")}` : ""})`);
    const lists = await page.evaluate(() =>
      Object.fromEntries(["living", "departed", "wall"].map((k) => [k, [...document.querySelectorAll(`[data-names="${k}"] [data-name-row]`)].map((b) => (b.querySelector(".ui-words")?.textContent ?? "").replace(/\s+/g, " ").trim())])),
    );
    const leaves = await page.evaluate((u) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(u)), until);
    must(lists.living.length === 1 && lists.living[0].includes("Maria") && lists.living[0].includes("Mother"), `the living are rows, each name with what it is (${lists.living.join(" | ")})`);
    must(lists.departed.length === 1 && lists.departed[0].includes(`${en["prayers.diptychs.reposedLabel"]} Mar 4, 2019`), `a repose is written as a date, not as typed (${lists.departed.join(" | ")})`);
    must(
      lists.wall.length === 1 && lists.wall[0].includes("Anna") && lists.wall[0].includes(en["prayers.diptychs.wallUntil"].replace("{date}", leaves)),
      `the prayer wall's names stand among the names, each with the day it leaves (${lists.wall.join(" | ")})`,
    );
    const where = await page.evaluate(() => (document.querySelector("[data-remembered-in]")?.textContent ?? "").replace(/\s+/g, " ").trim());
    must(where.includes(en["community.wallAddWhen"]) && where.includes(en["prayers.rule.morning.title"]), `In which prayers is one row that says the prayers chosen (${where})`);
    await tap(page.locator("[data-remembered-in]"));
    await page.waitForTimeout(900);
    const ticks = await page.evaluate(() => ({
      lines: document.querySelectorAll("[role=dialog] [data-place-ticks] > button").length,
      on: document.querySelectorAll('[role=dialog] [data-place-ticks] > button[aria-pressed="true"]').length,
      pills: document.querySelectorAll("[role=dialog] [data-place-ticks] .rounded-pill").length,
    }));
    must(ticks.lines === 6 && ticks.on === 3 && ticks.pills === 0, `and opens the six prayers as lines to tick, three ticked, no pills (${ticks.lines} lines, ${ticks.on} ticked)`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(800);
    await tap(page.locator('[data-names="living"] [data-name-add]'));
    await page.waitForTimeout(900);
    const adding = await page.evaluate(() => document.querySelector("[role=dialog]")?.textContent ?? "");
    must(adding.includes(en["prayers.diptychs.livingIntro"]) && !adding.includes("/prayers/"), `adding a name, the living's line names Today in words, with no address`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(800);
    await tap(page.locator('[data-names="living"] [data-name-row]').first());
    await page.waitForTimeout(900);
    await tap(page.locator("[role=dialog] [data-name-remove]"));
    await page.waitForTimeout(800);
    const gone = await page.evaluate(() => ({
      living: document.querySelectorAll('[data-names="living"] [data-name-row]').length,
      status: (document.querySelector("[data-undo-bar]")?.textContent ?? "").replace(/\s+/g, " ").trim(),
    }));
    must(
      boxes === 0 && gone.living === 0 && gone.status.includes(en["saved.removed"]) && gone.status.includes(en["common.undo"]),
      `removing a name takes it out at once, with Undo, and no browser box (${boxes} boxes, "${gone.status}")`,
    );
    await tap(page.locator("[data-undo-bar] button"));
    await page.waitForTimeout(700);
    must((await page.evaluate(() => document.querySelectorAll('[data-names="living"] [data-name-row]').length)) === 1, `and Undo puts it back`);
    const note = await page.evaluate((want) => [...document.querySelectorAll("p")].some((p) => (p.textContent ?? "").trim() === want), en["prayers.mine.namesNote"]);
    must(note, `the note at the page's foot names the names it speaks of ("${en["prayers.mine.namesNote"].slice(0, 60)}...")`);
    await page.screenshot({ path: path.join(SHOTS, "prayers-mine-names-390.png"), fullPage: true });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Your rule in every palette: drawn, and nothing in gold, yellow or amber
  // (the owner's rule: black, white and grey; what stands out glows white).
  for (const theme of ["default", "parchment", "black", "candlelight", "monastery"]) {
    const { ctx, page, errors } = await open({
      width: 390,
      height: 844,
      phone: true,
      set: { "purify.reader.theme": theme, "purify.prayers.mine": JSON.stringify({ v: 1, morning: [{ kind: "prayer", rule: "morning", prayer: "trisagion" }, { kind: "names" }], evening: [], minutes: { morning: 0, evening: 0 }, updatedAt: "" }) },
    });
    await go(page, "/prayers/personal/#morning");
    await page.waitForFunction(() => !!document.querySelector("[data-rule-icon] img[data-on]") && document.querySelectorAll("#mine-panel-morning ol > li").length === 2, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const drawn = await page.evaluate(() => {
      const warm = [];
      for (const el of document.querySelectorAll('section[aria-labelledby="mine-title"] *')) {
        if (el.tagName === "IMG") continue;
        const cs = getComputedStyle(el);
        for (const c of [cs.color, cs.backgroundColor, cs.borderTopColor]) {
          const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(c);
          if (!m || (m[4] !== undefined && Number(m[4]) < 0.2)) continue;
          const [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
          if (r > 150 && g > 110 && r - b > 70 && g - b > 40) warm.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} ${c}`);
        }
      }
      return {
        mode: document.documentElement.dataset.readingMode ?? "",
        steps: [...document.querySelectorAll("#mine-panel-morning ol > li [data-step-title]")].map((title) => title.textContent?.trim() ?? ""),
        // The chosen half is lit: its ground is not the other's.
        lit: getComputedStyle(document.querySelector('[role="tab"][aria-selected="true"]')).backgroundColor !== getComputedStyle(document.querySelector('[role="tab"][aria-selected="false"]')).backgroundColor,
        warm: [...new Set(warm)].slice(0, 4),
      };
    });
    must(
      drawn.steps.length === 2 && drawn.steps[1] === en["prayers.mine.names"] && drawn.lit && drawn.warm.length === 0,
      `Your rule in ${theme} (${drawn.mode || "default"}): its two rows, the names one of them, and the chosen half lit, nothing gold (${drawn.steps.join(", ")}${drawn.warm.length ? "; " + drawn.warm.join(" | ") : ""})`,
    );
    await page.screenshot({ path: path.join(SHOTS, `prayers-mine-${theme}-390.png`) });
    must(errors.length === 0, `${theme}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // With motion off, nothing steps back.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify.motion": "off" } });
    await go(page, "/prayers/morning/");
    await page.waitForFunction(() => document.querySelectorAll("[data-prayer-words] [data-line]").length > 5, null, { timeout: 20000 }).catch(() => {});
    await beginPrayer(page);
    await page.evaluate(() => window.__room().scrollBy(0, Math.round(innerHeight * 1.2)));
    await page.waitForTimeout(900);
    const still = await page.evaluate(() => ({
      lit: document.querySelectorAll("[data-line][data-lit]").length,
      dim: [...document.querySelectorAll("[data-line]")].filter((l) => Number(getComputedStyle(l).opacity) < 0.99).length,
    }));
    must(still.lit === 0 && still.dim === 0, `with motion off every line stays at full strength (${still.lit} lit, ${still.dim} stepped back)`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A phone in Greek: the Hour is named in Greek, its words are English for
  // now, and the page says so.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, locale: "el-GR" });
    await go(page, "/prayers/hours/third-hour/");
    await page.waitForFunction(() => !!document.querySelector("h1#prayer-title"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const greek = await page.evaluate((at) => ({
      title: document.querySelector("h1#prayer-title")?.textContent?.trim() ?? "",
      text: document.querySelector(at)?.textContent ?? "",
    }), PRAYER_HEAD);
    must(
      greek.title === el["prayers.rule.third-hour.title"] && greek.text.includes(el["prayers.reader.notInYourLanguage"]),
      `in Greek: "${greek.title}", and "${el["prayers.reader.notInYourLanguage"]}"`,
    );
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 40. Saved, the reading plans and the journal (1.7).
// The owner's notes 21 to 23 of 2026-10-16 (Homebase/boards/purify-master/r17/
// BRAINSTORM.md). Saved is one list under one row of chips, History the last;
// each row says what it is, shows a verse's words or a thing's title and where
// it is from, a highlight's colour as a small dot by its name, with no stripe
// and no tinted box; a swipe takes a row away and Undo brings it back. A
// plan's day is a session: Begin opens the chapter with the plan's bar at its
// foot, Next walks a kathisma's psalms, Done keeps the day and the plan's page
// opens on its finish (two questions to answer in a line, a saying of the
// Fathers on a day that has one, tomorrow), and an answer kept goes to the
// journal. The journal writes in a sheet as tall as what the keyboard leaves.
// lib/saved, lib/plans and lib/journal hold the rules in their tests; this
// walks the built app with no network, on the narrow Android width and an
// iPhone's.
//
// A headless browser has no keyboard, so one is stood in: a field taking the
// focus takes 300px off window.visualViewport and says so, as a phone's does
// (lib/ui/viewport.ts).
//
// The walk's phone is the shell before Capacitor names its platform, where
// Plus locks nothing unless both stores enforce it (lib/entitlements/
// entitlements.ts), so the day begins and the journal writes. A build that
// locks it there says so, and the steps that need Plus are not walked.
await section(40, async () => {
  console.log("\n40. Saved, the reading plans and the journal");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const guide = JSON.parse(fs.readFileSync(path.resolve("data/plans/guide/en.json"), "utf8"));
  const sayings = JSON.parse(fs.readFileSync(path.resolve("data/plans/sayings.json"), "utf8"));
  const fill = (s, vars) => Object.entries(vars).reduce((out, [k, v]) => out.replaceAll(`{${k}}`, String(v)), s);
  const flat = (s) => s.replace(/\s+/g, " ").trim();
  for (const p of ["/saved/", "/journal/", "/plans/", "/plans/psalter/", "/plans/gospels/", "/plans/john/", "/plans/proverbs/", "/plans/nativity/"]) must(inBundle(OUT, p), `${p} is in the bundle`);

  const KEYBOARD = 300;
  const standInKeyboard = (kb) => {
    const target = new EventTarget();
    let up = 0;
    const vv = {
      get width() { return innerWidth; },
      get height() { return innerHeight - up; },
      offsetTop: 0,
      offsetLeft: 0,
      get pageTop() { return scrollY; },
      get pageLeft() { return scrollX; },
      scale: 1,
      onresize: null,
      onscroll: null,
      addEventListener: (...a) => target.addEventListener(...a),
      removeEventListener: (...a) => target.removeEventListener(...a),
      dispatchEvent: (e) => target.dispatchEvent(e),
    };
    try {
      Object.defineProperty(window, "visualViewport", { configurable: true, get: () => vv });
      window.__standInKeyboard = true;
    } catch {
      /* the check below says so */
    }
    const set = (px) => {
      if (up === px) return;
      up = px;
      target.dispatchEvent(new Event("resize"));
    };
    const typing = (el) => el instanceof HTMLElement && el.matches("textarea, input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])");
    document.addEventListener("focusin", (e) => set(typing(e.target) ? kb : 0), true);
    document.addEventListener("focusout", () => set(0), true);
  };

  // What none of these pages may have: a second bar or name, a character set
  // as an icon, a box past the phone's edge.
  const GLYPHS = [0x2190, 0x2192, 0x2713, 0x25cb, 0x2726, 0x2605, 0x2606, 0x25be, 0x2014].map((c) => String.fromCharCode(c));
  const clean = async (where, page) => {
    const s = await page.evaluate((glyphs) => {
      const text = (document.querySelector("[data-route-content]") ?? document.body).innerText ?? "";
      return {
        bars: document.querySelectorAll("[data-mobile-topbar]").length,
        backBar: !!document.querySelector("div.topbar-safe:not([data-mobile-topbar]) > button[aria-label]"),
        h1s: document.querySelectorAll("h1").length,
        glyphs: glyphs.filter((g) => text.includes(g)),
      };
    }, GLYPHS);
    const out = await page.evaluate(sticksOut);
    must(s.bars === 1 && !s.backBar && s.h1s === 1, `${where}: one bar, the page's own, and one heading (${s.bars} bar${s.bars === 1 ? "" : "s"}${s.backBar ? " and the back bar" : ""}, ${s.h1s} h1)`);
    must(s.glyphs.length === 0, `${where}: no character set as an icon${s.glyphs.length ? ": " + s.glyphs.join(" ") : ""}`);
    must(out.length === 0, `${where}: nothing wider than the phone${out.length ? ": " + out.join(" | ") : ""}`);
  };

  // A finger across a row toward the start of the line, quickly: real touch
  // events, so touch-action and the row's own handlers both see it. The
  // finger comes to rest before it lifts. Lifted while still moving, the
  // walk's Chromium swallows the next tap whole (a touchstart and a touchend,
  // no click) after a sideways swipe on anything with touch-action: pan-y,
  // on a blank page with none of the app's code as well (2026-10-17), and
  // the Undo that followed did nothing. Whether a phone's WebView does the
  // same is not yet checked. A row past 40 percent of its width goes either
  // way (components/ui/SwipeRow.tsx).
  const swipeAway = async (cdp, page, selector) => {
    await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: "center" }), selector);
    await page.waitForTimeout(500);
    const at = await page.evaluate((sel) => {
      const r = document.querySelector(sel)?.getBoundingClientRect();
      return r ? { x: Math.round(innerWidth - 60), y: Math.round(r.top + r.height / 2) } : null;
    }, selector);
    if (!at) return false;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: at.x, y: at.y }] });
    for (let i = 1; i <= 8; i++) {
      await page.waitForTimeout(20);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: at.x - i * 30, y: at.y }] });
    }
    await page.waitForTimeout(150);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: at.x - 240, y: at.y }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(900);
    return true;
  };

  const savedRows = (page) =>
    page.evaluate(() => {
      const clear = (c) => c === "rgba(0, 0, 0, 0)" || c === "transparent";
      const ground = (n) => {
        for (let p = n.parentElement; p; p = p.parentElement) {
          const c = getComputedStyle(p).backgroundColor;
          if (!clear(c)) return c;
        }
        return getComputedStyle(document.documentElement).backgroundColor;
      };
      return [...document.querySelectorAll("[data-saved-row]")].map((a) => {
        const li = a.closest("li");
        const slide = a.parentElement?.parentElement ?? a;
        const dot = a.querySelector("[data-saved-dot]");
        const sides = [li, slide, a].filter(Boolean).flatMap((n) => {
          const s = getComputedStyle(n);
          return [parseFloat(s.borderLeftWidth) || 0, parseFloat(s.borderRightWidth) || 0];
        });
        return {
          href: a.getAttribute("href") ?? "",
          text: a.innerText.replace(/\s+/g, " ").trim(),
          dot: dot ? { color: dot.getAttribute("data-saved-dot"), paint: getComputedStyle(dot).backgroundColor, size: Math.round(dot.getBoundingClientRect().width) } : null,
          stripe: Math.max(0, ...sides),
          plain: clear(getComputedStyle(a).backgroundColor) && getComputedStyle(slide).backgroundColor === ground(li ?? a),
        };
      });
    });
  const chipsOn = (page) =>
    page.evaluate((label) => [...document.querySelectorAll(`[aria-label="${label}"] button`)].map((b) => ({ text: (b.textContent ?? "").trim(), on: b.getAttribute("aria-pressed") === "true" })), en["saved.filtersLabel"]);
  const footOf = (page, selector) =>
    page.evaluate((sel) => {
      const el = [...document.querySelectorAll(sel)].find((x) => x.getBoundingClientRect().width > 0);
      const r = el?.getBoundingClientRect();
      const tabs = document.querySelector("[data-tab-label]")?.closest("nav")?.getBoundingClientRect();
      return r ? { bottom: Math.round(r.bottom), right: Math.round(r.right), height: Math.round(r.height), tabs: tabs ? Math.round(tabs.top) : null, vw: innerWidth, text: (el.textContent ?? "").replace(/\s+/g, " ").trim() } : null;
    }, selector);

  const JOHN_3_16 = "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.";
  for (const size of [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    const w = size.width;
    const now = Date.now();
    const iso = (ms) => new Date(ms).toISOString();
    const set = {
      "purify:bookmarks": JSON.stringify([
        { id: "walk-john-3-16", addedAt: now - 60_000, label: "John 3:16", kind: "bible-verse", book: "john", bookName: "John", chapter: 3, verse: 16 },
        { id: "walk-priesthood", addedAt: now - 3_600_000, label: "On the Priesthood, Book I", kind: "writing-section", saintSlug: "john-chrysostom", saintName: "St. John Chrysostom", workSlug: "on-the-priesthood", workTitle: "On the Priesthood", sectionN: 1, sectionTitle: "Book I" },
      ]),
      "purify:bible:psalms:22:1": JSON.stringify({ highlighted: true, color: "blue", at: iso(now - 7_200_000), hlAt: iso(now - 7_200_000) }),
      // What the reader calls blue (1.7.1): names start empty, and Saved uses one once it is given.
      "purify:bible:highlight-legend": JSON.stringify({ blue: en["bible.highlight.idea.questions"] }),
      "purify:remember": JSON.stringify({ entries: {}, texts: { "john/3/16": JOHN_3_16 } }),
      "purify:reading-history": JSON.stringify([{ kind: "work", href: "/saints/john-chrysostom/on-the-priesthood", label: "On the Priesthood", at: now - 86_400_000 }]),
    };
    const { ctx, page, errors } = await open({ ...size, phone: true, set });
    await page.addInitScript(standInKeyboard, KEYBOARD);
    const cdp = await ctx.newCDPSession(page);

    // Saved: one list, its rows and chips.
    await go(page, "/saved/");
    await page.waitForFunction(() => document.querySelectorAll("[data-saved-row]").length >= 3, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    await clean(`${w}px, Saved`, page);
    const rows = await savedRows(page);
    must(rows.length === 3, `${w}px: the verse, the work and the highlight in one list (${rows.length} rows)`);
    must(rows[0]?.href.startsWith("/bible/john/3") && rows[0].text.includes("For God so loved the world"), `${w}px: newest first, a verse with its words ("${rows[0]?.text.slice(0, 60) ?? "no row"}")`);
    const lit = rows.find((r) => r.dot);
    must(
      // The blue disc of the 1.7.1 palette on the dark page (lib/bible/highlightPalette.ts).
      Boolean(lit) && lit.dot.color === "blue" && lit.dot.paint === "rgb(137, 192, 245)" && lit.dot.size <= 12 && lit.text.includes(`${en["saved.kind.highlight"]} · ${en["bible.highlight.idea.questions"]}`),
      `${w}px: a highlight's colour is a small dot by its name (${lit ? `${lit.dot.paint}, ${lit.dot.size}px, "${lit.text.slice(0, 40)}"` : "no dot"})`,
    );
    must(rows.length > 0 && rows.every((r) => r.stripe === 0 && r.plain), `${w}px: no row has a side stripe or a tinted box`);
    const chips = await chipsOn(page);
    // A starred section of a work is a writing from 1.8 (lib/saved/feed.ts):
    // Saints holds the saints themselves.
    const wantChips = ["common.all", "study.saved.verses", "saved.filter.highlights", "saved.filter.writings", "study.saved.history"].map((k) => en[k]);
    must(JSON.stringify(chips.map((c) => c.text)) === JSON.stringify(wantChips) && chips[0]?.on, `${w}px: the chips read ${chips.map((c) => c.text).join(", ") || "nothing"}, All chosen and History last`);
    await page.screenshot({ path: path.join(SHOTS, `saved-${w}.png`), fullPage: true });

    // A swipe takes the verse away; Undo brings it back.
    const swiped = await swipeAway(cdp, page, "[data-saved-row]");
    const gone = await page.evaluate(() => ({
      rows: document.querySelectorAll("[data-saved-row]").length,
      undo: document.querySelector("[data-undo-bar]")?.textContent ?? "",
      kept: JSON.parse(localStorage.getItem("purify:bookmarks") ?? "[]").map((b) => b.id),
    }));
    must(swiped && gone.rows === 2 && gone.undo.includes(en["saved.removed"]) && !gone.kept.includes("walk-john-3-16"), `${w}px: a swipe takes the verse away and offers Undo (${gone.rows} rows, "${gone.undo}")`);
    const undoAt = await footOf(page, "[data-undo-bar]");
    must(Boolean(undoAt) && (undoAt.tabs === null || undoAt.bottom <= undoAt.tabs + 1) && undoAt.right <= undoAt.vw, `${w}px: Undo stands over the tab bar, inside the screen`);
    await page.screenshot({ path: path.join(SHOTS, `saved-undo-${w}.png`) });
    await tap(page.locator("[data-undo-bar] button"));
    await page.waitForTimeout(700);
    const back = await savedRows(page);
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem("purify:bookmarks") ?? "[]").map((b) => b.id));
    must(back.length === 3 && back[0]?.href.startsWith("/bible/john/3") && kept.includes("walk-john-3-16"), `${w}px: Undo brings it back where it was (${back.length} rows)`);

    await tap(page.locator(`[aria-label="${en["saved.filtersLabel"]}"] button`, { hasText: en["saved.filter.highlights"] }));
    await page.waitForTimeout(500);
    const only = await savedRows(page);
    must(only.length === 1 && Boolean(only[0].dot), `${w}px: Highlights shows the highlighted verse alone (${only.length} row${only.length === 1 ? "" : "s"})`);
    // Under Highlights, the colours by their names, and the way to name them (1.7.1).
    const colorChips = await page.evaluate((label) => [...document.querySelectorAll(`[aria-label="${label}"] button`)].map((b) => (b.textContent ?? "").trim()), en["saved.colorFilterLabel"]);
    must(
      colorChips.includes(en["bible.highlight.idea.questions"]) && colorChips.includes(en["bible.highlightNames.open"]),
      `${w}px: under Highlights a chip by the colour's name, and Name colors (${colorChips.join(", ") || "no row"})`,
    );

    // The You tab's Verses opens Saved on its chip.
    await go(page, "/account/");
    await page.waitForTimeout(600);
    await go(page, "/saved/?kind=verses");
    await page.waitForFunction(() => document.querySelectorAll("[data-saved-row]").length > 0, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    const deep = (await chipsOn(page)).filter((c) => c.on).map((c) => c.text);
    must(deep.length === 1 && deep[0] === en["study.saved.verses"], `${w}px: /saved?kind=verses opens on Verses (${deep.join(", ") || "none chosen"})`);
    await tap(page.locator("[data-saved-row]").first());
    await page.waitForFunction(() => location.pathname.startsWith("/bible/john/3"), null, { timeout: 20000 }).catch(() => {});
    must(new URL(page.url()).pathname.startsWith("/bible/john/3"), `${w}px: a tap opens the verse in its chapter (${new URL(page.url()).pathname}${new URL(page.url()).hash})`);

    // Reading plans: the list, a plan's day, Begin, the bar, Done, the finish.
    // From 1.9 (the owner's pick for Practice, A and B) the list is Continue,
    // which a reader with none begun does not have, then every plan as a
    // picture tile; the season's plan stands apart as its own card from two
    // weeks before its season to the feast (lib/plans/season.ts), so the
    // walk's date decides whether the Nativity is a card or a tile.
    await go(page, "/plans/");
    await page.waitForFunction(() => document.querySelectorAll("[data-plans-tiles] [data-plan-tile]").length > 0, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    await clean(`${w}px, Reading plans`, page);
    const listed = await page.evaluate(() => ({
      tiles: [...document.querySelectorAll("[data-plans-tiles] [data-plan-tile]")].map((a) => `${a.getAttribute("data-plan-tile")} ${(a.getAttribute("href") ?? "").replace(/\/$/, "")}`),
      season: (document.querySelector("[data-plans-season] a")?.getAttribute("href") ?? "").replace(/\/$/, "") || null,
      continuing: Boolean(document.querySelector("[data-plans-continue]")),
    }));
    // Every plan the app has, in its order (lib/plans/plans.ts, READING_PLANS),
    // read from the source so a new plan does not leave this list behind (it
    // did: Acts, the New Testament and Holy Week came in 1.9). A season's
    // plan out of its season is a tile like the rest.
    const source = fs.readFileSync(path.resolve("lib/plans/plans.ts"), "utf8");
    const listAt = source.indexOf("export const READING_PLANS");
    const PLANS = [...source.slice(listAt, source.indexOf("\n];", listAt)).matchAll(/\bid: "([a-z0-9-]+)"/g)].map((m) => m[1]);
    const SEASONS = [...source.slice(listAt, source.indexOf("\n];", listAt)).matchAll(/\bid: "([a-z0-9-]+)", strand: "[a-z]+", season:/g)].map((m) => `/plans/${m[1]}`);
    const tilesWanted = PLANS.filter((id) => `/plans/${id}` !== listed.season).map((id) => `${id} /plans/${id}`);
    must(
      PLANS.length > 0 && !listed.continuing && (listed.season === null || SEASONS.includes(listed.season)) && JSON.stringify(listed.tiles) === JSON.stringify(tilesWanted),
      `${w}px: every plan, none begun: ${listed.season ? `the season's card (${listed.season}), then ` : ""}the tiles (${listed.tiles.map((x) => x.split(" ")[0]).join(", ")})`,
    );
    await tap(page.locator('[data-plans-tiles] [data-plan-tile="gospels"]'));
    await page.waitForFunction(() => !!document.querySelector("[data-plan-today]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    await clean(`${w}px, the Gospels plan`, page);
    const card = await page.evaluate(() => ({
      text: (document.querySelector("[data-plan-today]")?.innerText ?? "").replace(/\s+/g, " "),
      locked: !!document.querySelector("[data-plan-begin] span"),
      path: document.querySelectorAll("[data-plan-path] ol > li").length,
    }));
    must(
      card.text.includes(fill(en["plans.dayOf"], { day: 1, total: 89 })) && card.text.includes("Matthew 1") && card.text.includes(flat(guide.gospels.days[0].intro).slice(0, 40)),
      `${w}px: the day's card first: Day 1 of 89, Matthew 1, and what to watch for`,
    );
    must(card.path >= 5, `${w}px: the plan's days as a path under it (${card.path} days shown)`);
    await page.screenshot({ path: path.join(SHOTS, `plan-today-${w}.png`), fullPage: true });
    if (card.locked) {
      await tap(page.locator("[data-plan-begin]"));
      await page.waitForTimeout(900);
      must(await page.evaluate(() => !!document.querySelector("[role=dialog]")), `${w}px: this build locks Plus on the walk's phone, and Begin opens the upgrade sheet`);
      console.log("  ..  so the day's session, its finish and the journal's writing were not walked");
      await ctx.close();
      continue;
    }

    await tap(page.locator("[data-plan-begin]"));
    await page.waitForFunction(() => location.pathname.startsWith("/bible/matthew/1") && !!document.querySelector("[data-plan-bar]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(900);
    const bar = await page.evaluate(() => ({ text: (document.querySelector("[data-plan-bar]")?.innerText ?? "").replace(/\s+/g, " ").trim(), n: document.querySelectorAll("[data-plan-bar]").length }));
    const barAt = await footOf(page, "[data-plan-bar]");
    must(bar.n === 1 && bar.text.startsWith(fill(en["plans.dayOf"], { day: 1, total: 89 })) && bar.text.includes("Matthew 1"), `${w}px: Begin opens Matthew 1 with the plan's bar at its foot ("${bar.text}")`);
    must(Boolean(barAt) && (barAt.tabs === null || barAt.bottom <= barAt.tabs + 1) && barAt.right <= barAt.vw, `${w}px: the bar stands over the tab bar, inside the screen (ends at ${barAt?.bottom ?? "?"}, the tabs at ${barAt?.tabs ?? "none"})`);
    await page.screenshot({ path: path.join(SHOTS, `plan-bar-${w}.png`) });

    await tap(page.locator("[data-plan-done]"));
    await page.waitForFunction(() => location.pathname.startsWith("/plans/gospels") && !!document.querySelector("[data-plan-finish]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    await clean(`${w}px, the day's finish`, page);
    const finish = await page.evaluate(() => {
      const q = document.querySelector("[data-plan-questions]");
      return {
        title: document.querySelector("[data-plan-finish] h2")?.textContent?.trim() ?? "",
        questions: q ? [...q.querySelectorAll("label")].map((l) => (l.textContent ?? "").trim()) : [],
        fields: q ? q.querySelectorAll("input").length : 0,
        saying: (document.querySelector("[data-plan-saying]")?.innerText ?? "").replace(/\s+/g, " "),
        tomorrow: (document.querySelector("[data-plan-tomorrow]")?.innerText ?? "").replace(/\s+/g, " "),
        done: JSON.parse(localStorage.getItem("purify:plans") ?? "{}").gospels?.done ?? {},
      };
    });
    must(finish.title === fill(en["plans.finish.title"], { day: 1 }) && "0" in finish.done, `${w}px: Done keeps the day, and the plan's page opens on its finish ("${finish.title}")`);
    must(
      finish.fields === 2 && finish.questions[0] === flat(guide.gospels.days[0].q) && finish.questions[1] === flat(guide.gospels.pool[0]),
      `${w}px: two questions to answer in a line, the day's own and one of the plan's (${finish.questions.map((q) => q.slice(0, 32)).join(" | ")})`,
    );
    const say = sayings.gospels?.["1"];
    // A saying from a book the library holds is cited by that book's own
    // divisions and opens there (its `at`); one from elsewhere keeps its heading.
    const cite = say?.at?.place ?? say?.work;
    must(
      Boolean(say) && finish.saying.includes(flat(say.text).slice(0, 48)) && finish.saying.includes(say.author) && finish.saying.includes(cite),
      `${w}px: the day's saying of the Fathers, word for word and cited (${say ? `${say.author}, ${cite}` : "none in the data"})`,
    );
    must(finish.tomorrow.includes(fill(en["plans.dayOf"], { day: 2, total: 89 })) && finish.tomorrow.includes("Matthew 2"), `${w}px: and tomorrow ("${finish.tomorrow.slice(0, 70)}")`);
    await page.screenshot({ path: path.join(SHOTS, `plan-finish-${w}.png`), fullPage: true });

    const answer = "To keep still, and do what is asked.";
    await page.locator("[data-plan-questions] input").first().fill(answer);
    await tap(page.locator("[data-plan-questions] button", { hasText: en["plans.finish.keep"] }));
    await page.waitForTimeout(700);
    const answered = await page.evaluate(() => ({
      said: document.querySelector("[data-plan-finish] p[role=status]")?.textContent ?? "",
      journal: JSON.parse(localStorage.getItem("purify:journal") ?? "[]"),
    }));
    must(
      answered.said.includes(en["plans.finish.kept"]) && answered.journal.length === 1 && answered.journal[0].body === answer && answered.journal[0].kind === "question" && answered.journal[0].prompt?.key === "gospels.d1.q",
      `${w}px: an answer kept goes to the journal with its question (${answered.journal.length} entr${answered.journal.length === 1 ? "y" : "ies"})`,
    );
    await tap(page.locator("[data-plan-finish] button", { hasText: en["plans.finish.back"] }));
    await page.waitForFunction(() => !!document.querySelector("[data-plan-today]"), null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(600);
    const day2 = await page.evaluate(() => ({
      card: (document.querySelector("[data-plan-today]")?.innerText ?? "").replace(/\s+/g, " "),
      read: [...document.querySelectorAll('[data-plan-path] button[aria-pressed="true"]')].map((b) => b.getAttribute("aria-label")),
    }));
    must(
      day2.card.includes(fill(en["plans.dayOf"], { day: 2, total: 89 })) && day2.read.length === 1 && day2.read[0] === fill(en["plans.markUnread"], { day: 1 }),
      `${w}px: back on the plan, day 2 is next and day 1 is marked on the path (${day2.read.join(", ") || "none marked"})`,
    );

    // A kathisma is several psalms: Next walks them, and the way out ends it.
    await go(page, "/plans/psalter/");
    await page.waitForFunction(() => !!document.querySelector("[data-plan-begin]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    await tap(page.locator("[data-plan-begin]"));
    await page.waitForFunction(() => location.pathname.startsWith("/bible/psalms/1") && !!document.querySelector("[data-plan-bar]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(700);
    const barText = () => page.evaluate(() => (document.querySelector("[data-plan-bar]")?.innerText ?? "").replace(/\s+/g, " ").trim());
    const k1 = await barText();
    const many = Number(/· 1 of (\d+)/.exec(k1)?.[1] ?? 0);
    must(k1.startsWith(fill(en["plans.dayOf"], { day: 1, total: 20 })) && many > 1, `${w}px: the Psalter's first day is a kathisma of ${many} psalms ("${k1}")`);
    await tap(page.locator("[data-plan-bar] ~ button").last());
    await page.waitForFunction(() => location.pathname.startsWith("/bible/psalms/2"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    const k2 = await barText();
    must(new URL(page.url()).pathname.startsWith("/bible/psalms/2") && k2.includes(`· ${fill(en["readingsFlow.of"], { n: 2, total: many })}`), `${w}px: Next walks on to the second psalm ("${k2}")`);
    await tap(page.locator(`[data-plan-bar] ~ button[aria-label="${en["plans.bar.leave"]}"]`));
    await page.waitForTimeout(600);
    must(!(await page.evaluate(() => !!document.querySelector("[data-plan-bar]"))), `${w}px: and the way out takes the bar away`);

    // The journal: the kept answer, one Write button, the sheet above the keyboard.
    await go(page, "/journal/");
    await page.waitForFunction(() => document.querySelectorAll("[data-journal-entry]").length > 0, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(700);
    await clean(`${w}px, the journal`, page);
    const first = await page.evaluate(() => (document.querySelector("[data-journal-entry]")?.innerText ?? "").replace(/\s+/g, " "));
    must(first.includes(answer) && first.includes(flat(guide.gospels.days[0].q).slice(0, 30)) && first.includes(en["journal.kind.question"]), `${w}px: the answer is in the journal under its question ("${first.slice(0, 70)}")`);
    // The journal's head (update notes, N13): its name, what is in it, the date in DM Sans, the Church's day under it and
    // whom it is of beside it; then the one way to write, and what was written before on the first screen.
    const todayPage = await page.evaluate(() => {
      const s = document.querySelector("[data-journal-today]");
      const date = s?.querySelector("#journal-today");
      const leaf = document.querySelector("[data-journal-leaf] [data-journal-entry]");
      if (!s || !date || !leaf) return null;
      const plate = s.querySelector("[data-journal-plate]")?.getBoundingClientRect();
      return {
        name: s.querySelector("h1")?.textContent ?? "",
        count: s.querySelector("[data-journal-count]")?.textContent ?? "",
        date: date.textContent ?? "",
        font: getComputedStyle(date).fontFamily,
        line: s.querySelector("[data-journal-today-line]")?.textContent ?? "",
        plate: plate ? [Math.round(plate.width), Math.round(plate.height)] : null,
        buttons: [...s.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0 && !b.hasAttribute("data-journal-write-foot")).map((b) => (b.innerText ?? "").trim()),
        first: Math.round(leaf.getBoundingClientRect().top),
        vh: innerHeight,
      };
    });
    const onDay = new Date();
    must(
      Boolean(todayPage) && todayPage.name === en["journal.title"] && todayPage.count === fill(en["journalNew.entries.one"], { count: 1 }) && todayPage.date === new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(onDay) && /dm sans/i.test(todayPage.font),
      `${w}px: the journal is headed by its name, what is in it and the date in DM Sans ("${todayPage?.name}", "${todayPage?.count}", "${todayPage?.date}")`,
    );
    must(Boolean(todayPage) && todayPage.line.length > 0 && (todayPage.plate?.[0] ?? 0) >= 100, `${w}px: under it the Church's day, and beside it whom the day is of ("${todayPage?.line.slice(0, 90)}", ${todayPage?.plate?.join(" by ")})`);
    must(Boolean(todayPage) && todayPage.buttons.length === 1 && todayPage.buttons[0] === en["journal.write"], `${w}px: one Write, in the head (${todayPage?.buttons.join(", ")})`);
    must(Boolean(todayPage) && todayPage.first < todayPage.vh * 0.72, `${w}px: what was written before begins on the first screen (at ${todayPage?.first} of ${todayPage?.vh})`);
    // What there is to write about stands on the page with nothing on it yet: a reading begins a page about it, named and
    // with the way back to it.
    await tap(page.locator("[data-journal-write]:visible").first());
    await page.waitForFunction(() => location.pathname.startsWith("/journal/write") && !!document.querySelector("[data-journal-begin] li button"), null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(900);
    const begins = await page.evaluate(() => [...document.querySelectorAll("[data-journal-begin] li button")].map((b) => ({ from: b.getAttribute("data-journal-from"), text: (b.innerText ?? "").replace(/\s+/g, " ").trim(), h: Math.round(b.getBoundingClientRect().height) })));
    must(begins.length >= 2 && begins[0].from === "reading" && begins.every((r) => r.h >= 44), `${w}px: the day's readings and a question to write about, every row 44px or more (${begins.map((r) => `${r.text.slice(0, 28)} ${r.h}`).join(", ")})`);
    await tap(page.locator("[data-journal-begin] li button").first());
    await page.waitForFunction(() => !!document.querySelector("[data-journal-composer] a[href*='/bible/']"), null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(900);
    const fromReading = await page.evaluate(() => {
      const c = document.querySelector("[data-journal-composer]");
      return c ? { text: (c.innerText ?? "").replace(/\s+/g, " "), href: c.querySelector("a[href*='/bible/']")?.getAttribute("href") ?? "", begins: !!document.querySelector("[data-journal-begin]:not([hidden])") } : null;
    });
    must(
      Boolean(fromReading) && [en["bible.kindGospelLong"], en["bible.kindEpistleLong"], en["bible.kindOtLong"]].some((k) => fromReading.text.includes(k)) && /\/bible\/[a-z0-9-]+\/\d+\/?#v\d+$/.test(fromReading.href),
      `${w}px: a reading begins a page named for the reading, with the way back to it ("${fromReading?.text.slice(0, 60)}", ${fromReading?.href})`,
    );
    // Writing is a page of its own (1.9; build 97 note 2 and build 98 note 4,
    // components/journal/JournalWritePage.tsx), no longer a sheet with Close
    // and Done in its head: the way back at the head's start, ONE Done at its
    // end, and the tab bar stepped aside while it is open.
    const writingPage = () =>
      page.evaluate(() => ({
        path: location.pathname,
        back: document.querySelectorAll("[data-journal-head] [data-journal-back]").length,
        done: document.querySelectorAll("[data-journal-done]").length,
        sheets: document.querySelectorAll("[role=dialog]").length,
        tabs: [...document.querySelectorAll("[data-tab-label]")].some((t) => {
          const r = t.getBoundingClientRect();
          return r.width > 0 && r.top < innerHeight && getComputedStyle(t).visibility !== "hidden" && Number(getComputedStyle(t.closest("nav") ?? t).opacity) > 0.05;
        }),
      }));
    const head = await writingPage();
    must(
      head.path.startsWith("/journal/write") && head.back === 1 && head.done === 1 && head.sheets === 0 && !head.tabs,
      `${w}px: the page is written on a page of its own, its way back and one Done at its head, the tab bar stepped aside (${head.path}, ${head.back} back, ${head.done} Done, ${head.sheets} sheets${head.tabs ? ", the tab bar showing" : ""})`,
    );
    // Back leaves a page with nothing written on it, and the journal is as it was.
    const toJournal = () => page.waitForFunction(() => /^\/journal\/?$/.test(location.pathname) && !document.querySelector("[data-journal-composer]"), null, { timeout: 10000 }).catch(() => {});
    const toWriting = () => page.waitForFunction(() => location.pathname.startsWith("/journal/write") && !!document.querySelector("[data-journal-composer] [data-page-text] textarea"), null, { timeout: 10000 }).catch(() => {});
    await tap(page.locator("[data-journal-back]"));
    await toJournal();
    await page.waitForTimeout(700);
    const pill = await footOf(page, "[data-journal-write]");
    must(Boolean(pill) && pill.height >= 44 && pill.text === en["journal.write"], `${w}px: Write is a full button (${pill ? `"${pill.text}", ${pill.height}px` : "none"})`);
    must(await page.evaluate(() => window.__standInKeyboard === true && window.visualViewport.height === innerHeight), `${w}px: the stand-in keyboard is in place, and down`);
    const write = page.locator("[data-journal-write]:visible").first();
    const words = page.locator("[data-journal-composer] [data-page-text] textarea").first();
    await tap(write);
    await toWriting();
    await page.waitForTimeout(900);
    // The words are a field with no box; a tap on them brings the keyboard.
    await tap(words);
    await page.waitForTimeout(700);
    const sheet = await page.evaluate(() => {
      const area = document.querySelector("[data-journal-composer] [data-page-text] textarea");
      const done = document.querySelector("[data-journal-done]");
      if (!area || !done) return null;
      const d = done.getBoundingClientRect();
      return {
        visible: Math.round(window.visualViewport.height),
        inner: innerHeight,
        flag: document.documentElement.getAttribute("data-keyboard") === "up",
        doneTop: Math.round(d.top),
        done: Math.round(d.bottom),
        area: Math.round(area.getBoundingClientRect().top),
        focused: document.activeElement === area,
      };
    });
    must(Boolean(sheet) && sheet.focused, `${w}px: Write opens the writing page, and a tap on the words is ready to write`);
    must(
      Boolean(sheet) && sheet.flag && sheet.visible <= sheet.inner - KEYBOARD + 1 && sheet.doneTop >= 0 && sheet.done <= sheet.visible && sheet.area < sheet.visible - 40,
      `${w}px: with the keyboard up, Done and the line being written stay above it (Done ${sheet ? `${sheet.doneTop}..${sheet.done}` : "none"}, the words from ${sheet?.area ?? "?"}, the keyboard from ${sheet?.visible ?? "?"}${sheet && !sheet.flag ? ", no keyboard flag" : ""})`,
    );
    await page.screenshot({ path: path.join(SHOTS, `journal-writing-${w}.png`) });
    await page.keyboard.type("Lord, have mercy on the day just read.");
    await page.waitForTimeout(300);
    await tap(page.locator("[data-journal-done]"));
    await toJournal();
    await page.waitForTimeout(900);
    const wrote = await page.evaluate(() => ({
      open: !!document.querySelector("[data-journal-composer]"),
      entries: [...document.querySelectorAll("[data-journal-entry]")].map((e) => (e.innerText ?? "").replace(/\s+/g, " ")),
    }));
    must(!wrote.open && wrote.entries.length === 2 && wrote.entries.some((t) => t.includes("Lord, have mercy on the day just read.")), `${w}px: Done keeps the entry in the list (${wrote.entries.length} entries)`);

    // Back keeps what was written as the page that waits, and Write goes on with it.
    await tap(write);
    await toWriting();
    await page.waitForTimeout(900);
    await tap(words);
    await page.waitForTimeout(300);
    await page.keyboard.type("Half a thought");
    await tap(page.locator("[data-journal-back]"));
    await toJournal();
    await page.waitForTimeout(900);
    const draft = await page.evaluate(() => ({ open: !!document.querySelector("[data-journal-composer]"), text: localStorage.getItem("purify:journal.draft") ?? "" }));
    const again = await footOf(page, "[data-journal-write]");
    must(!draft.open && draft.text.includes("Half a thought") && again?.text === en["journal.continueWriting"], `${w}px: Back keeps what was written, and the button goes on with it ("${again?.text ?? "none"}")`);

    // A swipe takes an entry away; Undo stands at the foot, where the round pen gives way to it, and brings it back.
    const before = await page.evaluate(() => document.querySelectorAll("[data-journal-entry]").length);
    const swipedEntry = await swipeAway(cdp, page, "[data-journal-entry]");
    const mid = await page.evaluate(() => ({
      n: document.querySelectorAll("[data-journal-entry]").length,
      undo: document.querySelector("[data-undo-bar]")?.textContent ?? "",
      pen: !!document.querySelector("[data-journal-write-foot][data-shown]"),
    }));
    must(swipedEntry && mid.n === before - 1 && mid.undo.includes(en["journal.deleted"]) && !mid.pen, `${w}px: a swipe takes an entry away, and Undo stands at the foot with no pen beside it (${mid.n} of ${before})`);
    await tap(page.locator("[data-undo-bar] button"));
    await page.waitForTimeout(700);
    must((await page.evaluate(() => document.querySelectorAll("[data-journal-entry]").length)) === before, `${w}px: Undo brings the entry back`);

    // A past day is headed as a diary's page is: its weekday in DM Sans, then its
    // date, its feast or saints, and its fast when it keeps one.
    const past = new Date(onDay.getFullYear(), onDay.getMonth(), onDay.getDate() - 2, 10);
    await page.evaluate((iso) => {
      const all = JSON.parse(localStorage.getItem("purify:journal") ?? "[]");
      all.push({ id: "00000000-0000-4000-8000-000000000040", kind: "reflection", body: "Written two days before.", createdAt: iso, updatedAt: iso });
      localStorage.setItem("purify:journal", JSON.stringify(all));
    }, past.toISOString());
    await page.reload();
    await page.waitForFunction(() => document.querySelectorAll("[data-journal-day]").length >= 2, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    const pastDay = await page.evaluate(() => {
      const heads = [...document.querySelectorAll("[data-journal-day]")];
      const last = heads[heads.length - 1];
      const next = last?.nextElementSibling;
      return last ? { head: last.textContent ?? "", font: getComputedStyle(last).fontFamily, line: next?.matches("[data-journal-day-line]") ? (next.textContent ?? "") : "" } : null;
    });
    must(
      Boolean(pastDay) && pastDay.head === new Intl.DateTimeFormat("en", { weekday: "long" }).format(past) && /dm sans/i.test(pastDay.font) && pastDay.line.startsWith(new Intl.DateTimeFormat("en", { month: "long", day: "numeric" }).format(past)) && pastDay.line.includes(" · "),
      `${w}px: a past day is headed by its weekday in DM Sans, then its date and its Church's day ("${pastDay?.head}", "${pastDay?.line.slice(0, 90)}")`,
    );
    // A page (1.9, docs/1.9-build/JOURNAL.md): a title, a verse card found
    // with Verse, Plus's checklist from More, kept as text and opened again as
    // it was. The tools are rows of the page's one sheet, opened by the round
    // + at the foot (build 98 note 4, components/journal/WriteSheet.tsx). The
    // walk's shell locks no Plus, so More adds its blocks here.
    const sheetRow = (within, name) => page.locator(`${within} li > button`).filter({ has: page.getByText(name, { exact: true }) }).first();
    await tap(page.locator("[data-journal-write]:visible").first());
    await page.waitForFunction(() => !!document.querySelector("[data-journal-composer] [data-journal-title]"), null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(700);
    await page.locator("[data-journal-title]").fill("A page of the walk");
    await tap(page.locator("[data-journal-add]"));
    await page.waitForTimeout(700);
    await tap(sheetRow("[data-page-toolbar]", en["journal.page.addVerse"]));
    await page.waitForTimeout(500);
    await tap(page.locator("[data-page-verse-finder] input").first());
    await page.keyboard.type("John 3:16");
    await page.waitForTimeout(500);
    await tap(page.locator("[data-page-verse-finder] li button").first());
    await page.waitForTimeout(700);
    await tap(page.locator("[data-journal-add]"));
    await page.waitForTimeout(700);
    await tap(sheetRow("[data-page-toolbar]", en["journal.page.more"]));
    await page.waitForTimeout(500);
    await tap(sheetRow("[data-page-more]", en["journal.page.checklist"]));
    await page.waitForTimeout(700);
    await page.keyboard.type("First line");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Second line");
    await page.waitForTimeout(300);
    const written = await page.evaluate(() => JSON.parse(localStorage.getItem("purify:journal.draft") ?? "{}").body ?? "");
    must(
      // The kept draft's words first ("Half a thought", from Back above), then
      // the card where the caret was, after them.
      written.startsWith("# A page of the walk") && /Half a thought[\s\S]*\[\[verse john 3:16\]\]/.test(written) && written.includes("- [ ] First line\n- [ ] Second line"),
      `${w}px: a page is kept as text, its title, its verse card and its checklist, every letter on its line ("${written.replace(/\n/g, " | ").slice(0, 110)}")`,
    );
    await tap(page.locator("[data-journal-done]"));
    await toJournal();
    await page.waitForTimeout(900);
    const titled = await page.evaluate(() => [...document.querySelectorAll("[data-journal-entry-title]")].map((e) => e.textContent ?? ""));
    must(titled.includes("A page of the walk"), `${w}px: the list shows the page by its title (${titled.join(", ")})`);
    await tap(page.locator("[data-journal-entry]", { hasText: "A page of the walk" }).first());
    await page.waitForFunction(() => !!document.querySelector("[data-journal-composer] [data-journal-title]"), null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(900);
    const reopened = await page.evaluate(() => ({
      title: document.querySelector("[data-journal-title]")?.value ?? "",
      card: document.querySelector("[data-page-verse] figcaption")?.textContent ?? "",
      lines: [...document.querySelectorAll("[data-page-check] input")].map((i) => i.value),
    }));
    must(
      reopened.title === "A page of the walk" && reopened.card === "John 3:16" && reopened.lines.join("|") === "First line|Second line",
      `${w}px: the page opens again as it was (${reopened.title}, ${reopened.card}, ${reopened.lines.join("|")})`,
    );
    await tap(page.locator("[data-journal-back]"));
    await toJournal();
    await page.waitForTimeout(600);

    await page.screenshot({ path: path.join(SHOTS, `journal-${w}.png`), fullPage: true });
    must(errors.length === 0, `${w}px: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 41. The reading room, a Netflix for books (1.7).
// The owner's note 18 of 2026-10-16: a cover for every work, rows to swipe by
// theme and by tradition, keywords and tags, and a book's page with its
// cover, its facts, its chapters, Start reading and More like this.
// lib/reading/__tests__ hold the data and the source; this is how the built
// app draws it. The walk has no network, so the covers the apps ask of the
// website cannot load: each must fall back to its plate, never a broken
// picture, and the icons the app carries must draw.
await section(41, async () => {
  console.log("\n41. The reading room");
  const CARRIED = JSON.parse(fs.readFileSync(path.resolve("lib/media/carriedCovers.json"), "utf8")).covers;
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const GLYPHS = [0x2190, 0x2192, 0x203a, 0x2039, 0x2713, 0x2726, 0x2605, 0x2014].map((c) => String.fromCharCode(c));
  const PASSIONS = ["gluttony", "lust", "avarice", "anger", "sorrow", "acedia", "vainglory", "pride"].map((id) => en[`reading.theme.${id}`]);
  for (const p of ["/reading/", "/saints/john-cassian/institutes/", "/saints/athanasius-the-great/on-the-incarnation/"]) must(inBundle(OUT, p), `${p} is in the bundle`);

  for (const size of [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    const { ctx, page, errors } = await open({ ...size, phone: true });
    await go(page, "/reading/");
    await page.waitForFunction(() => !!document.querySelector("[data-reading-row='passions'] li"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForFunction(() => document.querySelector("[data-featured]")?.getAttribute("data-featured") !== "pending", null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1500);
    // Every picture on the page asked for: a cover loads as it nears the screen.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 80));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1500);
    const room = await page.evaluate(({ glyphs, carried }) => {
      const rows = [...document.querySelectorAll("[data-reading-row]")].map((r) => r.getAttribute("data-reading-row"));
      const passions = [...document.querySelectorAll("[data-reading-row='passions'] li")].map((li) => li.querySelector("[data-tile-label]")?.textContent?.trim() ?? "");
      const tiles = document.querySelectorAll("[data-reading-row] li").length;
      const imgs = [...document.querySelectorAll("[data-reading-row] img, [data-featured] img")];
      const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.getClientRects().length > 0).map((i) => i.getAttribute("src"));
      const pictures = imgs.map((i) => i.getAttribute("src") ?? "").filter((src) => !src.startsWith("/saints/icons/"));
      // The covers the apps carry (lib/media/carried.ts): drawn from the bundle, so with no network they load.
      // From 2.1 as their AVIF alone: the <img> names the website's JPEG and the <picture> draws the bundle's AVIF.
      const pathOf = (s) => (/^https?:/.test(s) ? new URL(s).pathname : s);
      const carriedShown = imgs.filter((i) => carried.includes(pathOf(i.getAttribute("src") ?? "")));
      const text = (document.querySelector("[data-route-content]") ?? document.body).innerText;
      return {
        rows,
        passions,
        tiles,
        broken,
        pictures,
        carriedShown: carriedShown.length,
        carriedUnloaded: carriedShown.filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.getAttribute("src")),
        carriedElsewhere: carriedShown.filter((i) => !(i.currentSrc.startsWith(location.origin + "/") && i.currentSrc.endsWith(".avif"))).map((i) => i.currentSrc),
        featured: document.querySelector("[data-featured]")?.getAttribute("data-featured") ?? null,
        // The page's own h1 names it: the tab's bar, or the one top bar (2.0) over a page that names itself.
        h1: (document.querySelector("[data-tab-topbar] h1") ?? [...document.querySelectorAll("h1")].find((h) => h.getClientRects().length > 0))?.textContent?.trim() ?? null,
        glyphs: glyphs.filter((g) => text.includes(g)),
      };
    }, { glyphs: GLYPHS, carried: CARRIED });
    must(["begin", "passions", "virtues", "life", "tradition-greek", "tradition-latin", "tradition-desert", "short"].every((r) => room.rows.includes(r)), `${size.width}px: the rows are drawn (${room.rows.join(", ")})`);
    must(room.passions.join("|") === PASSIONS.join("|"), `${size.width}px: the passions row is the eight, in Cassian's order (${room.passions.join(", ")})`);
    must(room.tiles >= 60, `${size.width}px: covers to swipe (${room.tiles} on the rows)`);
    must(Boolean(room.featured) && room.featured !== "pending", `${size.width}px: a book stands at the top for the day (${room.featured})`);
    must(room.broken.length === 0, `${size.width}px: no broken picture with no network: a cover the website holds falls back to its plate${room.broken.length ? ": " + room.broken.slice(0, 3).join(", ") : ""}`);
    // A settled picture is an icon the app carries, or a cover the website
    // serves from its covers (public/covers): a saint's own (authors/) and,
    // from 1.9's build 89 note 3, a council's icon on its books (councils/)
    // and a How you feel door's saint (feelings/), which a borrowed cover
    // shares. The website is the build's SITE_URL (lib/site.ts): purifyapp.net
    // where the build is given it, as the store builds are, and Render's own
    // name for the same site where it is not, as in a build made here. From
    // build 90 note 5 the pictures the website cannot serve yet are carried
    // (lib/media/carried.ts): their address is the bundle's own, the file is in
    // the export itself, and one asked of the website is not settled.
    const settled = (src) => {
      // A carried cover (2.1): its JPEG the website's, its AVIF in the export, drawn from there.
      const own = /^https?:/.test(src) ? new URL(src).pathname : src;
      if (CARRIED.includes(own)) return fs.existsSync(path.join(OUT, own.slice(1).replace(/\.jpg$/, ".avif"))) && fs.existsSync(path.resolve("public", own.slice(1)));
      const file = /^https:\/\/purifyapp\.(?:net|onrender\.com)\/(covers\/(?:authors|councils|feelings)\/[a-z0-9-]+\.v\d+\.jpg)$/.exec(src)?.[1];
      return Boolean(file) && !CARRIED.includes(`/${file}`) && fs.existsSync(path.resolve("public", file));
    };
    const foreign = room.pictures.filter((src) => !settled(src));
    must(foreign.length === 0, `${size.width}px: every picture is a settled one${foreign.length ? ": " + foreign.slice(0, 3).join(", ") : ""}`);
    must(room.carriedShown > 0 && room.carriedUnloaded.length === 0, `${size.width}px: the covers the apps carry load from the bundle with no network (${room.carriedShown} drawn${room.carriedUnloaded.length ? "; not loaded: " + room.carriedUnloaded.slice(0, 3).join(", ") : ""})`);
    must(room.carriedElsewhere.length === 0, `${size.width}px: each is drawn from the bundle's own AVIF${room.carriedElsewhere.length ? ": " + room.carriedElsewhere.slice(0, 3).join(", ") : ""}`);
    must(room.h1 === en["nav.reading"] && room.glyphs.length === 0, `${size.width}px: the page names the room, and no character is set as an icon${room.glyphs.length ? ": " + room.glyphs.join(" ") : ""}`);
    await page.screenshot({ path: path.join(SHOTS, `reading-room-${size.width}.png`) });
    await page.screenshot({ path: path.join(SHOTS, `reading-room-${size.width}-full.png`), fullPage: true });

    if (size.width === 390) {
      // The search: words narrow the grid, a filter's sheet narrows it again,
      // and a result opens the work at the part its theme names.
      await tap(page.locator("form[role=search] input"));
      await page.keyboard.type("Cassian");
      await page.waitForTimeout(900);
      const typed = await page.evaluate(() => ({ results: document.querySelectorAll("[data-reading-search] ul li a").length, q: new URL(location.href).searchParams.get("q") }));
      must(typed.results >= 2 && typed.results <= 8 && typed.q === "Cassian", `a search narrows the grid and is kept in the address (${typed.results} works, q=${typed.q})`);
      await tap(page.locator("[data-reading-search] button[aria-haspopup=dialog]", { hasText: en["reading.filter.theme"] }).first());
      await page.waitForTimeout(900);
      const sheet = await page.evaluate((title) => !![...document.querySelectorAll("[role=dialog]")].find((d) => d.getAttribute("aria-label") === title), en["reading.filter.theme"]);
      must(sheet, "the theme chip opens the shared sheet");
      await tap(page.locator("[role=dialog] button", { hasText: en["reading.theme.anger"] }).first());
      await page.waitForTimeout(900);
      const filtered = await page.evaluate(() => ({
        hrefs: [...document.querySelectorAll("[data-reading-search] ul li a")].map((a) => a.getAttribute("href")),
        theme: new URL(location.href).searchParams.get("theme"),
      }));
      must(filtered.theme === "anger" && filtered.hrefs.map(bare).includes("/saints/john-cassian/institutes#s157"), `a theme narrows it again, each work opening at its part (${filtered.hrefs.join(", ")})`);
      await tap(page.locator(`[data-reading-search] ${linkTo("/saints/john-cassian/institutes#s157")}`).first());
      await page.waitForTimeout(2500);
      const landed = await page.evaluate(() => ({ path: location.pathname, hash: location.hash, title: document.querySelector("[data-work-head] h1")?.textContent?.replace(/\s+/g, " ").trim() ?? null }));
      const book8 = en["reading.part.book"].replace("{n}", "8");
      must(landed.path === "/saints/john-cassian/institutes/" && landed.hash === "#s157" && String(landed.title).startsWith(book8), `the result opens Cassian's Institutes at Book 8, on its own page (${landed.path}${landed.hash}, "${landed.title}")`);
      await page.goBack();
      await page.waitForTimeout(1800);
      const back = await page.evaluate(() => ({ search: !!document.querySelector("[data-reading-search]"), theme: new URL(location.href).searchParams.get("theme") }));
      must(back.search && back.theme === "anger", `Back comes home to the same search (${back.search ? "open" : "closed"}, theme=${back.theme})`);
    }
    must(errors.length === 0, `${size.width}px: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A book's page: since 1.8's round 6 (r3-29 A) the work opens on its words,
  // as the Bible does, and the book's page is About this book, from •••: the
  // cover and its facts, the theme chips to the room, and more like it.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/saints/athanasius-the-great/on-the-incarnation/");
    await page.waitForFunction(() => !!document.querySelector("[data-work-head] h1"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    await tap(page.locator(`[data-plates] button[aria-label="${en["bible.moreActions"]}"]`));
    await page.waitForTimeout(700);
    await tap(page.locator("[role=dialog] button", { hasText: en["bible.aboutThisBook"] }).first());
    await page.waitForFunction(() => !!document.querySelector("[data-about-sheet] [data-book-header]"), null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(1800);
    const book = await page.evaluate(() => {
      const head = document.querySelector("[data-about-sheet] [data-book-header]");
      return {
        h1s: document.querySelectorAll("h1").length,
        title: head?.querySelector("h2")?.textContent?.trim() ?? null,
        byline: head?.querySelector("[data-byline]")?.textContent?.trim() ?? null,
        chips: head ? [...head.querySelectorAll("a:is([href^='/reading?theme='], [href^='/reading/?theme='])")].map((a) => a.getAttribute("href")) : [],
        start: head ? [...head.querySelectorAll("a")].map((a) => a.textContent?.trim()) : [],
        cover: !!head?.querySelector("[data-cover]"),
        like: document.querySelectorAll("[data-more-like-this] li").length,
        text: document.body.innerText.length,
      };
    });
    must(book.h1s === 1 && book.title === "On the Incarnation" && book.cover, `About this book: its cover and its title, under the page's one heading (${book.h1s} h1, "${book.title}")`);
    must(book.byline === "By St. Athanasius the Great", `it is by St Athanasius, as the text is his ("${book.byline}")`);
    must(book.chips.map(bare).includes("/reading?theme=pascha") && book.start.includes(en["reading.work.start"]), `its themes lead to the room, and Start reading is there (${book.chips.join(", ")})`);
    must(book.like >= 4 && book.text > 1500, `More like this follows (${book.like} works; ${book.text} characters on the page)`);
    await page.screenshot({ path: path.join(SHOTS, "book-page-390.png") });
    await tap(page.locator(`[data-book-header] ${linkTo("/reading?theme=pascha")}`));
    await page.waitForTimeout(2500);
    const room = await page.evaluate(() => ({
      path: location.pathname,
      theme: new URL(location.href).searchParams.get("theme"),
      results: document.querySelectorAll("[data-reading-search] ul li").length,
    }));
    must(room.path === "/reading/" && room.theme === "pascha" && room.results >= 3, `a theme on a book's page lands on the room, filtered (${room.path}?theme=${room.theme}, ${room.results} works)`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A tablet: the same room, wider covers, the day's book beside its words.
  {
    const { ctx, page } = await open({ width: 820, height: 1180, phone: true });
    await go(page, "/reading/");
    await page.waitForFunction(() => document.querySelector("[data-featured]")?.getAttribute("data-featured") !== "pending", null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const wide = await page.evaluate(() => {
      const hero = document.querySelector("[data-featured]");
      const cover = hero?.querySelector("a")?.getBoundingClientRect();
      const title = hero?.querySelector("h2")?.getBoundingClientRect();
      const tile = document.querySelector("[data-reading-row] li")?.getBoundingClientRect();
      return { side: Boolean(cover && title && title.left > cover.right), tile: tile ? Math.round(tile.width) : 0 };
    });
    const out = await page.evaluate(sticksOut);
    must(wide.side && wide.tile >= 140 && out.length === 0, `820px: the day's book stands beside its words, covers ${wide.tile}px wide, nothing past the edge${out.length ? ": " + out.join(" | ") : ""}`);
    await page.screenshot({ path: path.join(SHOTS, "reading-room-820.png") });
    await ctx.close();
  }
});
// ---- 42. Orthodox History (1.7; its front and its ages drawn anew in 2.2, N16).
// "i want structure, simplicity, and better formatting and flow": the one long
// timeline is eleven ages now, each a picture on the front and a page of its
// own, and each event's page in four parts with its picture at the top, as
// since 1.7. The pictures are the website's (lib/history/media.ts): this walk
// has no network, so it is also the app with no signal, where every frame must
// hold its picture's own colours and an event's page show no broken picture.
// lib/history/__tests__/calmHistory.test.ts and ages.test.ts read the source;
// this is how the built app draws it.
await section(42, async () => {
  console.log("\n42. Orthodox History");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  // But the seven Ecumenical Councils' pictures, as AVIF (the arbiter's word
  // of 2026-11-11: the councils index is a front door, photos offline too;
  // lib/media/carried.ts). Section 75 walks them.
  {
    const carried = JSON.parse(fs.readFileSync(path.resolve("lib/media/carriedCovers.json"), "utf8")).historyAvif.map((p) => path.basename(p)).sort();
    const media = path.join(OUT, "history", "media");
    // A build for his own phone brings besides what the website does not have yet, each named in its own code (section 35).
    const along = (besidesTheList() ?? []).filter((f) => f.startsWith("/history/media/")).map((f) => f.slice("/history/media/".length));
    const shipped = fs.existsSync(media) ? fs.readdirSync(media, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(media, f)).isFile()).sort() : [];
    const more = shipped.filter((f) => !carried.includes(f) && !along.includes(f));
    must(more.length === 0 && carried.every((f) => shipped.includes(f)), `no History picture ships inside the app but the seven councils' AVIFs${along.length ? ` and the ${along.length} a test build brings because the website has none yet` : ""}: the rest stay on the website (${shipped.length} in out/history/media${more.length ? ", " + more.slice(0, 3).join(", ") + " not carried" : ""})`);
  }

  // Eleven ages in the order of time, then today (2.2, N16). An age of one event opens the event itself.
  const AGES = ["apostolic", "persecution", "imperial-conciliar", "christological", "iconoclasm", "byzantine-expansion", "estrangement", "late-byzantine", "ottoman", "", "modern"];
  const DOORS = [...AGES.map((age) => (age ? `/history/ages/${age}` : "/history/alaska-mission")), "/start/first-liturgy"];
  const onlyOne = () => ({
    bars: document.querySelectorAll("[data-mobile-topbar]").length,
    backBar: !!document.querySelector("div.topbar-safe:not([data-mobile-topbar]) > button[aria-label]"),
    h1s: document.querySelectorAll("h1").length,
    // A picture's frame holds its picture or that picture a few pixels wide, never nothing.
    empty: [...document.querySelectorAll(".history-plate")].filter((p) => !/url\(/.test(getComputedStyle(p).backgroundImage)).length,
    plates: document.querySelectorAll(".history-plate").length,
  });
  for (const size of [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    const { ctx, page, errors } = await open({ ...size, phone: true });
    await go(page, "/history/");
    await page.waitForFunction(() => document.querySelectorAll(".history-ages > li").length > 0, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const one = await page.evaluate(onlyOne);
    const front = await page.evaluate(() => {
      const ages = [...document.querySelectorAll(".history-ages > li")];
      const box = (el) => el.getBoundingClientRect();
      return {
        doors: ages.map((li) => li.querySelector("a")?.getAttribute("href") ?? ""),
        ends: [ages[0], ages.at(-1)].map((li) => Math.round(box(li).width)),
        between: ages.slice(1, -1).map((li) => Math.round(box(li).width)),
        list: Math.round(box(document.querySelector(".history-ages")).width),
        starts: Math.round(box(ages[0]).top),
        asks: document.querySelectorAll("[data-route-content] :is(input, select, .ui-chip, .ui-choice)").length,
      };
    });
    must(one.bars === 1 && !one.backBar && one.h1s === 1, `${size.width}px: one bar, the page's own, and one heading (${one.bars} bar${one.bars === 1 ? "" : "s"}${one.backBar ? ", and the back bar" : ""}, ${one.h1s} h1)`);
    must(JSON.stringify(front.doors.map(bare)) === JSON.stringify(DOORS), `${size.width}px: eleven ages in the order of time, then today (${front.doors.length} doors${front.doors.map(bare).filter((d, i) => d !== DOORS[i]).slice(0, 2).map((d) => `, not ${d}`).join("")})`);
    must(front.ends.every((w) => w === front.list) && front.between.every((w) => w < front.list / 2), `${size.width}px: the beginning and today as wide as the page, the ages between them two to a row (${front.ends.join(", ")} of ${front.list}; ${Math.max(...front.between)})`);
    must(front.starts < size.height * 0.45 && front.asks === 0, `${size.width}px: the history begins on the first screen, with nothing to choose before it (from ${front.starts}px of ${size.height}; ${front.asks} filters)`);
    must(one.plates === 12 && one.empty === 0, `${size.width}px: with no signal every age still shows its picture, its own colours (${one.plates} pictures, ${one.empty} empty)`);
    const out = await page.evaluate(sticksOut);
    must(out.length === 0, `${size.width}px: nothing past the screen's edge${out.length ? ": " + out.join(" | ") : ""}`);
    await page.screenshot({ path: path.join(SHOTS, `history-top-${size.width}.png`) });

    // An age opens its own page: its name and its sentence, its first event large, the others as rows, and the next age.
    await tap(page.locator(`.history-ages ${linkTo("/history/ages/imperial-conciliar")}`));
    await page.waitForFunction(() => !!document.querySelector("h1#age-title"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const own = await page.evaluate(onlyOne);
    const age = await page.evaluate(() => ({
      path: location.pathname,
      name: document.querySelector("h1#age-title")?.textContent.trim() ?? "",
      large: document.querySelector(".history-opening")?.getAttribute("href") ?? "",
      rows: [...document.querySelectorAll(".history-age-events .history-event")].map((a) => a.getAttribute("href")),
      later: document.querySelector(".history-later a")?.getAttribute("href") ?? "",
      cut: [...document.querySelectorAll(".history-age-events a span")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible" && !e.classList.contains("history-plate")).length,
    }));
    must(age.path === "/history/ages/imperial-conciliar/" && own.bars === 1 && !own.backBar && own.h1s === 1 && age.name === en["study.history.era.imperial-conciliar.label"], `${size.width}px: a tap on an age opens its page, with one bar and its name the one heading (${age.path}, "${age.name}", ${own.bars} bar(s)${own.backBar ? " and the back bar" : ""})`);
    must(bare(age.large) === "/history/edict-of-milan" && age.rows.length === 6 && age.cut === 0, `${size.width}px: its first event large, the other six as rows, every title whole (${age.large}, ${age.rows.length} rows, ${age.cut} cut)`);
    must(bare(age.later) === "/history/ages/christological", `${size.width}px: and the next age waits at its foot (${age.later})`);
    must(own.empty === 0, `${size.width}px: with no signal every event still shows its picture's colours (${own.plates} pictures, ${own.empty} empty)`);
    const outAge = await page.evaluate(sticksOut);
    must(outAge.length === 0, `${size.width}px: nothing past the age page's edge${outAge.length ? ": " + outAge.join(" | ") : ""}`);
    await page.screenshot({ path: path.join(SHOTS, `history-age-${size.width}.png`) });
    await tap(page.locator(`.history-age-events ${linkTo("/history/first-council-of-nicaea")}`));
    await page.waitForFunction(() => !!document.querySelector("h1#event-title"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);

    // The event's page: its own bar, one heading, the four parts, and its
    // picture with no signal, since the apps carry the seven councils'
    // pictures (2026-11-11, lib/media/carried.ts; section 75). An event whose
    // picture they do not carry is walked after this loop.
    const event = await page.evaluate(() => ({
      path: location.pathname,
      bars: document.querySelectorAll("[data-mobile-topbar]").length,
      h1s: document.querySelectorAll("h1").length,
      parts: ["event-happened", "event-matters", "event-people", "event-sources"].filter((id) => document.getElementById(id)).length,
      pills: document.querySelectorAll("[data-event-parts] a").length,
      people: document.querySelectorAll("#event-people li").length,
      plates: document.querySelectorAll("[data-event-plate]").length,
      hero: (() => {
        const img = document.querySelector("[data-event-plate] picture img");
        return img ? { drawn: img.complete && img.naturalWidth > 0, src: img.currentSrc } : null;
      })(),
      broken: [...document.querySelectorAll("img")].filter((i) => i.complete && i.naturalWidth === 0 && i.getClientRects().length > 0).length,
      words: (document.getElementById("event-happened")?.textContent ?? "").split(/\s+/).length,
    }));
    must(event.path === "/history/first-council-of-nicaea/" && event.bars === 1 && event.h1s === 1, `${size.width}px: the event's page, with its own bar and its title the one heading (${event.path})`);
    must(event.parts === 4 && event.pills === 4 && event.people >= 3, `${size.width}px: four parts and the row naming them, and its people (${event.parts} parts, ${event.pills} pills, ${event.people} people)`);
    must(event.words >= 450, `${size.width}px: What happened is an account, not a line (${event.words} words)`);
    const fromBundle = !!event.hero?.drawn && event.hero.src.startsWith(`${ORIGIN}/history/media/`) && event.hero.src.endsWith(".avif");
    must(event.plates === 1 && fromBundle && event.broken === 0, `${size.width}px: with no signal Nicaea's picture comes from the app's own file and nothing is broken (${event.plates} plate(s), ${event.hero ? (event.hero.drawn ? event.hero.src.replace(ORIGIN, "") : "not drawn") : "no picture"}, ${event.broken} broken)`);
    const outEvent = await page.evaluate(sticksOut);
    must(outEvent.length === 0, `${size.width}px: nothing past the event page's edge${outEvent.length ? ": " + outEvent.join(" | ") : ""}`);
    await page.screenshot({ path: path.join(SHOTS, `history-event-${size.width}.png`) });

    // A pill goes to its part, under the row of parts, and back leaves the page.
    await tap(page.locator("[data-event-parts] a[href='#event-sources']"));
    await page.waitForTimeout(300);
    await scrollStill(page);
    const jumped = await page.evaluate(() => {
      const row = document.querySelector("[data-event-parts]")?.getBoundingClientRect().bottom ?? 0;
      const top = document.getElementById("event-sources")?.getBoundingClientRect().top ?? -999;
      return { gap: Math.round(top - row), hash: location.hash, current: document.querySelector("[data-event-parts] a[aria-current]")?.getAttribute("href") ?? null };
    });
    must(jumped.gap >= 0 && jumped.gap <= 40 && jumped.hash === "" && jumped.current === "#event-sources", `${size.width}px: Sources lands under the row of parts, the address untouched, its pill filled (${jumped.gap}px, "${jumped.hash}", ${jumped.current})`);
    await page.screenshot({ path: path.join(SHOTS, `history-sources-${size.width}.png`) });
    await page.goBack();
    await page.waitForTimeout(2200);
    const back = await page.evaluate(() => {
      const row = [...document.querySelectorAll(".history-age-events .history-event")].find((a) => /first-council-of-nicaea/.test(a.getAttribute("href") ?? ""));
      return { path: location.pathname, top: row ? Math.round(row.getBoundingClientRect().top) : null, vh: window.innerHeight };
    });
    must(back.path === "/history/ages/imperial-conciliar/" && back.top !== null && back.top > 0 && back.top < back.vh, `${size.width}px: back is its age, Nicaea's row on the screen (${back.path}, ${back.top}px of ${back.vh})`);
    must(errors.length === 0, `${size.width}px: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // An event whose picture the apps do not carry, as every event's but the
  // seven councils': with no signal its plate stays on the picture's own
  // colours, drawn from the page (Gate 4, 2026-11-15: a plate that went moved
  // the page under it; components/history/EventPlate.tsx), and no broken
  // picture is seen.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/");
    await go(page, "/history/martyrdom-of-ignatius/");
    await page.waitForFunction(() => !!document.querySelector("h1#event-title"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const ignatius = await page.evaluate(() => ({
      path: location.pathname,
      plates: document.querySelectorAll("[data-event-plate]").length,
      // Each plate shows its preview, the picture's own colours from a data address.
      previews: [...document.querySelectorAll("[data-event-plate]")].filter((p) => [...p.querySelectorAll("img")].some((i) => i.src.startsWith("data:") && i.naturalWidth > 0 && getComputedStyle(i).opacity !== "0")).length,
      broken: [...document.querySelectorAll("img")].filter((i) => i.complete && i.naturalWidth === 0 && i.getClientRects().length > 0 && getComputedStyle(i).opacity !== "0").length,
    }));
    must(ignatius.path === "/history/martyrdom-of-ignatius/" && ignatius.plates === 1 && ignatius.previews === 1 && ignatius.broken === 0, `390px: an event whose picture the apps do not carry keeps its plate on the picture's own colours with no signal, nothing broken (${ignatius.path}: ${ignatius.plates} plates, ${ignatius.previews} on their colours, ${ignatius.broken} broken)`);
    must(errors.length === 0, `390px, St Ignatius: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A tablet in the apps: the same ages, four to a row, the beginning as tall as two of them.
  {
    const { ctx, page } = await open({ width: 820, height: 1180, phone: true });
    await go(page, "/history/");
    await page.waitForFunction(() => document.querySelectorAll(".history-ages > li").length > 0, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const out = await page.evaluate(sticksOut);
    must(out.length === 0, `820px: History fits the tablet${out.length ? ": " + out.join(" | ") : ""}`);
    const row = await page.evaluate(() => {
      const at = [...document.querySelectorAll(".history-ages > li")].slice(0, 5).map((li) => li.getBoundingClientRect());
      return { beside: Math.abs(at[0].top - at[1].top) < 2 && Math.abs(at[1].top - at[2].top) < 2, foot: Math.round(Math.abs(at[0].bottom - Math.max(at[3].bottom, at[4].bottom))) };
    });
    must(row.beside && row.foot <= 60, `820px: two ages stand beside the beginning, and two more under them (its foot ${row.foot}px from theirs)`);
    await page.screenshot({ path: path.join(SHOTS, "history-820.png") });
    await ctx.close();
  }
});

// ---- 43. Every iPad, both ways round (1.7.1).
// The owner's TestFlight of 1.7 on his iPad, 2026-10-17: the Bible's text sat
// toward the left, and on an event of Orthodox History a tap on a part's pill
// threw the page to its foot instead of landing on that part. Walked at the
// four iPad sizes and their landscape forms, in the iPad app's own user agent:
//  - The reader is measured by its words, not by its column's box. The column
//    stood in the middle all along (section 33) while the computer's verse
//    toolbar, unseen at rest, took about 170px beside every verse and held the
//    words to the left 500px of the column, 90px left of the screen's middle.
//  - History is tapped on a long account and two short ones, where a tall
//    screen runs out of page, with the iPad's status bar and home indicator
//    stood in (env(safe-area-inset-*), 24px and 20px), so the pinned row is
//    seen against the bar it pins under. Then a part is tapped before the
//    event's picture has come and the picture let in after, on a page that
//    keeps no place as it grows, as WebKit keeps none (the walk switches
//    Chromium's scroll anchoring off): the part must not move.
//  - From 1.8's second round the words are Large for a reader who has never
//    chosen a size (22px from the md breakpoint, 19px on an iPad mini held
//    upright), and still a reading measure.
// lib/bible/__tests__/readerScreen.test.ts, lib/reader/__tests__/
// textSize.test.ts and lib/history/__tests__/calmHistory.test.ts hold the
// source.
await section(43, async () => {
  console.log("\n43. Every iPad, both ways round");
  const IPADS = [[744, 1133], [820, 1180], [834, 1194], [1024, 1366], [1133, 744], [1180, 820], [1194, 834], [1366, 1024]];
  // The status bar and the home indicator, as the iPad's WebView reports them.
  const insets = async (ctx, page) => {
    try {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 24, topMax: 24, bottom: 20, bottomMax: 20, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
    } catch (e) {
      must(false, `the iPad's status bar stood in: ${firstLine(e)}`);
    }
  };

  // The reader: the words in the middle, filling the column, at a reading measure.
  for (const [width, height] of IPADS) {
    const where = `John 1 at ${width}x${height}`;
    const { ctx, page, errors } = await open({ width, height, phone: true, userAgent: IPAD_UA });
    await go(page, "/bible/john/1/");
    await page.waitForFunction(() => document.querySelectorAll("[data-verse] p [data-word-idx]").length > 100, null, { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(900);
    const got = await page.evaluate(() => {
      const box = (n) => n.getBoundingClientRect();
      const title = document.getElementById("chapter-title");
      const column = title?.parentElement;
      if (!column) return null;
      const rows = [...column.querySelectorAll("[data-verse]")].filter((v) => box(v).height > 0);
      const words = rows.flatMap((v) => [...v.querySelectorAll("p [data-word-idx]")]).filter((w) => box(w).width > 0);
      // A verse's text, the first side of its row (the computer's toolbar is the second). Since 2.1 (round 6
      // item 2, his yes of 2026-12-18) John runs as paragraphs for a reader who never chose: the verses are
      // inline in their paragraph's block, which is what fills the column, and a line is one line whoever's
      // verses share it. Counted per verse, a line two verses share counted twice (42 a line, read wrong).
      const inline = rows.length > 0 && getComputedStyle(rows[0]).display === "inline";
      const texts = inline ? [...new Set(rows.map((v) => v.parentElement))] : rows.map((v) => v.firstElementChild?.firstElementChild).filter(Boolean);
      let chars = 0;
      let lines = 0;
      if (inline) {
        chars = words.reduce((n, w) => n + (w.textContent ?? "").length + 1, 0);
        lines = new Set(words.map((w) => Math.round(box(w).top))).size;
      } else {
        for (const v of rows) {
          const ws = [...v.querySelectorAll("p [data-word-idx]")];
          if (ws.length < 12) continue;
          chars += ws.reduce((n, w) => n + (w.textContent ?? "").length + 1, 0);
          lines += new Set(ws.map((w) => Math.round(box(w).top))).size;
        }
      }
      const edges = (n) => (n && box(n).width > 0 ? [Math.round(box(n).left), Math.round(box(n).right)] : null);
      const pager = [...column.querySelectorAll("a[href*='/bible/john/2']")].sort((a, b) => box(b).width - box(a).width)[0];
      return {
        vw: document.documentElement.clientWidth,
        column: [box(column).left, box(column).right],
        left: words.length ? Math.min(...words.map((w) => box(w).left)) : -1,
        right: words.length ? Math.max(...words.map((w) => box(w).right)) : -1,
        narrowest: texts.length ? Math.min(...texts.map((t) => box(t).width)) : 0,
        perLine: lines ? Math.round(chars / lines) : 0,
        // Nothing stands above the title in the column since 1.8: the
        // controls are the round buttons over the page.
        above: title.previousElementSibling ? title.previousElementSibling.tagName : null,
        heading: edges(title.firstElementChild),
        pager: edges(pager),
        size: column.querySelector("article") ? getComputedStyle(column.querySelector("article")).fontSize : null,
      };
    });
    if (!got) {
      must(false, `${where}: the chapter opened`);
      await ctx.close();
      continue;
    }
    const [cl, cr] = got.column;
    const middle = (got.left + got.right) / 2;
    must(Math.abs(middle - got.vw / 2) <= 12, `${where}: the words stand in the middle of the screen (${Math.round(got.left)}..${Math.round(got.right)}, middle ${Math.round(middle)} against ${got.vw / 2})`);
    must(Math.abs(got.left - cl) <= 2 && got.right >= cr - 24 && got.narrowest >= cr - cl - 1, `${where}: they fill the text's column, ${Math.round(cl)}..${Math.round(cr)}, every verse its whole width (the narrowest ${Math.round(got.narrowest)} of ${Math.round(cr - cl)})`);
    // The column grows with the window from 2.0 (95e3b82f, his yes); the measure is its characters a line.
    must(got.perLine >= 45 && got.perLine <= 75, `${where}: a reading measure, ${got.perLine} characters a line in a column ${Math.round(cr - cl)}px wide`);
    // Large is 19px under the md breakpoint (the iPad mini upright), 22px from it.
    // From 2.0 it grows with the window from the md breakpoint (95e3b82f, his yes): 22px, and a little more on a wider screen.
    const large = width >= 768 ? "22px, growing with the window" : "19px";
    const sized = width >= 768 ? parseFloat(got.size) >= 22 && parseFloat(got.size) <= 26 : got.size === "19px";
    must(sized, `${where}: Large for a reader who has never chosen a size, ${large} (${got.size})`);
    const apart = [["title", got.heading], ["pager", got.pager]].filter(([, e]) => !e || Math.abs(e[0] - cl) > 1 || Math.abs(e[1] - cr) > 1);
    must(apart.length === 0 && got.above === null, `${where}: the title opens the column and keeps its edges, as the pager does${apart.length ? ": " + apart.map(([n, e]) => `${n} ${e ? e.join("..") : "missing"}`).join(", ") : ""}${got.above ? `; a ${got.above} stands above the title` : ""}`);
    if (width === 820 || width === 1180) await page.screenshot({ path: path.join(SHOTS, `ipad-reader-${width}x${height}.png`) });
    must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // History: every pill lands its part on the foot of the row, the row under the bar.
  const events = ["first-council-of-nicaea", "apologies-of-justin-martyr", "martyrdom-of-ignatius"];
  for (const [width, height] of IPADS) {
    const { ctx, page, errors } = await open({ width, height, phone: true, userAgent: IPAD_UA });
    await insets(ctx, page);
    for (const slug of events) {
      const where = `${slug} at ${width}x${height}`;
      await go(page, `/history/${slug}/`);
      await page.waitForFunction((s) => location.pathname === `/history/${s}/` && !!document.querySelector("[data-event-parts]"), slug, { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(700);
      const ids = await page.evaluate(() => [...document.querySelectorAll("[data-event-parts] a")].map((a) => (a.getAttribute("href") ?? "").slice(1)));
      const landed = [];
      for (const id of ids) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(200);
        if (!(await tap(page.locator(`[data-event-parts] a[href='#${id}']`)))) continue;
        await page.waitForTimeout(300);
        await scrollStill(page);
        landed.push(
          await page.evaluate((i) => {
            const row = document.querySelector("[data-event-parts]").getBoundingClientRect();
            const bar = document.querySelector("[data-mobile-topbar]")?.getBoundingClientRect();
            return {
              id: i.replace("event-", ""),
              gap: Math.round(document.getElementById(i).getBoundingClientRect().top - row.bottom),
              filled: document.querySelector("[data-event-parts] a[aria-current]")?.getAttribute("href") === `#${i}`,
              hash: location.hash,
              rowTop: Math.round(row.top),
              barFoot: bar ? Math.round(bar.bottom) : null,
            };
          }, id),
        );
      }
      const ok = ids.length >= 3 && landed.length === ids.length && landed.every((l) => Math.abs(l.gap) <= 2 && l.filled && l.hash === "");
      must(ok, `${where}: every pill lands its part on the row's foot, its own pill filled (${landed.map((l) => `${l.id} ${l.gap}px${l.filled ? "" : ", another pill filled"}`).join("; ") || "no pills"})`);
      if (slug === events[0]) {
        const first = landed[0];
        must(Boolean(first) && first.barFoot !== null && Math.abs(first.rowTop - first.barFoot) <= 1, `${width}x${height}: the row pins at the bar's foot, not under it (the row at ${first?.rowTop}px, the bar's foot at ${first?.barFoot}px)`);
      }
    }
    if (width === 1024) await page.screenshot({ path: path.join(SHOTS, `ipad-history-${width}x${height}.png`) });
    must(errors.length === 0, `History at ${width}x${height}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The picture arrives after the tap, on a page that keeps no place as it grows.
  const media = path.resolve("public/history/media");
  for (const [width, height] of [[820, 1180], [1180, 820]]) {
    const where = `Nicaea's picture arriving after the tap at ${width}x${height}`;
    const { ctx, page, errors } = await open({ width, height, phone: true, userAgent: IPAD_UA });
    let letIn = () => {};
    const held = new Promise((resolve) => (letIn = resolve));
    // The website's picture, from the folder the website serves it from, held
    // until the part has been tapped to. Registered after the shell's own
    // answer, so it is asked first; the bundle's addresses pass on to that.
    await ctx.route(/\/history\/media\/[^/?#]+$/, async (route) => {
      const url = new URL(route.request().url());
      // Nicaea's AVIF is the bundle's own since 2026-11-11 (the seven
      // councils' pictures are carried, lib/media/carried.ts): held as well,
      // then answered by the shell from the export.
      if (url.origin === ORIGIN) {
        await held;
        return route.fallback();
      }
      const file = path.join(media, path.basename(url.pathname));
      if (!fs.existsSync(file)) return route.abort();
      await held;
      return route.fulfill({ path: file, contentType: "image/jpeg" });
    });
    await insets(ctx, page);
    await go(page, "/history/first-council-of-nicaea/");
    await page.waitForFunction(() => !!document.querySelector("[data-event-parts]") && !!document.querySelector("[data-event-plate] img"), null, { timeout: 20000 }).catch(() => {});
    // WebKit has no scroll anchoring. A rule, not the root's own style, which
    // lib/ui/scrollReset.ts hands back to the browser at the first touch.
    await page.addStyleTag({ content: "html { overflow-anchor: none !important; }" });
    await page.waitForTimeout(600);
    const gapNow = () => page.evaluate(() => Math.round(document.getElementById("event-matters").getBoundingClientRect().top - document.querySelector("[data-event-parts]").getBoundingClientRect().bottom));
    await tap(page.locator("[data-event-parts] a[href='#event-matters']"));
    await page.waitForTimeout(300);
    await scrollStill(page);
    const before = await gapNow();
    letIn();
    const came = await page
      .waitForFunction(() => { const img = document.querySelector("[data-event-plate] img"); return !!img && img.complete && img.naturalWidth > 0; }, null, { timeout: 10000 })
      .then(() => true, () => false);
    await page.waitForTimeout(500);
    const after = await gapNow();
    must(came && Math.abs(before) <= 2 && Math.abs(after) <= 2, `${where}: Why it matters stays on the row's foot as the picture arrives above it (${before}px, then ${after}px${came ? "" : "; the picture never came"})`);
    must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 44. The one search opens still (build 87, the owner's notes 82 and 83).
// Build 86 on his phone: "when you click search it leads you to this screen
// but buggy": the screen jumped up by the keyboard's height as the keys came.
// It was mended, and the search was made anew for his note 18 of Android 120
// ("the universal search system is buggy and unoptimized. it needs a clean
// smooth redesign"): the field stands at the top and never moves, and the
// keys come up over the foot of a screen that keeps its height.
//
// The keyboard is stood in late, as a phone's comes: up 150ms after the field
// takes the focus, down 150ms after it lets go (one there from the first
// frame would hide a screen that moves when it comes). Every frame is
// recorded from the first one the screen draws, and each part of it must stay
// where that frame put it while the keyboard comes and goes. Each is opened
// from a place and must open on it: Saints from its own field (the first
// opening, the lists not yet in), then the Bible from the ••• sheet over John
// 2, then Everything from Today's bar.
//
// Each place shows its own day, his pick B of r3-31: the Bible today's
// readings, Saints who is commemorated today, Everything the readings, the
// leading commemoration and the Hour in brief. The day comes with the
// calendar on the first opening, a moment after the screen, so its room is
// held from the first frame: the block must stand where the first frame put
// it, and its rows must hold still once they are in. A reading opens in the
// day's walk, as Today's do.
//
// Then a word is typed a letter at a time: nobody is told that nothing was
// found while the lists are read, the first answer stands at one height from
// the first letter to the last, and the keyboard's Search key moves nothing.
// An answer opens its page, and Back gives the answers back.
// lib/search/__tests__/oneField.test.ts, lib/search/__tests__/day.test.ts
// and lib/search/__tests__/searchMotion.test.ts hold the source.
await section(44, async () => {
  console.log("\n44. The one search opens still");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const TALL = 915;
  const KEYBOARD = 300;
  const lateKeyboard = ({ kb, after }) => {
    const target = new EventTarget();
    let up = 0;
    let timer;
    const vv = {
      get width() { return innerWidth; },
      get height() { return innerHeight - up; },
      offsetTop: 0,
      offsetLeft: 0,
      get pageTop() { return scrollY; },
      get pageLeft() { return scrollX; },
      scale: 1,
      onresize: null,
      onscroll: null,
      addEventListener: (...a) => target.addEventListener(...a),
      removeEventListener: (...a) => target.removeEventListener(...a),
      dispatchEvent: (e) => target.dispatchEvent(e),
    };
    try {
      Object.defineProperty(window, "visualViewport", { configurable: true, get: () => vv });
      window.__standInKeyboard = true;
    } catch {
      /* the check below says so */
    }
    const set = (px) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (up === px) return;
        up = px;
        target.dispatchEvent(new Event("resize"));
      }, after);
    };
    const typing = (el) => el instanceof HTMLElement && el.matches("textarea, input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])");
    document.addEventListener("focusin", (e) => set(typing(e.target) ? kb : 0), true);
    document.addEventListener("focusout", () => set(0), true);
  };
  const { ctx, page, errors } = await open({ width: 412, height: TALL, phone: true, set: { "purify:search:words": JSON.stringify(["pascha", "jesus prayer", "basil"]) } });
  await page.addInitScript(lateKeyboard, { kb: KEYBOARD, after: 150 });

  // Each frame from the first one the search draws: where each part of it is.
  // Each watch keeps its own list and ends the one before.
  const watch = () =>
    page.evaluate(() => {
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return [r.left, r.top, r.width, r.height].map((v) => Math.round(v)).join(",");
      };
      const frames = (window.__searchFrames = []);
      const watching = (window.__searchWatch = (window.__searchWatch ?? 0) + 1);
      let n = 0;
      const tick = () => {
        if (window.__searchWatch !== watching) return;
        const screen = document.querySelector("[data-search-screen]:not([hidden])");
        // What the reader sees: the part of the library it is turned to, or the whole of it at rest.
        const answered = Boolean(screen?.hasAttribute("data-found"));
        const body = answered ? screen.querySelector("[data-search-found] [data-search-scroll]") : screen?.querySelector("[data-search-rest]");
        if (body) {
          const day = body.querySelector("[data-search-day]");
          const dayRows = [...(day?.querySelectorAll("[data-search-day-row]") ?? [])];
          const first = body.querySelector("[data-idx]");
          frames.push({
            t: Math.round(performance.now()),
            field: box(screen.querySelector("[data-search-top] .search-slot")),
            look: box(answered ? screen.querySelector("[data-search-chips]") : body.querySelector("[data-search-doors]")),
            recent: box(body.querySelector("[data-search-recent]")),
            day: box(day),
            dayLine: day?.querySelector("h2")?.textContent?.trim() ?? null,
            dayRows: dayRows.map(box).join(" | "),
            dayCount: dayRows.length,
            dayText: dayRows.map((r) => (r.querySelector(".ui-words")?.innerText ?? "").trim().replace(/\s*\n\s*/g, ", ")).join(" | "),
            lit: answered ? (screen.querySelector("[data-search-chips] [data-on]")?.getAttribute("data-door") ?? "all") : "all",
            rows: body.querySelectorAll("[data-idx]").length,
            first: box(first),
            named: (first?.querySelector(".search-name")?.textContent ?? "").trim(),
            said: [...body.querySelectorAll("[role=status]")].map((el) => (el.textContent ?? "").trim()).join(" | "),
            visible: Math.round(window.visualViewport.height),
          });
        }
        if (++n < 420) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  // The keyboard comes up after the tap; then the field lets go and it goes.
  const comeAndGo = async () => {
    await page.waitForTimeout(1600);
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.waitForTimeout(1200);
    return page.evaluate(() => window.__searchFrames ?? []);
  };
  const PARTS = ["field", "look", "recent", "day"];
  const still = (label, frames, door) => {
    const first = frames[0];
    const up = frames.filter((f) => f.visible <= TALL - KEYBOARD);
    must(frames.length > 20 && PARTS.every((k) => Boolean(first?.[k])), `${label}: the search draws its field, the library or its chips, the recent searches and the day's room in its first frame (${frames.length} frames${first ? `; missing: ${PARTS.filter((k) => !first[k]).join(", ") || "none"}` : ""})`);
    must(frames.length > 0 && frames.every((f) => f.lit === door), `${label}: opened from a place, it opens on that place (${[...new Set(frames.map((f) => f.lit))].join(", ") || "nothing"} lit)`);
    const top = Number((first?.field ?? "").split(",")[1]);
    must(Number.isFinite(top) && top <= 80, `${label}: the field stands at the top of the screen (${Number.isFinite(top) ? `${top}px down` : "no field"})`);
    must(up.length > 0 && frames.at(-1)?.visible === TALL, `${label}: the keyboard came up after the screen did, and went (${up.length} frames with the keys up; ${frames.at(-1)?.visible ?? "?"} at the end)`);
    // The day's room may grow at its foot as its rows come in: a name is shown whole, and one of more
    // than one line makes its row taller (components/search/SearchRows.tsx, DayLine; the gate's
    // confirm run, 2026-11-12). Where it stands, and how wide, holds.
    const held = (k, f) => (k === "day" ? (f[k] ?? "").split(",").slice(0, 3).join(",") : f[k]);
    const moved = frames.flatMap((f) => PARTS.filter((k) => held(k, f) !== held(k, first)).map((k) => `${k} ${first[k]} to ${f[k]} at +${f.t - first.t}ms`));
    must(moved.length === 0, `${label}: and nothing on it moves from its first frame while the keyboard comes and goes (${moved.slice(0, 3).join("; ") || `${frames.length} frames, every box held`})`);
  };
  // The place's own day (r3-31 B): under its own line, with rows that hold
  // still once they are in the room kept for them.
  const dayCame = (label, frames, key, least) => {
    const start = frames.findIndex((f) => f.dayCount > 0);
    const last = frames.at(-1);
    const when = start < 0 ? "never" : start === 0 ? "in the first frame" : `at +${frames[start].t - frames[0].t}ms, into the room held for it`;
    must(start >= 0 && last.dayCount >= least && last.dayLine === en[key], `${label}: the day came under "${en[key]}", ${when} (${last ? `${last.dayCount} rows: ${last.dayText || "none"}` : "no frames"})`);
    const moved = start < 0 ? [] : frames.slice(start).filter((f) => f.dayRows !== frames[start].dayRows).map((f) => `+${f.t - frames[0].t}ms`);
    must(start >= 0 && moved.length === 0, `${label}: and its rows hold still once they are in (${moved.slice(0, 3).join(", ") || `${frames.length - Math.max(start, 0)} frames held`})`);
  };
  const closeSearch = async () => {
    await tap(page.locator(`[data-search-top] button[aria-label="${en["common.close"]}"]`));
    await page.waitForTimeout(600);
  };

  // Saints, from its own field: the first opening, the lists not yet in.
  await go(page, "/saints/");
  await page.waitForFunction(() => !!document.querySelector('[data-route-content] [data-search-door="saints"]'), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1500);
  must(await page.evaluate(() => window.__standInKeyboard === true && window.visualViewport.height === innerHeight), "the stand-in keyboard is in place, and down");
  await watch();
  await tap(page.locator('[data-route-content] [data-search-door="saints"]').first());
  const saints = await comeAndGo();
  still("Saints", saints, "saints");
  must((saints.at(-1)?.rows ?? 0) > 5, `Saints: no place opens empty: the saints themselves stand under their day (${saints.at(-1)?.rows ?? 0} rows, ${saints.at(-1)?.named ?? "none"} first)`);
  dayCame("Saints", saints, "prayers.today.commemoratedToday", 1);
  await page.screenshot({ path: path.join(SHOTS, "search-saints-412.png") });
  await closeSearch();

  // The ••• sheet over John 21, 15 and 2. It held a row of chapters, opened on the one being read; from 2.1
  // (the fifty, 21, his yes of 2026-12-14) one way to change the chapter: the title's picker and the pill's
  // arrows stay, and the sheet holds no row of chapters.
  const opened = (want) => page.waitForFunction((w) => (document.getElementById("chapter-title")?.querySelector("h1")?.textContent ?? "").replace(/\s+/g, " ").trim() === w, want, { timeout: 20000 }).catch(() => {});
  const moreSheet = async (chapter) => {
    await tap(page.getByRole("button", { name: en["bible.moreActions"] }));
    await page.waitForFunction((label) => [...document.querySelectorAll("[role=dialog]")].some((d) => d.getAttribute("aria-label") === label), `John ${chapter}`, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(800);
    return page.evaluate((label) => {
      const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getAttribute("aria-label") === label);
      if (!d) return null;
      return {
        searches: d.querySelectorAll("[data-reader-tile='search'], [data-search-door]").length,
        rows: [...d.querySelectorAll("button")].map((b) => (b.innerText ?? "").replace(/\s+/g, " ").trim()).filter(Boolean),
        chapters: d.querySelectorAll('a[href*="/bible/john/"]').length,
      };
    }, `John ${chapter}`);
  };
  for (const chapter of [21, 15, 2]) {
    await go(page, `/bible/john/${chapter}/`);
    await opened(`John Chapter ${chapter}`);
    await page.waitForTimeout(1200);
    const s = await moreSheet(chapter);
    must(Boolean(s) && s.chapters === 0, `John ${chapter}: the ••• sheet opens with no row of chapters (${s ? `${s.chapters} chapter links` : "no sheet"})`);
    if (chapter !== 2) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(700);
      continue;
    }
    must(Boolean(s) && s.searches === 1 && !s.rows.some((t) => t.startsWith(en["search.ariaLabel"])), `John 2: the sheet holds one search (${s ? `${s.searches}; ${s.rows.join(" | ")}` : "no sheet"})`);
    await page.screenshot({ path: path.join(SHOTS, "reader-more-sheet-john2-412.png") });
  }

  // The one search, from the sheet over John 2.
  await watch();
  await tap(page.locator("[role=dialog] [data-reader-tile='search']").first());
  const bible = await comeAndGo();
  still("The Bible's ••• sheet", bible, "bible");
  dayCame("The Bible's ••• sheet", bible, "calendar.todaysReadings", 1);
  await page.screenshot({ path: path.join(SHOTS, "search-bible-412.png") });
  // A reading of the day opens at its verse, in the day's walk, as Today's do.
  const from = await page.evaluate(() => location.pathname + location.hash);
  await tap(page.locator("[data-search-found] [data-search-day-row]").first());
  await page.waitForFunction((was) => location.pathname + location.hash !== was && location.hash.startsWith("#v"), from, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(800);
  const walked = await page.evaluate(() => {
    let flow = null;
    try {
      flow = JSON.parse(sessionStorage.getItem("purify:readings.walk") ?? "null");
    } catch {
      /* none */
    }
    return { at: location.pathname + location.hash, items: flow?.items?.length ?? 0, step: flow?.at ?? null, open: !!document.querySelector("[data-search-screen]:not([hidden])") };
  });
  must(/^\/bible\/[^/]+\/\d+\/?#v\d+$/.test(walked.at) && walked.items > 0 && walked.step === 0 && !walked.open, `a reading of the day opens at its verse, the first step of the day's walk, and the search leaves (${walked.at}, ${walked.items} in the walk, at ${walked.step})`);

  // Everything, from Today's bar: the day in brief, the readings, the leading commemoration and the Hour.
  if (await page.evaluate(() => !!document.querySelector("[data-search-screen]:not([hidden])"))) await closeSearch();
  await go(page, "/");
  await page.waitForTimeout(1500);
  await watch();
  await tap(page.locator(`button[aria-label="${en["search.open"]}"]:visible`).first());
  const everything = await comeAndGo();
  still("Everything", everything, "all");
  dayCame("Everything", everything, "prayers.today.eyebrow", 3);
  await page.screenshot({ path: path.join(SHOTS, "search-everything-412.png") });
  await closeSearch();

  // A word, a letter at a time, on a page just opened: the lists are not in when the first letter is.
  await go(page, "/");
  await page.waitForTimeout(600);
  await watch();
  await tap(page.locator(`button[aria-label="${en["search.open"]}"]:visible`).first());
  await page.waitForSelector("[data-search-screen]:not([hidden]) input", { timeout: 10000 }).catch(() => {});
  for (const letter of "nicholas") {
    await page.keyboard.type(letter);
    await page.waitForTimeout(130);
  }
  await page.waitForTimeout(700);
  const typed = (await page.evaluate(() => window.__searchFrames ?? [])).filter((f) => f.first && f.rows > 0);
  const stood = [...new Set(typed.map((f) => f.first))];
  must(typed.length > 20 && /Nicholas/.test(typed.at(-1).named), `"nicholas" is answered by St. Nicholas first (${typed.at(-1)?.named ?? "nothing"})`);
  must(stood.length === 1, `and the first answer stands at one height from the first letter to the last (${stood.join("; ") || "no answer"})`);
  const told = await page.evaluate((nothing) => (window.__searchFrames ?? []).filter((f) => f.said.startsWith(nothing)).length, en["search.nothingFound"].split("{")[0]);
  must(told === 0, `and nobody is told that nothing was found while the lists are read (${told} frames)`);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(700);
  const keyed = await page.evaluate(() => {
    const frames = window.__searchFrames ?? [];
    return { first: frames.at(-1)?.first ?? null, field: frames.at(-1)?.field ?? null, was: frames[0]?.field ?? null, focused: document.activeElement?.tagName === "INPUT" };
  });
  must(keyed.first === stood[0] && keyed.field === keyed.was && !keyed.focused, `the keyboard's Search key puts the keys away and moves nothing (the first answer ${keyed.first}, the field ${keyed.field})`);
  await page.screenshot({ path: path.join(SHOTS, "search-nicholas-412.png") });
  // An answer opens its page, the search gone with the page it lay over; Back gives the answers back.
  await tap(page.locator("[data-search-screen] [data-idx]").first());
  await page.waitForFunction(() => location.pathname.startsWith("/saints/") && !document.querySelector("[data-search-screen]:not([hidden])"), null, { timeout: 15000 }).catch(() => {});
  const gone = await page.evaluate(() => ({ at: location.pathname, open: !!document.querySelector("[data-search-screen]:not([hidden])") }));
  must(gone.at.startsWith("/saints/") && !gone.open, `the first answer opens its page, and the search leaves with the page it lay over (${gone.at})`);
  await page.waitForTimeout(900);
  await page.goBack().catch(() => {});
  await page.waitForFunction(() => !!document.querySelector("[data-search-screen]:not([hidden]) [data-search-answers] [data-idx]"), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(500);
  const back = await page.evaluate(() => ({
    at: location.pathname,
    words: document.querySelector("[data-search-screen]:not([hidden]) input")?.value ?? null,
    first: (document.querySelector("[data-search-screen]:not([hidden]) [data-idx] .search-name")?.textContent ?? "").trim(),
  }));
  must(back.words === "nicholas" && back.first === typed.at(-1)?.named, `and Back gives the answers back, as they stood (${back.at}, "${back.words}", ${back.first || "no answer"})`);
  await closeSearch();
  must(await page.evaluate(() => !document.querySelector("[data-search-screen]:not([hidden])")), "and the arrow closes it");
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});
// ---- 45. Discover's lines are whole, in every language (1.8).
// The owner's build 86 note 76: "on the discovery page ensure screens the
// sections bios isnt too long to the point where it gets cut off". Each door
// of Discover is a band (components/ui/GalleryBand.tsx): its name, then its
// line, which the band holds to two lines and cuts with "..." past them, and
// a name that takes two lines squeezes the line under it to one. Build 86
// had 166 of its 252 lines cut (twelve bands in 21 languages) at 360px or
// 390px, eight of the twelve English ones among them. The lines are written
// to fit now (components/mobile/DiscoverMobile.tsx and the catalogs). This
// opens Discover on a phone set to each language and reads every line at 360px
// and 390px: a NO for any line whose words run taller than the box that shows
// them. The lines stand inside the tiles since 2.1, for every reader but one who
// has said they are Orthodox; the end of the section reads that too.
//
// Each width is read twice, as this Chromium draws the page and as Android
// does. next/font stands a local Arial or Times New Roman in for each font
// ("DM Sans Fallback"), which Windows and iOS have and Android does not. So
// where a bundled font has no letters for a script (DM Sans has no Cyrillic,
// Greek or Arabic), Android draws the bundled Noto face and this Chromium
// draws Arial, a little narrower. The second reading takes the stand-ins out
// of the bands' fonts. Later in 1.8 the catalogs are machine-translated
// (note 74), so this runs on all 21: one cold start each, a few seconds.
await section(45, async () => {
  console.log("\n45. Discover's lines are whole, in every language");
  // Every language the app carries, one catalog each, so a language added
  // later is walked too: a phone set to it, named as a phone names it, with a
  // country.
  const PHONE = { en: "en-US", es: "es-ES", ro: "ro-RO", el: "el-GR", ru: "ru-RU", fr: "fr-FR", de: "de-DE", sr: "sr-RS", uk: "uk-UA", it: "it-IT", pt: "pt-BR", bg: "bg-BG", ar: "ar-SA", fil: "fil-PH", tr: "tr-TR", ka: "ka-GE", hu: "hu-HU", id: "id-ID", ne: "ne-NP", pl: "pl-PL", ur: "ur-PK" };
  const named = new Intl.DisplayNames(["en"], { type: "language" });
  const LANGS = fs
    .readdirSync(path.resolve("lib/i18n/messages"))
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.slice(0, -5))
    .map((code) => [code, PHONE[code] ?? code, named.of(code) ?? code]);
  const words = (code) => JSON.parse(fs.readFileSync(path.resolve(`lib/i18n/messages/${code}.json`), "utf8"));
  const en = words("en");
  // 2.1: the first screen is the tiles, each its picture, its name and its line, and the
  // bands stand in Arrange sections' list. Each is read as a phone shows it. Until this, the
  // bands were found as `li > a[href]`: from 2.0 that was the computer's grid, hidden on a
  // phone and so never cut, while the phone's own list (`li > div > a`) went unread.
  // Every tile's name and line, whole: the name inside its tile, no word wider than its box, no line clamped.
  const names = (page) =>
    page.evaluate(() =>
      [...document.querySelectorAll("[data-door-tiles] > [data-door]")].map((li) => {
        const box = li.querySelector("a > span")?.getBoundingClientRect();
        const name = li.querySelector("[data-tile-name]");
        const r = name?.getBoundingClientRect();
        const whole = !!box && !!r && box.width > 0 && r.width > 0 && r.top >= box.top + 2 && r.left >= box.left + 1.5 && r.right <= box.right - 1.5 && name.scrollWidth <= name.clientWidth + 1;
        const line = li.querySelector("[data-door-line]");
        // The line inside the tile too, under the name (note 66).
        const l = line?.getBoundingClientRect();
        const lineWhole = !!line && !!box && !!line.textContent.trim() && l.top >= r?.bottom - 1 && l.bottom <= box.bottom - 2 && l.left >= box.left + 1.5 && l.right <= box.right - 1.5 && line.scrollWidth <= line.clientWidth + 1 && line.scrollHeight <= line.clientHeight + 1;
        return { href: li.dataset.door ?? "", text: (whole ? line?.textContent || "no line" : (name?.textContent ?? "")).trim(), cut: !whole || !lineWhole };
      }),
    );
  // Every band's name in the list, whole and alone: in Arrange sections a band carries no line since
  // test build 115 (A: the lines ran past two lines at 360px in 20 languages). A line drawn there,
  // found by its clamp so a renamed class cannot hide one, is a fault too.
  const lines = (page) =>
    page.evaluate(() =>
      [...document.querySelectorAll("[data-door-list] > [data-door] a[href]")]
        .filter((a) => a.getBoundingClientRect().width > 0)
        .map((a) => {
          const box = a.getBoundingClientRect();
          const name = a.querySelector("h2, h3");
          const r = name?.getBoundingClientRect();
          const line = [...a.querySelectorAll("span")].find((s) => !["none", ""].includes(getComputedStyle(s).webkitLineClamp));
          const whole = !!r && r.width > 0 && r.top >= box.top && r.bottom <= box.bottom && name.scrollWidth <= name.clientWidth + 1;
          return { href: a.getAttribute("href") ?? "", text: (line ? `a line: ${line.textContent}` : name?.textContent ?? "").trim(), cut: !whole || !!line };
        }),
    );
  // As Android draws them: every stand-in out of their fonts. It answers
  // how many of their words still have one, which must be none.
  const asAndroid = (page, scope) =>
    page.evaluate((scope) => {
      const words = [...document.querySelectorAll(`${scope} :is(h2, h3, span)`)];
      for (const el of words) {
        el.style.fontFamily = getComputedStyle(el).fontFamily.split(",").map((f) => f.trim()).filter((f) => !/Fallback"?$/.test(f)).join(", ");
      }
      return words.filter((el) => getComputedStyle(el).fontFamily.includes("Fallback")).length;
    }, scope);
  const errors = [];
  for (const [code, locale, name] of LANGS) {
    const { ctx, page, errors: own } = await open({ width: 360, height: 800, phone: true, locale });
    await go(page, "/discover/");
    // In its language: the root says so, and the Saints tile wears its word.
    const saints = { ...en, ...words(code) }["discover.tile.saints"];
    const ready = await page
      .waitForFunction(([c, w]) => document.documentElement.lang === c && [...(document.querySelector('[data-door-tiles] > [data-door="/saints"] [data-tile-name] .door-last')?.childNodes ?? [])].find((n) => n.nodeType === Node.TEXT_NODE)?.data.trim() === w.split(" ").at(-1), [code, saints], { timeout: 20000 })
      .then(() => true, () => false);
    // A script's faces are asked for once its words are drawn.
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.evaluate(() => document.fonts.ready);
    let stuck = 0;
    // Read at 360px and 390px, as drawn here and then as Android draws it.
    const both = async (scope, read, shot) => {
      const cut = [];
      let most = 0;
      for (const android of [false, true]) {
        if (android) {
          stuck += await asAndroid(page, scope);
          await page.waitForTimeout(150);
          await page.evaluate(() => document.fonts.ready);
        }
        for (const width of [360, 390]) {
          await page.setViewportSize({ width, height: 800 });
          await page.waitForTimeout(150);
          const got = await read(page);
          most = Math.max(most, got.length);
          for (const l of got) if (l.cut) cut.push(`${bare(l.href)} at ${width}px${android ? " as Android draws it" : ""} ("${l.text}")`);
          if (!android && width === 360 && ["de", "ru", "ka"].includes(code)) await page.screenshot({ path: path.join(SHOTS, `discover-${shot}-${code}-360.png`), fullPage: true });
        }
      }
      return { most, cut };
    };
    const tiles = await both("[data-door-tiles]", names, "tiles");
    must(
      ready && tiles.most >= 11 && stuck === 0 && tiles.cut.length === 0,
      `${name}: every tile's name and line is whole at 360px and 390px, as drawn here and as Android draws it (${tiles.most} tiles)${ready ? "" : `; Discover never came up in ${name}`}${stuck ? `; ${stuck} kept a stand-in font` : ""}${tiles.cut.length ? `; cut: ${tiles.cut.join("; ")}` : ""}`,
    );
    // Arrange sections: the list of bands, each its name and its line.
    await page.setViewportSize({ width: 360, height: 800 });
    const listed = await page
      .tap("[data-arrange-open]")
      .then(() => page.waitForFunction(() => document.querySelectorAll("[data-door-list] > [data-door]").length >= 10, null, { timeout: 10000 }))
      .then(() => true, () => false);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    stuck = 0;
    const bands = listed ? await both("[data-door-list]", lines, "lines") : { most: 0, cut: [] };
    must(
      listed && bands.most >= 10 && stuck === 0 && bands.cut.length === 0,
      `${name}: every band in Arrange sections shows its name alone and whole at 360px and 390px, as drawn here and as Android draws it (${bands.most} bands)${listed ? "" : "; Arrange sections never showed the list"}${stuck ? `; ${stuck} kept a stand-in font` : ""}${bands.cut.length ? `; cut: ${bands.cut.join("; ")}` : ""}`,
    );
    errors.push(...own.map((e) => `${name}: ${e}`));
    await ctx.close();
  }
  // Who reads the lines (his word, 2026-12-24: "remove the text for orthodox christians since they already know it"):
  // everyone but a reader who has said they are Orthodox. For that reader they are gone from the first paint, so no row
  // moves as the page starts: the tiles are measured before React has run and again at rest.
  for (const [who, set, wanted] of [
    ["a reader who said Practicing", { "purify:level": "practicing", "purify:background": "orthodox" }, false],
    ["a reader who is learning", { "purify:level": "learning", "purify:background": "prefer-not" }, true],
    ["one preparing to be received", { "purify:level": "learning", "purify:background": "orthodox" }, true],
    ["a reader who has said nothing", {}, true],
  ]) {
    const { ctx, page } = await open({ width: 390, height: 844, phone: true, set });
    await page.addInitScript(() => {
      const read = () => {
        const tiles = [...document.querySelectorAll("[data-door-tiles] > [data-door]")];
        if (tiles.length < 10) return void requestAnimationFrame(read);
        window.__first = tiles.map((li) => Math.round(li.getBoundingClientRect().height));
      };
      requestAnimationFrame(read);
    });
    await go(page, "/discover/");
    await page.waitForTimeout(1200);
    const seen = await page.evaluate(() => ({
      first: window.__first ?? [],
      rest: [...document.querySelectorAll("[data-door-tiles] > [data-door]")].map((li) => Math.round(li.getBoundingClientRect().height)),
      lines: [...document.querySelectorAll("[data-door-tiles] [data-door-line]")].filter((l) => l.getBoundingClientRect().height > 0).length,
    }));
    const still = seen.first.length >= 10 && seen.first.slice(0, 6).every((h, i) => Math.abs(h - seen.rest[i]) <= 2);
    must((wanted ? seen.lines >= 11 : seen.lines === 0) && still, `${who}: ${wanted ? "every tile has its line" : "the names alone, no line"} (${seen.lines}), from the first paint${still ? "" : ` (the first row was ${seen.first[0]}px, then ${seen.rest[0]}px)`}`);
    await ctx.close();
  }
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
});
// ---- 49. Community's responses: the lit candle opens a tray over the row, and nothing moves.
// The owner on build 86 (note 80): "it moves the whole UI when you click on
// the guy with his hands up". The praying figure opened Amen, Praying and
// Glory to God inside the row itself, so the row grew a line and every post
// under it dropped (r3-30 measured 40px at 390). His pick, r3-30 A with mark
// 1 of r3-30b: the lit candle opens a small tray over the row, fixed to the
// screen and drawn at the top of the page, because a post is
// content-visibility: auto and clips what spills out of it. No figures on
// prayer: no count beside the candle and none in the tray. The like keeps its.
//
// The website is stood in for: a feed of six posts, the first with a reply,
// and a reader signed in, whose answers it keeps. Measured on the built app:
// the row and the next post before the tap, with the tray up, and after a
// choice, 0px moved; where the tray stands (over the row, its caret on the
// candle, whole on the screen, outside the post; under the row when a bar
// covers the room over it); what puts it down (Escape, a tap elsewhere, which
// opens nothing though a post is a link as large as its card, a scroll, a
// choice); a reply's; its words on the five palettes; English and Filipino at
// 360 and Arabic right to left; and with Purify's motion off, no animation.
//
// And the way a post opens since 2.1 (note 44, "a cleaner, less laggy,
// minimal design"): on a page of its own, its replies under it and the field
// at the foot, with Back to the same place in the feed.
// docs/plans/update-notes/community/feed/checks/walk.mjs does all a reader
// does there, and is run on the same export when Community changes.
await section(49, async () => {
  console.log("\n49. Community's responses open over the row, and nothing moves");
  const words = (code) => JSON.parse(fs.readFileSync(path.resolve(`lib/i18n/messages/${code}.json`), "utf8"));
  const three = (w) => ["amen", "praying", "glory"].map((k) => w[`community.respond.${k}`]);
  const en = words("en");
  const session = JSON.stringify({ access_token: "walk", token_type: "bearer", user: { id: "00000000-0000-4000-8000-000000000000", email: "reader@example.com", created_at: "2026-01-01T00:00:00Z", identities: [], user_metadata: {} } });
  const at = new Date(Date.now() - 3 * 3600e3).toISOString();
  const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  const FIRST = uuid(101);
  const posts = Array.from({ length: 6 }, (_, i) => ({
    id: uuid(101 + i),
    kind: "discussion",
    title: i === 0 ? "A post the walk writes" : `Another post, the ${["second", "third", "fourth", "fifth", "sixth"][i - 1]}`,
    body: "Two short lines of words, so that the row under them stands where a real post's does, and the next post starts where it would.",
    quote_text: null,
    quote_source: null,
    quote_href: null,
    author_name: "Walk",
    author_avatar: null,
    author_handle: null,
    reply_count: i === 0 ? 1 : 0,
    like_count: i === 0 ? 12 : 0,
    dislike_count: 0,
    created_at: at,
    pinned_at: null,
    category: null,
    amen_count: 0,
    praying_count: 0,
    glory_count: i === 0 ? 6 : 0,
  }));
  const reply = { id: uuid(201), post_id: FIRST, body: "A reply, to hold a reply's own row.", author_name: "Walk", author_avatar: null, author_handle: null, like_count: 0, dislike_count: 0, created_at: at, amen_count: 2, praying_count: 0, glory_count: 0 };

  // The website, stood in for. Registered after the shell's own answer, so it
  // is asked first; what it does not know passes on to the shell, which
  // answers nothing from outside the bundle.
  const standIn = async (ctx) => {
    const said = [];
    const held = { posts: {}, replies: {} };
    await ctx.route(/\/api\/community\//, async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin === ORIGIN) return route.fallback();
      const json = (body) => route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": ORIGIN, Vary: "Origin" }, body: JSON.stringify(body) });
      // The public feed. From 2.0 it asks for the saint of the day of both calendars
      // (lib/community/client.ts, feasts=both); a group, a chapter or a category is another ask.
      const feed = [...url.searchParams.keys()].every((k) => k === "feasts");
      if (url.pathname === "/api/community/posts" && req.method() === "GET" && feed) return json({ posts });
      if (url.pathname === `/api/community/posts/${FIRST}/replies` && req.method() === "GET") return json({ replies: [reply] });
      if (url.pathname === "/api/community/mine") return json({ postIds: [], replyIds: [], reactions: { posts: {}, replies: {} }, responses: held, moderator: false });
      if (url.pathname === "/api/community/responses" && req.method() === "POST") {
        const ask = JSON.parse(req.postData() ?? "{}");
        said.push(ask);
        const map = ask.replyId ? held.replies : held.posts;
        const key = ask.replyId ?? ask.postId;
        const mine = new Set(map[key] ?? []);
        if (ask.on) mine.add(ask.kind);
        else mine.delete(ask.kind);
        map[key] = ["amen", "praying", "glory"].filter((k) => mine.has(k));
        const counts = ask.replyId ? { amen: 2, praying: 0, glory: 0 } : { amen: 0, praying: 0, glory: 6 };
        for (const k of map[key]) counts[k] += 1;
        return json({ counts, mine: map[key] });
      }
      return route.fallback();
    });
    return said;
  };
  const community = async ({ width, height = 844, locale, set = {} }) => {
    const opened = await open({ width, height, phone: true, locale, set: { "sb-walk-auth-token": session, "purify.motion": "on", ...set } });
    const said = await standIn(opened.ctx);
    await go(opened.page, "/community/");
    const ready = await opened.page
      .waitForFunction(() => document.querySelectorAll('article [data-response-candle="post"]:not([disabled])').length >= 2, null, { timeout: 20000 })
      .then(() => true, () => false);
    await opened.page.evaluate(() => document.fonts.ready);
    await opened.page.waitForTimeout(800);
    return { ...opened, said, ready };
  };

  // The first post's row in the feed and the top of the post after it; or, on a post's page, its reply's row and the
  // thread's end.
  const rowAndNext = (page, size = "post") =>
    page.evaluate((s) => {
      const feed = [...document.querySelectorAll("article[data-post]")].filter((a) => a.querySelector('[data-response-candle="post"]'));
      const root = s === "reply" ? document.querySelector("[data-post-page] [data-reply]") : feed[0];
      const after = s === "reply" ? document.querySelector("[data-post-page] .post-end") : feed[1];
      const candle = root?.querySelector(`[data-response-candle="${s}"]`);
      if (!candle || !after) return null;
      const row = candle.parentElement.getBoundingClientRect();
      // Lit, it is in the page's full ink, as the post's own title is.
      const ink = document.createElement("i");
      ink.className = "text-ink";
      root.append(ink);
      const lit = getComputedStyle(candle).color === getComputedStyle(ink).color;
      ink.remove();
      return {
        top: row.top,
        bottom: row.bottom,
        next: after.getBoundingClientRect().top,
        tall: document.documentElement.scrollHeight,
        lit,
        figures: (candle.textContent ?? "").trim(),
        like: (root.querySelector("[data-like]")?.textContent ?? "").trim(),
      };
    }, size);
  const moved = (a, b) => (a && b ? Math.max(Math.abs(a.top - b.top), Math.abs(a.bottom - b.bottom), Math.abs(a.next - b.next), Math.abs(a.tall - b.tall)) : NaN);
  const px = (n) => (Number.isFinite(n) ? `${Math.round(n * 10) / 10}px` : "not measured");
  // Brings a candle to the middle of the screen, so no tap has to scroll to it.
  const CANDLE = { post: 'article[data-post] [data-response-candle="post"]', reply: '[data-post-page] [data-response-candle="reply"]' };
  const centre = async (page, size = "post") => {
    await page.evaluate((q) => document.querySelector(q)?.scrollIntoView({ block: "center" }), CANDLE[size]);
    await page.waitForTimeout(400);
  };
  const candle = (page, size = "post") => page.locator(CANDLE[size]).first();
  const addressNow = (page) => page.evaluate(() => `${location.pathname.replace(/\/$/, "")}${location.search}`);
  const trayNow = (page) =>
    page.evaluate(() => {
      const tray = document.querySelector("[data-response-tray]");
      if (!tray) return null;
      const opener = document.querySelector('[data-response-candle][aria-expanded="true"]');
      const t = tray.getBoundingClientRect();
      const c = opener?.getBoundingClientRect();
      const after = getComputedStyle(tray, "::after");
      const choices = [...tray.querySelectorAll("button")];
      return {
        size: tray.getAttribute("data-response-tray"),
        portal: tray.parentElement === document.body && !tray.closest("article"),
        role: tray.getAttribute("role"),
        top: t.top,
        bottom: t.bottom,
        left: t.left,
        right: t.right,
        height: t.height,
        vw: document.documentElement.clientWidth,
        vh: window.innerHeight,
        candle: c ? { top: c.top, bottom: c.bottom, middle: c.left + c.width / 2 } : null,
        caret: t.left + parseFloat(getComputedStyle(tray).borderLeftWidth) + parseFloat(after.left) + parseFloat(after.width) / 2,
        below: tray.hasAttribute("data-below"),
        words: choices.map((b) => (b.textContent ?? "").trim()),
        pressed: choices.map((b) => b.getAttribute("aria-pressed")),
        text: tray.textContent ?? "",
        animation: getComputedStyle(tray).animationName,
        motion: document.documentElement.getAttribute("data-motion"),
        ground: getComputedStyle(tray).backgroundColor,
        inks: choices.map((b) => getComputedStyle(b).color),
        fills: choices.map((b) => getComputedStyle(b).backgroundColor),
      };
    });
  // The tray is read once nothing in it moves, never at a set time. It rises
  // in 180ms, and its words ease to a palette's colours over 200ms
  // (.tap-press), but in this headless browser either can sit pending for
  // some 400ms before it runs: on build 87's export the words were still
  // easing 450ms after a switch to Light and to True black, and were read
  // halfway. A colour easing to or from Parchment's passes through Oklab and
  // is reported as oklab() meanwhile, which is no word's colour at rest.
  const settled = (page) =>
    page
      .waitForFunction(() => {
        const tray = document.querySelector("[data-response-tray]");
        return !!tray && tray.hasAttribute("data-placed") && tray.getAnimations({ subtree: true }).length === 0;
      }, null, { timeout: 4000 })
      .then(() => true, () => false);
  // Where it stands: over the row by the gap (under it when `below`), its
  // caret on the candle's middle, whole on the screen.
  const placed = (tr, gap) => {
    if (!tr?.candle) return { ok: false, says: "no tray, or no candle open" };
    const gapNow = tr.below ? tr.top - tr.candle.bottom : tr.candle.top - tr.bottom;
    const caretOff = tr.caret - tr.candle.middle;
    const whole = tr.left >= 13.5 && tr.right <= tr.vw - 13.5 && tr.top >= 0 && tr.bottom <= tr.vh;
    return {
      ok: Math.abs(gapNow - gap) <= 1 && Math.abs(caretOff) <= 1.5 && whole,
      says: `${tr.below ? "under" : "over"} the row by ${px(gapNow)}, the caret ${px(Math.abs(caretOff))} from the candle's middle, ${Math.round(tr.left)}..${Math.round(tr.right)} of ${tr.vw}${whole ? "" : ", NOT whole on the screen"}`,
    };
  };
  const channel = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const rgbOf = (s) => {
    let m = /^rgba?\(([^)]+)\)$/.exec(s ?? "");
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 };
    }
    m = /^color\(srgb ([^)]+)\)$/.exec(s ?? "");
    if (m) {
      const p = m[1].split(/[\s/]+/).filter(Boolean).map(Number);
      return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p[3] ?? 1 };
    }
    // What the browser reports for a colour mixed or eased in Oklab (Tailwind's
    // own text-paper/60 is one): back to sRGB, as it is drawn.
    m = /^okl(ab|ch)\(([^)]+)\)$/.exec(s ?? "");
    if (m) {
      const p = m[2].split(/[\s/]+/).filter(Boolean).map(Number);
      const [L, A, B] = m[1] === "ab" ? p : [p[0], p[1] * Math.cos((p[2] * Math.PI) / 180), p[1] * Math.sin((p[2] * Math.PI) / 180)];
      const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
      const q = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
      const k = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
      const enc = (v) => 255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
      return {
        r: enc(4.0767416621 * l - 3.3077115913 * q + 0.2309699292 * k),
        g: enc(-1.2684380046 * l + 2.6097574011 * q - 0.3413193965 * k),
        b: enc(-0.0041960863 * l - 0.7034186147 * q + 1.707614701 * k),
        a: p[3] ?? 1,
      };
    }
    return null;
  };
  /**
   * The contrast of a word's ink on the tray's ground, the ink laid over the
   * ground as drawn. NaN, never 0, for a colour it cannot read: the check
   * then names the colour instead of failing the words.
   */
  const ratio = (ink, ground) => {
    const f = rgbOf(ink);
    const g = rgbOf(ground);
    if (!f || !g || [f.r, f.g, f.b, f.a, g.r, g.g, g.b].some((v) => !Number.isFinite(v))) return NaN;
    const flat = { r: f.r * f.a + g.r * (1 - f.a), g: f.g * f.a + g.g * (1 - f.a), b: f.b * f.a + g.b * (1 - f.a) };
    const lum = (c) => 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
    const [x, y] = [lum(flat), lum(g)].sort((p, q) => q - p);
    return Math.round(((x + 0.05) / (y + 0.05)) * 10) / 10;
  };

  // English on a phone 390 wide: the whole of it.
  {
    const { ctx, page, errors, said, ready } = await community({ width: 390 });
    must(ready, "390: the stood-in feed is drawn, a reader signed in");
    await centre(page);
    const before = await rowAndNext(page);
    must(!!before && before.bottom - before.top <= 46, `390: the row is one line, the like, the candle and the replies (${before ? px(before.bottom - before.top) : "no row"} tall)`);
    must(!!before && !before.lit, "390: the candle is quiet until the reader answers");
    must(!!before && before.figures === "" && before.like === "12", `390: no figure beside the candle, and the like keeps its count (${before?.like ?? "no like"})`);
    await page.screenshot({ path: path.join(SHOTS, "community-responses-390-closed.png") });

    await tap(candle(page));
    await settled(page);
    const up = await trayNow(page);
    const during = await rowAndNext(page);
    must(!!up && up.portal && up.role === "group" && up.size === "post", "390: the candle opens a tray drawn at the top of the page, not inside the post");
    must(moved(before, during) < 0.5, `390: with the tray up, the row and the next post have not moved (${px(moved(before, during))})`);
    const where = placed(up, 11);
    must(where.ok && !up?.below, `390: the tray stands ${where.says}`);
    must(up?.words.join(" | ") === three(en).join(" | "), `390: it offers Amen, Praying and Glory to God (${up?.words.join(", ")})`);
    must(!!up && !/\d/.test(up.text) && !/\d/.test(during?.figures ?? "0"), "390: no figure in the tray, none beside the candle");
    must(up?.motion === "full" && up?.animation === "community-tray-in", `390: with motion on it rises out of the candle (${up?.animation})`);
    await page.screenshot({ path: path.join(SHOTS, "community-responses-390-open.png") });

    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    must(!(await trayNow(page)) && moved(before, await rowAndNext(page)) < 0.5, "390: Escape puts it down, and nothing has moved");

    await tap(candle(page));
    await settled(page);
    // By its place on the screen: the post's link lies over its words.
    const title = await page.locator("article[data-post] h2").first().boundingBox();
    await page.touchscreen.tap(title.x + 30, title.y + title.height / 2);
    await page.waitForTimeout(700);
    must(!(await trayNow(page)) && (await addressNow(page)) === "/community", `390: a tap anywhere else puts it down, and does not open the post it lands on (${await addressNow(page)})`);

    await tap(candle(page));
    await settled(page);
    await page.evaluate(() => window.scrollBy(0, 24));
    await page.waitForTimeout(400);
    must(!(await trayNow(page)), "390: a scroll puts it down");
    await page.evaluate(() => window.scrollBy(0, -24));
    await page.waitForTimeout(400);

    // A choice: Amen. The tray goes, the candle lights, and still nothing moves.
    const choosing = await rowAndNext(page);
    await tap(candle(page));
    await settled(page);
    await tap(page.locator("[data-response-tray] button").first());
    await page.waitForTimeout(900);
    const answered = await rowAndNext(page);
    const asked = said.at(-1);
    must(!(await trayNow(page)) && !!answered?.lit, `390: choosing Amen puts the tray down and lights the candle${answered?.lit ? "" : " (it is not lit)"}`);
    must(said.length === 1 && asked?.postId === FIRST && asked?.kind === "amen" && asked?.on === true, `390: and asks the website for Amen on the post, once (${JSON.stringify(said)})`);
    must(moved(choosing, answered) < 0.5 && answered?.figures === "" && answered?.like === "12", `390: nothing has moved, and no figure has appeared (${px(moved(choosing, answered))})`);

    // Open again: the reader's own is lit, the others not, on each of the five palettes.
    await tap(candle(page));
    await settled(page);
    const again = await trayNow(page);
    must(again?.pressed.join(" ") === "true false false", `390: open again, Amen is the reader's own and the others are not (${again?.pressed.join(" ")})`);
    for (const [palette, mode] of [["Dark", null], ["Light", "parchment"], ["True black", "black"], ["Candlelight", "candlelight"], ["Monastery", "monastery"]]) {
      await page.evaluate((m) => (m ? document.documentElement.setAttribute("data-reading-mode", m) : document.documentElement.removeAttribute("data-reading-mode")), mode);
      // The words at rest in this palette, once they have finished easing to it.
      const rested = await settled(page);
      const tr = await trayNow(page);
      // The reader's own is filled: its word reads on its own fill, and the fill stands out of the tray.
      const held = ratio(tr?.inks[0], tr?.fills[0]);
      const out = ratio(tr?.fills[0], tr?.ground);
      const rest = Math.min(ratio(tr?.inks[1], tr?.ground), ratio(tr?.inks[2], tr?.ground));
      const read = [rest, held, out].every(Number.isFinite);
      must(
        rested && !!tr && read && rest >= 4.5 && held >= 4.5 && out >= 3,
        `390, ${palette}: ${read ? `the words read on the tray, ${rest} to 1, and the reader's own on its fill, ${held} to 1, which stands out ${out} to 1` : `the words' colours could not be read (${tr?.inks.join(", ")}; ${tr?.fills.join(", ")})`} (${tr?.ground}${rested ? "" : "; still moving after 4s"})`,
      );
      if (tr) await page.screenshot({ path: path.join(SHOTS, `community-responses-${mode ?? "dark"}.png`), clip: { x: 0, y: Math.max(0, Math.floor(tr.top) - 24), width: 390, height: 150 } });
    }
    await page.evaluate(() => document.documentElement.removeAttribute("data-reading-mode"));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);

    // With the row just under the bar there is no room over it: the tray stands under it.
    const lift = await page.evaluate(() => {
      const c = document.querySelector('article[data-post] [data-response-candle="post"]');
      if (!c) return null;
      let edge = 0;
      for (const el of document.querySelectorAll('[data-screen-edge="top"]')) {
        const r = el.getBoundingClientRect();
        if (r.height > 0 && r.top < innerHeight / 2 && getComputedStyle(el).visibility !== "hidden") edge = Math.max(edge, r.bottom);
      }
      return c.parentElement.getBoundingClientRect().top - (edge + 10);
    });
    await page.evaluate((y) => window.scrollBy(0, y ?? 0), lift);
    await page.waitForTimeout(600);
    await tap(candle(page));
    await settled(page);
    const under = await trayNow(page);
    const low = placed(under, 11);
    must(!!under?.below && low.ok, `390: with a bar over the room above the row, the tray stands ${low.says}`);
    await page.screenshot({ path: path.join(SHOTS, "community-responses-390-under.png") });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);

    // The post's own page: the replies' button opens it, with the thread and the field to answer in, and a reply's row has
    // the same tray.
    await page.evaluate(() => window.scrollTo(0, 0));
    await centre(page);
    const stood = await rowAndNext(page);
    await tap(page.locator('article[data-post] [data-response-candle="post"] ~ button').first());
    const thread = await page
      .waitForFunction(() => !!document.querySelector('[data-post-page] [data-response-candle="reply"]:not([disabled])'), null, { timeout: 10000 })
      .then(() => true, () => false);
    await page.waitForTimeout(700);
    must(thread && (await addressNow(page)) === `/community?post=${FIRST}`, `390: the post opens on a page of its own, and its reply has a candle of its own (${await addressNow(page)})`);
    if (thread) {
      const open = await page.evaluate(() => {
        const feed = document.querySelector("[data-community]");
        const field = document.querySelector("[data-post-page] [data-reply-box]")?.getBoundingClientRect();
        const bar = document.querySelector("[data-tab-bar]")?.getBoundingClientRect();
        return { title: document.querySelector("[data-post-page] h1")?.textContent ?? "", feedSeen: !!feed && feed.getClientRects().length > 0, field: field ? Math.round(field.bottom) : null, bar: bar ? Math.round(bar.top) : null };
      });
      must(open.title === posts[0].title && !open.feedSeen, `390: the post is whole on it, and the feed is out of sight (${open.title})`);
      must(open.field !== null && open.bar !== null && open.field <= open.bar && open.bar - open.field <= 24, `390: the field to answer in stands at the foot, over the tab bar (to ${open.field} of ${open.bar})`);
      await page.screenshot({ path: path.join(SHOTS, "community-post-390.png") });
      await centre(page, "reply");
      const beforeReply = await rowAndNext(page, "reply");
      await tap(candle(page, "reply"));
      await settled(page);
      const small = await trayNow(page);
      const duringReply = await rowAndNext(page, "reply");
      const spot = placed(small, 9);
      must(small?.size === "reply" && spot.ok, `390: a reply's tray stands ${spot.says}`);
      must(moved(beforeReply, duringReply) < 0.5, `390: with a reply's tray up, its row and the thread's end have not moved (${px(moved(beforeReply, duringReply))})`);
      await page.screenshot({ path: path.join(SHOTS, "community-responses-390-reply.png") });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
    }
    await tap(page.locator("[data-back-bar] button").first());
    await page.waitForTimeout(1000);
    const back = await rowAndNext(page);
    must((await addressNow(page)) === "/community" && moved(stood, back) < 1, `390: Back gives the feed again, in the same place (${px(moved(stood, back))} off)`);
    must(errors.length === 0, `390: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A narrow phone, in English, in Filipino (the longest words) and in Arabic,
  // right to left: the tray stands whole over the row, and nothing moves.
  for (const [code, locale] of [["en", undefined], ["fil", "tl-PH"], ["ar", "ar-EG"]]) {
    const where = `${code} at 360`;
    const w = words(code);
    const { ctx, page, errors, ready } = await community({ width: 360, height: 740, locale });
    must(ready, `${where}: the stood-in feed is drawn`);
    await centre(page);
    const before = await rowAndNext(page);
    await tap(candle(page));
    await settled(page);
    const tr = await trayNow(page);
    const after = await rowAndNext(page);
    const spot = placed(tr, 11);
    must(spot.ok && !tr?.below, `${where}: the tray stands ${spot.says}`);
    must(tr?.words.join(" | ") === three(w).join(" | "), `${where}: in the reader's words (${tr?.words.join(", ")})`);
    must(moved(before, after) < 0.5, `${where}: the row and the next post have not moved (${px(moved(before, after))})`);
    await page.screenshot({ path: path.join(SHOTS, `community-responses-360-${code}.png`) });
    await page.keyboard.press("Escape");
    must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Purify's motion off: the tray is simply there.
  {
    const { ctx, page, ready } = await community({ width: 390, set: { "purify.motion": "off" } });
    must(ready, "motion off: the stood-in feed is drawn");
    await centre(page);
    await tap(candle(page));
    await settled(page);
    const still = await trayNow(page);
    must(still?.motion === "reduce" && still?.animation === "none", `motion off: the tray does not rise, it is there (${still?.motion}, ${still?.animation})`);
    await ctx.close();
  }
});
// ---- 47. Making a post in Community, a page of its own (1.8).
// The owner's pick of r3-24, "B, a page of its own" (his note 69 of build 86,
// "So I want this create a post screen revamped"): the open form left the
// feed for a page over everything, the kind's picture at its head, the kinds
// as a saint's page's doors, who reads it and Post at the thumb, riding the
// keyboard (components/community/ComposePage.tsx). lib/community/compose.ts
// holds what each way in opens on, and its test holds the rules; this is the
// built app opening it all four ways a reader can (the feed, a parish group,
// Start a conversation under a Bible chapter, the Ask a Priest tab), signed
// in as the walk's stand-in reader with no network, so the feed says it
// could not load while the row and the page, which are the device's own,
// are all there.
//
// A headless browser has no keyboard, so one is stood in, raised and lowered
// by hand (window.__keyboard), apart from the focus: a phone gives the field
// its focus at once and then slides its keyboard up over a moment, and while
// it does nothing on the page may move but the foot, which rides up on it.
await section(47, async () => {
  console.log("\n47. Making a post in Community, a page of its own");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  must(inBundle(OUT, "/community/"), "/community/ is in the bundle");
  const session = JSON.stringify({ access_token: "walk", token_type: "bearer", user: { id: "00000000-0000-4000-8000-000000000000", email: "reader@example.com", created_at: "2026-01-01T00:00:00Z", identities: [], user_metadata: { display_name: "Walk Reader" } } });
  // Two lines in the reader's Florilegium, verbatim (King James), for Share a line.
  const JOHN_3_16 = "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.";
  const GAL_6_2 = "Bear ye one another's burdens, and so fulfil the law of Christ.";
  const florilegia = JSON.stringify([
    {
      id: "walk-gathering",
      title: "Walk",
      createdAt: 1,
      updatedAt: 2,
      items: [
        { id: "walk-john-3-16", addedAt: 2, kind: "scripture", text: JOHN_3_16, reference: "John 3:16", book: "john", chapter: 3, verse: 16 },
        { id: "walk-gal-6-2", addedAt: 1, kind: "scripture", text: GAL_6_2, reference: "Galatians 6:2", book: "galatians", chapter: 6, verse: 2 },
      ],
    },
  ]);
  const KEYBOARD = 300;
  const GROUP = "11111111-2222-4333-8444-555555555555";
  const handKeyboard = () => {
    const target = new EventTarget();
    let up = 0;
    const vv = {
      get width() { return innerWidth; },
      get height() { return innerHeight - up; },
      offsetTop: 0,
      offsetLeft: 0,
      get pageTop() { return scrollY; },
      get pageLeft() { return scrollX; },
      scale: 1,
      onresize: null,
      onscroll: null,
      addEventListener: (...a) => target.addEventListener(...a),
      removeEventListener: (...a) => target.removeEventListener(...a),
      dispatchEvent: (e) => target.dispatchEvent(e),
    };
    try {
      Object.defineProperty(window, "visualViewport", { configurable: true, get: () => vv });
    } catch {
      return;
    }
    window.__keyboard = (px) => {
      if (up === px) return;
      up = px;
      target.dispatchEvent(new Event("resize"));
    };
  };
  // The page as it stands: what it opened on, and where its parts are.
  const measure = (page) =>
    page.evaluate(() => {
      const root = document.querySelector("[data-compose-page]");
      if (!root) return null;
      const box = (sel) => {
        const el = root.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: Math.round(r.top), bottom: Math.round(r.bottom) };
      };
      const text = (sel) => (root.querySelector(sel)?.textContent ?? "").replace(/\s+/g, " ").trim();
      const words = root.querySelector("[data-compose-words] textarea");
      const send = root.querySelector("[data-compose-send]");
      return {
        kind: root.getAttribute("data-compose-kind"),
        folded: root.hasAttribute("data-folded"),
        title: text("[data-compose-title]"),
        picture: root.querySelector("[data-compose-picture] img")?.getAttribute("src") ?? "",
        doors: [...root.querySelectorAll("[data-compose-door]")].map((b) => `${b.getAttribute("data-compose-door")}${b.getAttribute("aria-pressed") === "true" ? "*" : ""}`).join(" "),
        audience: text("[data-compose-audience]"),
        send: text("[data-compose-send]"),
        sendOn: Boolean(send) && !send.disabled,
        about: text("[data-compose-about]"),
        card: text("[data-compose-card]"),
        note: Boolean(root.querySelector("[data-compose-note]")),
        head: box("[data-compose-title]"),
        doorsBox: box("[data-compose-doors]"),
        field: box("[data-compose-field]"),
        words: box("[data-compose-words]"),
        foot: box("[data-compose-foot]"),
        sendBox: box("[data-compose-send]"),
        strip: box("[data-compose-strip]"),
        writing: Boolean(words) && document.activeElement === words,
        draft: words?.value ?? "",
        visible: Math.round(window.visualViewport.height),
        inner: innerHeight,
        overlay: document.body.dataset.overlayOpen === "1",
        tabBar: (() => {
          const bar = document.querySelector("[data-tab-bar]");
          return !bar ? "none" : bar.getAttribute("aria-hidden") === "true" && getComputedStyle(bar).opacity === "0" ? "aside" : "showing";
        })(),
      };
    });
  const opened = (page) => page.waitForFunction(() => !!document.querySelector("[data-compose-page]"), null, { timeout: 10000 }).then(() => page.waitForTimeout(800), () => {});
  const shut = async (page) => {
    await tap(page.locator("[data-compose-close]"));
    await page.waitForTimeout(500);
    return page.evaluate(() => !document.querySelector("[data-compose-page]") && document.body.dataset.overlayOpen !== "1");
  };
  const row = (page) => page.waitForFunction(() => !!document.querySelector('[data-composer] [data-compose-open="field"]'), null, { timeout: 20000 }).then(
    () => page.evaluate(() => (document.querySelector('[data-compose-open="field"]')?.textContent ?? "").trim()),
    () => null,
  );
  const tops = (m) => ["head", "doorsBox", "field", "words"].map((k) => `${k} ${m?.[k]?.top ?? "?"}`).join(", ");
  const held = (a, b) => ["head", "doorsBox", "field", "words"].every((k) => a?.[k] && b?.[k] && Math.abs(a[k].top - b[k].top) <= 1);

  for (const [width, height] of [[390, 844], [360, 740]]) {
    const where = `${width}x${height}`;
    const { ctx, page, errors } = await open({ width, height, phone: true, set: { "sb-walk-auth-token": session, "purify:florilegia": florilegia } });
    await page.addInitScript(handKeyboard);
    await go(page, "/community/");

    // 1. The feed: the folded row stays, and its field opens the page on a discussion.
    const asks = await row(page);
    must(asks === en["community.composePrompt"], `${where}, the feed: the folded row stays, its field asking "${asks ?? "no row"}"`);
    await tap(page.locator('[data-compose-open="field"]'));
    await opened(page);
    const rest = await measure(page);
    must(
      Boolean(rest) && rest.kind === "discussion" && rest.title === en["community.composeTitle"] && rest.doors === "discussion* question share" && !rest.folded,
      `${where}, the feed: its field opens a page of its own on a discussion, three doors under its head (${rest ? `${rest.kind}, "${rest.title}", ${rest.doors}` : "no page"})`,
    );
    must(rest?.picture === "/discover/tiles/chat.webp", `${where}: Pentecost at its head (${rest?.picture || "none"})`);
    must(
      rest?.audience === en["community.postingPublicly"] && rest.send === en["community.post"] && !rest.sendOn,
      `${where}: who reads it beside Post at the foot, Post waiting for words ("${rest?.audience}", "${rest?.send}")`,
    );
    must(Boolean(rest?.overlay) && rest.tabBar !== "showing", `${where}: over everything, the tab bar stepped aside behind it (${rest?.tabBar})`);
    must(Boolean(rest?.writing), `${where}: the words have the cursor as it opens`);
    if (width === 390) await page.screenshot({ path: path.join(SHOTS, "compose-feed.png") });

    // The keyboard comes: nothing on the page moves, and the foot rides up on it.
    const stood = await page.evaluate(() => typeof window.__keyboard === "function" && window.visualViewport.height === innerHeight);
    must(stood, `${where}: the keyboard is stood in, and down`);
    const down = await measure(page);
    await page.evaluate((px) => window.__keyboard(px), KEYBOARD);
    await page.waitForTimeout(600);
    const up = await measure(page);
    must(held(down, up), `${where}: nothing moves as the keyboard comes, the title, the doors, the title field and the words where they were (${tops(down)}; then ${tops(up)})`);
    must(
      Boolean(down?.foot && up?.foot) && Math.abs(down.foot.bottom - down.inner) <= 1 && up.visible <= up.inner - KEYBOARD + 1 && Math.abs(up.foot.bottom - up.visible) <= 1 && up.sendBox.bottom <= up.visible,
      `${where}: who reads it and Post ride up on the keyboard (the foot's end ${down?.foot?.bottom} of ${down?.inner}, then ${up?.foot?.bottom} on a keyboard from ${up?.visible})`,
    );
    must(Boolean(up?.words) && up.words.top < up.foot.top - 20, `${where}: the words are still in view above it (at ${up?.words?.top}, the foot from ${up?.foot?.top})`);
    if (width === 390) await page.screenshot({ path: path.join(SHOTS, "compose-keyboard.png") });

    // The first words fold the head: the doors pin as a slim row under the bar, the words under it.
    await page.keyboard.type("Reading John 3 tonight.");
    await page.waitForTimeout(1000);
    const typed = await measure(page);
    must(
      Boolean(typed?.folded && typed.strip && typed.words) && typed.words.top >= typed.strip.bottom - 1 && typed.foot.bottom <= typed.visible + 1 && typed.sendOn,
      `${where}: the first words fold the head under the bar, the words below it and Post lit on the keyboard (${typed?.folded ? "folded" : "not folded"}, the row to ${typed?.strip?.bottom}, the words from ${typed?.words?.top})`,
    );
    if (width === 390) await page.screenshot({ path: path.join(SHOTS, "compose-typed.png") });
    await page.evaluate(() => window.__keyboard(0));
    must(await shut(page), `${where}: its close button puts it away, and the feed is back`);
    await tap(page.locator('[data-compose-open="field"]'));
    await opened(page);
    const again = await measure(page);
    must(again?.draft === "Reading John 3 tonight.", `${where}: closing keeps the draft for the next opening ("${again?.draft ?? "no page"}")`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    must(await page.evaluate(() => !document.querySelector("[data-compose-page]")), `${where}: Escape closes it too`);

    if (width === 390) {
      // Share a line: the newest line gathered stands as the card it becomes in the feed. One way in
      // at the top of the feed since 2.1 (the fifty, 34): the field, then the page's Share a line.
      must(await page.evaluate(() => !document.querySelector('[data-compose-open="share"]')), "the top of the feed has one way to write, the field");
      await tap(page.locator('[data-compose-open="field"]'));
      await opened(page);
      await tap(page.locator('[data-compose-door="share"]'));
      await page.waitForTimeout(400);
      const share = await measure(page);
      must(
        share?.kind === "share" && share.title === en["community.shareALine"] && share.picture === "/premium/scribe.v1.webp" && share.doors === "discussion question share*",
        `the page's Share a line turns it to Share a line, under St Prochorus writing (${share ? `${share.kind}, ${share.picture}, ${share.doors}` : "no page"})`,
      );
      must(Boolean(share?.card.includes(JOHN_3_16.slice(0, 40)) && share.card.includes("John 3:16")) && share.sendOn, `the newest line stands as its card, Post lit ("${share?.card.slice(0, 50) ?? ""}")`);
      await tap(page.locator('[data-compose-line="walk-gal-6-2"]'));
      await page.waitForTimeout(400);
      const picked = await measure(page);
      must(Boolean(picked?.card.includes(GAL_6_2.slice(0, 30)) && picked.card.includes("Galatians 6:2")), `a tap on another line makes it the card ("${picked?.card.slice(0, 50) ?? ""}")`);
      await page.screenshot({ path: path.join(SHOTS, "compose-share.png") });
      must(await shut(page), "and closing it brings back the feed");

      // The Ask a Priest chip: a question, under the Three Hierarchs, sent as Ask.
      await tap(page.getByRole("button", { name: en["community.filterQuestions"], exact: true }).first());
      await page.waitForTimeout(700);
      const askRow = await row(page);
      must(askRow === en["community.askPrompt"], `Ask a Priest chosen: the field asks "${askRow ?? "no row"}"`);
      await tap(page.locator('[data-compose-open="field"]'));
      await opened(page);
      const ask = await measure(page);
      must(
        ask?.kind === "question" && ask.title === en["community.askAPriest"] && ask.doors === "discussion question* share" && ask.picture === "/icons/prayer/three-hierarchs.v2.jpg",
        `it opens on a question under the Three Hierarchs (${ask ? `${ask.kind}, "${ask.title}", ${ask.picture}` : "no page"})`,
      );
      must(Boolean(ask?.note) && ask.send === en["community.askSend"] && ask.audience === en["community.postingPublicly"], `its note under the seal, Ask at the thumb, and public as before ("${ask?.send}", "${ask?.audience}")`);
      await page.screenshot({ path: path.join(SHOTS, "compose-ask.png") });
      must(await shut(page), "and it closes back to the questions");

      // A parish group: two doors, the group's own words; the post goes to the group alone.
      await go(page, "/");
      await go(page, `/community/#group-${GROUP}`);
      const groupRow = await row(page);
      must(groupRow === en["community.composePromptGroup"], `a parish group: the row asks "${groupRow ?? "no row"}"`);
      await tap(page.locator('[data-compose-open="field"]'));
      await opened(page);
      const group = await measure(page);
      must(
        group?.kind === "discussion" && group.title === en["community.composeTitleGroup"] && group.doors === "discussion* share" && group.audience === en["community.postingToGroup"],
        `it opens with two doors and the group's words ("${group?.title}", ${group?.doors}, "${group?.audience}")`,
      );
      await page.screenshot({ path: path.join(SHOTS, "compose-group.png") });
      must(await shut(page), "and closes back to the group's conversation");

      // Start a conversation under a Bible chapter: the page opens straight from it, about it.
      await go(page, "/bible/john/3/");
      await page.waitForTimeout(1500);
      const start = page.locator('a[href*="about=john"]').first();
      if (await start.count()) {
        await start.scrollIntoViewIfNeeded().catch(() => {});
        await tap(start);
      } else {
        // The chapter shows the way only where the build has Community on.
        say("47, the chapter", "no Start a conversation in this build; its address is opened instead");
        await go(page, "/community/?about=john%2F3#conversations");
      }
      await opened(page);
      const chapter = await measure(page);
      const aboutJohn = en["community.aboutChapter"].replace("{chapter}", "John 3");
      must(
        chapter?.kind === "discussion" && chapter.about === aboutJohn && chapter.title === en["community.composeTitle"],
        `Start a conversation under John 3 opens the page on a discussion about it ("${chapter?.about ?? "no page"}")`,
      );
      must(
        Boolean(chapter?.picture) && (chapter.picture.endsWith("/covers/john.v1.jpg") || chapter.picture === "/sections/bible.jpg"),
        `St John's cover at its head, or with no signal the plate the apps carry (${chapter?.picture || "none"})`,
      );
      await page.screenshot({ path: path.join(SHOTS, "compose-chapter.png") });
      const landed = await shut(page);
      const feed = await page.evaluate(() => location.pathname);
      must(landed && /^\/community\/?$/.test(feed) && (await row(page)) !== null, `closing it lands in the feed (${feed})`);
    }
    must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 48. Prayers: the day's three, the four ways and the prayer book (2.1, N25).
// His words with Android 122 in his hand, "prayer section for redesigns and revamp in design" and "i want a full
// redesign". What he saw there: words across Christ's face, the Evening prayers twice, four kinds of card and a
// description cut off. So on the page a phone holds: no word stands on an icon, each prayer is offered once, every name
// is whole, and the hour's prayer has its name and its one Begin on the first screen. Then what a finger does: a wing
// tapped, or the icons drawn across, turns the three and moves nothing else; the icon in the middle opens its prayer and
// lands in that page's head; Back finds the three as they were left. At three hours, at 360 and 390, with motion off, and
// on a tablet. The source is held by lib/prayers/__tests__/{prayersHome,trip,book}.test.ts.
await section(48, async () => {
  console.log("\n48. Prayers: the day's three, the four ways and the prayer book");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const HOURS = { morning: "2026-10-31T09:41:00", midday: "2026-10-31T12:30:00", evening: "2026-10-31T19:30:00" };
  const ICON = { morning: "anastasis", midday: "crucifixion", evening: "christ-pantocrator" };
  const ORDER = Object.keys(HOURS);
  const WAYS = ["/prayers/learning", "/prayers/prayer-rope", "/chants", "/prayers/hours"];
  /** The two beside the one in the middle: the one before it in the day, then the one after. */
  const beside = (id) => [ORDER[(ORDER.indexOf(id) + 2) % 3], ORDER[(ORDER.indexOf(id) + 1) % 3]];

  const opened = async (page, when) => {
    await page.clock.setFixedTime(new Date(HOURS[when]));
    await go(page, "/prayers/");
    await page.waitForFunction((part) => document.querySelector("[data-trip]")?.getAttribute("data-now") === part, when, { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(900);
  };
  /** The head of the page as it stands. */
  const three = (page) =>
    page.evaluate(() => {
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height };
      };
      const trip = document.querySelector("[data-trip]");
      const lit = trip?.getAttribute("data-lit") ?? null;
      const panels = [...(trip?.querySelectorAll("[data-panel]") ?? [])].map((a) => {
        const img = a.querySelector("img");
        return { id: a.getAttribute("data-panel"), href: a.getAttribute("href"), src: img?.getAttribute("src") ?? "", in: !!img?.complete && img.naturalWidth > 0, ...box(a) };
      });
      const says = trip?.querySelector(`.ph-says > [data-of="${lit}"]`);
      const begin = says?.querySelector("a");
      // Every word drawn at the head of the page, by its own ink: nothing may stand on an icon.
      const words = [];
      const walk = document.createTreeWalker(document.querySelector(".ph-open") ?? document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent.trim()) continue;
        const s = getComputedStyle(n.parentElement);
        if (s.visibility === "hidden" || Number(s.opacity) === 0) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) if (r.width > 1) words.push({ text: n.textContent.trim().slice(0, 30), x: r.left, y: r.top, r: r.right, b: r.bottom });
      }
      const tabs = document.querySelector("[data-tab-bar] > div")?.getBoundingClientRect();
      return {
        at: location.pathname,
        y: Math.round(scrollY),
        lit,
        now: trip?.getAttribute("data-now") ?? null,
        panels,
        words,
        name: says?.querySelector("h2")?.textContent?.trim() ?? null,
        line: says?.querySelector("p")?.innerText?.replace(/\s+/g, " ").trim() ?? null,
        begin: begin ? { text: begin.innerText.trim(), href: begin.getAttribute("href"), ...box(begin) } : null,
        beside: [...(trip?.querySelectorAll(".ph-side") ?? [])].map((p) => [...p.children].find((s) => getComputedStyle(s).visibility !== "hidden")?.textContent?.trim() ?? null),
        tabs: tabs?.height ? tabs.top : innerHeight,
      };
    });
  const onIcons = (t) => t.words.filter((w) => t.panels.some((p) => Math.min(w.r, p.r) - Math.max(w.x, p.x) > 1 && Math.min(w.b, p.b) - Math.max(w.y, p.y) > 1)).map((w) => `"${w.text}"`);
  const middle = (t) => t.panels.find((p) => p.id === t.lit);
  const settled = (page) => page.waitForTimeout(700);

  for (const [size, hours] of [[{ width: 390, height: 844 }, ORDER], [{ width: 360, height: 740 }, ["morning"]]]) {
    for (const when of hours) {
      const where = `${size.width}px, ${when}`;
      const { ctx, page, errors } = await open({ ...size, phone: true });
      await opened(page, when);
      const t = await three(page);
      const mid = middle(t);
      const title = en[`prayers.rule.${when}.title`];
      must(t.lit === when && t.name === title && t.line?.startsWith(en["prayers.timeline.now"]), `${where}: the hour's prayer is the one in the middle, said as now ("${t.name}", "${t.line}")`);
      must(
        t.panels.length === 3 && t.panels.every((p) => p.in && p.src.includes(ICON[p.id])) && !!mid && Math.abs((mid.x + mid.r) / 2 - size.width / 2) <= 1 && t.panels.filter((p) => p !== mid).every((p) => p.h < mid.h * 0.5 && p.x >= -0.5 && p.r <= size.width + 0.5),
        `${where}: its icon whole in the middle and the other two beside it, all three in (${t.panels.map((p) => `${p.id} ${Math.round(p.w)}x${Math.round(p.h)}`).join(", ")})`,
      );
      must(t.beside.join("|") === beside(when).map((id) => en[`prayers.timeline.part.${id}`]).join("|"), `${where}: each of the two named under it (${t.beside.join(", ")})`);
      const over = onIcons(t);
      must(t.words.length > 6 && over.length === 0, `${where}: no word stands on an icon${over.length ? `: ${over.join(", ")}` : ` (${t.words.length} lines read)`}`);
      must(t.begin?.text === en["today.prayNow.begin"] && bare(t.begin.href) === `/prayers/${when}#begin` && t.begin.b <= t.tabs && t.begin.h >= 48, `${where}: its name and one Begin on the first screen, above the tab bar (Begin ends at ${Math.round(t.begin?.b ?? -1)}, the bar at ${Math.round(t.tabs)})`);
      await page.screenshot({ path: path.join(SHOTS, `prayers-${when}-${size.width}.png`) });

      // A wing tapped: it comes to the middle, and nothing else on the page moves.
      const [, next] = beside(when);
      await tap(page.locator(`[data-trip] [data-panel="${next}"]`));
      await settled(page);
      const turned = await three(page);
      must(turned.at === t.at && turned.lit === next && turned.name === en[`prayers.rule.${next}.title`] && !turned.line?.startsWith(en["prayers.timeline.now"]), `${where}: a tap on ${next} brings it to the middle, and opens nothing ("${turned.name}", "${turned.line}")`);
      must(turned.y === t.y && Math.abs(turned.begin.y - t.begin.y) <= 1 && Math.abs(turned.begin.h - t.begin.h) <= 1 && onIcons(turned).length === 0, `${where}: and nothing under it moves (Begin at ${Math.round(t.begin.y)}, then ${Math.round(turned.begin.y)})`);

      // A finger across the icons: the same, the other way.
      if (size.width === 390 && when === "morning") {
        const cdp = await ctx.newCDPSession(page);
        const at = { x: 195, y: Math.round((mid.y + mid.b) / 2) };
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] });
        for (let i = 1; i <= 8; i++) {
          await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: at.x + i * 14, y: at.y }] });
          await page.waitForTimeout(16);
        }
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await settled(page);
        const drawn = await three(page);
        must(drawn.lit === when && drawn.at === t.at && Math.abs(middle(drawn).x - mid.x) <= 1, `${where}: a finger drawn across brings the morning back to the middle, and opens nothing (${drawn.lit})`);
        await tap(page.locator(`[data-trip] [data-panel="${next}"]`));
        await settled(page);
      }

      // The one in the middle opens its prayer, its own icon at that page's head; Back finds the three as they were left.
      await tap(page.locator(`[data-trip] [data-panel="${next}"]`));
      await page.waitForFunction((to) => location.pathname.startsWith(to), `/prayers/${next}`, { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(900);
      const head = await page.evaluate(() => ({ at: location.pathname, icon: null }));
      head.icon = await onTheIcon(page, "[data-prayer-head-picture]");
      must(bare(head.at) === `/prayers/${next}` && head.icon.src.includes(ICON[next]) && head.icon.whole && head.icon.over.length === 0, `${where}: the icon in the middle opens its prayer, and stands at that page's head, whole, with nothing on it (${head.at}, ${head.icon.src}, ${head.icon.says}${head.icon.over.length ? `; on it ${head.icon.over.join(", ")}` : ""})`);
      await page.goBack();
      await page.waitForFunction(() => /^\/prayers\/?$/.test(location.pathname) && !!document.querySelector("[data-trip]"), null, { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(900);
      const back = await three(page);
      must(bare(back.at) === "/prayers" && back.lit === next && back.now === when, `${where}: back, the three stand as they were left (${back.lit} in the middle, ${back.now} the hour's)`);

      const out = await page.evaluate(sticksOut);
      must(out.length === 0, `${where}: nothing past the screen's edge${out.length ? ": " + out.join(" | ") : ""}`);
      must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
      await ctx.close();
    }
  }

  // A small old phone, 360 by 640, with its clock over the page and its three keys under it: the name and Begin stand whole
  // between the two bars there too, and in larger letters no name slips behind the icon in the middle. In Android 127 only the
  // upper edge of Begin showed over the tab bar, and at 150% "Evening" ran behind the icon.
  for (const [when, letters] of [["midday", 1], ["evening", 1], ["midday", 1.5]]) {
    const where = `360x640, ${when}, letters at ${letters * 100}%`;
    const { ctx, page, errors } = await open({ width: 360, height: 640, phone: true });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 24, topMax: 24, bottom: 48, bottomMax: 48, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
    if (letters !== 1) {
      await ctx.addInitScript((v) => {
        const set = () => {
          const h = document.documentElement?.style;
          h?.setProperty("-webkit-text-size-adjust", `${v * 100}%`);
          h?.setProperty("--letters", String(v));
        };
        set();
        document.addEventListener("DOMContentLoaded", () => {
          set();
          window.dispatchEvent(new Event("purify:letters"));
        });
      }, letters);
    }
    await opened(page, when);
    const t = await three(page);
    const over = onIcons(t);
    // A third of what stands between the bars there, at the least.
    must(t.begin?.b <= t.tabs - 8 && middle(t).h >= 140, `${where}: Begin whole above the tab bar, under an icon that is still large (Begin ends at ${Math.round(t.begin?.b ?? -1)}, the bar at ${Math.round(t.tabs)}, the icon ${Math.round(middle(t)?.w ?? 0)}x${Math.round(middle(t)?.h ?? 0)})`);
    must(t.words.length > 6 && over.length === 0, `${where}: no word stands on an icon${over.length ? `: ${over.join(", ")}` : ` (${t.words.length} lines read)`}`);
    must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  /** Every picture and name under the head, each brought into view first. */
  const under = async (page) => {
    await page.evaluate(async () => {
      for (const img of document.querySelectorAll(".ph-ways img, [data-prayer-book] img")) {
        img.scrollIntoView({ block: "center" });
        for (let i = 0; i < 40 && !(img.complete && img.naturalWidth); i++) await new Promise((r) => setTimeout(r, 50));
      }
    });
    return page.evaluate(() => {
      const one = (a, name) => {
        const r = a.getBoundingClientRect();
        const cut = [...a.querySelectorAll("h3, small, .ui-words")].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2 || getComputedStyle(e).textOverflow === "ellipsis").length;
        const img = [...a.querySelectorAll("img")].at(-1);
        return { href: a.getAttribute("href"), name, in: !!img?.complete && img.naturalWidth > 0, cut, x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
      };
      return {
        ways: [...document.querySelectorAll(".ph-ways > a")].map((a) => one(a, a.querySelector("h3")?.textContent?.trim())),
        groups: [...document.querySelectorAll("[data-prayer-book] h3")].map((h) => h.textContent.trim()),
        rows: [...document.querySelectorAll("[data-prayer-book] a.ui-row")].map((a) => one(a, a.querySelector(".ui-words")?.firstChild?.textContent?.trim())),
        every: [...document.querySelectorAll(".ph a[href]")].map((a) => a.getAttribute("href")),
      };
    });
  };
  for (const size of [{ width: 360, height: 740 }, { width: 820, height: 1180 }]) {
    const where = `${size.width}px`;
    const { ctx, page, errors } = await open({ ...size, phone: true });
    await opened(page, "morning");
    const u = await under(page);
    const across = new Set(u.ways.map((w) => w.x)).size;
    must(u.ways.map((w) => bare(w.href)).join(" ") === WAYS.join(" ") && u.ways.every((w) => w.in && w.cut === 0) && across === (size.width < 600 ? 2 : 4), `${where}: the four ways to pray, ${across} across, each with its drawing in and its words whole (${u.ways.map((w) => w.name).join(", ")})`);
    must(u.groups.length === 6 && u.rows.length >= 15 && u.rows.every((r) => r.in && r.cut === 0 && r.h >= 52 && r.name), `${where}: the prayer book stands open, ${u.rows.length} prayers in ${u.groups.length} groups, every one with its icon and its whole name${u.rows.some((r) => !r.in || r.cut) ? `; not so: ${u.rows.filter((r) => !r.in || r.cut).map((r) => r.name).join(", ")}` : ""}`);
    const twice = u.every.filter((h, i) => u.every.indexOf(h) !== i);
    must(twice.length === 0, `${where}: each prayer is offered once (${twice.join(", ") || "none twice"})`);
    const gone = u.every.map((h) => bare(h).split("#")[0]).filter((h) => builtAsNotFound(`${h}/`));
    must(gone.length === 0, `${where}: and every one of the ${u.every.length} links has its page in this build${gone.length ? `; not: ${gone.join(", ")}` : ""}`);
    if (size.width > 600) {
      await page.evaluate(() => window.scrollTo(0, 0));
      const t = await three(page);
      must(t.begin.x >= Math.max(...t.panels.map((p) => p.r)) - 1 && onIcons(t).length === 0, `${where}: on a tablet the icons stand at one side and the words at the other (the icons end at ${Math.round(Math.max(...t.panels.map((p) => p.r)))}, Begin starts at ${Math.round(t.begin.x)})`);
      await page.screenshot({ path: path.join(SHOTS, "prayers-820.png") });
    } else {
      // One search: no field on the page, and the bar's magnifier opens turned to Prayers.
      const fields = await page.evaluate(() => [...document.querySelectorAll("[data-search-door], input[type=search]")].filter((e) => e.getClientRects().length > 0 && e.getBoundingClientRect().width > 0).length);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(400);
      await tap(page.locator(`[data-route-content] [data-tab-topbar] button[aria-label="${en["search.open"]}"]`).first());
      await page.waitForFunction(() => !!document.querySelector("[data-search-screen]:not([hidden]) [data-search-chips] [data-on]"), null, { timeout: 10000 }).catch(() => {});
      const door = await page.evaluate(() => document.querySelector("[data-search-screen]:not([hidden]) [data-search-chips] [data-on]")?.getAttribute("data-door") ?? null);
      must(fields === 0 && door === "prayers", `${where}: one search: no field on the page (${fields}), and the bar's magnifier opens turned to Prayers (${door})`);
    }
    const out = await page.evaluate(sticksOut);
    must(out.length === 0, `${where}: nothing past the screen's edge${out.length ? ": " + out.join(" | ") : ""}`);
    must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // With Purify's motion off the three are simply there. What is pressed dims under the finger all the same.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify.motion": "off" } });
    await opened(page, "morning");
    await tap(page.locator('[data-trip] [data-panel="midday"]'));
    const still = await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done({ motion: document.documentElement.dataset.motion, lit: document.querySelector("[data-trip]")?.getAttribute("data-lit"), moving: document.getAnimations().filter((a) => a.effect?.target?.closest?.("[data-trip]") && a.animationName !== "press-dim").map((a) => `${a.transitionProperty ?? a.animationName} on ${a.effect.target.className || a.effect.target.tagName}`) }))));
    must(still.motion === "reduce" && still.lit === "midday" && still.moving.length === 0, `with motion off the icon tapped is in the middle at once, and nothing glides (${still.motion}, ${still.lit}, ${still.moving.join("; ") || "nothing moving"})`);
    must(errors.length === 0, `motion off: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 50. A Community profile, free and with Plus (drawn anew for N41 and N47, 2027-01-02).
// A band of cloth with its hem, the face in its round on the hem at the start, the name under it, then one page to
// scroll: the reader's words, their saint, their verse, the facts, the badges and the posts. No doors. A free reader's
// profile is black, white and grey; a Plus member's may wear the Church's colors and gold, and a theme is a whole look
// of its own. No streak, and the streak's badges are prayer rope medals with no number. The sheet is one height from its
// first frame, nothing on it is blurred, and what moves plays once and then stands (N47).
// The export has no server, so the walk plays the website: SAMPLE
// readers answer /api/community/profile and a verse's words /api/bible/verse
// (no one real, nothing from production). Each profile is opened the app's
// way, /community/#@handle, on all five palettes.
await section(50, async () => {
  console.log("\n50. A Community profile, free and with Plus");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const none = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };
  const since = (d) => `2026-${d}T00:00:00Z`;
  const base = {
    avatar: null,
    verified: false,
    tier: null,
    private: false,
    postsHidden: false,
    nameDay: null,
    prayerRequest: null,
    nowReading: null,
    clergy: null,
  };
  // A free reader, as the server serves one: Plus kept off, colours in grey.
  const FREE = {
    ...base,
    handle: "john.sample",
    name: "John",
    joinedAt: since("09-12"),
    bio: "Catechumen. Learning the Hours one at a time.",
    status: "Reading the Psalter this month",
    patronSaint: { slug: "john-chrysostom", name: "St. John Chrysostom" },
    favoriteVerse: { ref: "john/1/5", label: "John 1:5", href: "/bible/john/1#v5" },
    cosmetics: none,
    badges: [
      { id: "psalter", since: since("10-01") },
      { id: "gospels", since: since("10-04") },
      { id: "first_share", since: since("09-20") },
      { id: "streak_7", since: since("10-08") },
      { id: "early_reader", since: since("09-12") },
      { id: "bug_hunter", since: since("10-12") },
    ],
    posts: [{ id: "walk-post", kind: "discussion", title: "Which psalms are read at the Ninth Hour?", excerpt: "", quoteSource: null, createdAt: since("10-30"), likes: 0, replies: 0 }],
    parish: "St. Nicholas, Dallas",
    links: [{ kind: "instagram", label: "@john.sample", href: "https://www.instagram.com/john.sample" }],
  };
  // A Plus member: the Theotokos' blue for the banner and the theme, the
  // candle frame, gold dust, the gilded name, Dome light over the banner.
  const PLUS = {
    ...base,
    handle: "herman.sample",
    name: "Herman",
    tier: "plus",
    joinedAt: since("07-03"),
    bio: "Reader at our parish. Slowly learning Byzantine chant.",
    status: "Learning the Paschal Canon by heart",
    patronSaint: { slug: "herman-of-alaska", name: "St. Herman of Alaska" },
    // Its words with it, as the website sends them since 2.1; the free reader's come as they came before.
    favoriteVerse: { ref: "matthew/5/8", label: "Matthew 5:8", href: "/bible/matthew/5#v8", text: "Blessed are the pure in heart: for they shall see God." },
    cosmetics: { ...none, bannerColor: "#1f3a6b", themePrimary: "#1f3a6b", themeAccent: "#0b1424", decoration: "candle", effect: "gold-dust", nameColor: "gilded", bannerMotion: "rays" },
    badges: [
      { id: "plus", since: null },
      { id: "gospels", since: since("08-02") },
      { id: "lent", since: since("04-12") },
      { id: "streak_40", since: since("09-14") },
      { id: "early_reader", since: since("07-03") },
      { id: "translator", since: since("10-20") },
    ],
    // First Year as the website sends it since 2.1, beside the list the store's apps read; the free reader's is worked out in the app.
    laterBadges: [{ id: "first_year", since: null }],
    posts: [],
    parish: null,
    links: [],
  };
  // A reader with many posts (2.1, his word of 2026-12-11: "you are allowed to scroll down and theres
  // nothing bug"): their Posts door is taller than the card can show, so About once scrolled on into
  // the room the posts kept.
  const MANY = {
    ...FREE,
    handle: "paul.sample",
    name: "Paul",
    links: [],
    posts: Array.from({ length: 14 }, (_, i) => ({ id: `walk-many-${i}`, kind: "discussion", title: `Question ${i + 1} on the Hours`, excerpt: "", quoteSource: null, createdAt: since("10-30"), likes: 0, replies: 0 })),
  };
  const PEOPLE = { [FREE.handle]: FREE, [PLUS.handle]: PLUS, [MANY.handle]: MANY };
  const VERSES = {
    "john/1/5": "And the light shineth in darkness; and the darkness comprehended it not.",
    "matthew/5/8": "Blessed are the pure in heart: for they shall see God.",
  };
  const cors = { "Access-Control-Allow-Origin": ORIGIN, Vary: "Origin" };

  async function opened(set = {}, size = {}) {
    const o = await open({ width: 390, height: 844, phone: true, ...size, set });
    // The website, played by the walk. Registered after the shell's own
    // route, so they are asked first.
    await o.ctx.route(/\/api\/community\/profile\?/, (route) => {
      const h = new URL(route.request().url()).searchParams.get("h") ?? "";
      const profile = PEOPLE[h];
      return route.fulfill(profile
        ? { status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ profile }) }
        : { status: 404, contentType: "application/json", headers: cors, body: JSON.stringify({ error: "Profile not found." }) });
    });
    await o.ctx.route(/\/api\/bible\/verse\?/, (route) => {
      const q = new URL(route.request().url()).searchParams;
      const text = VERSES[`${q.get("book")}/${q.get("chapter")}/${q.get("verse")}`];
      return route.fulfill(text
        ? { status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ name: "", verses: [{ n: Number(q.get("verse")), text }] }) }
        : { status: 404, contentType: "application/json", headers: cors, body: "{}" });
    });
    return o;
  }

  // The first time the app's way in; then, on Community already, by the
  // address's #@handle alone, as a shared link does (a pushed address with
  // only a new hash tells the page nothing).
  async function show(page, handle) {
    const where = await page.evaluate(() => location.pathname).catch(() => "");
    if (where.startsWith("/community")) await page.evaluate((h) => { location.hash = `@${h}`; }, handle);
    else await go(page, `/community/#@${handle}`);
    await page
      .waitForFunction(
        (h) => {
          const card = document.querySelector("[data-profile-card]");
          return !!card && card.innerText.includes(`@${h}`) && !!card.querySelector("#profile-badges");
        },
        handle,
        { timeout: 25000 },
      )
      .catch(() => {});
    // The badges are built once the sheet has risen; a moment more for what fades in.
    await page.waitForTimeout(900);
  }

  // Every colour the card wears, from every element and its ::before and
  // ::after, read in OKLCH as lib/ui/goldTone.ts reads it.
  const colours = (page) =>
    page.evaluate(() => {
      const card = document.querySelector("[data-profile-card]");
      if (!card) return null;
      const lin = (c) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
      const lch = (r, g, b) => {
        const [R, G, B] = [r, g, b].map(lin);
        const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
        const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
        const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
        const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
        const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
        const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
        const h = (Math.atan2(bb, a) * 180) / Math.PI;
        return { L, C: Math.hypot(a, bb), h: h < 0 ? h + 360 : h };
      };
      const found = [];
      // How strongly it is laid on: 1 with no alpha, a fraction with one.
      const alphaOf = (v) => (v === undefined ? 1 : v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v));
      const read = (text, where) => {
        if (!text || text === "none") return;
        for (const m of text.matchAll(/rgba?\(([\d.]+),?\s*([\d.]+),?\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\)/g)) {
          const alpha = alphaOf(m[4]);
          if (alpha === 0) continue;
          found.push({ where, value: m[0], alpha, ...lch(+m[1], +m[2], +m[3]) });
        }
        for (const m of text.matchAll(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\)/g)) {
          const alpha = alphaOf(m[4]);
          if (alpha === 0) continue;
          found.push({ where, value: m[0], alpha, ...lch(m[1] * 255, m[2] * 255, m[3] * 255) });
        }
        for (const m of text.matchAll(/oklab\(([\d.]+)(%?)\s+(-?[\d.]+)\s+(-?[\d.]+)(?:\s*\/\s*([\d.]+%?))?\)/g)) {
          const alpha = alphaOf(m[5]);
          if (alpha === 0) continue;
          const a = +m[3];
          const b = +m[4];
          const h = (Math.atan2(b, a) * 180) / Math.PI;
          found.push({ where, value: m[0], alpha, L: m[2] ? m[1] / 100 : +m[1], C: Math.hypot(a, b), h: h < 0 ? h + 360 : h });
        }
      };
      const PROPS = ["color", "backgroundColor", "backgroundImage", "borderTopColor", "boxShadow", "fill", "stroke", "stopColor", "textShadow", "filter"];
      for (const el of [card, ...card.querySelectorAll("*")]) {
        for (const pseudo of [null, "::before", "::after"]) {
          const cs = getComputedStyle(el, pseudo);
          if (pseudo && (cs.content === "none" || cs.content === "normal")) continue;
          const name = `${el.tagName.toLowerCase()}.${String(el.getAttribute("class") ?? "").split(" ")[0]}${pseudo ?? ""}`;
          for (const p of PROPS) read(cs[p], `${name} ${p}`);
        }
      }
      return found;
    });
  const gold = (c) => c.h >= 60 && c.h <= 115 && c.C >= 0.06 && c.L >= 0.36;
  // A colour a reader would see as one: a hue (the four greys are 0.012 at
  // most), laid on at a tenth of its strength or more. The house's own
  // shadow, its ink grey at 6% (globals.css --shadow-sm, rgba(73, 66, 78,
  // 0.06), 0.022 for its faint violet cast), is shade, not colour: it marks
  // the card's grab handle on every profile, Plus or not.
  const hued = (c) => c.C >= 0.02 && c.alpha >= 0.1;
  const list = (cs) => [...new Set(cs.map((c) => `${c.where}: ${c.value}`))].slice(0, 4).join("; ");

  const face = (page) =>
    page.evaluate(() => {
      const card = document.querySelector("[data-profile-card]");
      const r = (el) => (el ? el.getBoundingClientRect() : null);
      const cs = (el) => (el ? getComputedStyle(el) : null);
      const name = card?.querySelector("#profile-name");
      const disc = card?.querySelector(".pf-disc");
      const hem = card?.querySelector(".pf-hem");
      const status = card?.querySelector("[data-profile-status]");
      const all = card ? [card.parentElement, ...card.parentElement.querySelectorAll("*")] : [];
      return {
        card: card ? { left: r(card).left, top: Math.round(r(card).top), width: r(card).width, height: Math.round(r(card).height) } : null,
        themed: card?.classList.contains("theme-island") ?? false,
        top: card?.querySelector("[data-profile-top]")?.getAttribute("data-profile-top") ?? null,
        cloth: card?.querySelector(".pf-cloth > .pf-weave") ? cs(card.querySelector(".pf-cloth > .pf-weave")).backgroundColor : null,
        // Drawn in the page, and nothing of the sheet is a picture in a style, which is a page of its own to the browser (N47).
        woven: (card?.querySelectorAll(".pf-cloth > .pf-weave pattern path").length ?? 0) > 2 && !all.some((el) => (cs(el).backgroundImage ?? "").includes("data:image/svg")),
        // The round stands half on the cloth: its middle is the hem's own.
        disc: disc ? { left: r(disc).left, size: r(disc).width, mid: r(disc).top + r(disc).height / 2 } : null,
        hem: hem ? { top: r(hem).top, bottom: r(hem).bottom } : null,
        nameX: name ? r(name).left : null,
        nameSize: cs(name)?.fontSize ?? "",
        nameFont: cs(name)?.fontFamily ?? "",
        nameWeight: cs(name)?.fontWeight ?? "",
        nameColour: cs(name?.querySelector("span"))?.color ?? "",
        nameClass: name?.querySelector("span")?.className ?? "",
        ground: cs(card)?.backgroundColor ?? "",
        status: status ? { text: status.textContent, bg: cs(status).backgroundColor, border: cs(status).borderTopWidth } : null,
        doors: card?.querySelectorAll("[role=tab]").length ?? -1,
        parts: [...(card?.querySelectorAll(".pf-part > h3") ?? [])].map((h) => h.textContent.trim()),
        frame: card?.querySelector(".pf-disc [data-frame]")?.getAttribute("data-frame") ?? null,
        effect: card?.querySelector("[data-effect]")?.getAttribute("data-effect") ?? null,
        motion: card?.querySelector("[data-light]")?.getAttribute("data-light") ?? null,
        feet: card?.querySelectorAll(".pf-foot").length ?? 0,
        // Nothing of the sheet, nor what lies over the page behind it, is blurred or filtered (N47).
        filtered: all.filter((el) => { const c = cs(el); return (c.filter && c.filter !== "none") || (c.backdropFilter && c.backdropFilter !== "none"); }).map((el) => String(el.className?.baseVal ?? el.className).split(" ")[0] || el.tagName),
        text: card?.innerText ?? "",
      };
    });
  /** What still moves inside the sheet, and what would for ever. */
  const moving = (page) =>
    page.evaluate(() => {
      const card = document.querySelector("[data-profile-card]");
      const runs = document.getAnimations().filter((a) => card?.contains(a.effect?.target ?? null));
      return { now: runs.filter((a) => a.playState === "running").map((a) => a.animationName ?? a.transitionProperty ?? "?"), forEver: runs.filter((a) => a.effect.getComputedTiming().iterations === Infinity).map((a) => a.animationName ?? "?") };
    });

  // The luminance contrast of two computed colours, as WCAG reckons it.
  const contrast = (a, b) => {
    const rgb = (s) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    const lum = ([r, g, b]) => [r, g, b].map((c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
    const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };

  // ── Dark, the way the owner draws it: every check.
  {
    const { ctx, page, errors } = await opened();
    await show(page, FREE.handle);
    const f = await face(page);
    must(Boolean(f.card), "a free reader's profile opens over Community, from /community/#@handle");
    must(f.top === "plain" && f.woven, `a free reader with no banner has the plain cloth, woven (${f.top}${f.woven ? "" : ", no cloth"})`);
    must(
      Boolean(f.disc && f.hem) && f.disc.left - f.card.left <= 24 && f.disc.mid >= f.hem.top && f.disc.mid <= f.hem.bottom && Math.abs(f.nameX - f.disc.left) <= 2,
      `the face stands on the hem at the start, and the name under it (the face ${Math.round(f.disc?.left ?? -1)}px in, its middle at ${Math.round(f.disc?.mid ?? -1)}, the hem ${Math.round(f.hem?.top ?? -1)} to ${Math.round(f.hem?.bottom ?? -1)}; the name ${Math.round(f.nameX ?? -1)}px in)`,
    );
    must(/dm sans/i.test(f.nameFont) && f.nameWeight === "600" && f.nameSize === "28px", `the name is DM Sans at 600, 28px (${f.nameFont.split(",")[0]} ${f.nameWeight}, ${f.nameSize})`);
    must(Boolean(f.status) && f.status.text.includes(FREE.status) && /^rgba\(0, 0, 0, 0\)$|transparent/.test(f.status.bg) && f.status.border === "0px", `the status is one line of their own, no bubble (${f.status ? `${f.status.bg}, border ${f.status.border}` : "missing"})`);
    must(!/streak/i.test(f.text) && !/\b\d+-day\b/.test(f.text), "no streak on the profile, and no count of days");
    must(f.doors === 0 && f.parts.join("|") === [en["profile.tabBadges"], en["profile.tabPosts"]].join("|"), `one page, no doors: the badges and the posts stand under the words (${f.doors} doors; ${f.parts.join(", ") || "no parts"})`);
    must(f.filtered.length === 0, `nothing of it is blurred or filtered${f.filtered.length ? `: ${f.filtered.slice(0, 4).join(", ")}` : ""}`);
    const rest = await moving(page);
    must(rest.now.length === 0 && rest.forEver.length === 0, `and at rest nothing on it moves (${[...rest.now, ...rest.forEver].slice(0, 4).join(", ") || "still"})`);
    const free = await colours(page);
    must(Array.isArray(free) && free.length > 20 && free.filter(gold).length === 0, `a free profile wears no gold (${free ? list(free.filter(gold)) || `${free.length} colours, none gold` : "no card"})`);
    must(Array.isArray(free) && free.filter(hued).length === 0, `nor any colour but black, white and grey (${free ? list(free.filter(hued)) || "none" : "no card"})`);
    must(f.frame === null && f.effect === null && f.motion === null && !/name-color/.test(f.nameClass), "and none of Plus: no frame, no effect, no moving banner, no name colour");

    // About: the patron, his icon (its rights settled), his name day; the verse whole, Open and Share.
    const about = await page.evaluate(() => {
      const patron = document.querySelector("[data-profile-patron]");
      const img = patron?.querySelector("img");
      const verse = document.querySelector("[data-profile-verse]");
      return {
        patron: patron?.getAttribute("data-profile-patron") ?? null,
        patronText: patron?.textContent ?? "",
        icon: img ? { src: img.getAttribute("src"), ok: img.complete && img.naturalWidth > 0 } : null,
        verse: verse?.textContent ?? "",
        buttons: [...(verse?.querySelectorAll("a, button") ?? [])].map((b) => b.getAttribute("aria-label")),
      };
    });
    must(about.patron === "john-chrysostom" && about.icon?.ok && /\/saints\/icons\/john-chrysostom[^/]*\.jpg$/.test(about.icon.src ?? ""), `the patron saint's card shows his icon from the bundle (${about.icon ? `${about.icon.src}, ${about.icon.ok ? "loaded" : "not loaded"}` : "no icon"})`);
    // The date is held together, so its space is one that does not break.
    must(about.patronText.replace(/\u00a0/g, " ").includes(en["profile.patronNameDay"].replace("{date}", "November 13")), `and his name day (${about.patronText.replace(/\s+/g, " ").trim()})`);
    must(about.verse.includes(VERSES["john/1/5"]) && about.verse.includes(en["reading.collection.kjv"]), `the verse is a card, word for word, with its Bible (${about.verse.replace(/\s+/g, " ").slice(0, 90)})`);
    must(about.buttons.includes(en["today.verse.openChapter"]) && about.buttons.includes(en["today.verse.shareAsPicture"]), `that opens and shares (${about.buttons.join(", ")})`);
    await page.screenshot({ path: path.join(SHOTS, "profile-free.png") });

    // Share: the picture sheet stands over the profile, and closing it leaves the profile.
    if (await tap(page.getByRole("button", { name: en["today.verse.shareAsPicture"], exact: true }))) {
      await page.waitForFunction((t) => !!document.querySelector(`[role=dialog][aria-label="${t}"] canvas`), en["picture.title"], { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(900);
      const over = await page.evaluate((t) => {
        const sheet = document.querySelector(`[role=dialog][aria-label="${t}"]`);
        const canvas = sheet?.querySelector("canvas");
        if (!canvas) return null;
        const r = canvas.getBoundingClientRect();
        return sheet.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      }, en["picture.title"]);
      must(over === true, `Share opens the verse's picture over the profile (${over === null ? "no picture sheet" : over ? "on top" : "under the profile"})`);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(700);
      const after = await page.evaluate((t) => ({ sheet: !!document.querySelector(`[role=dialog][aria-label="${t}"]`), card: !!document.querySelector("[data-profile-card]") }), en["picture.title"]);
      must(!after.sheet && after.card, `Escape closes the picture and leaves the profile open (${after.sheet ? "the picture stayed" : after.card ? "ok" : "the profile closed too"})`);
    }

    // Badges: a case of medals, the tapped one lit with its meaning; the rope with no number.
    const CASE = '[data-profile-card] section[aria-labelledby="profile-badges"]';
    await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: "center" }), CASE);
    await page.waitForTimeout(300);
    if (await tap(page.locator(`${CASE} button:has([data-medal="streak_7"])`))) {
      await page.waitForTimeout(500);
      const badges = await page.evaluate((sel) => {
        const panel = document.querySelector(sel);
        const medal = panel?.querySelector('button [data-medal="streak_7"]');
        return {
          medals: [...(panel?.querySelectorAll("button [data-medal]") ?? [])].map((m) => m.getAttribute("data-medal")),
          pressed: panel?.querySelector('button[aria-pressed="true"] [data-medal]')?.getAttribute("data-medal") ?? null,
          // The knots are one ring of round dots (components/community/profile/ProfileBadges.tsx, dotted): as many as its length holds. The rim's own beads are finer, at 41.2.
          knots: medal ? [...medal.querySelectorAll('circle[stroke-dasharray]:not([r="41.2"])')].map((c) => Math.round((2 * Math.PI * c.r.baseVal.value) / parseFloat(c.getAttribute("stroke-dasharray").trim().split(/[\s,]+/)[1]))) : [],
          words: medal ? medal.textContent : null,
          meaning: [...(panel?.querySelectorAll('[aria-live] > :not([aria-hidden="true"])') ?? [])].map((el) => el.textContent).join(" "),
        };
      }, CASE);
      const due = FREE.badges.flatMap((b) => (b.id === "early_reader" ? [b.id, "first_year"] : [b.id]));
      must(badges.medals.join() === due.join(), `the badges are a case of ${due.length} medals, First Year after Early Reader (${badges.medals.join(", ")})`);
      must(badges.pressed === "streak_7" && badges.meaning.includes(en["profile.badgeAbout.streak_7"]), `the medal tapped is lit, and says what it means (${badges.pressed}: ${badges.meaning.slice(0, 60)})`);
      must(badges.knots.length > 0 && badges.knots.every((n) => n === 7) && badges.words === "", `Seven Days is a prayer rope of seven knots, with no number (${badges.knots.join(", ") || "no"} knots, words "${badges.words}")`);
      await page.screenshot({ path: path.join(SHOTS, "profile-free-badges.png") });
      // Choosing a badge moves nothing (build 95 note 12, "badge UI moving"): the card under the case keeps one height
      // for every badge's words. Every badge tapped in turn, with motion on, read on every frame while it settles.
      const held = [];
      for (const b of FREE.badges) {
        if (!(await tap(page.locator(`${CASE} #badge-${b.id} button`)))) continue;
        for (let i = 0; i < 8; i++) {
          held.push(
            await page.evaluate((sel) => {
              const sheet = document.querySelector("[data-profile-card]")?.getBoundingClientRect();
              const foot = document.querySelector(sel)?.querySelector("[aria-live]")?.getBoundingClientRect();
              return { top: Math.round(sheet?.top ?? -1), card: Math.round(foot?.height ?? -1) };
            }, CASE),
          );
          await page.waitForTimeout(50);
        }
      }
      const tops = [...new Set(held.map((h) => h.top))];
      const heights = [...new Set(held.map((h) => h.card))];
      must(
        held.length === FREE.badges.length * 8 && tops.length === 1 && heights.length === 1,
        `choosing each of the ${FREE.badges.length} badges moves nothing: the sheet's top and the card's height hold (tops ${tops.join(", ")}; card ${heights.join(", ")}px)`,
      );
    }
    // Under the badges, their posts; and once the head has gone up, whose profile it is stands at the top.
    const foot = await page.evaluate(async () => {
      const card = document.querySelector("[data-profile-card]");
      const body = card?.querySelector(".overflow-y-auto");
      const bar = card?.querySelector(".pf-bar");
      const before = bar?.hasAttribute("data-on") ?? null;
      body?.scrollTo({ top: body.scrollHeight });
      await new Promise((r) => setTimeout(r, 500));
      const said = { before, after: bar?.hasAttribute("data-on") ?? null, name: bar?.textContent?.trim() ?? "", posts: card?.querySelector('section[aria-labelledby="profile-posts"]')?.textContent ?? "" };
      body?.scrollTo({ top: 0 });
      await new Promise((r) => setTimeout(r, 500));
      return { ...said, back: bar?.hasAttribute("data-on") ?? null };
    });
    must(foot.posts.includes(FREE.posts[0].title), `their posts stand under the badges (${foot.posts.replace(/\s+/g, " ").trim().slice(0, 60) || "nothing"})`);
    must(foot.after === true && foot.name === FREE.name && foot.back === false, `scrolled, the sheet's top says whose it is, and at its head it does not (${foot.name || "no name"}; down ${foot.after}, up again ${foot.back})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  // ── A reader with many posts, on a phone and on a computer (2.1, his word of 2026-12-11: "you are allowed to scroll
  // down and theres nothing"). The sheet is as tall for them as for a reader with one post, its foot is its last post,
  // and there is no empty room under it.
  for (const [width, height, phone] of [[390, 844, true], [1280, 900, false]]) {
    const { ctx, page } = await opened({}, { width, height, phone });
    const measure = () =>
      page.evaluate(async () => {
        const card = document.querySelector("[data-profile-card]");
        const body = card?.querySelector(".overflow-y-auto");
        const last = [...(card?.querySelectorAll(".pf-post") ?? [])].pop();
        if (!card || !body || !last) return null;
        const c = card.getBoundingClientRect();
        body.scrollTo({ top: body.scrollHeight });
        await new Promise((r) => setTimeout(r, 300));
        const under = Math.round(body.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom);
        const out = { top: Math.round(c.top), height: Math.round(c.height), scroll: Math.round(body.scrollHeight - body.clientHeight), posts: card.querySelectorAll(".pf-post").length, under };
        body.scrollTo({ top: 0 });
        return out;
      });
    await show(page, FREE.handle);
    const one = await measure();
    await show(page, MANY.handle);
    await page.waitForTimeout(400);
    const many = await measure();
    must(Boolean(one && many) && one.top === many.top && one.height === many.height, `${width}px: a reader with one post and one with ${MANY.posts.length} have one sheet (${[one, many].map((m) => (m ? `${m.top}/${m.height}` : "none")).join(", ")})`);
    must(Boolean(many) && many.posts === MANY.posts.length && many.scroll > (one?.scroll ?? 0), `${width}px: it scrolls through all ${MANY.posts.length} posts (${many ? `${many.posts} posts, ${many.scroll}px` : "none"})`);
    must(Boolean(one && many) && [one, many].every((m) => m.under >= 8 && m.under <= 72), `${width}px: and ends under the last of them, with no empty room (${[one, many].map((m) => (m ? `${m.under}px` : "none")).join(", ")})`);
    await ctx.close();
  }
  // With motion on and the profile answering late, as a phone's network does, that sheet goes up once and never
  // back (N47): it went to its full height as the words came and sank again. On his phone's size, where About alone
  // is shorter than the sheet may stand.
  {
    const { ctx, page } = await opened({}, { width: 434, height: 964, phone: true });
    await ctx.route(/\/api\/community\/profile\?/, async (route) => {
      await new Promise((r) => setTimeout(r, 700));
      return route.fallback();
    });
    await go(page, "/community/");
    await page.waitForTimeout(1200);
    await page.evaluate(() => {
      window.__tall = [];
      let watched = null;
      const look = () => {
        const card = document.querySelector("[data-profile-card]");
        if (card && card !== watched) {
          watched = card;
          // Made after the sheet's own, so it reads the height the frame shows.
          requestAnimationFrame(() => new ResizeObserver(() => window.__tall.push(Math.round(card.getBoundingClientRect().height))).observe(card));
        }
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await page.evaluate((h) => { location.hash = `@${h}`; }, MANY.handle);
    await page.waitForTimeout(2600);
    const tall = await page.evaluate(() => window.__tall.slice());
    const most = Math.max(0, ...tall);
    const last = tall[tall.length - 1] ?? 0;
    must(tall.length > 0 && most - last <= 2, `a sheet opened late goes up once and stays there (${tall[0] ?? "none"}px, at most ${most}px, then ${last}px)`);
    await ctx.close();
  }
  {
    const { ctx, page, errors } = await opened();
    await show(page, PLUS.handle);
    const f = await face(page);
    const plus = await colours(page);
    must(f.top === "banner" && f.cloth === "rgb(31, 58, 107)" && f.woven, `a Plus member's band is their own color, the Theotokos' blue, woven (${f.top}, ${f.cloth})`);
    must(f.themed && f.feet === 1, `their theme is a look of its own, and its hem ends the page (${f.themed ? "themed" : "no theme"}, ${f.feet} at the foot)`);
    must(f.frame === "candle", `in the candle frame (${f.frame})`);
    must(Array.isArray(plus) && plus.some(gold), `and may wear gold (${plus ? list(plus.filter(gold)) : "no card"})`);
    must(/name-color-gilded/.test(f.nameClass) && f.effect === "gold-dust" && f.motion === "rays", `the gilded name, gold dust on the band, Dome light (${f.nameClass.split(" ").pop()}; ${f.effect}; ${f.motion})`);
    must(f.filtered.length === 0, `nothing of it is blurred or filtered${f.filtered.length ? `: ${f.filtered.slice(0, 4).join(", ")}` : ""}`);
    // The effect keeps to the band: no speck stands over a word.
    const inBand = await page.evaluate(() => [...document.querySelectorAll("[data-profile-card] .pf-scene")].every((el) => el.closest(".pf-cloth")));
    must(inBand, "the effect keeps to the band");
    // It plays once: within its longest way everything has come to rest, and nothing was ever to go on for ever.
    const began = Date.now();
    let left = await moving(page);
    const forEver = left.forEver;
    while (left.now.length > 0 && Date.now() - began < 12000) {
      await page.waitForTimeout(250);
      left = await moving(page);
    }
    must(left.now.length === 0 && forEver.length === 0, `what moves on it plays once and then stands (${left.now.length ? `still moving: ${left.now.slice(0, 4).join(", ")}` : `at rest after ${((Date.now() - began) / 1000).toFixed(1)}s`}${forEver.length ? `; for ever: ${forEver.slice(0, 4).join(", ")}` : ""})`);
    const flame = await page.evaluate(() => {
      const el = document.querySelector('[data-profile-card] .pf-disc [data-frame="candle"] .af-flame');
      return el ? { name: getComputedStyle(el).animationName, fill: getComputedStyle(el).fill } : null;
    });
    must(flame?.name === "pf-flame" && flame.fill === "rgb(255, 255, 255)", `the candle's flame is the Lampada's, white (${flame ? `${flame.fill}, ${flame.name}` : "no flame"})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await page.screenshot({ path: path.join(SHOTS, "profile-plus.png") });
    await ctx.close();
  }

  // ── Smoother (build 95 note 13, "make the profile system even smoother"; N47, "less laggy profile system"),
  // with motion on, every frame read. The sheet stands at its one height from the first frame it is drawn, and the
  // profile, which answers late here as a phone's network does, comes into it without moving its top or its height.
  // Flicked away, it leaves at the finger's own speed.
  {
    const { ctx, page, errors } = await opened();
    await ctx.route(/\/api\/community\/profile\?/, async (route) => {
      await new Promise((r) => setTimeout(r, 700));
      return route.fallback();
    });
    await go(page, "/community/");
    await page.waitForTimeout(1200);
    await page.evaluate(() => {
      window.__frames = [];
      let watched = null;
      let seen = 0;
      const read = () => {
        const card = document.querySelector("[data-profile-card]");
        const r = card?.getBoundingClientRect();
        window.__frames.push({
          t: performance.now(),
          top: r ? Math.round(r.top) : null,
          loading: !!card?.querySelector("[aria-busy]"),
          h: r ? Math.round(r.height) : null,
        });
        // What is drawn, not what a frame callback sees first: a frame callback
        // runs before layout, and the sheet holds its height in its own
        // ResizeObserver, after layout and before the frame is drawn. This one
        // is made after the sheet's (it waits three frames), so it is called
        // after it and reads the height the frame shows.
        if (card && card !== watched && ++seen > 3) {
          watched = card;
          new ResizeObserver(() => {
            const last = window.__frames[window.__frames.length - 1];
            if (last) last.top = Math.round(card.getBoundingClientRect().top);
          }).observe(card);
        }
        if (window.__frames.length < 2000) requestAnimationFrame(read);
      };
      requestAnimationFrame(read);
    });
    const frames = () => page.evaluate(() => window.__frames.splice(0));
    await page.evaluate((h) => { location.hash = `@${h}`; }, FREE.handle);
    await page.waitForTimeout(2600);
    const opening = (await frames()).filter((f) => f.top !== null);
    const came = opening.findIndex((f, i) => i > 0 && opening[i - 1].loading && !f.loading);
    const tall = [...new Set(opening.map((f) => f.h))];
    const after = came > 0 ? [...new Set(opening.slice(came - 1).map((f) => f.top))] : [];
    must(came > 0 && tall.length === 1 && after.length === 1, `the sheet has one height from its first frame, and the profile comes into it without moving it (${tall.join(", ")}px tall; its top ${after.join(", ") || "never loaded"})`);

    const cdp = await ctx.newCDPSession(page);
    const touch = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: 195, y }] });
    const strip = await page.evaluate(() => {
      window.__lift = null;
      window.addEventListener("pointerup", () => { window.__lift = performance.now(); }, { capture: true, once: true });
      return Math.round(document.querySelector("[data-profile-card]").getBoundingClientRect().top + 14);
    });
    await touch("touchStart", strip);
    for (let i = 1; i <= 8; i++) {
      await touch("touchMove", strip + i * 40);
      await page.waitForTimeout(8);
    }
    await touch("touchEnd", strip + 320);
    await page.waitForTimeout(700);
    // From the frame the finger lifted in: the very next frames go on at speed.
    const lift = await page.evaluate(() => window.__lift);
    const all = (await frames()).filter((f) => f.top !== null);
    const from = [all.filter((f) => f.t <= lift).pop(), ...all.filter((f) => f.t > lift)].filter(Boolean);
    const leaving = from.slice(1, 4).map((f, i) => f.top - from[i].top);
    const gone = await page.evaluate(() => !document.querySelector("[data-profile-card]"));
    must(
      lift !== null && gone && leaving.length === 3 && Math.min(...leaving) >= 15,
      `flicked away, the card goes on at the finger's speed from the frame it is let go, and leaves (${leaving.join(", ")}px in its first frames)`,
    );
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // ── The other four palettes, and the motion switch: no gold for the free
  // reader, the words legible, a Plus card dark on every ground.
  for (const theme of ["parchment", "black", "candlelight", "monastery"]) {
    const { ctx, page, errors } = await opened({ "purify.reader.theme": theme, ...(theme === "parchment" ? { "purify.motion": "off" } : {}) });
    await show(page, FREE.handle);
    const f = await face(page);
    const free = await colours(page);
    must(Array.isArray(free) && free.filter(gold).length === 0, `${theme}: a free profile wears no gold (${free ? list(free.filter(gold)) || "none" : "no card"})`);
    must(contrast(f.nameColour, f.ground) >= 4.5 && !f.themed, `${theme}: it follows the palette, its name legible on it (${f.nameColour} on ${f.ground}, ${contrast(f.nameColour, f.ground).toFixed(1)}:1)`);
    await show(page, PLUS.handle);
    const p = await face(page);
    const plus = await colours(page);
    must(p.themed && p.ground !== f.ground && Array.isArray(plus) && plus.some(gold), `${theme}: a theme keeps its own look, its gold its own (${p.themed ? `on ${p.ground}` : "follows the palette"}, ${plus ? plus.filter(gold).length : 0} gold)`);
    if (theme === "parchment") {
      const still = await page.evaluate(() => {
        const named = (sel, pseudo) => [...document.querySelectorAll(`[data-profile-card] ${sel}`)].map((el) => getComputedStyle(el, pseudo).animationName);
        return { band: named(".pf-band *"), flame: named(".af-flame"), fades: named(".pf-fade"), bar: getComputedStyle(document.querySelector("[data-profile-card] .pf-bar")).transitionDuration, sheets: document.querySelectorAll("[data-profile-card] .pf-scene").length };
      });
      must(still.sheets > 0 && [...still.band, ...still.flame, ...still.fades].every((n) => n === "none") && still.bar === "0s", `with motion off the cloth, the dust, the light and the flame stand, and nothing fades in (${[...new Set([...still.band, ...still.flame, ...still.fades])].join(",")}; ${still.sheets} sheets of dust; the bar ${still.bar})`);
      await page.screenshot({ path: path.join(SHOTS, "profile-plus-parchment.png") });
    }
    must(errors.length === 0, `${theme}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // ── No page of a profile is wider than its phone, with the longest words its fields take, and not one place to break
  // them: in build 127 the editor stood 401 px wide on every narrower phone, its switches cut in half at the edge.
  const session = JSON.stringify({ access_token: "walk", token_type: "bearer", user: { id: "00000000-0000-4000-8000-000000000000", email: "reader@example.com", created_at: "2026-01-01T00:00:00Z", identities: [], user_metadata: {} } });
  const site = "konstantinopolitanische-gemeindebibliotheksverwaltung.example.com";
  const LONG = {
    ...PLUS,
    handle: "konstantinopolitanopouls",
    name: "Konstantinopolitanopoulos Archimandritopoulos-Papadimitriou",
    status: "Konstantinopolitanische-Gemeindebibliotheksverwaltung-Ost-7",
    bio: "Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft, and a few words more so that the field is full.",
    parish: "Our Holy Mother Anastasia the Deliverer from Potions of Constantinople, Parish 12",
    links: [{ kind: "website", label: site, href: `https://${site}/` }],
  };
  const MINE = {
    ...LONG, saved: LONG.cosmetics, subscribed: true, handleChangedAt: null, allBadges: LONG.badges, hiddenBadges: [], socialLinks: [{ k: "website", v: `https://${site}/` }], nextNameDay: null,
    settings: { parish: LONG.parish, private: false, hidePosts: false, hideJoined: false, showNowReading: false, calendar: "new", pushCommunity: false, showStreak: false },
    clergyRequest: { status: "none", rank: null, jurisdiction: null, parish: null, note: null },
  };
  /** What an eye or a finger cannot reach: words, or a thing to tap, past the side of the screen and in nothing that moves sideways. */
  const pastTheSide = (page) =>
    page.evaluate(() => {
      const root = document.querySelector("[data-profile-card]") ?? document.querySelector("main") ?? document.body;
      const found = [];
      for (const e of root.querySelectorAll("*")) {
        if (e.closest("svg, [aria-hidden=true], .sr-only") || !e.getClientRects().length) continue;
        const words = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!words && !e.matches("button, a[href], input, textarea, [role=switch], [role=radio], [role=tab]")) continue;
        let moves = false;
        for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX) && p.scrollWidth > p.clientWidth + 1) moves = true;
        if (moves) continue;
        const range = document.createRange();
        range.selectNodeContents(e);
        const far = Math.max(...[e.getBoundingClientRect(), ...(words ? range.getClientRects() : [])].filter((b) => b.width).map((b) => Math.max(b.right - innerWidth, -b.left)));
        if (far > 1) found.push(`${(e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 24) || e.tagName} by ${Math.round(far)}px`);
      }
      return found;
    });
  const { default: sharp } = await import("sharp");
  // Each as sharp as a phone of that width is. At 2.8 and this height the tab bar's line falls between two of its pixels.
  for (const [width, scale] of [[320, 2], [360, 3], [375, 2], [390, 3], [434, 2.8125]]) {
    const { ctx, page, errors } = await opened({ "sb-walk-auth-token": session }, { width, height: 748, scale });
    PEOPLE[LONG.handle] = LONG;
    await ctx.route(/\/api\/profile\/me/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ ok: true, state: "ok", profile: MINE }) }));
    const past = {};
    await go(page, "/account/profile/");
    await page.waitForSelector(".pf-head", { timeout: 20000 });
    past["their own page"] = await pastTheSide(page);
    await go(page, "/account/profile/edit/");
    for (const part of ["look", "words", "share"]) {
      await page.locator(`#pe-part-${part}`).tap({ timeout: 20000 });
      await page.waitForTimeout(500);
      past[`the editor, ${part}`] = await pastTheSide(page);
      if (part !== "words" || width !== 390) continue;
      // What is written passes under the card that is held. A saint's icon has a level of its own in its row, and passed over it.
      const over = await page.evaluate(async () => {
        const held = document.querySelector(".pe-stage").getBoundingClientRect(), found = new Set();
        const pictures = [...document.querySelectorAll("#pe-panel img, #pe-panel [data-cover]")].filter((e) => e.getBoundingClientRect().width > 20);
        for (let y = 0; y < document.documentElement.scrollHeight - innerHeight; y += 16) {
          window.scrollTo({ top: y, behavior: "instant" });
          await new Promise((go) => requestAnimationFrame(go));
          for (const e of pictures) {
            const b = e.getBoundingClientRect(), at = [b.left + b.width / 2, b.top + b.height / 2];
            if (at[1] < held.top + 4 || at[1] > held.bottom - 4) continue;
            e.style.pointerEvents = "auto";
            if (!document.elementFromPoint(...at)?.closest(".pe-stage")) found.add(e.alt || e.tagName);
            e.style.pointerEvents = "";
          }
        }
        window.scrollTo({ top: 0, behavior: "instant" });
        return { pictures: pictures.length, found: [...found] };
      });
      must(over.pictures > 0 && over.found.length === 0, `what is written passes under the card that is held, its pictures too (${over.pictures} looked at${over.found.length ? `, over it: ${over.found.join(", ")}` : ""})`);
    }
    // Something is changed, so the bar with Save stands over the tab bar: nothing of the choices that pass behind it shows
    // between the two, the tab bar's line with it. Their names stood there cut in half, and then their tops along the line.
    await page.locator("#pe-part-look").tap();
    await page.locator(".pe-tile").nth(1).evaluate((e) => e.click());
    await page.waitForSelector("[data-foot-bar] [role=status]", { timeout: 5000 });
    await page.waitForTimeout(500);
    const under = [];
    for (const down of [0, 30, 60, 90, 120]) {
      await page.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), down);
      await page.waitForTimeout(120);
      const bar = await page.evaluate(() => { const r = document.querySelector("[data-foot-bar] > div > div").getBoundingClientRect(); return { x: r.left, y: r.bottom + 1, width: r.width, height: 9 }; });
      const { data: px, info } = await sharp(await page.screenshot({ clip: bar })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      // Row by row: each is one color from side to side, and the line is a row of its own.
      let most = 0;
      for (let y = 0; y < info.height; y++) {
        const row = px.subarray(y * info.width * info.channels, (y + 1) * info.width * info.channels);
        for (let c = 0; c < info.channels; c++) {
          let low = 255, high = 0;
          for (let i = c; i < row.length; i += info.channels) { if (row[i] < low) low = row[i]; if (row[i] > high) high = row[i]; }
          most = Math.max(most, high - low);
        }
      }
      under.push(most);
    }
    must(Math.max(...under) <= 24, `${width}px: nothing of the page shows between the Save bar and the tab bar (${under.join(", ")})`);
    // Left with that unsaved, it waits: with the app closed meanwhile, and by Back within it. Put back, it waits no more. The
    // page went away with it, without a word (the check of Android 128, find 6).
    if (width === 390) {
      const stands = async () => {
        await page.waitForSelector(".pe-tile[aria-checked=true]", { timeout: 20000 });
        await page.waitForTimeout(700);
        return page.evaluate(() => `${document.querySelector(".pe-tile[aria-checked=true] [data-piece-name]").textContent}, ${document.querySelector("[data-foot-bar] [role=status]") ? "to be saved" : "as it is"}`);
      };
      const edit = () => page.locator('main a[href^="/account/profile/edit"]').first().tap({ timeout: 20000 });
      const said = [await stands()];
      await page.reload();
      said.push(await stands());
      await go(page, "/account/profile/");
      await edit();
      said.push(await stands());
      await page.goBack();
      await edit();
      said.push(await stands());
      if (said.at(-1).endsWith("to be saved")) await page.locator("[data-foot-bar] button").first().tap();
      const put = [await stands()];
      await page.goBack();
      await edit();
      put.push(await stands());
      must(
        said[0].endsWith("to be saved") && said.every((x) => x === said[0]) && put.every((x) => x === put[0] && x.endsWith("as it is") && x.split(",")[0] !== said[0].split(",")[0]),
        `left unsaved, a choice waits on the card with its bar: ${said.join(" | ")}; put back, it does not: ${put.join(" | ")}`,
      );
    }
    await show(page, LONG.handle);
    past["the sheet"] = await pastTheSide(page);
    const all = Object.entries(past).filter(([, v]) => v.length).map(([k, v]) => `${k}: ${v.slice(0, 3).join(", ")}`);
    must(all.length === 0, `${width}px: a profile, its editor and its sheet are no wider than the phone, the longest words in them${all.length ? ` (${all.join(" | ")})` : ""}`);
    must(errors.length === 0, `${width}px: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// ---- 51. A Father's work read as the Bible reads (1.8, round 6).
// The owner's note 79, "refine the books readers", and his pick A of r3-29,
// "As the Bible reads" (Homebase/boards/purify-master/variants/
// r3-29-works-reader.html), with the data it needed: every chapter title
// whole, St John Cassian's books On the Incarnation a work of their own, and
// the place kept to the paragraph with no expiry. On St John Cassian's
// Conferences, as the sheet draws them:
//  - Opening: one chapter as its own page, "Conference 1" large where the
//    Bible's book stands, "Chapter 1" under it, the chapter's own title in
//    italic, one heading, no box round the words; the Bible's pill,
//    "Conference 1 · 1", on its fade; the round buttons over the page.
//  - Back where the reader stopped: a place kept in Conference 24, Chapter 26,
//    at its third paragraph, opens that chapter and stands the paragraph at
//    the reading place, the rest of the chapter stepping back for a moment.
//  - The contents: the pill's name opens the conferences as the Bible's books
//    sheet, the one being read opened at its chapters, the chapter lit, its
//    title under the grid, 12 and 22 "Not in this edition"; a chapter chosen
//    turns the page.
//  - An old link into "Conference 24" lands on the same chapter of On the
//    Incarnation.
// lib/saints/__tests__/parts.test.ts, workMoves.test.ts, titlesWhole.test.ts
// and lib/reader/__tests__/position.test.ts hold the source.
await section(51, async () => {
  console.log("\n51. A Father's work read as the Bible reads");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const CONF = "/saints/john-cassian/conferences/";
  const name = (key, n) => en[`reading.part.${key}`].replace("{n}", String(n));
  const head = (page) =>
    page.evaluate(() => {
      const h = document.querySelector("[data-work-head]");
      return {
        h1s: document.querySelectorAll("h1").length,
        name: h?.querySelector("h1 > span")?.textContent?.trim() ?? null,
        sub: h?.querySelector("h1 > span + span")?.textContent?.trim() ?? null,
        caption: h?.querySelector("[data-work-caption]")?.textContent?.trim() ?? null,
        chapter: document.querySelector("[data-chapter]")?.getAttribute("data-chapter") ?? null,
        // The name shown, over the work's widest names held unseen in the same
        // place so the arrows keep still as the parts turn (MobileWorkPill).
        pill: document.querySelector("[data-work-pill] [data-pill-name] [data-pill-level] > span:not([data-pill-width])")?.textContent?.trim() ?? null,
        boxes: [...document.querySelectorAll("[data-work-reader] section")].filter((x) => getComputedStyle(x).borderTopWidth !== "0px").length,
        plates: document.querySelectorAll("[data-plates] button, [data-plates] a").length,
        paragraphs: document.querySelectorAll("[data-work-reader] [data-place]").length,
      };
    });

  // Opening, with nothing kept.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, CONF);
    await page.waitForFunction(() => !!document.querySelector("[data-work-head]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const h = await head(page);
    must(h.h1s === 1 && h.name === name("conference", 1) && h.sub === name("chapter", 1), `the chapter opens as the Bible's: "${h.name}" large, "${h.sub}" under it, one heading (${h.h1s} h1)`);
    must(h.caption === "Of our stay in Scete, and that which we proposed to Abbot Moses.", `the chapter's own title in italic ("${h.caption}")`);
    must(h.chapter === "1" && h.boxes === 0 && h.paragraphs >= 1, `one chapter on the page, no box round the words (chapter ${h.chapter}, ${h.boxes} boxed, ${h.paragraphs} paragraphs)`);
    must(h.pill === `${name("conference", 1)} · 1` && h.plates >= 2, `the Bible's pill names it "${h.pill}", the way back and ••• on plates (${h.plates})`);
    await page.screenshot({ path: path.join(SHOTS, "works-a-open-390.png") });

    // The contents, from the pill's name: the conferences as books, the one
    // being read open at its chapters, 12 and 22 not in this edition.
    await tap(page.locator("[data-work-pill] [data-pill-name]"));
    await page.waitForFunction(() => !!document.querySelector("[data-work-contents]"), null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(900);
    const sheet = await page.evaluate(() => {
      const list = document.querySelector("[data-work-contents]");
      const rows = list ? [...list.querySelectorAll("[data-part]")] : [];
      return {
        title: list?.closest("[role=dialog]")?.getAttribute("aria-label") ?? null,
        rows: rows.length,
        open: list?.querySelector("[data-open-part]")?.getAttribute("data-part") ?? null,
        lit: list?.querySelector("[aria-current=page]")?.textContent?.trim() ?? null,
        caption: list?.querySelector("[data-contents-caption]")?.textContent?.trim() ?? null,
        omitted: list ? [...list.querySelectorAll("[data-omitted]")].map((li) => li.textContent?.trim()) : [],
        about: !!document.querySelector("[data-about-book]"),
      };
    });
    must(sheet.title === "The Conferences" && sheet.rows === 22 && sheet.open === "conference:1", `the contents: "${sheet.title}", ${sheet.rows} conferences, the one being read opened (${sheet.open})`);
    must(sheet.lit === "1" && String(sheet.caption).includes("Of our stay in Scete"), `its chapter lit (${sheet.lit}), its title under the grid ("${sheet.caption}")`);
    const not = en["reading.part.notInEdition"];
    must(
      sheet.omitted.length === 2 && sheet.omitted[0] === `${name("conference", 12)}${not}` && sheet.omitted[1] === `${name("conference", 22)}${not}`,
      `12 and 22 stand where they would, not in this edition (${sheet.omitted.join(" | ")})`,
    );
    must(sheet.about, "About this book at its top");
    await page.screenshot({ path: path.join(SHOTS, "works-a-contents-390.png") });
    // A chapter chosen turns the page: Conference 1, Chapter 2.
    await tap(page.locator("[data-work-contents] [aria-controls] + div button", { hasText: /^2$/ }).first());
    await page.waitForTimeout(1500);
    const two = await head(page);
    must(two.chapter === "2" && two.sub === name("chapter", 2) && String(two.caption).endsWith("the end of the monk."), `a chapter chosen turns the page (chapter ${two.chapter}, "${two.caption}")`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Back where the reader stopped: Conference 24, Chapter 26, its third paragraph.
  {
    const kept = { "purify.reader.position.john-cassian/conferences": JSON.stringify({ sectionN: 492, paragraph: 2, savedAt: Date.now() - 90 * 86_400_000 }) };
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: kept });
    await go(page, CONF);
    await page.waitForFunction(() => document.querySelector("[data-chapter]")?.getAttribute("data-chapter") === "492", null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(350);
    const landing = await page.evaluate(() => {
      const p = document.getElementById("p-492-2");
      const r = p?.getBoundingClientRect();
      const other = document.getElementById("p-492-1");
      return {
        dim: document.documentElement.hasAttribute("data-place-focus"),
        focus: p?.getAttribute("data-focus") ?? null,
        otherOpacity: other ? Number(getComputedStyle(other).opacity) : null,
        top: r ? Math.round(r.top) : null,
        bottom: r ? Math.round(r.bottom) : null,
        middle: Math.round(innerHeight / 2),
      };
    });
    const h = await head(page);
    must(h.chapter === "492" && h.name === name("conference", 24) && h.sub === name("chapter", 26), `a place kept three months ago opens its chapter (${h.name}, ${h.sub})`);
    must(landing.dim && landing.focus === "true", `the paragraph kept is lit and the rest steps back for a moment (${landing.dim ? "dimmed" : "not dimmed"}, ${landing.focus})`);
    await page.waitForTimeout(1600);
    const stood = await page.evaluate(() => {
      const r = document.getElementById("p-492-2")?.getBoundingClientRect();
      return r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), middle: Math.round(innerHeight / 2) } : null;
    });
    must(Boolean(stood) && stood.top <= stood.middle && stood.bottom >= stood.middle * 0.5, `it stands at the reading place (${stood ? `${stood.top} to ${stood.bottom}, the middle at ${stood.middle}` : "not found"})`);
    await page.screenshot({ path: path.join(SHOTS, "works-a-return-390.png") });
    await page.waitForTimeout(1200);
    const after = await page.evaluate(() => document.documentElement.hasAttribute("data-place-focus"));
    must(!after, "and the chapter comes back after two seconds");
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // An old link into "Conference 24": the same chapter of On the Incarnation.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, `${CONF}#s503`);
    await page.waitForFunction(() => location.pathname.includes("on-the-incarnation") && !!document.querySelector("[data-work-head]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const moved = await page.evaluate(() => ({ path: location.pathname, hash: location.hash }));
    const h = await head(page);
    must(moved.path === "/saints/john-cassian/on-the-incarnation/" && moved.hash === "#s12" && h.name === name("book", 2) && h.sub === name("chapter", 5), `an old link to Conference 24, Chapter 5 lands on On the Incarnation, Book 2, Chapter 5 (${moved.path}${moved.hash}, ${h.name}, ${h.sub})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});
// Build 89's notes 9 and 13 (docs/1.9-build/notes/build-89.md), on the
// built pages, reached inside the app as a reader reaches them.
await section(52, async () => {
  console.log("\n52. Your rule's first frame, and rows that keep their shade (build 89 notes 9 and 13)");

  // How much of the shadows inside each sideways row the row cuts, in px.
  const cuts = (page, selector) =>
    page.evaluate((sel) => {
      const parse = (s) =>
        !s || s === "none"
          ? []
          : s
              .split(/,(?![^(]*\))/)
              .filter((part) => !/\binset\b/.test(part) && !/rgba\([^)]*,\s*0\s*\)/.test(part))
              .map((part) => {
                const [x = 0, y = 0, blur = 0, spread = 0] = (part.replace(/rgba?\([^)]*\)|color-mix\([^)]*\)/g, "").match(/-?[\d.]+px/g) ?? []).map(parseFloat);
                return { x, y, blur, spread };
              });
      return [...document.querySelectorAll(sel)].map((row) => {
        const box = row.getBoundingClientRect();
        let top = 0;
        let bottom = 0;
        for (const el of row.querySelectorAll("*")) {
          const r = el.getBoundingClientRect();
          if (!r.width) continue;
          for (const sh of parse(getComputedStyle(el).boxShadow)) {
            top = Math.max(top, box.top - (r.top + sh.y - sh.spread - sh.blur));
            bottom = Math.max(bottom, r.bottom + sh.y + sh.spread + sh.blur - box.bottom);
          }
        }
        return { top: Math.round(top), bottom: Math.round(bottom) };
      });
    }, selector);

  // Note 9: the part the hour gives, from the first frame the switch is drawn.
  for (const [hour, want, other] of [
    [20, "evening", "morning"],
    [8, "morning", "evening"],
  ]) {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify.motion": "on" } });
    await page.clock.setFixedTime(new Date(`2026-11-10T${String(hour).padStart(2, "0")}:00:00`));
    await ctx.addInitScript(() => {
      const frames = (window.__ruleFrames = []);
      const tick = () => {
        if (document.getElementById("mine-tab-morning")) {
          const lit = [...document.querySelectorAll('[id^="mine-tab-"][aria-selected="true"]')].map((b) => b.id.slice(9));
          frames.push(lit.join(",") || "none");
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await go(page, "/prayers/");
    await go(page, "/prayers/personal/");
    await page.waitForSelector("#mine-tab-morning", { timeout: 20000 });
    await page.waitForTimeout(900);
    const turned = () => page.evaluate(() => document.querySelector(".prayer-two")?.hasAttribute("data-turned") ?? null);
    const frames = await page.evaluate(() => window.__ruleFrames);
    const order = frames.filter((f, i) => f !== frames[i - 1]);
    must(frames.length > 0 && !frames.includes(other) && frames.at(-1) === want, `Your rule at ${hour}:00 opens on ${want}, and ${other} is never lit first (${order.join(" then ")})`);
    // The page arrives whole: nothing on it crosses before the reader's own tap, and from then on each tap does.
    const arrived = await turned();
    await tap(page.locator(`#mine-tab-${other}`));
    await page.waitForTimeout(300);
    must(arrived === false && (await turned()) === true, "nothing on it crosses as it arrives, and a reader's tap does");
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Note 13: the reading room's rows cut no shade. (Search's row of doors is a wall now, which scrolls nothing and cuts nothing; N18.)
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/reading/");
    await page.waitForSelector("[data-reading-row] li", { timeout: 20000 });
    await page.waitForTimeout(500);
    const ids = await page.evaluate(() => [...document.querySelectorAll("[data-reading-row] [class*='overflow-x-auto']")].map((t) => t.closest("[data-reading-row]").getAttribute("data-reading-row")));
    const shade = await cuts(page, "[data-reading-row] [class*='overflow-x-auto']");
    const cut = shade.map((c, i) => (c.top > 1 || c.bottom > 1 ? `${ids[i]} (${c.top}px above, ${c.bottom}px below)` : null)).filter(Boolean);
    must(shade.length > 0 && cut.length === 0, `every reading room row keeps its tiles' shade (${shade.length} rows${cut.length ? "; cut in " + cut.join(", ") : ""})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// Build 90 note 9, the owner on build 90: a saved verse of Matthew 1 opened at
// verse 9 of 25 with his Greek on. The chapter is drawn in English first and
// its Greek is read a moment later and set beside every verse, about doubling
// each verse's height, so the page that had landed on the verse stood on one
// about half as far in (Matthew 5:44 at 5:22, John 3:16 at 3:8). Every place
// that opens a verse lands the same way (a link with #v<n>, VerseFocusFlash),
// which now holds the verse while the chapter settles (lib/ui/readingPlace.ts,
// holdAtReadingPlace). Opened here as a tapped link opens one: the router.
await section(53, async () => {
  console.log("\n53. A link to a verse lands on it, with the Greek on and off (build 90 note 9)");
  // The verse standing at the reading place, and how many verses wear their Greek. The place is read as the page reads
  // it: over the middle of the band the bars leave (lib/ui/readingPlace.ts, KEPT_AT), a line that every verse set there
  // covers, a short one too. Two fifths of the window fell into the verse before a short one once the bar was lower (2.1).
  const standing = (page) =>
    page.evaluate(() => {
      const edges = (side) => [...document.querySelectorAll(`[data-screen-edge="${side}"]`)].map((e) => e.getBoundingClientRect()).filter((b) => b.height > 0 && b.bottom > 0 && b.top < innerHeight);
      const head = Math.max(0, ...edges("top").map((b) => b.bottom));
      const foot = Math.min(innerHeight, ...edges("bottom").map((b) => b.top));
      const line = (head + foot) / 2;
      const rows = [...document.querySelectorAll("[id^=v]")].filter((x) => /^v\d+$/.test(x.id));
      const row = rows.find((x) => {
        const b = x.getBoundingClientRect();
        return b.top <= line && b.bottom >= line;
      });
      return { at: row?.id ?? null, greek: document.querySelectorAll("[lang=grc], [lang=el]").length };
    });
  for (const greek of [true, false]) {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: greek ? { "purify:interlinear": "1" } : {} });
    await go(page, "/");
    const missed = [];
    let drawn = 0;
    const places = greek
      ? ["/bible/matthew/1/#v21", "/bible/matthew/5/#v44", "/bible/john/3/#v16", "/bible/romans/8/#v28", "/bible/genesis/1/#v26", "/bible/matthew/1/#v2"]
      : ["/bible/matthew/5/#v44", "/bible/john/3/#v16"];
    for (const to of places) {
      await go(page, "/");
      await page.waitForTimeout(400);
      await go(page, to);
      await page.waitForTimeout(3000);
      const { at, greek: cols } = await standing(page);
      if (cols > 0) drawn++;
      const want = `v${/#v(\d+)/.exec(to)[1]}`;
      if (at !== want) missed.push(`${to} stood at ${at ?? "nothing"}`);
    }
    must(greek ? drawn === places.length : drawn === 0, greek ? `the Greek is drawn beside every chapter opened (${drawn} of ${places.length})` : "with the Greek off, none is drawn");
    must(missed.length === 0, `with the Greek ${greek ? "on" : "off"}, every verse opened lands at the reading place (${places.length - missed.length} of ${places.length}${missed.length ? "; " + missed.join(", ") : ""})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A reader who scrolls at once, while the Greek is still coming in, is
  // never pulled back to the verse.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify:interlinear": "1" } });
    // Every move the page makes itself (lib/ui/readingPlace.ts goes by window.scrollTo), and the
    // reader's first touch: a pull back is a move the page makes after the hand has come down.
    await ctx.addInitScript(() => {
      const moves = (window.__pageMoves = []);
      const note = (how) => moves.push({ t: performance.now(), how });
      const wrap = (owner, name) => {
        const was = owner[name];
        if (typeof was !== "function") return;
        owner[name] = function (...a) {
          note(name);
          return was.apply(this, a);
        };
      };
      wrap(window, "scrollTo");
      wrap(window, "scrollBy");
      wrap(Element.prototype, "scrollTo");
      wrap(Element.prototype, "scrollBy");
      wrap(Element.prototype, "scrollIntoView");
      const top = Object.getOwnPropertyDescriptor(Element.prototype, "scrollTop");
      Object.defineProperty(Element.prototype, "scrollTop", {
        get() {
          return top.get.call(this);
        },
        set(v) {
          if (this === document.scrollingElement || this === document.body) note("scrollTop");
          top.set.call(this, v);
        },
        configurable: true,
      });
      window.addEventListener("touchstart", () => (window.__handAt ??= performance.now()), { capture: true, passive: true });
    });
    const cdp = await ctx.newCDPSession(page);
    await go(page, "/");
    await page.waitForTimeout(400);
    await page.evaluate(() => window.next.router.push("/bible/john/3/#v16"));
    await page.waitForFunction(() => location.pathname.startsWith("/bible/john/3"), null, { timeout: 15000 });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 195, y: 600 }] });
    for (let i = 1; i <= 8; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 195, y: 600 - i * 40 }] });
      await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(500);
    const handY = await page.evaluate(() => Math.round(scrollY));
    await page.waitForTimeout(3000);
    const laterY = await page.evaluate(() => Math.round(scrollY));
    const { at } = await standing(page);
    const pulled = await page.evaluate(() => {
      const hand = window.__handAt;
      return { hand: hand !== undefined, after: hand === undefined ? [] : window.__pageMoves.filter((m) => m.t > hand).map((m) => `${m.how} at ${Math.round(m.t - hand)}ms`) };
    });
    // Gate 2.0-2 (2026-12-05): read by the verse standing at the reading place, this failed where
    // nothing pulled: with the Greek on each verse stands some 200px tall, the page's glide to 3:16
    // still ran for a moment under the first touch, and the browser keeps the words in sight still
    // as the Greek comes in above them (overflow-anchor), so 3:16 could stand there with no pull.
    // A pull back is the page moving itself after the hand: read that, and that it stays put.
    must(
      pulled.hand && pulled.after.length === 0 && Math.abs(laterY - handY) < 60,
      `a reader who scrolls while the Greek comes in is not pulled back, and stays where the hand left the page (${pulled.hand ? (pulled.after.length ? `the page moved itself: ${pulled.after.join(", ")}` : "the page made no move after the touch") : "no touch reached the page"}; ${handY}px, then ${laterY}px, at ${at ?? "no verse"})`,
    );
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// Build 90 note 10, his word: "when you double tap, it automatically
// highlights the last color you picked ... when you hold it down, then that
// window pops up." On build 90 a lone tap opened the verse's window, which lay
// over the verse, so a double tap opened the window and highlighted nothing.
// Real touch on the export (CDP touch events, as section 12 holds a verse).
await section(54, async () => {
  console.log("\n54. A verse: a tap opens nothing, a double tap highlights, a hold opens the window (build 90 note 10)");
  const LAST = "purify:bible:highlight-last";
  for (const greek of [false, true]) {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { [LAST]: "blue", ...(greek ? { "purify:interlinear": "1" } : {}) } });
    const cdp = await ctx.newCDPSession(page);
    const finger = async (x, y, ms) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      await page.waitForTimeout(ms);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    // A point on the verse's own English words, brought to the middle of the screen first (ownWords: in
    // paragraphs a verse starts mid-line, and its box's corner is the verse before).
    const wordsOf = async (n) => {
      await page.evaluate((n) => document.getElementById(`v${n}`).scrollIntoView({ block: "center" }), n);
      await page.waitForTimeout(400);
      return ownWords(page, `#v${n} p[data-own-press]`);
    };
    const seen = (n) =>
      page.evaluate((n) => {
        const row = document.getElementById(`v${n}`);
        return {
          window: [...document.querySelectorAll("[role=dialog]")].some((d) => /\b1:\d+$/.test(d.getAttribute("aria-label") ?? "") && (d.getAttribute("aria-label") ?? "").endsWith(`1:${n}`)),
          anyWindow: document.querySelectorAll("[role=dialog]").length,
          highlighted: row?.getAttribute("data-hl") === "true",
          color: row?.getAttribute("data-hl-color") ?? null,
          undo: !!document.querySelector("[data-undo-bar]"),
        };
      }, n);
    await go(page, "/");
    await go(page, "/bible/matthew/1/");
    await page.waitForSelector("#v8 p[data-own-press]", { timeout: 20000 });
    await page.waitForTimeout(greek ? 1500 : 800);
    const tag = greek ? " (Greek on)" : "";

    let at = await wordsOf(3);
    await finger(at.x, at.y, 40);
    await page.waitForTimeout(700);
    const tap = await seen(3);
    must(tap.anyWindow === 0 && !tap.highlighted, `a lone tap opens nothing and marks nothing${tag}`);

    at = await wordsOf(4);
    await finger(at.x, at.y, 40);
    await page.waitForTimeout(110);
    await finger(at.x, at.y, 40);
    await page.waitForTimeout(500);
    const dbl = await seen(4);
    must(dbl.highlighted && dbl.color === "blue" && dbl.anyWindow === 0, `a double tap highlights the verse in the colour picked last, with no window${tag} (${dbl.color ?? "no colour"})`);
    must(dbl.undo, `and offers it back with Undo${tag}`);
    await page.waitForTimeout(400);
    await finger(at.x, at.y, 40);
    await page.waitForTimeout(110);
    await finger(at.x, at.y, 40);
    await page.waitForTimeout(500);
    must(!(await seen(4)).highlighted, `a second double tap takes it off${tag}`);

    at = await wordsOf(5);
    await finger(at.x, at.y, 650);
    await page.waitForTimeout(700);
    must((await seen(5)).window, `a hold opens the verse's window${tag}`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(800);

    if (!greek) {
      // A keyboard (or a screen reader) opens it in one action, by the verse's own door.
      await page.focus("#v8 [data-verse-door]");
      const door = await page.evaluate(() => {
        const b = document.querySelector("#v8 [data-verse-door]");
        const r = b.getBoundingClientRect();
        return { label: b.textContent, h: Math.round(r.height) };
      });
      await page.keyboard.press("Enter");
      await page.waitForTimeout(800);
      must((await seen(8)).window && door.label === "Verse actions, Matthew 1:8", `the verse's door, "${door.label}", opens its window from a keyboard`);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(800);
    }
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A paragraph of the Fathers takes the same double tap, in the same colour.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { [LAST]: "teal" } });
    const cdp = await ctx.newCDPSession(page);
    await go(page, "/");
    await go(page, "/saints/athanasius-the-great/on-the-incarnation/");
    await page.waitForSelector("[data-paragraph-idx]", { timeout: 20000 });
    await page.waitForTimeout(800);
    const para = await page.evaluate(() => {
      const el = [...document.querySelectorAll("[data-paragraph-idx]")][1] ?? document.querySelector("[data-paragraph-idx]");
      el.scrollIntoView({ block: "center" });
      return el.id;
    });
    await page.waitForTimeout(400);
    const pt = await page.evaluate((id) => {
      const r = document.getElementById(id).getBoundingClientRect();
      return { x: Math.round(r.left + Math.min(60, r.width / 3)), y: Math.round(r.top + Math.min(14, r.height / 2)) };
    }, para);
    for (let i = 0; i < 2; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [pt] });
      await page.waitForTimeout(40);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      if (i === 0) await page.waitForTimeout(110);
    }
    await page.waitForTimeout(500);
    const got = await page.evaluate((id) => {
      const el = document.getElementById(id);
      return { hl: el.getAttribute("data-hl") === "true", color: el.getAttribute("data-hl-color"), undo: !!document.querySelector("[data-undo-bar]") };
    }, para);
    must(got.hl && got.color === "teal" && got.undo, `a double tap on a paragraph of the Fathers highlights it in the colour picked last, with Undo (${got.color})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// Build 93 note 2, his words: "The smooth scroll on the prayers is still
// buggy. Like it when I try and scroll down, it scrolls back up. When I try
// and scroll down, it just keeps on scrolling." Measured on build 93's export
// with real touch, Easy Scroll's snapping against the phone's own scroll: a
// fling was pulled back up 65 to 66px, a gentle flick ran on 29 to 273px after
// the finger lifted (the phone's own momentum: 24 to 30px), and a slow drag
// held still before lifting moved on 30 to 73px. The snapping is gone
// (components/prayers/service/useLitLine.ts); this holds, at three sizes,
// that the page rests where the finger lets it go, and that the click as each
// new prayer arrives, the verse lit and the counting stay. Real touch with its
// fling: Input.dispatchTouchEvent (the touch kind of synthesizeScrollGesture
// does not scroll in this Chromium).
await section(55, async () => {
  console.log("\n55. The prayers scroll as the phone does: nothing pulls back or runs on, the click and the count kept (build 93 note 2)");
  const settle = async (page) => {
    let last = -1;
    let still = 0;
    for (let i = 0; i < 100 && still < 6; i++) {
      await page.waitForTimeout(100);
      const y = await page.evaluate(() => window.__room().scrollTop);
      if (Math.abs(y - last) < 0.5) still++;
      else still = 0;
      last = y;
    }
    await page.waitForTimeout(250);
  };
  // A drag of dist px over ms, the finger held still for hold ms before it lifts; how far the page moves after.
  const drag = async (cdp, page, x, y0, dist, ms, hold = 0) => {
    const steps = Math.max(4, Math.round(ms / 16));
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y0 }] });
    for (let i = 1; i <= steps; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y0 - (dist * i) / steps }] });
      await new Promise((r) => setTimeout(r, ms / steps));
    }
    if (hold) await new Promise((r) => setTimeout(r, hold));
    const lift = await page.evaluate(() => window.__room().scrollTop);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await settle(page);
    return Math.round((await page.evaluate(() => window.__room().scrollTop)) - lift);
  };
  const swipe = async (cdp, page, dist, ms) => drag(cdp, page, 195, 560, dist, ms);
  // The verse lit, and the prayer it stands in.
  const lit = (page) =>
    page.evaluate(() => {
      const el = document.querySelector("[data-prayer-reader] [data-lit]");
      const step = el?.closest("[data-step]");
      return { step: step?.id ?? null, n: step ? [...step.querySelectorAll("[data-line]")].indexOf(el) + 1 : 0, of: step ? step.querySelectorAll("[data-line]").length : 0, y: Math.round(window.__room().scrollTop) };
    });

  // The First Hour at three sizes: nothing snaps, a held drag rests where it is let go, a flick runs on no further than the phone's own.
  for (const [width, height] of [[360, 740], [390, 844], [820, 1180]]) {
    const where = `${width}x${height}`;
    const { ctx, page, errors } = await open({ width, height, phone: true, set: { "purify.reader.size": "lg" } });
    const cdp = await ctx.newCDPSession(page);
    await go(page, "/");
    await go(page, "/prayers/hours/first-hour/");
    await page.waitForSelector("#psalm-89 [data-line]", { timeout: 20000, state: "attached" });
    await page.waitForTimeout(800);
    await beginPrayer(page);
    const snap = await page.evaluate(() => ({ type: getComputedStyle(window.__room()).scrollSnapType, easy: document.documentElement.hasAttribute("data-easy-scroll"), marks: document.querySelectorAll("[data-verse-stop], [data-verse-rests], [data-snap-edge]").length }));
    must(snap.type === "none" && !snap.easy && snap.marks === 0, `${where}: the prayers snap nothing (${JSON.stringify(snap)})`);
    await page.evaluate(() => window.__room().scrollTo({ top: window.__room().scrollHeight * 0.3, behavior: "instant" }));
    await settle(page);
    const x = Math.round(width / 2);
    const y0 = Math.round(height * 0.7);
    const held = [];
    for (let k = 0; k < 5; k++) held.push(await drag(cdp, page, x, y0, 120, 700, 200));
    must(held.every((d) => Math.abs(d) <= 2), `${where}: a drag held still rests where it is let go, never pulled back or carried on (after the lift: ${held.join(", ")}px)`);
    const flicks = [];
    for (let k = 0; k < 5; k++) flicks.push(await drag(cdp, page, x, y0, 60, 80));
    must(flicks.every((d) => d >= -2 && d <= 45), `${where}: a gentle flick runs on only as the phone's own momentum does (${flicks.join(", ")}px)`);
    const flings = [];
    for (let k = 0; k < 3; k++) flings.push(await drag(cdp, page, x, y0, 220, 120));
    must(flings.every((d) => d >= -2), `${where}: a fling down is never pulled back up (${flings.join(", ")}px)`);
    must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The click as each new prayer arrives, in the apps: the plugin's pulse, counted where the page asks the phone to move.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await ctx.addInitScript(() => {
      window.__pulses = [];
      navigator.vibrate = (p) => {
        window.__pulses.push(p);
        return true;
      };
    });
    const cdp = await ctx.newCDPSession(page);
    await go(page, "/");
    await go(page, "/prayers/morning/");
    await page.waitForSelector("[data-prayer-reader] [data-line]", { timeout: 20000, state: "attached" });
    await page.waitForTimeout(800);
    await beginPrayer(page);
    await page.evaluate(() => (window.__pulses = []));
    let arrivals = 0;
    let prev = (await lit(page)).step;
    for (let k = 0; k < 24; k++) {
      await swipe(cdp, page, 90, 300);
      const now = (await lit(page)).step;
      if (now && now !== prev) arrivals++;
      if (now) prev = now;
    }
    const pulses = await page.evaluate(() => window.__pulses.length);
    must(arrivals >= 2 && pulses >= arrivals - 1 && pulses <= arrivals + 1, `a click as each new prayer arrives, none for another verse of the same prayer (${pulses} clicks for ${arrivals} prayers reached)`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Build 97 note 1, his words: "it should glow the quite in the middle of the
  // users screen. and also the haptic feedback should move you and glow to
  // the next section (rather than haptic feedback on a arbitrary feeling line
  // with no visual hook)". The line lit is the one over the band's middle,
  // Begin stands the first prayer's first line there, and every click is
  // caught as the phone is asked to move: the line over the middle must be a
  // new prayer's first line, just arrived, and with motion on the line lit in
  // that same frame. With motion off nothing is lit and the clicks keep the
  // same place. Real touch at 390, the clicks on, three prayer pages.
  for (const motion of ["on", "off"]) {
    for (const to of ["/prayers/morning/", "/prayers/hours/first-hour/", "/prayers/evening/"]) {
      const where = `${to} with motion ${motion}`;
      const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify.motion": motion, "purify:scroll-clicks": "on" } });
      await ctx.addInitScript(() => {
        // The band as lib/ui/readingPlace.ts reads it (visibleBand), and the line over its middle (useLitLine.ts).
        const insets = () => {
          const probe = document.createElement("div");
          probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:var(--inset-top, env(safe-area-inset-top, 0px));padding-bottom:var(--inset-bottom, env(safe-area-inset-bottom, 0px));";
          document.body.appendChild(probe);
          const st = getComputedStyle(probe);
          const got = { top: parseFloat(st.paddingTop) || 0, bottom: parseFloat(st.paddingBottom) || 0 };
          probe.remove();
          return got;
        };
        const band = () => {
          const h = innerHeight;
          // In its own screen: what the words are whole in (components/prayers/screen/ground.ts).
          const screen = document.querySelector("[data-prayer-screen][data-open]");
          if (screen) {
            const bar = screen.querySelector(".prayer-screen-bar");
            return { top: Math.max(h * 0.22, bar.offsetTop + bar.offsetHeight + 2.5 * parseFloat(getComputedStyle(document.documentElement).fontSize)), bottom: h * 0.77 };
          }
          const ins = insets();
          let top = ins.top;
          let bottom = h - ins.bottom;
          for (const el of document.querySelectorAll("[data-screen-edge]")) {
            const r = el.getBoundingClientRect();
            const st = getComputedStyle(el);
            if (r.width <= 0 || r.height <= 0 || st.visibility === "hidden" || !(parseFloat(st.opacity) > 0)) continue;
            if (el.getAttribute("data-screen-edge") === "top") {
              if (r.bottom > 0 && r.top < h / 2) top = Math.max(top, Math.min(r.bottom, h));
            } else if (r.top < h && r.bottom > h / 2) bottom = Math.min(bottom, Math.max(r.top, 0));
          }
          return bottom - top >= 96 ? { top, bottom } : { top: ins.top, bottom: h - ins.bottom };
        };
        window.__middle = () => {
          const b = band();
          const room = b.bottom - b.top;
          const left = window.__room().scrollHeight - (window.__room().scrollTop + innerHeight);
          const nearFoot = left < room ? 1 - Math.max(0, left) / room : 0;
          const place = b.top + room * (0.5 + 0.4 * nearFoot);
          const lines = [...document.querySelectorAll("[data-prayer-reader] [data-line]")];
          let at = -1;
          for (let i = 0; i < lines.length; i++) {
            if (lines[i].getBoundingClientRect().top <= place + 3) at = i;
            else break;
          }
          const line = lines[at] ?? null;
          const step = line?.closest("[data-step]") ?? null;
          const own = step ? [...step.querySelectorAll("[data-line]")] : [];
          const lit = document.querySelector("[data-prayer-reader] [data-lit]");
          return {
            step: step?.id ?? null,
            first: !!line && own[0] === line,
            off: line ? Math.round(line.getBoundingClientRect().top - place) : null,
            lit: !lit ? "none" : lit === line ? "same" : "other",
            middle: Math.round(b.top + room / 2),
            foot: nearFoot > 0,
            y: Math.round(window.__room().scrollTop),
          };
        };
        window.__pulses = [];
        navigator.vibrate = () => {
          window.__pulses.push(window.__middle());
          return true;
        };
      });
      const cdp = await ctx.newCDPSession(page);
      await go(page, "/");
      await go(page, to);
      await page.waitForSelector("[data-prayer-reader] [data-line]", { timeout: 20000, state: "attached" });
      await page.waitForTimeout(800);
      // Begin: the first prayer's first line stands over the middle, lit there with motion on.
      const begin = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => (x.textContent || "").trim() === "Begin");
        if (!b) return null;
        const r = b.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      });
      must(!!begin, `${where}: Begin is on the page`);
      if (begin) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [begin] });
        await page.waitForTimeout(40);
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        if (PRAYER_SCREEN) await prayerStands(page);
        await settle(page);
        const at = await page.evaluate(() => {
          const first = document.querySelector("[data-prayer-reader] [data-step] [data-line]");
          const got = window.__middle();
          return { ...got, firstStep: first?.closest("[data-step]")?.id ?? null, firstOff: first ? Math.round(first.getBoundingClientRect().top - got.middle) : null };
        });
        must(at.step === at.firstStep && at.first && at.firstOff >= -4 && at.firstOff <= 1 && at.lit === (motion === "on" ? "same" : "none"), `${where}: Begin stands the first prayer's first line over the band's middle (${at.firstOff}px from it), ${motion === "on" ? "lit there" : "nothing lit"} (${JSON.stringify(at)})`);
      }
      // Down the page with gentle swipes: every click with the glow on a new prayer's first line at the middle.
      await page.evaluate(() => (window.__pulses = []));
      let arrivals = 0;
      let prev = (await page.evaluate(() => window.__middle())).step;
      const rests = [];
      for (let k = 0; k < 30; k++) {
        await swipe(cdp, page, 90, 300);
        const now = await page.evaluate(() => window.__middle());
        rests.push(now);
        if (now.step && now.step !== prev) arrivals++;
        if (now.step) prev = now.step;
      }
      const pulses = await page.evaluate(() => window.__pulses);
      const hooked = pulses.filter((p) => p.first && p.off !== null && p.off <= 3 && p.off >= -40 && p.lit === (motion === "on" ? "same" : "none"));
      must(pulses.length >= 2 && hooked.length === pulses.length, `${where}: every click comes as a new prayer's first line reaches the band's middle${motion === "on" ? ", lit in the same frame" : ""} (${hooked.length} of ${pulses.length}${hooked.length < pulses.length ? "; " + JSON.stringify(pulses.filter((p) => !hooked.includes(p)).slice(0, 3)) : ""})`);
      must(pulses.length >= arrivals - 1 && pulses.length <= arrivals + 1, `${where}: a click for each new prayer the glow reaches, none for another verse of the same (${pulses.length} clicks, ${arrivals} prayers reached)`);
      const away = rests.filter((r) => !r.foot && r.step && (motion === "on" ? r.lit !== "same" : r.lit !== "none"));
      must(away.length === 0, `${where}: at every rest the line lit is the one over the band's middle${motion === "on" ? "" : " (none lit with motion off)"} (${rests.length - away.length} of ${rests.length}${away.length ? "; " + JSON.stringify(away.slice(0, 2)) : ""})`);
      must(errors.length === 0, `${where}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
      await ctx.close();
    }
  }

  // Morning Prayers walked to the Amen with gentle flicks: every prayer counted once.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    const cdp = await ctx.newCDPSession(page);
    await go(page, "/");
    await go(page, "/prayers/morning/");
    await page.waitForSelector("[data-prayer-reader] [data-line]", { timeout: 20000, state: "attached" });
    await page.waitForTimeout(800);
    await beginPrayer(page);
    const ids = await page.evaluate(() => [...document.querySelectorAll("[data-prayer-reader] [data-step]")].map((s) => s.id));
    // From the top, as the page opens, to the foot.
    let prev = await lit(page);
    for (let k = 0; k < 160; k++) {
      await swipe(cdp, page, 60, 80);
      const now = await lit(page);
      if (now.y === prev.y) break;
      prev = now;
    }
    const today = await page.evaluate(() => {
      const d = new Date();
      const key = `purify.prayers.morning.today.${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      try {
        return JSON.parse(localStorage.getItem(key) ?? "[]");
      } catch {
        return [];
      }
    });
    const counted = new Set(today);
    const missed = ids.filter((id) => !counted.has(id));
    must(missed.length === 0 && today.length === counted.size, `every prayer passed is counted once, the last too (${counted.size} of ${ids.length}${missed.length ? "; not passed: " + missed.join(", ") : ""})`);
    // A hold on a verse still offers Save.
    await page.evaluate(() => document.querySelector("#creed [data-line]").scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    const at = await page.evaluate(() => {
      const r = document.querySelector("#creed [data-line]").getBoundingClientRect();
      return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
    });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] });
    await page.waitForTimeout(900);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(500);
    const pill = await page.evaluate(() => {
      const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getAttribute("aria-label") === "Actions for this text");
      return d ? [...d.querySelectorAll("button")].map((b) => b.getAttribute("aria-label") || (b.innerText || "").trim()).filter(Boolean) : [];
    });
    must(pill.some((b) => /Bookmark this prayer/.test(b)), `a hold on a verse still offers Save (${pill.join(", ") || "no pill"})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

});

await section(56, async () => {
  console.log("\n56. Philemon and Philippians wear their English tags, and the timeline link is 44 tall (1.9 quick wins)");
  // Philemon showed no Greek at all until 1.9, its tags having been
  // Philippians'; Philippians had the Greek and no English tags. With the
  // Greek on, each English word of both now carries the number of the Greek
  // it renders, and Philemon's first is Paul, Παῦλος.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify:interlinear": "1" } });
    await go(page, "/");
    for (const [to, first] of [["/bible/philemon/1/", { w: "Paul,", s: "3972", greek: "Παῦλος" }], ["/bible/philippians/1/", { w: "Paul", s: "3972", greek: "Παῦλος" }], ["/bible/philippians/4/", null]]) {
      await go(page, "/");
      await page.waitForTimeout(300);
      await go(page, to);
      await page.waitForFunction(() => document.querySelectorAll("[data-word-idx][data-s]").length > 0, null, { timeout: 15000 }).catch(() => {});
      const got = await page.evaluate(() => {
        const tagged = [...document.querySelectorAll("#v1 [data-word-idx][data-s]")];
        return {
          tagged: document.querySelectorAll("[data-word-idx][data-s]").length,
          verses: [...document.querySelectorAll("[id^=v]")].filter((x) => /^v\d+$/.test(x.id) && x.querySelector("[data-word-idx][data-s]")).length,
          all: [...document.querySelectorAll("[id^=v]")].filter((x) => /^v\d+$/.test(x.id)).length,
          first: tagged[0] ? { w: tagged[0].textContent?.trim(), s: tagged[0].getAttribute("data-s") } : null,
          greek: document.querySelector("#v1")?.textContent ?? "",
        };
      });
      must(got.tagged > 0 && got.verses === got.all, `${to}: every verse's English carries its Greek numbers (${got.verses} of ${got.all} verses, ${got.tagged} words)`);
      if (first) must(got.first?.w === first.w && got.first?.s === first.s && got.greek.includes(first.greek), `${to}: its first word is "${first.w}", ${first.greek} (G${first.s}) (${JSON.stringify(got.first)})`);
    }
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // "Explore the interactive timeline" under a saint's events in Orthodox
  // History: 44 tall to the touch, flagged at 20 on every saint page with
  // events (the November saints chat, 2026-11-10).
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/");
    for (const to of ["/saints/john-of-damascus/", "/saints/athanasius-the-great/"]) {
      await go(page, to);
      await page.waitForFunction(() => document.querySelector('section a[href="/history"], section a[href="/history/"]'), null, { timeout: 15000 }).catch(() => {});
      const box = await page.evaluate(() => {
        const a = document.querySelector('section a[href="/history"], section a[href="/history/"]');
        if (!a) return null;
        a.scrollIntoView({ block: "center" });
        const r = a.getBoundingClientRect();
        return { h: Math.round(r.height), w: Math.round(r.width), words: a.textContent?.trim() };
      });
      must(!!box && box.h >= 44 && box.w >= 44, `${to}: "${box?.words}" is ${box?.w}x${box?.h}, 44 or more each way`);
    }
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// St Cyril on Luke stood twice as two sections under one number (F-49, quick
// win 15 of his "everything in 1.9"): Sermon 29 and its fragments, Sermon 96
// and the Catena's Sermon 97. The second halves have numbers of their own,
// 1029 and 97; a highlight kept before the split shows on both halves as it
// did, and a highlight made since is the half's it was made on
// (lib/saints/sharedSections.ts).
await section(57, async () => {
  console.log("\n57. St Cyril on Luke's second halves under numbers of their own, a highlight from before on both (F-49)");
  const KEY = (n, i) => `purify:saint:cyril-of-alexandria:commentary-on-luke:${n}:${i}`;
  const { ctx, page, errors } = await open({
    width: 390,
    height: 844,
    phone: true,
    set: {
      "purify:bible:highlight-last": "teal",
      "purify:saints:sharedSplitAt": String(Date.parse("2026-11-10T12:00:00Z")),
      [KEY(29, 2)]: JSON.stringify({ highlighted: true, color: "blue", at: "2026-10-01T09:00:00.000Z" }),
    },
  });
  const cdp = await ctx.newCDPSession(page);
  const shown = (n) =>
    page.evaluate((n) => {
      const sec = document.getElementById(`s${n}`);
      const p = (i) => document.getElementById(`p-${n}-${i}`);
      return {
        here: !!sec,
        sections: document.querySelectorAll("section[id^=s]").length,
        heading: (sec?.querySelector("[data-work-head]")?.textContent ?? "").replace(/\s+/g, " ").trim(),
        hl2: p(2)?.getAttribute("data-hl") === "true" ? p(2).getAttribute("data-hl-color") : null,
        hl4: p(4)?.getAttribute("data-hl") === "true" ? p(4).getAttribute("data-hl-color") : null,
        nextHref: [...document.querySelectorAll("a[href*='#s']")].map((a) => a.getAttribute("href")).filter((h) => /commentary-on-luke/.test(h ?? "")),
      };
    }, n);
  const openAt = async (n) => {
    await go(page, "/");
    await page.waitForTimeout(300);
    await go(page, `/saints/cyril-of-alexandria/commentary-on-luke/#s${n}`);
    await page.waitForFunction((n) => !!document.getElementById(`p-${n}-2`), n, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(700);
    return shown(n);
  };
  await go(page, "/");

  const first = await openAt(29);
  const fragments = await openAt(1029);
  const sermon96 = await openAt(96);
  const catena = await openAt(97);
  must(first.here && fragments.here && sermon96.here && catena.here, `Sermon 29, its fragments, Sermon 96 and the Catena's Sermon 97 each open at their own address (#s29, #s1029, #s96, #s97)`);
  must(/Sermon 29/.test(fragments.heading) && /the fragments/.test(fragments.heading) && /Sermon 97/.test(catena.heading) && /from the Catena/.test(catena.heading), `the second halves are headed Sermon 29, the fragments, and Sermon 97, from the Catena (${fragments.heading} | ${catena.heading})`);
  must(first.hl2 === "blue" && fragments.hl2 === "blue", `a highlight kept on Sermon 29 before the split shows on both halves, as it did (${first.hl2}, ${fragments.hl2})`);

  // A double tap on the fragments' fifth paragraph: the highlight is theirs.
  await openAt(1029);
  const pt = await page.evaluate(() => {
    const el = document.getElementById("p-1029-4");
    el.scrollIntoView({ block: "center" });
    return el.id;
  });
  await page.waitForTimeout(400);
  const xy = await page.evaluate((id) => {
    const r = document.getElementById(id).getBoundingClientRect();
    return { x: Math.round(r.left + Math.min(60, r.width / 3)), y: Math.round(r.top + Math.min(14, r.height / 2)) };
  }, pt);
  for (let i = 0; i < 2; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [xy] });
    await page.waitForTimeout(40);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    if (i === 0) await page.waitForTimeout(110);
  }
  await page.waitForTimeout(600);
  const kept = await page.evaluate((keys) => keys.map((k) => localStorage.getItem(k) !== null), [KEY(1029, 4), KEY(29, 4)]);
  const back = await openAt(29);
  const again = await openAt(1029);
  must(kept[0] && !kept[1] && again.hl4 === "teal" && back.hl4 === null, `a highlight made on the fragments since is theirs: kept under 1029, and not on Sermon 29 (${JSON.stringify(kept)}, ${again.hl4}, ${back.hl4})`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 58. English reads left to right under Arabic (1.9, build 90 note 4).
// The full walk is scripts/rtl-walk.mjs: every route, in Arabic and Urdu.
// These four pages catch a slip between full walks: John 1, the Morning Rule,
// a council and Today. A saint's page joins when the Updates chat's part lands.
await section(58, async () => {
  console.log("\n58. English reads left to right under Arabic: John 1, the Morning Rule, a council, Today (build 90 note 4)");
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "CapacitorStorage.purify_locale": "ar" } });
  for (const at of ["/bible/john/1/", "/prayers/morning/", "/councils/first-nicaea/", "/"]) {
    await go(page, at);
    await page.waitForTimeout(1500);
    const dir = await page.evaluate(() => document.documentElement.getAttribute("dir"));
    const out = await page.evaluate(englishOutOfPlace);
    const shown = out.slice(0, 3).map((o) => `<${o.tag}> ${o.why}: "${o.words.slice(0, 40)}"`).join(" | ");
    must(dir === "rtl" && out.length === 0, `${at} in Arabic: the page right to left, and no English running right to left or announced as Arabic${out.length ? ` (${out.length}: ${shown})` : ""}`);
  }
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// The saints and five pages in the reader's language in the apps (1.9, the
// reader's language sweep, parts 3 and 4: Updates 2's split of 2026-11-10,
// the Updates chat's share). Each page writes the English; a German reader's
// German comes on the device from a file of its own, marked lang="de". Every
// other reader is shown the English page, whose words are mostly the
// catalog's and so their own: About and the FAQ are in all 21 languages that
// way and say nothing about English, and only the lines that are English
// (the FAQ's lead, the Privacy Policy, the patch notes, a saint's life) say
// lang="en" dir="ltr". An English reader sees what was always there.
await section(59, async () => {
  console.log("\n59. About, Privacy, the FAQ, Support, What's New and the saints in the reader's language (the reader's language in the apps)");
  // What's New (2.1's page, docs/plans/v2.1/herald.md): its name comes from the catalog, "Purify 2.1 est là.", the line at
  // its foot is the one word it has in German alone, and Better and Fixed are English for everyone. Both are read from
  // the page's own files: the word asked for until 2.1, "Versionshinweise", had gone with the old page.
  const isHere = (locale) => JSON.parse(fs.readFileSync(path.resolve(`lib/i18n/messages/${locale}.json`), "utf8"))["whatsnew.isHere"].split("{name}").map((w) => w.trim()).sort((a, b) => b.length - a.length)[0];
  const SIGNED = JSON.parse(fs.readFileSync(path.resolve("data/pages/whats-new.de.json"), "utf8")).signature;
  // `fr` and `ar`: a heading the reader is shown in their own language; `note`: whether the page says its body is English; `english`: whether some of it is.
  const PAGES = [
    { to: "/about/", de: "Eine Wohnung für das orthodoxe Leben.", fr: "Un sanctuaire pour la vie orthodoxe", ar: "ملاذ للحياة الأرثوذكسية", note: false, english: false },
    { to: "/faq/", de: "Ehrliche Antworten auf häufige Fragen.", fr: "Questions fréquentes.", ar: "الأسئلة المتكررة.", note: false, english: true },
    { to: "/privacy/", de: "Was wir aufzeichnen und was", fr: "Ce que Purify garde", ar: "ما يحفظه Purify", note: true, english: true },
    { to: "/support/", de: "Wohin das geht, was Purify verdient.", fr: "Où va ce que gagne Purify.", ar: "إلى أين يذهب ما تكسبه Purify.", note: false, english: false },
    { to: "/whats-new/", de: SIGNED, fr: isHere("fr"), ar: isHere("ar"), note: true, english: true },
    // A saint's life: its English lines say so with note 4's marks, which its own walk holds.
    { to: "/saints/alexander-of-alexandria/", de: "Patriarch von Alexandrien, der den Presbyter Arius", fr: null, ar: null, note: true, english: null },
  ];
  const NOTE = /Traduction en cours|Translation in progress|Übersetzung in Arbeit|Übersetzung im Werden|الترجمة قيد العمل|الترجمة قيد الإعداد/;
  const GERMAN = /Eine Wohnung für das orthodoxe Leben|Ehrliche Antworten auf häufige Fragen|Was wir aufzeichnen und was|Wohin das geht, was Purify verdient|Von Edgar, dem Purify-Team|Patriarch von Alexandrien, der den Presbyter Arius/;
  for (const locale of ["de", "fr", "ar", "en"]) {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "CapacitorStorage.purify_locale": locale } });
    await go(page, "/");
    for (const p of PAGES) {
      await go(page, "/");
      await page.waitForTimeout(300);
      await go(page, p.to);
      // A German reader's words come a moment after the page.
      if (locale === "de") await page.waitForFunction((w) => document.body.innerText.includes(w), p.de, { timeout: 15000 }).catch(() => {});
      else await page.waitForTimeout(1500);
      const got = await page.evaluate(({ own, de, NOTE, GERMAN }) => {
        const text = document.body.innerText;
        const leaf = (w) => w && [...document.querySelectorAll("main *")].find((el) => el.children.length === 0 && (el.textContent ?? "").includes(w));
        const langOf = (el) => (el ? (el.closest("[lang]")?.getAttribute("lang") ?? null) : null);
        // The reader's own words set left to right, or announced in another language.
        const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/g;
        const html = document.documentElement.lang;
        const turned = [...document.querySelectorAll("main *")].filter((el) => {
          const words = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
          if (!words || !el.getClientRects().length) return false;
          // The reader's own words are mostly Arabic letters; an English line that
          // names a language in its own script (a patch note) keeps its English mark.
          if ((words.match(ARABIC) ?? []).length <= (words.match(/[A-Za-z]/g) ?? []).length) return false;
          return getComputedStyle(el).direction !== "rtl" || langOf(el) !== html;
        }).map((el) => `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 30)}"`);
        return {
          german: text.includes(de),
          germanLang: langOf(leaf(de)),
          ownLang: langOf(leaf(own)),
          englishMarked: !!document.querySelector('main [lang="en"][dir="ltr"]'),
          note: (text.match(new RegExp(NOTE)) ?? [""])[0],
          anyGerman: new RegExp(GERMAN).test(text),
          turned,
        };
      }, { own: p[locale] ?? null, de: p.de, NOTE: NOTE.source, GERMAN: GERMAN.source });
      if (locale === "de") must(got.german && got.germanLang === "de" && !got.note, `German reader, ${p.to}: the German, marked lang="de", and no note about the language (${got.german}, ${got.germanLang}, ${got.note || "no note"})`);
      if (locale === "fr" || locale === "ar") {
        const who = locale === "fr" ? "French" : "Arabic";
        must(!got.anyGerman && (!p[locale] || got.ownLang === locale) && (p.english === null || got.englishMarked === p.english) && !!got.note === p.note, `${who} reader, ${p.to}: ${p[locale] ? `its own words, as the page's own (lang ${got.ownLang}), ` : ""}${p.english ? 'the English lines marked lang="en" dir="ltr"' : p.english === null ? "the English" : "no English"}, ${p.note ? `with the page's note that its body is English (${got.note || "none"})` : `and no note that it is English (${got.note || "none"})`}`);
      }
      if (locale === "ar") {
        must(got.turned.length === 0, `Arabic reader, ${p.to}: no Arabic set left to right or announced in another language${got.turned.length ? `: ${got.turned.slice(0, 3).join(" | ")}` : ""}`);
        // The pages the split mends whole; What's New's notes and a saint's life are note 4's, in its own walk.
        if (!["/whats-new/", "/saints/alexander-of-alexandria/"].includes(p.to)) {
          const out = await page.evaluate(englishOutOfPlace);
          must(out.length === 0, `Arabic reader, ${p.to}: every line of English runs left to right and says it is English (${out.length}${out.length ? `: ${out.slice(0, 2).map((o) => `<${o.tag}> ${o.why} "${o.words.slice(0, 30)}"`).join(" | ")}` : ""})`);
        }
      }
      if (locale === "en") must(!got.anyGerman && !got.note, `English reader, ${p.to}: as before, English, no note`);
    }
    // The saints' heading is the page's name alone, for every reader (2.1, round 12, 14): the Greek line
    // that stood under it is gone.
    await go(page, "/saints/");
    await page.waitForTimeout(800);
    must(await page.evaluate(() => !document.querySelector('p[lang="grc"]')), `${locale} reader, /saints/: the heading stands alone, with no Greek line under it`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// ---- 60. English reads left to right under Arabic on the Updates chat's
// families (1.9, build 90 note 4): the saints' index, a saint's page, a work
// of the Fathers, History, an age and an event, the dictionary, What's New, the
// parish finder, the calendar and the Terms. The full walk is
// scripts/rtl-walk.mjs; these catch a slip between full walks.
await section(60, async () => {
  console.log("\n60. English reads left to right under Arabic: the saints, history, the dictionary, What's New, parishes, the calendar, the Terms (build 90 note 4)");
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "CapacitorStorage.purify_locale": "ar" } });
  const said = (out) => out.slice(0, 3).map((o) => `<${o.tag}> ${o.why}: "${o.words.slice(0, 40)}"`).join(" | ");
  for (const at of ["/saints/", "/saints/alexander-of-alexandria/", "/saints/augustine-of-hippo/confessions/", "/history/", "/history/ages/imperial-conciliar/", "/history/alaska-mission/", "/dictionary/", "/whats-new/", "/parishes/", "/calendar/", "/terms/"]) {
    await go(page, at);
    await page.waitForTimeout(1500);
    const dir = await page.evaluate(() => document.documentElement.getAttribute("dir"));
    const out = await page.evaluate(englishOutOfPlace);
    must(dir === "rtl" && out.length === 0, `${at} in Arabic: the page right to left, and no English running right to left or announced as Arabic${out.length ? ` (${out.length}: ${said(out)})` : ""}`);
  }
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 61. A heading's long words stay inside a phone's width (1.9, build 90;
// the arbiter's yes of 2026-11-10 to a general rule). At 320px, in each
// language whose own words ran past a heading's box when measured
// (lib/ui/longHeadings.ts: German and Georgian), on the pages with the largest
// headings and the saints' cards: no drawn heading runs past its own box or
// the screen's edge. A heading in a row that scrolls sideways may start past
// the screen by design and is not counted; one cut short on purpose
// (truncate) keeps its ellipsis. The rule is app/globals.css's block of that
// name; lib/ui/__tests__/longHeadings.test.ts holds it.
await section(61, async () => {
  console.log(`\n61. A heading's long words stay inside a phone's width at 320: ${LONG_HEADING_LANGUAGES.join(", ")}`);
  for (const lang of LONG_HEADING_LANGUAGES) {
    const { ctx, page, errors } = await open({ width: 320, height: 720, phone: true, set: { "CapacitorStorage.purify_locale": lang } });
    for (const at of LONG_HEADING_PAGES) {
      await go(page, at);
      await page.waitForTimeout(1200);
      const shown = await page.evaluate(() => document.documentElement.lang);
      const past = await page.evaluate(() => {
        const out = [];
        for (const h of document.querySelectorAll("h1, h2, h3")) {
          const r = h.getBoundingClientRect();
          if (r.width <= 2 || r.height <= 2 || h.classList.contains("sr-only")) continue;
          const st = getComputedStyle(h);
          if (st.visibility === "hidden" || st.textOverflow === "ellipsis") continue;
          if (r.left < -1 || r.left > window.innerWidth - 8) continue;
          const by = Math.max(h.scrollWidth - h.clientWidth, Math.round(r.right - window.innerWidth));
          if (by > 1) out.push(`"${(h.textContent || "").replace(/\s+/g, " ").trim().slice(0, 32)}" +${by}px`);
        }
        return out;
      });
      must(shown === lang && past.length === 0, `${lang} ${at} at 320: no heading past its edge${shown !== lang ? ` (the page said lang="${shown}")` : ""}${past.length ? ` (${past.length}: ${past.slice(0, 3).join(", ")})` : ""}`);
    }
    must(errors.length === 0, `${lang}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// ---- 62. St Cyril on John's sections named by the verse he is on (1.9,
// quick win 14A, F-49). The ingest named each by the first quotation of John
// in it; lib/saints/__tests__/cyrilJohnPlaces.test.ts holds the titles and
// their copies, and this reads them where a reader meets them: the work's
// own headings, the rail's place as the apps are shipped it, a Theology
// page's reference and a heresy page's gloss.
await section(62, async () => {
  console.log("\n62. St Cyril on John: each section named by the verse he is on, on the work, the rail, Theology and a heresy page (F-49)");
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  const heading = async (n) => {
    await go(page, "/");
    await page.waitForTimeout(300);
    await go(page, `/saints/cyril-of-alexandria/commentary-on-john/#s${n}`);
    // Any paragraph of it: an empty slot (section 453's first four) is not drawn.
    await page.waitForFunction((n) => !!document.querySelector(`[id^="p-${n}-"]`), n, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    return page.evaluate((n) => (document.getElementById(`s${n}`)?.querySelector("[data-work-head]")?.textContent ?? "").replace(/\s+/g, " ").trim(), n);
  };
  const preface = await heading(1);
  const eunomius = await heading(17);
  const book5 = await heading(453);
  // Read while it is here (the work loads in parts); textContent, as a long work lays out only what is near.
  const book5Words = await page.evaluate(() => (document.getElementById("s453")?.textContent ?? "").replace(/\s+/g, " "));
  const cross = await heading(1053);
  // The books' openings, restored in 1.9 ((b)): Book 1's Preface from its first word, and Book 12's first page.
  const openingWords = async (n) => {
    await heading(n);
    return page.evaluate((n) => (document.getElementById(`s${n}`)?.textContent ?? "").replace(/\s+/g, " "), n);
  };
  const book1Words = await openingWords(1);
  const book12 = await heading(2012);
  const book12Words = await page.evaluate(() => (document.getElementById("s2012")?.textContent ?? "").replace(/\s+/g, " "));
  must(/Exact of a truth, and God-taught is the mind of the holy Evangelists/.test(book1Words) && /royal road\. For he that walketh simply walketh surely/.test(book1Words), `Book 1's Preface opens with its first words ("${book1Words.slice(book1Words.indexOf("Exact"), book1Words.indexOf("Exact") + 60)}")`);
  must(/John 18:24\b/.test(book12) && /The inspired Evangelist, to our profit, checks the course of his narrative/.test(book12Words), `Book 12 opens on John 18:24 with its first paragraphs (${book12})`);
  must(/Preface/.test(preface) && !/John 12:35/.test(preface), `Book 1's opening is its Preface, not "on John 12:35" (${preface})`);
  must(/John 1:1\b/.test(eunomius) && !/3:35/.test(eunomius), `the answer to Eunomius is under John 1:1, not 3:35 (${eunomius})`);
  must(/John 7:25\b/.test(book5) && !/7:39/.test(book5), `Book 5 opens on John 7:25, not 7:39 (${book5})`);
  must(!/That no work of Jewish might/.test(book5Words) && /Some therefore of them of Jerusalem said/.test(book5Words), `Book 5's table of chapters is not shown as his words; the section opens with its first lemma (${book5Words.slice(0, 90)})`);
  must(/John 19:30\b/.test(cross) && !/20:31/.test(cross), `the section after "It is finished" is still on John 19:30, not 20:31 (${cross})`);

  // The rail, as the apps carry it: the note from Book 5's opening stands on
  // John 7:25, the verse its passage expounds (1.9, (a)), not on 7:39, where
  // the first ingest put it; it names its place as Book 5, on John 7:25.
  const rail = await page.evaluate(async () => {
    const r = await fetch("/bible-data/commentary/john/7.json");
    if (!r.ok) return { status: r.status };
    const d = await r.json();
    const from453 = (v) => (d[v] ?? []).filter((n) => n.at?.work === "cyril-of-alexandria/commentary-on-john" && n.at.section === 453);
    return { status: r.status, places: from453("25").map((n) => n.at.place), at39: from453("39").length };
  });
  must(rail.status === 200 && rail.places?.length === 1 && rail.places[0] === "Book 5, on John 7:25" && rail.at39 === 0, `the rail's note from Book 5's opening stands on John 7:25 and names it, and none is on 7:39 (${JSON.stringify(rail)})`);
  // The Preface's four notes open John 1:1, where the Commentary begins, and
  // none stands on 12:35, where a passing quotation of Solomon had put one.
  const onRail = await page.evaluate(async () => {
    const fromPreface = async (c, v) => {
      const r = await fetch(`/bible-data/commentary/john/${c}.json`);
      if (!r.ok) return null;
      const d = await r.json();
      return (d[v] ?? []).filter((n) => n.at?.work === "cyril-of-alexandria/commentary-on-john" && n.at.place === "Book 1, Preface").length;
    };
    return { on1: await fromPreface(1, "1"), on1235: await fromPreface(12, "35") };
  });
  must(onRail.on1 === 4 && onRail.on1235 === 0, `the Preface's four notes open John 1:1, none on 12:35 (${JSON.stringify(onRail)})`);
  // The rail's copy of Book 6's first paragraph begins where the paragraph
  // now does, "44 Ye are of your father the devil" ((b)): the apps carry it
  // as a span of its section, from the section's first character.
  const b6 = await page.evaluate(async () => {
    const r = await fetch("/bible-data/commentary/john/8.json");
    if (!r.ok) return { status: r.status };
    const d = await r.json();
    return { status: r.status, spans: (d["44"] ?? []).filter((n) => n.at?.work === "cyril-of-alexandria/commentary-on-john" && n.at.section === 585).map((n) => n.span ?? null) };
  });
  must(b6.status === 200 && b6.spans?.length === 1 && b6.spans[0]?.[0] === 0, `the rail's copy of Book 6's opening begins with its first words, "44 Ye" (${JSON.stringify(b6)})`);
  // Book 12's restored opening stands on the rail at John 18:24, whole.
  const b12 = await page.evaluate(async () => {
    const r = await fetch("/bible-data/commentary/john/18.json");
    if (!r.ok) return { status: r.status };
    const d = await r.json();
    return { status: r.status, spans: (d["24"] ?? []).filter((n) => n.at?.work === "cyril-of-alexandria/commentary-on-john" && n.at.section === 2012).map((n) => [n.span ?? null, n.at.place]) };
  });
  must(b12.status === 200 && b12.spans?.length === 1 && b12.spans[0][0]?.[0] === 0 && b12.spans[0][1] === "Book 12, on John 18:24", `Book 12's restored opening stands on the rail at John 18:24 (${JSON.stringify(b12)})`);

  await go(page, "/theology/theosis/read/");
  await page.waitForTimeout(1200);
  // textContent: the quotations stand far down a long page, not yet laid out, so innerText skips them.
  const theosis = await page.evaluate(() => document.body.textContent ?? "");
  must(theosis.includes("Book 9, on John 14:20") && !theosis.includes("Book 9, on John 15:15"), `Theosis quotes St Cyril from Book 9, on John 14:20, not 15:15`);

  await go(page, "/heresies/eunomianism/");
  await page.waitForTimeout(1200);
  const heresy = await page.evaluate(() => document.body.innerText);
  must(heresy.includes("On John 1:1: the misconceit of Eunomius") && !heresy.includes("On John 3:35"), `the Eunomianism page cites St Cyril on John 1:1, not 3:35`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 63. The Fathers' quotation marks as the printed page has them, and the
// lines the import dropped (1.9, quick win 18, F-49). lib/saints/__tests__/
// printedMarks.test.ts holds every edit; this reads three where a reader
// meets them: a line of St John Chrysostom on Acts the import had dropped,
// St Antony's address opening each paragraph and running on as the print
// does, and an inner opening mark in 2 Timothy the library had lost.
await section(63, async () => {
  console.log("\n63. The Fathers' quotation marks as printed, and the dropped lines (F-49)");
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  const words = async (href, id) => {
    await go(page, "/");
    await page.waitForTimeout(300);
    await go(page, href);
    await page.waitForFunction((id) => !!document.getElementById(id), id, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    return page.evaluate((id) => {
      const el = document.getElementById(id);
      if (!el) return "";
      // The print's words alone: each paragraph's door for a keyboard and a
      // screen reader (2.0, components/saints/ParagraphRow.tsx) is a button
      // out of sight between the paragraphs, named for the paragraph.
      const copy = el.cloneNode(true);
      copy.querySelectorAll("[data-paragraph-door], .verse-door").forEach((d) => d.remove());
      return (copy.textContent ?? "").replace(/\s+/g, " ");
    }, id);
  };
  const acts = await words("/saints/john-chrysostom/homilies-on-acts/#s7", "p-7-1");
  must(/and besides, because the Apostles had deigned to call them by this title\. And, say they/.test(acts), `Acts, Homily 7 has its dropped line again ("${acts.slice(acts.indexOf("and besides"), acts.indexOf("and besides") + 90)}")`);
  const antony = await words("/saints/athanasius-the-great/life-of-antony/#s2", "s2");
  must(/17\. \u2018Wherefore, children, let us not faint/.test(antony), "St Antony's address opens §17 with its mark");
  must(/the demons prove false\. 32\. \u2018So, too,/.test(antony.replace(/\s*32\./, " 32.")), "§31 runs on into §32 with no closer, as the print has it");
  const tim = await words("/saints/john-chrysostom/homilies-on-2-timothy/#s1", "p-1-9");
  must(/\u2018I thank God,\u2019 he says/.test(tim), "2 Timothy, Homily 1 has its inner opening mark again");
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// 64. The verse's tools on the website. In 1.9 a mouse's toolbar of circles
// stood beside each verse and each paragraph of a Father's work, and a finger
// at any width held the verse or the paragraph for its window. In 2.0, at his
// word of 2026-11-29 ("redo the desktop editorial tools system to match
// similar to mobile"), the circles are gone (even unseen they held the words
// left of the column's middle): a computer's click opens the phone's own
// window for a verse, once a double click has had its 300ms, and a
// paragraph's menu where it was clicked; a double click highlights and opens
// nothing; the keyboard's door is on every screen (92298434, fae2f9f5). A
// finger still holds for the window. Served as the website, not the apps: an
// iPad's Safari with a finger at 820, a computer with a mouse at 1280, a phone
// at 390. lib/bible/__tests__/readerScreen.test.ts and
// lib/ui/__tests__/touchTargets.test.ts hold the source.
await section(64, async () => {
  console.log("\n64. The verse's tools on the website: a mouse's click, a finger's hold");
  const SAFARI_IPAD = "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  const SAFARI_PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  const hold = async (ctx, page, selector) => {
    const target = page.locator(selector).first();
    await target.scrollIntoViewIfNeeded().catch(() => {});
    await page.waitForTimeout(400);
    // On its own first words (ownWords): in paragraphs a verse's box starts on the verse before.
    const at = await ownWords(page, selector, 40, 30);
    if (!at) return false;
    const cdp = await ctx.newCDPSession(page);
    const { x, y } = at;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await page.waitForTimeout(700);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(700);
    return true;
  };
  const shown = (page, selector) =>
    page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return !!el && getComputedStyle(el).display !== "none" && el.getBoundingClientRect().height > 0;
    }, selector);
  const VERSE_WINDOW = "[data-verse-focus]";
  // A paragraph's hold selects the word under the finger, and the selection's card is its window (build 93 note 13).
  const PARAGRAPH_WINDOW = '[data-mk-ui] [role="dialog"][aria-modal="false"]';
  const TOOLBAR = 'div[class*="md:pointer-fine:flex"]';
  const openJohn = async (page) => {
    await go(page, "/bible/john/1/");
    await page.waitForFunction(() => document.querySelectorAll("[data-verse] p [data-word-idx]").length > 100, null, { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(900);
  };
  const openWork = async (page) => {
    await go(page, "/saints/john-chrysostom/homilies-on-john/#s1");
    await page.waitForFunction(() => (document.querySelector("#p-1-1 p")?.textContent ?? "").length > 40, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(900);
  };
  // What the toolbars and the verses' words measure.
  const rows = (page) =>
    page.evaluate((toolbar) => {
      const box = (n) => n.getBoundingClientRect();
      const bars = [...document.querySelectorAll(toolbar)];
      const laid = bars.filter((b) => getComputedStyle(b).display !== "none" && box(b).width > 0);
      const v3 = document.querySelector("#v3");
      const words = v3 ? [...v3.querySelectorAll("p [data-word-idx]")].filter((w) => box(w).width > 0) : [];
      const text = words.length ? Math.round(Math.max(...words.map((w) => box(w).right)) - Math.min(...words.map((w) => box(w).left))) : 0;
      const row = v3 ? Math.round(box(v3).width) : 0;
      const bar = v3?.querySelector(toolbar);
      const circles = bar ? [...bar.querySelectorAll("button")].filter((b) => box(b).width > 0 && b.className.includes("rounded-full")) : [];
      const door = v3?.querySelector("[data-verse-door]");
      return {
        bars: bars.length,
        laid: laid.length,
        text,
        row,
        bar: bar && getComputedStyle(bar).display !== "none" ? Math.round(box(bar).width) : 0,
        opacity: bar ? getComputedStyle(bar).opacity : null,
        circles: circles.map((c) => Math.round(box(c).height * 10) / 10),
        door: door ? getComputedStyle(door).display : null,
        fine: matchMedia("(pointer: fine)").matches,
        hover: matchMedia("(hover: hover)").matches,
        native: document.documentElement.classList.contains("is-native"),
      };
    }, TOOLBAR);

  // A tablet's browser, a finger: no toolbar laid out, the words their whole row, and a hold opens the window.
  {
    const { ctx, page, errors } = await open({ width: 820, height: 1180, phone: true, userAgent: SAFARI_IPAD });
    await openJohn(page);
    const r = await rows(page);
    must(!r.native && !r.fine && !r.hover, `820, a tablet's browser: the website with a finger (native ${r.native}, pointer fine ${r.fine}, hover ${r.hover})`);
    must(r.bars === 0, `820: no circles beside any verse (${r.bars} toolbars)`);
    must(r.text >= r.row - 48, `820: John 1:3's words take their row, ${r.text}px of ${r.row}`);
    must(r.door !== null && r.door !== "none", `820: the verse's door is there for a keyboard (display ${r.door})`);
    await hold(ctx, page, "#v3 p");
    must(await shown(page, VERSE_WINDOW), "820: a hold on John 1:3 opens the verse's window");
    await page.screenshot({ path: path.join(SHOTS, "website-hold-820.png") });
    await openWork(page);
    const w = await page.evaluate((toolbar) => [...document.querySelectorAll(toolbar)].filter((b) => getComputedStyle(b).display !== "none").length, TOOLBAR);
    must(w === 0, `820: no paragraph's toolbar is laid out in a Father's work (${w})`);
    await hold(ctx, page, "#p-1-1 p");
    must(await shown(page, PARAGRAPH_WINDOW), "820: a hold on a paragraph of St John Chrysostom selects a word and opens the selection's card");
    must(errors.length === 0, `820: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A computer, a mouse: no circles, the words their whole row; a click opens the verse's window, the
  // phone's own, and a paragraph's menu; a double click highlights and opens nothing.
  {
    const { ctx, page, errors } = await open({ width: 1280, height: 900 });
    await openJohn(page);
    const before = await rows(page);
    must(!before.native && before.fine && before.hover, `1280, a computer: the website with a mouse (native ${before.native}, pointer fine ${before.fine}, hover ${before.hover})`);
    must(before.bars === 0, `1280: no circles beside any verse (${before.bars} toolbars)`);
    must(before.text >= before.row - 48, `1280: John 1:3's words take their row, ${before.text}px of ${before.row}`);
    must(before.door !== null && before.door !== "none", `1280: the verse's door is there for a keyboard (display ${before.door})`);
    // On the verse's own words (ownWords): in paragraphs the middle of a verse's box can be another verse.
    await page.locator("#v3 p").first().scrollIntoViewIfNeeded().catch(() => {});
    const v3 = await ownWords(page, "#v3 p");
    await page.mouse.click(v3.x, v3.y);
    await page.waitForTimeout(800);
    must(await shown(page, VERSE_WINDOW), "1280: a click on John 1:3 opens the verse's window, the phone's own");
    await page.screenshot({ path: path.join(SHOTS, "website-click-1280.png") });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(700);
    const v4 = await ownWords(page, "#v4 p");
    await page.mouse.dblclick(v4.x, v4.y);
    await page.waitForTimeout(800);
    const lit = await page.evaluate(() => document.querySelector("#v4")?.getAttribute("data-hl") ?? null);
    const opened = await shown(page, VERSE_WINDOW);
    must(lit === "true" && !opened, `1280: a double click on John 1:4 highlights it and opens nothing (highlighted ${lit}, window ${opened})`);
    await openWork(page);
    const w = await page.evaluate((toolbar) => [...document.querySelectorAll(toolbar)].filter((b) => getComputedStyle(b).display !== "none").length, TOOLBAR);
    must(w === 0, `1280: no circles beside a Father's paragraph (${w})`);
    await page.locator("#p-1-1 p").first().click();
    await page.waitForTimeout(800);
    const menu = await page.evaluate(() => {
      const m = [...document.querySelectorAll('[role="menu"]')].find((x) => x.getBoundingClientRect().height > 0);
      return m ? m.querySelectorAll("button").length : 0;
    });
    must(menu >= 4, `1280: a click on a paragraph of St John Chrysostom opens its menu (${menu} choices)`);
    must(errors.length === 0, `1280: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A phone's browser: as before, the hold opens the window.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, userAgent: SAFARI_PHONE });
    await openJohn(page);
    await hold(ctx, page, "#v3 p");
    must(await shown(page, VERSE_WINDOW), "390, a phone's browser: a hold on John 1:3 opens the verse's window");
    must(errors.length === 0, `390: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// 65. Any words of a text, selected and marked (build 93 note 13, his word of
// 2026-11-11: "allow you to quote sentences and highlight whichever section or
// whichever word you want in the actual work itself, so it doesn't just
// highlight the whole paragraph"), and the same on every text he named the
// day before: a saint's life, a council's document, a theology study, a
// history page. As the apps, at a phone's size, with a finger. The apps turn
// the system's selection off, so the selection walked here is Purify's own
// (components/reading/SelectionTools.tsx). lib/marks/__tests__ holds the
// source and the rules for finding a mark again after the text is mended.
await section(65, async () => {
  console.log("\n65. Any words of a text, selected and marked");
  const CARD = '[data-mk-ui] [role="dialog"][aria-modal="false"]';
  const visibleHost = (page, n = 0) =>
    page.evaluate((i) => {
      const hosts = [...document.querySelectorAll("[data-mk]")].filter((h) => h.offsetParent && h.getBoundingClientRect().height > 0);
      const h = hosts[i] ?? hosts[0];
      if (!h) return null;
      h.scrollIntoView({ block: "center" });
      const t = h.querySelector("[data-mk-text]");
      const node = document.createTreeWalker(t, NodeFilter.SHOW_TEXT).nextNode();
      const r = document.createRange();
      r.setStart(node, Math.min(12, node.data.length - 4));
      r.setEnd(node, Math.min(15, node.data.length - 1));
      const b = r.getBoundingClientRect();
      return { x: b.left + b.width / 2, y: b.top + b.height / 2, mk: h.dataset.mk, cite: h.dataset.mkCite ?? "", box: getComputedStyle(t.closest("p") ?? t).boxShadow };
    }, n);
  // A hold on a word, then the finger run on to the right and down a line before it lifts.
  const holdAndRun = async (ctx, page, at) => {
    const cdp = await ctx.newCDPSession(page);
    const touch = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    await touch("touchStart", [{ x: at.x, y: at.y }]);
    await page.waitForTimeout(650);
    for (let i = 1; i <= 6; i++) {
      await touch("touchMove", [{ x: at.x + i * 20, y: at.y + i * 6 }]);
      await page.waitForTimeout(40);
    }
    await touch("touchEnd", []);
    await page.waitForTimeout(600);
    return touch;
  };
  const stored = (page, prefix) => page.evaluate((p) => Object.keys(localStorage).filter((k) => k.startsWith(p)).flatMap((k) => (JSON.parse(localStorage.getItem(k)).marks ?? []).map((m) => ({ key: k, ...m }))), prefix);

  // A Father's work: the note itself.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/saints/cyprian-of-carthage/on-the-mortality/");
    await page.waitForSelector("[data-mk]", { timeout: 20000 });
    await page.waitForTimeout(1200);
    const at = await visibleHost(page);
    must(!!at && /^saint\|cyprian-of-carthage\|on-the-mortality\|/.test(at.mk), `a paragraph of On the Mortality says where its marks are kept (${at?.mk})`);
    const touch = await holdAndRun(ctx, page, at);
    const held = await page.evaluate((card) => ({ card: !!document.querySelector(card), ghost: document.querySelectorAll("[data-mk-ui] .verse-ghost").length, handles: document.querySelectorAll('[data-mk-ui] button[class*="touch-none"]').length, sheet: !!document.querySelector("[data-verse-tools]") }), CARD);
    must(held.card && !held.sheet, `a hold on a word opens the selection's card, not the old "Highlight paragraph" sheet (card ${held.card}, sheet ${held.sheet})`);
    must(held.ghost >= 2, `the finger ran the selection on across lines, washed line by line (${held.ghost} lines)`);
    must(held.handles === 2, `its two ends have handles (${held.handles})`);
    must(at.box === "none", `no box round the paragraph under the finger (box-shadow ${at.box})`);
    const tools = await page.locator(`${CARD} button`).evaluateAll((bs) => bs.map((b) => ({ label: b.getAttribute("aria-label") ?? b.textContent ?? "", h: Math.round(b.getBoundingClientRect().height), w: Math.round(b.getBoundingClientRect().width) })));
    must(tools.every((b) => b.h >= 44 || /Name colors|Remove/.test(b.label)), `every tool on the card is a finger's 44 (${tools.filter((b) => b.h < 44).map((b) => `${b.label} ${b.h}`).join(", ") || "all"})`);
    await page.screenshot({ path: path.join(SHOTS, "marks-work-selection.png") });
    await page.locator(`${CARD} [aria-label="Highlight color: Blue"]`).tap();
    await page.waitForTimeout(500);
    const marks = await stored(page, "purify:saint:cyprian-of-carthage:on-the-mortality:");
    must(marks.length === 1 && marks[0].color === "blue" && marks[0].q.split(/\s+/).length >= 3, `the words chosen are highlighted, and only they (${marks.length} mark, "${(marks[0]?.q ?? "").slice(0, 50)}")`);
    const drawn = await page.evaluate(() => [...document.querySelectorAll("[data-mk-id]")].map((e) => e.textContent).join(""));
    must(drawn === marks[0]?.q, "the highlight is drawn on exactly those words");
    const para = await page.evaluate(() => document.querySelector("[data-mk]")?.closest("[data-hl]")?.getAttribute("data-hl") ?? null);
    must(para !== "true", "the whole paragraph is not highlighted with them");
    must(!!marks[0]?.cite && /Cyprian/.test(marks[0].cite) && /^\/saints\/cyprian-of-carthage\/on-the-mortality#/.test(marks[0].href ?? ""), `the mark carries whose words they are and where (${marks[0]?.cite})`);
    // One tap away: the whole paragraph.
    await touch("touchStart", [{ x: 4, y: 300 }]);
    await touch("touchEnd", []);
    await page.waitForTimeout(500);
    must(!(await page.locator(CARD).count()), "a tap elsewhere puts the card away");
    await page.locator("[data-mk-id]").first().tap();
    await page.waitForTimeout(700);
    must((await page.locator(`${CARD} [aria-label="Remove highlight"], ${CARD} button:has-text("Remove")`).count()) > 0, "a tap on the highlighted words opens the card on that highlight");
    await touch("touchStart", [{ x: 4, y: 300 }]);
    await touch("touchEnd", []);
    await page.waitForTimeout(400);

    // A mended typo does not lose it: the same mark, its place off by five and a letter of its words wrong.
    const first = marks[0];
    await page.evaluate(({ key, mark }) => {
      const typo = mark.q.replace(/([a-z])([a-z])/, "$2$1");
      localStorage.setItem(key, JSON.stringify({ marks: [{ ...mark, q: typo, s: mark.s + 5, e: mark.e + 5 }], at: mark.at }));
      window.dispatchEvent(new CustomEvent("purify:annotation", { detail: {} }));
    }, { key: first.key, mark: first });
    await page.waitForTimeout(500);
    const after = await page.evaluate(() => [...document.querySelectorAll("[data-mk-id]")].map((e) => e.textContent).join(""));
    must(after === first.q, `a mark whose words were mended since is still on its words ("${after.slice(0, 40)}")`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The texts the page draws itself: their marks painted behind the words.
  const TEXTS = [
    ["a council's document", "/councils/first-nicaea/the-synodal-letter/", /^text\|council\|first-nicaea\|the-synodal-letter\|/, /First Council of Nicaea/, "purify:text:council:"],
    ["a saint's life", "/saints/anthony-the-great/", /^text\|life\|anthony-the-great\|/, /Purify$/, "purify:text:life:"],
    ["a theology study", "/theology/papacy/read/", /^text\|theology\|papacy\|/, /Purify$/, "purify:text:theology:"],
    ["a history page", "/history/pentecost/", /^text\|history\|pentecost\|/, /Purify$/, "purify:text:history:"],
  ];
  for (const [name, href, place, whose, prefix] of TEXTS) {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, href);
    await page.waitForSelector("[data-mk][data-mk-layer]", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const at = await visibleHost(page);
    must(!!at && place.test(at.mk) && whose.test(at.cite), `${name}: a paragraph says where its marks are kept and whose words they are (${at?.mk}; ${at?.cite})`);
    if (at) {
      const touch = await holdAndRun(ctx, page, at);
      must((await page.locator(CARD).count()) === 1, `${name}: a hold on a word opens the selection's card`);
      await page.locator(`${CARD} [aria-label="Highlight color: Teal"]`).tap();
      await page.waitForTimeout(500);
      await touch("touchStart", [{ x: 4, y: 300 }]);
      await touch("touchEnd", []);
      await page.waitForTimeout(600);
      const marks = await stored(page, prefix);
      const painted = await page.locator('[data-mk-paint] [data-hl-color="teal"]').count();
      must(marks.length === 1 && marks[0].color === "teal" && painted >= 1, `${name}: the words chosen are highlighted and painted behind the text (${marks.length} mark, ${painted} lines)`);
      await touch("touchStart", [{ x: at.x + 30, y: at.y }]);
      await touch("touchEnd", []);
      await page.waitForTimeout(700);
      must((await page.locator(CARD).count()) === 1, `${name}: a tap on the highlighted words opens the card on that highlight`);
      await page.screenshot({ path: path.join(SHOTS, `marks-${prefix.split(":")[2]}.png`) });
    }
    must(errors.length === 0, `${name}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Saved has them, with their words and whose they are.
  {
    const mark = { id: "walk65", s: 37, e: 140, q: "beloved brethren, there is a stedfast mind and a firm faith, and a devoted spirit that is not disturbed", color: "blue", note: "A firm faith.", cite: "St. Cyprian of Carthage, On the Mortality, Chapter 1", href: "/saints/cyprian-of-carthage/on-the-mortality#p-1-0", at: new Date().toISOString() };
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify:saint:cyprian-of-carthage:on-the-mortality:1:0": JSON.stringify({ marks: [mark], at: mark.at }) } });
    await go(page, "/saved/");
    await page.waitForSelector("[data-saved-row]", { timeout: 20000 }).catch(() => {});
    const row = await page.evaluate(() => {
      const r = document.querySelector("[data-saved-row]");
      return r ? { href: r.getAttribute("href"), text: r.textContent ?? "" } : null;
    });
    must(!!row && row.text.includes("beloved brethren") && row.text.includes("A firm faith.") && row.text.includes("St. Cyprian of Carthage"), `Saved lists the marked words, the note on them and whose they are (${row ? "found" : "no row"})`);
    must(!!row && /on-the-mortality\/?#p-1-0$/.test(row.href ?? ""), `and opens their place (${row?.href})`);
    await page.screenshot({ path: path.join(SHOTS, "marks-saved.png") });
    must(errors.length === 0, `Saved: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// 66. St Cyril on Luke's short lines, laid over the text (1.9, quick win 16,
// F-49), and the touch count's size-N finds measured. The lines the import
// dropped (the Gospel's words a passage expounds, a few headings, the
// editor's notes of where a fragment comes from, a gap's stars) stand before
// the paragraph they stood over, and no paragraph's number moves:
// lib/saints/__tests__/editionLines.test.ts holds the file. Then, on the
// website with a finger at 820, Theology's passage deck's arrows and the
// topic reader's step link are 44 to the touch and their boxes clear of each
// other (lib/ui/__tests__/touchTargets.test.ts holds the source).
await section(66, async () => {
  console.log("\n66. St Cyril on Luke's short lines, and the deck's arrows at 44");
  const luke = JSON.parse(fs.readFileSync(path.resolve("data/saints/cyril-of-alexandria/commentary-on-luke.json"), "utf8"));
  const linesOf = (n) => (luke.sections.find((x) => x.n === n)?.lines ?? []).length;
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    const openSection = async (n, id) => {
      await go(page, "/");
      await page.waitForTimeout(300);
      await go(page, `/saints/cyril-of-alexandria/commentary-on-luke/#s${n}`);
      await page.waitForFunction((id) => !!document.getElementById(id), id, { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(700);
    };
    const before = (id) =>
      page.evaluate((id) => {
        const row = document.getElementById(id);
        const prev = row?.previousElementSibling;
        return {
          row: (row?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 60),
          kind: prev?.getAttribute("data-edition-line") ?? null,
          text: (prev?.textContent ?? "").trim(),
          count: document.querySelectorAll("[data-edition-line]").length,
          lang: prev?.getAttribute("lang") ?? null,
        };
      }, id);
    await openSection(12, "p-12-10");
    let r = await before("p-12-10");
    must(r.kind === "lemma" && r.text === "4:3. And the devil said unto him." && r.lang === "en", `Sermon 12: the Gospel's line stands over its paragraph ("${r.text}", ${r.kind})`);
    must(/^Then the devil draweth near/.test(r.row), `Sermon 12: the paragraph keeps its number, p-12-10 ("${r.row}")`);
    must(r.count === linesOf(12), `Sermon 12: every line of the section is drawn (${r.count} of ${linesOf(12)})`);
    await openSection(123, "p-123-0");
    r = await before("p-123-0");
    must(r.kind === "heading" && r.text === "THE SAME SUBJECT CONTINUED.", `Sermon 123: the edition's heading opens it ("${r.text}")`);
    await openSection(82, "p-82-1");
    r = await before("p-82-1");
    must(r.kind === "break" && /^\*( \*)+$/.test(r.text), `Sermon 82: the stars of a gap stand where the text breaks ("${r.text}")`);
    await openSection(1, "p-1-1");
    r = await before("p-1-1");
    must(r.kind === "label" && r.text === "From the Syriac, MS. 12,154.", `Sermon 1: the editor's note of where it comes from ("${r.text}")`);
    await page.screenshot({ path: path.join(SHOTS, "luke-lines-sermon-1.png") });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  {
    const SAFARI_IPAD = "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
    const { ctx, page, errors } = await open({ width: 820, height: 1180, phone: true, userAgent: SAFARI_IPAD });
    const boxes = (selector) =>
      page.evaluate((selector) =>
        [...document.querySelectorAll(selector)]
          .filter((el) => el.getBoundingClientRect().width > 0)
          .map((el) => {
            const r = el.getBoundingClientRect();
            const after = getComputedStyle(el, "::after");
            const w = Math.max(parseFloat(after.width) || 0, parseFloat(after.minWidth) || 0);
            const h = Math.max(parseFloat(after.height) || 0, parseFloat(after.minHeight) || 0);
            const cx = r.left + r.width / 2;
            return { w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10, left: cx - w / 2, right: cx + w / 2, drawn: Math.round(r.height * 10) / 10 };
          }),
      selector);
    await go(page, "/theology/filioque/read/");
    await page.waitForFunction(() => !!document.querySelector("[data-passage-deck]"), null, { timeout: 20000 }).catch(() => {});
    // A study shows one part at a time, the part in the address (#part-2): open the one that holds the deck.
    const part = await page.evaluate(() => document.querySelector("[data-passage-deck]")?.closest("[data-part]")?.getAttribute("data-part") ?? null);
    if (part) await page.evaluate((n) => { window.location.hash = `#part-${n}`; }, part);
    await page.waitForTimeout(900);
    const arrows = await boxes("[data-passage-deck] button.hit-44.size-9");
    must(arrows.length === 2 && arrows.every((a) => a.w >= 44 && a.h >= 44), `820: the passage deck's two arrows are 44 to the touch (${arrows.map((a) => `${a.w}x${a.h} over ${a.drawn}px`).join(", ")})`);
    must(arrows.length === 2 && arrows[0].right <= arrows[1].left + 0.5, `820: their touch boxes do not overlap (${arrows.length === 2 ? `${Math.round((arrows[1].left - arrows[0].right) * 10) / 10}px apart` : "not found"})`);
    await go(page, "/theology/filioque/");
    await page.waitForTimeout(1500);
    const step = await boxes("a[data-study-step]");
    must(step.length === 1 && step[0].drawn >= 44, `820: a study's link to its step is 44 tall in its own box (${step.map((a) => `${a.drawn}px`).join(", ") || "no link"})`);
    must(errors.length === 0, `820: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  {
    // Begin opens the reading at its top, from however far down the study's page it is pressed. Its link names the part
    // (#part-1), which is no place on that page, and until 2.1 the reading opened 445 to 784px down (the check of Android 127).
    // Asked as the app on an iPad: a phone's or a tablet's own browser is shown the card that invites to the app at its first tap
    // (components/marketing/AppNudge.tsx), and the link waits under it.
    const { ctx, page, errors } = await open({ width: 820, height: 1180, phone: true, userAgent: IPAD_UA });
    await go(page, "/theology/filioque/");
    await page.waitForTimeout(1500);
    await page.evaluate(() => document.querySelector("[data-study-begin]")?.scrollIntoView({ block: "end", behavior: "instant" }));
    await page.evaluate(() => window.scrollBy({ top: 200, behavior: "instant" }));
    await page.waitForTimeout(300);
    const from = await page.evaluate(() => Math.round(scrollY));
    await tap(page.locator("[data-study-begin]"));
    await page.waitForFunction(() => location.pathname.includes("/read") && !!document.querySelector("[data-study-reader]"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(900);
    const opened = await page.evaluate(() => ({ y: Math.round(scrollY), part: location.hash, first: Math.round(document.querySelector("[data-part]:not([hidden]) h2")?.getBoundingClientRect().top ?? -1) }));
    must(from > 100 && opened.y === 0 && opened.part === "#part-1" && opened.first > 0, `820, the app: Begin, pressed ${from}px down, opens the reading at its top (${opened.y}px, ${opened.part}, its heading at ${opened.first}px)`);
    must(errors.length === 0, `820, the app: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// 67. Listen on the texts beside the Bible (1.9, his word of 2026-11-10:
// "make sure the Bible section, the saints' lives ... the ecumenical councils,
// the theology section ... Even the history section, allow that to be read
// out"). His PC records them, so this walk has no recording to play: it
// stands a silent file and timings made from the page's own paragraphs in
// the website's place, for this section's browser only, and walks what the
// app does with them. No speech is made. lib/listen/__tests__ holds the
// source; a real recording is proved by his steps V1 to V6
// (docs/1.9-build/OWNER-STEPS.md).
await section(67, async () => {
  console.log("\n67. Listen on the texts beside the Bible");
  const { sentenceSpans } = await import("../lib/marks/anchor.ts");
  // Seconds of silence, as a WAV a browser plays: 8 kHz, one channel, 8 bits.
  const silence = (seconds) => {
    const n = Math.ceil(seconds * 8000);
    const b = Buffer.alloc(44 + n, 128);
    b.write("RIFF", 0); b.writeUInt32LE(36 + n, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
    b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write("data", 36); b.writeUInt32LE(n, 40);
    return b;
  };
  // Timings for the paragraphs a page shows, in order: a title, then every sentence its own short time.
  const timingsFor = (paragraphs, each = 0.5) => {
    let t = 0.4;
    const blocks = [{ s: [[0, 0.3]] }];
    for (const p of paragraphs) {
      const s = sentenceSpans(p.text).map(() => { const at = [Math.round(t * 100) / 100, Math.round((t + each * 0.8) * 100) / 100]; t += each; return at; });
      if (s.length) blocks.push({ at: { sectionN: p.sectionN, paragraphIdx: p.paragraphIdx }, s });
    }
    return { voice: "stand-in", seconds: Math.round((t + 0.3) * 100) / 100, title: "Stand-in", by: "Purify", blocks };
  };
  const paragraphsOn = (page, prefix) =>
    page.evaluate((pre) => [...document.querySelectorAll(`[data-mk^="${pre}"]`)].map((h) => { const k = h.dataset.mk.split("|"); return { sectionN: Number(k[4]), paragraphIdx: Number(k[5]), text: h.querySelector("[data-mk-text]")?.textContent ?? "" }; }), prefix);
  const stand = async (ctx, recordings) => {
    const cors = { "access-control-allow-origin": "*" };
    await ctx.route(/\/audio\/listen\/index\.json/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(Object.keys(recordings)) }));
    for (const [id, timings] of Object.entries(recordings)) {
      await ctx.route(new RegExp(`/audio/listen/${id}\\.json`), (route) => route.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(timings) }));
      await ctx.route(new RegExp(`audio\\.purifyapp\\.net/listen/${id}\\.mp3`), (route) => route.fulfill({ status: 200, contentType: "audio/wav", headers: { ...cors, "accept-ranges": "bytes" }, body: silence(timings.seconds) }));
    }
  };
  const state = (page) =>
    page.evaluate(() => {
      const lit = document.querySelector("[data-read-now]");
      const other = [...document.querySelectorAll("[data-mk]")].find((h) => h !== lit && h.offsetParent && !h.hasAttribute("data-read-now"));
      return { lit: lit?.dataset.mk ?? null, aloud: document.documentElement.hasAttribute("data-read-aloud"), dim: other ? getComputedStyle(other).opacity : null, wash: document.querySelectorAll("body > div > .verse-ghost").length };
    });

  // No recording, no Listen: the list a build carries is empty until his PC has recorded.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await stand(ctx, {});
    let buttons = 0;
    for (const href of ["/history/pentecost/", "/saints/anthony-the-great/", "/councils/first-nicaea/the-twenty-canons/", "/theology/papacy/read/", "/saints/athanasius-the-great/life-of-antony/"]) {
      await go(page, href);
      await page.waitForSelector("[data-mk]", { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(900);
      buttons += await page.locator("[data-listen-here]").count();
    }
    must(buttons === 0, `a text with no recording offers no Listen, on any of the five kinds of page (${buttons} found)`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // An event's account with a recording: Listen, the paragraph lit, the others stepped back, the sentence washed.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await stand(ctx, {});
    await go(page, "/history/pentecost/");
    await page.waitForSelector("[data-mk]", { timeout: 20000 });
    const paragraphs = await paragraphsOn(page, "text|history|pentecost|");
    await ctx.unrouteAll({ behavior: "ignoreErrors" }).catch(() => {});
    await ctx.close();
    const second = await open({ width: 390, height: 844, phone: true });
    await stand(second.ctx, { "history/pentecost": timingsFor(paragraphs, 0.9) });
    await go(second.page, "/history/pentecost/");
    await second.page.waitForSelector("[data-listen-here]", { timeout: 20000 }).catch(() => {});
    must((await second.page.locator('[data-listen-pill="history/pentecost"]').count()) === 1, "an event's account with a recording offers Listen, in the foot pill on a phone (build 98 note 2)");
    // On a phone Listen stands in the foot pill, beside the sound; the page's own button is a computer's.
    const listenButton = second.page.locator('[data-listen-pill="history/pentecost"]');
    await tap(listenButton, { timeout: 30000 });
    await second.page.waitForTimeout(1600);
    const first = await state(second.page);
    must(first.lit === "text|history|pentecost|-|1|0" && first.aloud, `the first paragraph is lit as it is read (${first.lit})`);
    must(first.dim === "0.4", `the other paragraphs step back (opacity ${first.dim})`);
    must(first.wash >= 1, `the sentence being read is washed, line by line (${first.wash} lines)`);
    // While it plays the pill is the reading dock (components/bible/ReaderDock.tsx,
    // TextPill's docked), and Pause is the dock's own: the one on top where it is.
    const catalog = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
    const dockToggle = () =>
      second.page.evaluate((words) => {
        for (const b of document.querySelectorAll("[data-reader-dock] button")) {
          const label = b.getAttribute("aria-label");
          if (label !== words.pause && label !== words.play) continue;
          const r = b.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          const x = r.left + r.width / 2;
          const y = r.top + r.height / 2;
          const top = document.elementFromPoint(x, y);
          if (top && (top === b || b.contains(top))) return { x, y, label };
        }
        return null;
      }, { pause: catalog["prayers.pause"], play: catalog["prayers.play"] });
    const playing = await dockToggle();
    must(playing?.label === catalog["prayers.pause"], `while it plays the pill is the reading dock, and its button says Pause (${playing?.label ?? "no dock"})`);
    await second.page.screenshot({ path: path.join(SHOTS, "listen-history.png") });
    const lits = new Set([first.lit]);
    for (let i = 0; i < 8; i++) {
      await second.page.waitForTimeout(900);
      const now = await state(second.page);
      if (now.lit) lits.add(now.lit);
    }
    must(lits.size >= 2, `the light moves on with the reading (${[...lits].map((k) => k.split("|").slice(-2).join(":")).join(", ")})`);
    const pause = await dockToggle();
    if (pause) await second.page.touchscreen.tap(pause.x, pause.y);
    else must(false, "the dock's Pause is there to tap");
    await second.page.waitForTimeout(700);
    const paused = await state(second.page);
    must(!paused.lit && !paused.aloud, "Pause puts the light out and every paragraph back");
    must(second.errors.length === 0, `no page errors${second.errors.length ? ": " + second.errors.slice(0, 2).join(" | ") : ""}`);
    must(errors.length === 0, "no page errors on the first look");
    await second.ctx.close();
  }

  // A council's document: one section ends and the next goes on, the page opening it.
  {
    const probe = await open({ width: 390, height: 844, phone: true });
    await stand(probe.ctx, {});
    await go(probe.page, "/councils/first-nicaea/the-twenty-canons/");
    await probe.page.waitForSelector("[data-mk]", { timeout: 20000 });
    const all = await paragraphsOn(probe.page, "text|council|first-nicaea|the-twenty-canons|");
    await probe.ctx.close();
    const of = (n) => all.filter((p) => p.sectionN === n);
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await stand(ctx, { "council/first-nicaea/the-twenty-canons/2": timingsFor(of(2), 0.5), "council/first-nicaea/the-twenty-canons/3": timingsFor(of(3), 0.9) });
    await go(page, "/councils/first-nicaea/the-twenty-canons/#s2");
    // On a phone Listen stands in the foot pill (build 98 note 2), and reads the canon open on the page.
    await page.waitForSelector("[data-listen-pill]", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const shown = await page.evaluate(() => [...document.querySelectorAll("[data-listen-pill], [data-listen-here]")].filter((b) => b.offsetParent).map((b) => b.dataset.listenPill ?? b.dataset.listenHere));
    must(shown.length === 1 && shown[0] === "council/first-nicaea/the-twenty-canons/2", `Canon I, open on the page, offers its own Listen and no other's (${shown.join(", ")})`);
    await tap(page.locator("[data-listen-pill]:visible").first());
    let rolled = null;
    for (let i = 0; i < 14 && !rolled; i++) {
      await page.waitForTimeout(700);
      const now = await page.evaluate(() => ({ hash: location.hash, lit: document.querySelector("[data-read-now]")?.dataset.mk ?? null }));
      if (now.hash === "#s3" && now.lit?.endsWith("|3|0")) rolled = now;
    }
    must(!!rolled, `Canon I ends and Canon II goes on, the page opening it and lighting its paragraph (${rolled ? rolled.hash + ", " + rolled.lit : "it did not roll on"})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

await section(68, async () => {
  console.log("\n68. Your rule: Morning and Evening never move under the finger, and an empty part starts where Pray my rule stands (build 93 note 16)");
  // His words: "Switching from evening to morning is buggy in this situation."
  // Evening held a rule and Morning none: the Pray my rule row went with the
  // morning's emptiness, so the switch rose under his finger, the icon swapped
  // at once, and "Nothing here yet" stood beside a dashed circle. Now both
  // halves stand in the one place, an empty half's start where Pray my rule
  // is; the icon crosses; the list comes in with the page's fade; nothing is
  // dashed. The switch is measured every frame from a real tap, at the top of
  // the page and scrolled as far as the switch can still be reached under the
  // bar. Since 2.1 (N25) the switch is the first thing on the page, over the
  // icon.
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const ro = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/ro.json"), "utf8"));
  const eveningIds = JSON.parse(fs.readFileSync(path.resolve("data/prayers/rules/evening.json"), "utf8")).prayers.map((p) => p.id);
  const rule = JSON.stringify({ v: 1, morning: [], evening: eveningIds.map((prayer) => ({ kind: "prayer", rule: "evening", prayer })), minutes: { morning: 0, evening: 0 }, updatedAt: "" });
  // Where the switch stands on the screen: once now, then every frame for a while.
  const watch = (page) =>
    page.evaluate(() => {
      const at = () => document.querySelector('[role="tablist"]')?.getBoundingClientRect().top ?? NaN;
      window.__switchTops = [at()];
      const t0 = performance.now();
      const frame = () => {
        window.__switchTops.push(at());
        if (performance.now() - t0 < 1600) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  const moved = async (page) => {
    await page.waitForTimeout(1700);
    return page.evaluate(() => {
      const t = window.__switchTops ?? [];
      return t.length > 1 ? Math.round(Math.max(...t.map((v) => Math.abs(v - t[0]))) * 10) / 10 : -1;
    });
  };
  const state = (page) =>
    page.evaluate((nothingYet) => {
      const content = document.querySelector("[data-route-content]") ?? document.body;
      const says = document.querySelector(".rule-says > [data-on]");
      const button = says?.querySelector("a, button");
      const start = says?.querySelector("[data-mine-start]");
      const box = start?.getBoundingClientRect();
      const shown = document.querySelector('[role="tabpanel"]:not([hidden])');
      const img = document.querySelector("[data-rule-icon] img[data-on]");
      const dashed = [...content.querySelectorAll("*")]
        .filter((el) => {
          if (!el.getClientRects().length) return false;
          const cs = getComputedStyle(el);
          return ["Top", "Right", "Bottom", "Left"].some((side) => cs[`border${side}Style`] === "dashed" && parseFloat(cs[`border${side}Width`]) > 0) || cs.outlineStyle === "dashed";
        })
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}`);
      return {
        part: document.querySelector("[data-rule-icon]")?.getAttribute("data-rule-icon") ?? "",
        // Where the half's one button ends, and how tall the place is that both halves have.
        foot: button ? Math.round(button.getBoundingClientRect().bottom) : 0,
        saysH: says ? Math.round(document.querySelector(".rule-says").getBoundingClientRect().height) : 0,
        pray: !!says?.querySelector("[data-mine-pray]"),
        start: start ? { text: (start.textContent ?? "").trim(), right: Math.round(box.right), left: Math.round(box.left), h: Math.round(box.height), clipped: start.scrollWidth > start.clientWidth + 1 } : null,
        rows: shown ? shown.querySelectorAll("ol > li").length : 0,
        dashed,
        nothingYet: (shown?.textContent ?? "").includes(nothingYet),
        follow: shown ? getComputedStyle(shown).animationName : "",
        cross: img ? getComputedStyle(img).transitionDuration : "",
        width: document.documentElement.clientWidth,
      };
    }, en["prayers.mine.emptyPart"]);
  // A finger's tap: a touch where the control stands on the screen, nothing
  // scrolled first (a locator's own tap brings its target clear of the
  // page's scroll padding before it taps, which moved the page 9px).
  const finger = async (page, selector) => {
    const at = await page.evaluate((sel) => {
      const r = document.querySelector(sel)?.getBoundingClientRect();
      return r ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null;
    }, selector);
    if (!at) return must(false, `could not find ${selector} to touch`);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] });
    await page.waitForTimeout(70);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await cdp.detach().catch(() => {});
  };
  const settled = (page) =>
    page.waitForFunction(() => !!document.querySelector("h1#mine-title") && !!document.querySelector("[data-rule-icon] img[data-on]") && !!document.querySelector('[role="tablist"]'), null, { timeout: 20000 }).catch(() => {});

  for (const size of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 820, height: 1180 }]) {
    const w = `${size.width}x${size.height}`;
    const { ctx, page, errors } = await open({ ...size, phone: true, set: { "purify.motion": "on", "purify.prayers.mine": rule } });
    await go(page, "/");
    await go(page, "/prayers/personal/#evening");
    await settled(page);
    await page.waitForTimeout(1400);
    const before = await state(page);
    must(before.part === "evening" && before.pray && before.rows === eveningIds.length, `${w}: Evening holds its rule, Pray my rule under its name (${before.rows} prayers)`);

    // Evening to Morning, from the top of the page.
    await watch(page);
    await finger(page, "#mine-tab-morning");
    const toMorning = await moved(page);
    const morning = await state(page);
    must(toMorning >= 0 && toMorning <= 1, `${w}: Evening to Morning, the switch never moves under the finger (${toMorning}px at most, every frame)`);
    must(
      morning.part === "morning" && !morning.pray && morning.start?.text === en["prayers.mine.startFromMorning"] && morning.foot === before.foot && morning.saysH === before.saysH,
      `${w}: the empty morning's start stands where Pray my rule stood (${morning.start?.text ?? "no start"}, ending at ${morning.foot}px against ${before.foot}px, its place ${morning.saysH}px tall against ${before.saysH}px)`,
    );
    must(morning.dashed.length === 0 && !morning.nothingYet, `${w}: no dashed placeholder and no "Nothing here yet" (${morning.dashed.join(", ") || "none dashed"})`);
    must(morning.follow === "page-open-fade" && morning.cross === "0.36s", `${w}: the icon crosses and the list comes in with the page's fade (${morning.cross}, ${morning.follow})`);
    must(morning.start && morning.start.h >= 44 && morning.start.left >= 0 && morning.start.right <= morning.width && !morning.start.clipped, `${w}: the start is 44 to the touch and whole on the screen (${morning.start?.h}px tall, ${morning.start?.left} to ${morning.start?.right} of ${morning.width})`);
    await page.screenshot({ path: path.join(SHOTS, `prayers-mine-switch-morning-${size.width}.png`) });

    // And back.
    await watch(page);
    await finger(page, "#mine-tab-evening");
    const toEvening = await moved(page);
    must(toEvening >= 0 && toEvening <= 1 && (await state(page)).pray, `${w}: Morning to Evening, the switch never moves and Pray my rule is back (${toEvening}px at most)`);

    // Scrolled as far as the switch can still be reached, just under the bar.
    await page.evaluate(() => {
      const bar = document.querySelector("[data-mobile-topbar]")?.getBoundingClientRect().bottom ?? 0;
      const top = document.querySelector('[role="tablist"]').getBoundingClientRect().top;
      window.scrollTo({ top: Math.max(0, window.scrollY + top - bar - 8), behavior: "instant" });
    });
    await page.waitForTimeout(700);
    const scrolled = await page.evaluate(() => Math.round(window.scrollY));
    await watch(page);
    await finger(page, "#mine-tab-morning");
    const deep = await moved(page);
    must(deep >= 0 && deep <= 1, `${w}: scrolled ${scrolled}px, the switch just under the bar, Evening to Morning still never moves it (${deep}px at most)`);

    // The start, tapped where it stands: the morning's prayers, and still
    // nothing moves.
    await page.locator(".rule-says > [data-on] [data-mine-start]").scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    await watch(page);
    await finger(page, ".rule-says > [data-on] [data-mine-start]");
    const started = await moved(page);
    const built = await state(page);
    must(started >= 0 && started <= 1 && built.pray && built.rows === 10, `${w}: the start sets the morning's ten prayers and Pray my rule takes its place, the switch still (${built.rows} prayers, ${started}px at most)`);
    must(errors.length === 0, `${w}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Romanian's start is the longest, 39 letters: at 360 it stays whole in its
  // button, on two lines where one does not hold it.
  {
    const { ctx, page, errors } = await open({ width: 360, height: 740, phone: true, set: { "CapacitorStorage.purify_locale": "ro", "purify.prayers.mine": rule } });
    await go(page, "/");
    await go(page, "/prayers/personal/#morning");
    await settled(page);
    await page.waitForTimeout(1400);
    const s = await state(page);
    must(
      s.start?.text === ro["prayers.mine.startFromMorning"] && s.start.right <= s.width && s.start.left >= 0 && !s.start.clipped && s.start.h >= 52 && s.start.h < s.saysH,
      `360x740, Romanian: "${ro["prayers.mine.startFromMorning"]}" stands whole in its button (${s.start ? `${s.start.left} to ${s.start.right} of ${s.width}, ${s.start.h}px tall` : "no start: " + (s.part || "no part")}, its place ${s.saysH}px)`,
    );
    await page.screenshot({ path: path.join(SHOTS, `prayers-mine-switch-morning-ro-360.png`) });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Motion off: the same switch, the icon and the list set at once.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify.motion": "off", "purify.prayers.mine": rule } });
    await go(page, "/");
    await go(page, "/prayers/personal/#evening");
    await settled(page);
    await page.waitForTimeout(1000);
    await watch(page);
    await finger(page, "#mine-tab-morning");
    const still = await moved(page);
    const s = await state(page);
    must(still >= 0 && still <= 1 && s.follow === "none" && s.cross === "0s" && s.start, `motion off: the switch still, the icon and the list set at once, the start in place (${still}px, ${s.cross}, ${s.follow})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// 69. Bows and prostrations in the Hours (1.9, the owner's ask of 2026-11-11
// through the arbiter: "in the Hours, when to bow and when to prostrate,
// following the Church year", every rule under a public-domain quotation).
// The line under each Hour's title on the days of its three rules, and on a
// day none speaks to only the door to the guide, on both calendars; the door to the guide touched as a
// reader would, the guide's three rules and its quotations, Back to the
// Hour; the line and the guide held to checkMock on the five palettes; and
// Arabic. lib/prayers/__tests__/metanies.test.ts holds the dates and every
// quotation to its source.
await section(69, async () => {
  console.log("\n69. Bows and prostrations in the Hours");
  const { checkMock, printMockCheck } = await import("./mock-check.mjs");
  const touch = async (page, selector) => {
    // Brought to the middle and left to come to rest first: a touch on a page still moving stops the scroll and opens nothing.
    await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: "center", behavior: "instant" }), selector);
    await page.waitForTimeout(500);
    const at = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      const r = el?.getBoundingClientRect();
      return r ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: r.width, h: r.height } : null;
    }, selector);
    if (!at) return must(false, `could not find ${selector} to touch`);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: at.x, y: at.y }] });
    await page.waitForTimeout(70);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await cdp.detach().catch(() => {});
    return at;
  };
  const line = (page) =>
    page.evaluate(() => {
      const el = document.querySelector("[data-metany]");
      if (!el) return null;
      return {
        rule: el.dataset.metany,
        says: el.querySelector("p")?.textContent ?? "",
        door: el.querySelector("a")?.getAttribute("href")?.startsWith("/prayers/bows") ?? false,
        quotes: [...el.querySelectorAll("blockquote")].map((q) => q.textContent),
        cites: [...el.querySelectorAll("figcaption")].map((c) => c.textContent),
        // Under the page's name, or in the prayer's own screen under the bar that holds it.
        underTitle: el.getBoundingClientRect().top > ((document.querySelector("[data-prayer-screen][data-open] .prayer-screen-bar") ?? document.getElementById("prayer-title"))?.getBoundingClientRect().bottom ?? Infinity),
        beforePrayers: Boolean(el.compareDocumentPosition(document.querySelector("[data-prayer-reader] [data-step]") ?? el) & Node.DOCUMENT_POSITION_FOLLOWING),
      };
    });
  const at = async (when, href, set = {}) => {
    const opened = await open({ width: 390, height: 844, phone: true, set });
    await opened.page.clock.setFixedTime(new Date(when));
    await go(opened.page, href);
    await opened.page.waitForSelector("[data-metany]", { timeout: 20000, state: "attached" }).catch(() => {});
    await opened.page.waitForTimeout(600);
    await beginPrayer(opened.page);
    return opened;
  };

  // Each rule on a day of its own, and a day no rule speaks to.
  const days = [
    ["a Sunday, at the Third Hour", "2026-11-15T10:30:00", "/prayers/hours/third-hour/", {}, "lordsDay", /prayer be made to God standing/, "First Council of Nicaea, Canon 20"],
    ["Saturday evening, at Compline", "2026-11-14T21:30:00", "/prayers/hours/compline/", {}, "lordsDay", /no one shall kneel in prayer until the evening of Sunday/, "Council in Trullo, Canon 90"],
    ["a Wednesday between Pascha and Pentecost, at the Ninth Hour", "2027-05-12T15:30:00", "/prayers/hours/ninth-hour/", {}, "pentecost", /in the days of Pentecost/, "First Council of Nicaea, Canon 20"],
    ["a Wednesday of the Great Fast, at the First Hour", "2027-03-17T06:30:00", "/prayers/hours/first-hour/", {}, "lent", /three great reverences to the earth/, "Hapgood, Service Book (1906), p. 41"],
    ["a Wednesday of the Great Fast, at the Ninth Hour", "2027-03-17T15:30:00", "/prayers/hours/ninth-hour/", {}, "lent", /More reverences to the earth/, "Hapgood, Service Book (1906), p. xvi"],
    ["Holy Thursday, at the Sixth Hour", "2027-04-29T12:30:00", "/prayers/hours/sixth-hour/", {}, "ask", null, null],
    ["the Annunciation on the new calendar, a Thursday of the Fast", "2027-03-25T10:30:00", "/prayers/hours/third-hour/", {}, "ask", null, null],
    ["the Annunciation on the old calendar, a Wednesday of the Fast", "2027-04-07T10:30:00", "/prayers/hours/third-hour/", { "purify:calendar.style": "old" }, "ask", null, null],
    ["the same Wednesday on the new calendar", "2027-04-07T10:30:00", "/prayers/hours/third-hour/", {}, "lent", /three great reverences/, "Hapgood, Service Book (1906), p. 47"],
    ["a plain Wednesday, at the Sixth Hour", "2026-11-11T12:30:00", "/prayers/hours/sixth-hour/", {}, "ask", null, null],
  ];
  for (const [name, when, href, set, rule, quote, cite] of days) {
    const { ctx, page, errors } = await at(when, href, set);
    const got = await line(page);
    const right = got && got.rule === rule && (quote ? quote.test(got.quotes[0] ?? "") && got.cites[0] === cite : got.quotes.length === 0 && got.says === "" && got.door);
    must(Boolean(right), `${name}: ${rule === "ask" ? "no rule spoken and no sentence, only the door to the guide" : `its rule, in its source's words, beside ${cite}`} (${got ? `${got.rule}: ${got.says.slice(0, 60)}` : "no line"})`);
    if (got) must(got.underTitle && got.beforePrayers, `${name}: under the Hour's title and before its first prayer`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The door to the guide, touched; the guide; Back to the Hour.
  {
    const { ctx, page, errors } = await at("2027-03-17T06:30:00", "/prayers/hours/first-hour/");
    must(printMockCheck(await checkMock(page, "[data-metany]"), "the line under the Hour's title"), "the line passes every rule of the mock check on the five palettes");
    const door = await touch(page, "[data-metany] a");
    must(Boolean(door) && door.h >= 44, `the door to the guide is a finger's size (${door ? Math.round(door.h) : 0}px tall)`);
    await page.waitForFunction(() => location.pathname.startsWith("/prayers/bows"), null, { timeout: 15000 }).catch(() => {});
    await page.waitForSelector("[data-metany-rule]", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(900);
    const guide = await page.evaluate(() => ({
      path: location.pathname,
      title: document.getElementById("metany-title")?.textContent ?? "",
      rules: [...document.querySelectorAll("[data-metany-rule]")].map((r) => ({ id: r.dataset.metanyRule, quotes: r.querySelectorAll("blockquote").length, cites: r.querySelectorAll("figcaption").length, doors: [...r.querySelectorAll("a")].map((a) => a.getAttribute("href")) })),
      ask: document.querySelector("[data-metany-ask]")?.textContent ?? "",
      review: /review|clergy/i.test(document.querySelector("section[aria-labelledby='metany-title']")?.textContent ?? ""),
    }));
    must(guide.path.startsWith("/prayers/bows") && guide.title === "Bows and prostrations", `the touch opens the guide (${guide.path}, "${guide.title}")`);
    must(guide.rules.map((r) => r.id).join() === "lordsDay,pentecost,lent" && guide.rules.every((r) => r.quotes >= 3 && r.quotes === r.cites), `three rules, each quotation with its citation (${guide.rules.map((r) => `${r.id} ${r.quotes}`).join(", ")})`);
    must(guide.rules[0].doors.length === 3 && guide.rules[2].doors.length === 0, `the canons and St Basil open in Purify; Hapgood, which it does not carry, has no door (${guide.rules.map((r) => r.doors.length).join(", ")})`);
    must(/Typikon/.test(guide.ask) && /Ask your priest\.$/.test(guide.ask) && !guide.review, "the foot says the custom is the Typikon's and differs, and to ask your priest; no reader is told of a review");
    must(printMockCheck(await checkMock(page, "section[aria-labelledby='metany-title']"), "the guide"), "the guide passes every rule of the mock check on the five palettes");
    await page.goBack();
    await page.waitForFunction(() => location.pathname.startsWith("/prayers/hours/first-hour"), null, { timeout: 15000 }).catch(() => {});
    await page.waitForSelector("[data-metany]", { timeout: 15000 }).catch(() => {});
    const back = await page.evaluate((own) => ({ path: location.pathname, line: Boolean(document.querySelector(own ? "[data-prayer-screen][data-open] [data-metany]" : "[data-metany]")) }), PRAYER_SCREEN);
    must(back.path.startsWith("/prayers/hours/first-hour") && back.line, `Back returns to the Hour, the line still under its title (${back.path})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Arabic: the page turns, the source's English stays as it was printed.
  {
    const { ctx, page, errors } = await at("2026-11-15T10:30:00", "/prayers/hours/third-hour/", { "CapacitorStorage.purify_locale": "ar" });
    await page.waitForFunction(() => document.documentElement.dir === "rtl", null, { timeout: 15000 }).catch(() => {});
    const got = await page.evaluate(() => {
      const el = document.querySelector("[data-metany]");
      const q = el?.querySelector("blockquote");
      return { dir: document.documentElement.dir, says: el?.querySelector("p")?.textContent ?? "", quoteDir: q ? getComputedStyle(q).direction : "", quoteLang: q?.lang ?? "" };
    });
    must(got.dir === "rtl" && /[؀-ۿ]/.test(got.says) && got.quoteDir === "ltr" && got.quoteLang === "en", `in Arabic the line is Arabic and the quotation stays English, left to right (${got.dir}, ${got.quoteDir})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

await section(70, async () => {
  console.log("\n70. An event's steps: the click as each comes to the reading place, each year said once, the map named (build 93 note 5); the Fall of Constantinople's journey, in the apps from 2.1 (B1)");
  // His words: "add haptic feedback and make the design more... I feel like
  // you can make the design better on this." His screenshot was 1054's Story:
  // "867" beside a step and "867" again over it, a map with an unnamed dot,
  // and no click. The walk's phone sees Plus's Thread (nothing is locked
  // before both stores enforce it).
  const rowsOf = (page) =>
    page.evaluate(() =>
      [...document.querySelectorAll("[data-event-thread] li[data-step]")].map((li) => ({
        year: li.querySelector("[data-step-year]")?.textContent?.trim() ?? "",
        when: li.querySelector("[data-step-when]")?.textContent?.trim() ?? "",
        plate: li.querySelector("[data-event-plate]") ? Math.round(li.querySelector("[data-event-plate] > div").getBoundingClientRect().height) : 0,
        credit: li.querySelector("[data-event-plate] figcaption")?.textContent?.trim() ?? "",
      })),
    );
  const toThread = (page) =>
    page.evaluate(() => {
      const t = document.querySelector("[data-event-thread]");
      window.scrollTo({ top: window.scrollY + t.getBoundingClientRect().top - 140, behavior: "instant" });
    });

  // 1054, as he saw it.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify.motion": "on" } });
    await ctx.addInitScript(() => {
      window.__pulses = [];
      navigator.vibrate = (p) => {
        window.__pulses.push(p);
        return true;
      };
    });
    const cdp = await ctx.newCDPSession(page);
    await go(page, "/");
    await go(page, "/history/great-schism-1054/");
    await page.waitForSelector("[data-event-thread] li[data-step]", { timeout: 20000 });
    await page.waitForTimeout(800);
    const rows = await rowsOf(page);
    const twice = rows.filter((r) => {
      const years = `${r.year} ${r.when}`.match(/\b\d{3,4}\b/g) ?? [];
      return new Set(years).size !== years.length;
    });
    must(twice.length === 0, `each step says its year once (${twice.length ? twice.map((r) => `${r.year} | ${r.when}`).join("; ") : rows.length + " steps"})`);
    const shown = rows.slice(0, 5).map((r) => `${r.year}|${r.when}`).join(" ; ");
    must(shown === "867| ; c. 1014|Rome ; 1053| ; 1054|19 April ; |Late April · Constantinople", `the years mark where they change and the day and place stand over the words (${shown})`);

    await toThread(page);
    await page.waitForTimeout(1200);
    const home = await page.evaluate(() => document.querySelector("[data-thread-map-home]")?.textContent?.trim() ?? "");
    must(home === "Constantinople", `the map names the event's place in its corner (${home || "nothing"})`);

    // A page that moves itself clicks nothing.
    await page.evaluate(() => (window.__pulses = []));
    await page.evaluate(() => window.scrollBy({ top: 360, behavior: "instant" }));
    await page.waitForTimeout(600);
    must((await page.evaluate(() => window.__pulses.length)) === 0, "a page that moves itself brings steps up in silence");
    await page.evaluate(() => window.scrollBy({ top: -360, behavior: "instant" }));
    await page.waitForTimeout(600);

    // A hand: a click as each new step comes to the reading place.
    await page.evaluate(() => (window.__pulses = []));
    const currentOf = () => page.evaluate(() => document.querySelector('[data-event-thread] li[aria-current="step"]')?.dataset.step ?? null);
    let arrivals = 0;
    let prev = await currentOf();
    let named = "";
    for (let k = 0; k < 14; k++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 195, y: 620 }] });
      for (let i = 1; i <= 8; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 195, y: 620 - (110 * i) / 8 }] });
        await page.waitForTimeout(25);
      }
      await page.waitForTimeout(120);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(500);
      const now = await currentOf();
      if (now !== null && now !== prev) arrivals++;
      if (now !== null) prev = now;
      const place = await page.evaluate(() => document.querySelector("[data-thread-map-place]")?.textContent?.trim() ?? "");
      if (place && !named) named = place;
    }
    const pulses = await page.evaluate(() => window.__pulses.length);
    must(arrivals >= 3 && Math.abs(pulses - arrivals) <= 1, `a click in the hand as each new step comes to the reading place (${pulses} clicks for ${arrivals} steps reached)`);
    must(named.length > 0, `the step's own place stands named beside its mark (${named || "never named"})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The Fall of Constantinople, the one event with a journey: in the apps from
  // 2.1 as on the website (docs/plans/v2.1/SCOPE.md, B1), the Step by step
  // board in the Thread's place. Its pictures and their depth maps are the
  // website's, served here from the repository under the website's own headers
  // (next.config.ts, streamedMediaHeaders), which let a page draw a picture
  // from another address with WebGL; its ground and its reliefs are the apps'
  // own files. The walk's phone has the Plus look (nothing is locked before
  // both stores enforce it), with the motion on.
  const MEDIA_TYPES = { ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png" };
  // Down the whole journey, from just above its board to its end, a short
  // scroll at a time, noting each picture on the board as it comes: a fixed
  // number of scrolls stopped five steps short (2026-12-13).
  const throughTheBoard = async (page) => {
    const seen = { plates: 0, pictures: new Set(), uncredited: 0, broken: 0, empty: 0, scenes: 0, cards: 0, under: 0 };
    const span = await page.evaluate(() => {
      const r = document.querySelector("[data-journey]").getBoundingClientRect();
      return { top: window.scrollY + r.top, bottom: window.scrollY + r.bottom };
    });
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.max(0, span.top - 200));
    await page.waitForTimeout(400);
    for (let k = 0; k < 240; k++) {
      const y = await page.evaluate(() => window.scrollY + window.innerHeight);
      if (y >= span.bottom + 200) break;
      // Less than the third of a step a picture holds the screen for (lib/history/board.ts,
      // ART_HOLDS), so no picture's moment is scrolled over (280 skipped the second step's).
      await page.evaluate(() => window.scrollBy({ top: 180, behavior: "instant" }));
      await page.waitForTimeout(320);
      // As a reader stops at a picture: until each picture on the board has come (or, with no
      // signal, failed), then a moment for its scene, which is built only once it has come.
      await page
        .waitForFunction(
          () =>
            [...document.querySelectorAll("[data-journey-plate]")].every((f) => {
              const main = [...f.querySelectorAll("img")].find((i) => !i.src.startsWith("data:"));
              return !main || main.complete;
            }),
          null,
          { timeout: 2500 },
        )
        .catch(() => {});
      await page.waitForTimeout(250);
      const now = await page.evaluate(() =>
        [...document.querySelectorAll("[data-journey-plate]")].map((f) => {
          const imgs = [...f.querySelectorAll("img")];
          const main = imgs.find((i) => !i.src.startsWith("data:"));
          const preview = imgs.find((i) => i.src.startsWith("data:"));
          const canvas = f.querySelector("canvas");
          const seenOn = (el) => !!el && getComputedStyle(el).opacity !== "0";
          return {
            src: main ? main.currentSrc || main.src : "",
            loaded: !!main && main.complete && main.naturalWidth > 0,
            broken: !!main && main.complete && main.naturalWidth === 0 && seenOn(main),
            coloured: !!preview && preview.naturalWidth > 0,
            credit: f.querySelector("figcaption")?.textContent?.trim() ?? "",
            scene: !!canvas && canvas.width > 0 && seenOn(canvas),
          };
        }),
      );
      // The step's words, at the board's foot, against the tab bar's pill: how far under it they reach.
      const foot = await page.evaluate(() => {
        const card = [...document.querySelectorAll("[data-journey-card] > div")].find((d) => getComputedStyle(d).visibility === "visible");
        const bar = document.querySelector("[data-tab-bar]");
        const pill = bar?.querySelector(".pointer-events-auto") ?? bar;
        if (!card || !pill || !pill.getClientRects().length) return null;
        return Math.round(card.getBoundingClientRect().bottom - pill.getBoundingClientRect().top);
      });
      if (foot !== null) {
        seen.cards++;
        seen.under = Math.max(seen.under, foot);
      }
      for (const p of now) {
        seen.plates++;
        if (p.loaded) seen.pictures.add(p.src.replace(/^.*\//, ""));
        if (!p.credit) seen.uncredited++;
        if (p.broken) seen.broken++;
        if (!p.loaded && !p.coloured) seen.empty++;
        if (p.scene) seen.scenes++;
      }
    }
    return seen;
  };
  {
    const { ctx, page, errors, asked, missing } = await open({ width: 390, height: 844, phone: true, set: { "purify.motion": "on" } });
    const fromWebsite = [];
    await ctx.route(/\/history\/media\/[^?]+/, (route) => {
      const url = new URL(route.request().url());
      fromWebsite.push(url.pathname);
      const file = path.resolve("public", url.pathname.slice(1));
      if (!fs.existsSync(file)) return route.abort();
      return route.fulfill({
        path: file,
        contentType: MEDIA_TYPES[path.extname(file)] ?? "application/octet-stream",
        headers: { "Access-Control-Allow-Origin": "*", "Cross-Origin-Resource-Policy": "cross-origin" },
      });
    });
    await go(page, "/");
    await go(page, "/history/fall-of-constantinople/");
    await page.waitForSelector("[data-journey]", { timeout: 20000 });
    const kind = await page.evaluate(() => ({ journey: !!document.querySelector("[data-journey]"), thread: !!document.querySelector("[data-event-thread]") }));
    must(kind.journey && !kind.thread, `the Fall of Constantinople is the journey in the apps, as on the website (${kind.journey ? "the journey" : "no journey"}${kind.thread ? ", and a Thread too" : ""})`);
    const webgl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl"));
    const seen = await throughTheBoard(page);
    const own = ["/history-grounds.json", "/history-relief/constantinople-relief-land.webp", "/history-relief/constantinople-relief-sea.webp"];
    const ownGot = own.filter((f) => asked.includes(f) && !missing.includes(f));
    must(ownGot.length === own.length, `its ground and its reliefs are the app's own files (${ownGot.length} of ${own.length}${own.filter((f) => !ownGot.includes(f)).map((f) => `, not ${f}`).join("")})`);
    // Eight of its eleven steps have a picture (lib/history/events.ts, each by its step's date line), as the Thread had them.
    must(seen.pictures.size === 8 && seen.uncredited === 0 && seen.broken === 0, `its eight pictures come onto the board from the website at their steps, each with its credit (${seen.pictures.size} pictures, ${seen.uncredited} without a credit, ${seen.broken} broken)`);
    // The tab bar floats over the screen's foot in the apps: the board stops above it (app/globals.css,
    // --board-foot), so the step's words are never under it (the first export's picture had them there).
    must(seen.cards > 0 && seen.under <= 0, `each step's words stand above the tab bar (${seen.cards} cards seen, ${seen.under > 0 ? `${seen.under}px under it at most` : `the lowest ${-seen.under}px above it`})`);
    // Six of them have a depth map (lib/history/media.ts, DEPTH_MAPS).
    const depths = new Set(fromWebsite.filter((f) => f.endsWith(".depth.webp")));
    must(depths.size === 6, `the Plus look asks the website for the six pictures' depth maps, as for the pictures (${depths.size} asked${depths.size === 6 ? "" : ": " + [...depths].map((f) => f.replace(/^.*fall-of-constantinople-|\.v1\.depth\.webp$/g, "")).join(", ")})`);
    must(!webgl || seen.scenes > 0, webgl ? `and a picture moves as a scene with the reader's scroll, drawn from the website's picture (${seen.scenes} times seen)` : "the walk's browser has no WebGL, so the scene is not judged here (a phone's has)");
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  // ...and with no signal, as the apps may be: the board stands on its own
  // files, and no empty box is left; each plate stays on its picture's own
  // colours (Gate 4).
  {
    const { ctx, page, errors, asked, missing } = await open({ width: 390, height: 844, phone: true, set: { "purify.motion": "on" } });
    await go(page, "/");
    await go(page, "/history/fall-of-constantinople/");
    await page.waitForSelector("[data-journey]", { timeout: 20000 });
    const seen = await throughTheBoard(page);
    const ground = asked.includes("/history-grounds.json") && !missing.includes("/history-grounds.json");
    must(ground && seen.plates > 0 && seen.empty === 0 && seen.broken === 0, `with no signal the board stands on its own ground, and each picture stays on its own colours: no empty box, nothing broken (${ground ? "its ground" : "no ground"}, ${seen.plates} plates seen, ${seen.empty} empty, ${seen.broken} broken)`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

await section(71, async () => {
  console.log("\n71. The reading room has one bar, as every page under Discover has (fresh eyes M3)");
  // It wore a tab's bar ("Reading", Plus, search, the bell) under the apps'
  // back bar: two bars. Its page's own bar now, Back and its name.
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  await go(page, "/");
  await go(page, "/discover/");
  await go(page, "/reading/");
  await page.waitForTimeout(1500);
  const bars = await page.evaluate(() => ({
    own: document.querySelectorAll("[data-mobile-topbar]").length,
    back: !!document.querySelector("div.topbar-safe:not([data-mobile-topbar]) > button[aria-label]"),
    title: document.querySelector("[data-mobile-topbar]")?.textContent?.replace(/\s+/g, " ").trim() ?? "",
    backButton: !!document.querySelector("[data-mobile-topbar] button[aria-label], [data-mobile-topbar] a[aria-label]"),
  }));
  must(bars.own === 1 && !bars.back, `one bar, the page's own, and no second bar under it (${bars.own} own, ${bars.back ? "and the back bar" : "no back bar"})`);
  must(/Reading/.test(bars.title) && bars.backButton, `the bar says the room's name and carries the way back ("${bars.title}")`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

await section(72, async () => {
  console.log("\n72. The end of a rule: reached, not pressed, and it answers once (build 93 note 14)");
  // His words: "instead of just a generic amen button, make it so that when
  // you scroll past the bottom, it creates like an animation". No Amen; the
  // last prayer is carried past the reading place by a hand, and the end
  // answers: the lampada and the closing line settling in. (A soft pool of light stood behind it until his word of
  // 2026-12-26, no glow: docs/plans/chapter-end/README.md.)
  const endState = (page) =>
    page.evaluate(() => {
      const end = document.querySelector("[data-rule-end]");
      const anims = end ? end.getAnimations({ subtree: true }) : [];
      return {
        amen: !!document.querySelector("[data-amen]"),
        words: end?.querySelector("[data-rule-complete-words]")?.textContent?.trim() ?? "",
        lamp: !!end?.querySelector(".rule-complete-lamp svg"),
        moment: end?.hasAttribute("data-moment") ?? false,
        // 2.1 (the fifty, 7, his yes of 2026-12-14): Reset left the end, one stray tap from undoing
        // the day. Named Pray again (his word of 2026-12-20: "Reset" read like undo), it is the one
        // button of the prayer's own page once it is prayed today (N25).
        resetAtEnd: !!end?.querySelector("button"),
        again: document.querySelector("[data-service-actions] > button[data-kept]")?.textContent?.trim() ?? "",
        prayed: document.querySelector("[data-service-line] [data-rule-kept]")?.textContent?.trim() ?? "",
        running: anims.filter((a) => a.playState === "running").length,
        forever: anims.filter((a) => a.effect?.getComputedTiming?.().iterations === Infinity).length,
        names: anims.map((a) => a.animationName ?? "").filter(Boolean),
        height: end ? Math.round(end.getBoundingClientRect().height) : 0,
      };
    });
  // The app holds the moment for 1.6 seconds, and the finger's last draw can end after it: read at one instant, the end
  // had answered and gone quiet before the walk looked. So the page writes the answer down as it comes.
  const listen = (page) =>
    page.evaluate(() => {
      const end = document.querySelector("[data-rule-end]");
      window.__answers = [];
      new MutationObserver(() => {
        if (!end.hasAttribute("data-moment")) return;
        const answer = { names: [] };
        window.__answers.push(answer);
        requestAnimationFrame(() => (answer.names = [...new Set(end.getAnimations({ subtree: true }).map((a) => a.animationName ?? "").filter(Boolean))]));
      }).observe(end, { attributes: true, attributeFilter: ["data-moment"] });
    });
  const answers = (page) => page.evaluate(() => window.__answers);
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  for (const size of [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    const w = `${size.width}x${size.height}`;
    const { ctx, page, errors } = await open({ ...size, phone: true, set: { "purify.motion": "on" } });
    const cdp = await ctx.newCDPSession(page);
    await go(page, "/");
    await go(page, "/prayers/evening/");
    await page.waitForSelector("[data-prayer-reader] [data-step]", { timeout: 20000, state: "attached" });
    await beginPrayer(page);
    await page.waitForTimeout(900);
    const before = await endState(page);
    must(!before.amen && !before.words && before.height >= (PRAYER_SCREEN ? 120 : 200), `${w}: no Amen button, and the end keeps its room before it answers (${before.height}px)`);
    await listen(page);
    // A hand through the rule to its end. The finger starts mid-screen, above
    // the chant question's card at the foot, which follows a finger down to
    // go (components/player/PrayWithChant.tsx) and so moves no page.
    const from = Math.round(size.height * 0.6);
    let last = -1;
    for (let k = 0; k < 120; k++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 195, y: from }] });
      for (let i = 1; i <= 6; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 195, y: from - (300 * i) / 6 }] });
        await page.waitForTimeout(16);
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(350);
      const y = await page.evaluate(() => Math.round(window.__room().scrollTop));
      if (y === last) break;
      last = y;
    }
    const during = await endState(page);
    const said = await answers(page);
    must(during.words === en["prayers.reader.complete"] && during.lamp && said.length === 1, `${w}: reaching the end completes the rule, and the end answers once, with the lampada and the closing line ("${during.words}", ${said.length} answer(s))`);
    must(!during.resetAtEnd && during.again === en["prayers.prayAgain"] && during.prayed === en["shop.prayedToday"], `${w}: and the prayer's page says Prayed today and offers Pray again, with nothing to press under the end (${during.resetAtEnd ? "a button at the end" : "none at the end"}; "${during.prayed}", "${during.again}")`);
    await page.waitForTimeout(2200);
    const after = await endState(page);
    must(after.running === 0 && after.forever === 0, `${w}: the moment plays once and rests, nothing running after it and nothing that loops (${after.running} running, ${after.forever} forever; ${(said[0]?.names ?? []).join(", ")})`);
    const dayKept = () =>
      page.evaluate(() => {
        const d = new Date();
        const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        return JSON.parse(localStorage.getItem("purify.prayers.evening.dates") ?? "[]").filter((k) => k === day).length;
      });
    must((await dayKept()) === 1, `${w}: the day is kept for Evening Prayers, which the streak reads`);
    await page.screenshot({ path: path.join(SHOTS, `prayers-rule-end-${size.width}.png`) });
    // Opened again as it stands, by an address that names its beginning (Today's Begin): complete already, the end is at
    // rest, no moment.
    const toEnd = async () => {
      await page.evaluate(() => window.__room().scrollTo({ top: window.__room().scrollHeight, behavior: "instant" }));
      await page.waitForTimeout(900);
    };
    await go(page, "/");
    await go(page, PRAYER_SCREEN ? "/prayers/evening/#begin" : "/prayers/evening/");
    await page.waitForSelector("[data-prayer-reader] [data-step]", { timeout: 20000, state: "attached" });
    if (PRAYER_SCREEN) await prayerStands(page);
    await toEnd();
    const again = await endState(page);
    must(again.words === en["prayers.reader.complete"] && !again.moment && again.names.length === 0, `${w}: opened again, the end stands at rest and says it once more without moving (${again.names.length} animations)`);
    // Pray again: from its first word, nothing ticked, and the day stays kept through it.
    if (PRAYER_SCREEN) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(900);
      await beginPrayer(page);
      const fresh = await endState(page);
      must(!fresh.words && (await dayKept()) === 1, `${w}: Pray again begins it anew, its end not answered yet, and the day stays kept`);
      await listen(page);
      await toEnd();
      must((await answers(page)).length === 1 && (await endState(page)).words === en["prayers.reader.complete"] && (await dayKept()) === 1, `${w}: prayed through again it answers again, and the day is kept once`);
    }
    must(errors.length === 0, `${w}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  // Motion off: the same end, simply there.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify.motion": "off" } });
    await go(page, "/");
    await go(page, "/prayers/evening/");
    await page.waitForSelector("[data-prayer-reader] [data-step]", { timeout: 20000, state: "attached" });
    await beginPrayer(page);
    await page.waitForTimeout(800);
    for (let k = 0; k < 40; k++) {
      await page.evaluate(() => window.__room().scrollBy({ top: 500, behavior: "instant" }));
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(400);
    const s = await endState(page);
    must(s.words === en["prayers.reader.complete"] && s.lamp && s.names.length === 0, `motion off: the end answers with the same words and lampada, nothing moving (${s.names.length} animations)`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

await section(73, async () => {
  console.log("\n73. Clicks as you scroll: one row in Settings, in the apps only, and off keeps the phone still (the arbiter's ask, 2026-11-11)");
  // The words the arbiter said yes to: "Clicks as you scroll" / "A light click
  // in your hand as each prayer, chapter or event passes, and when a rule is
  // complete. Off keeps the phone still." Every click is counted where the
  // phone would feel it (navigator.vibrate, under the plugin).
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const { checkMock, printMockCheck } = await import("./mock-check.mjs");
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { "purify.motion": "on" } });
  await ctx.addInitScript(() => {
    window.__pulses = [];
    navigator.vibrate = (p) => {
      window.__pulses.push(p);
      return true;
    };
  });
  const cdp = await ctx.newCDPSession(page);
  const pulses = () => page.evaluate(() => window.__pulses.length);
  /** A finger drawing the page up from mid-screen, `times` times, as a reader reads on. */
  const swipe = async (times) => {
    const from = 506;
    let last = -1;
    for (let k = 0; k < times; k++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 195, y: from }] });
      for (let i = 1; i <= 6; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 195, y: from - (300 * i) / 6 }] });
        await page.waitForTimeout(16);
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(350);
      const y = await page.evaluate(() => Math.round(window.__room().scrollTop));
      if (y === last) break;
      last = y;
    }
  };
  const row = page.locator(`[role="switch"][aria-label="${en["settings.clicks"]}"]`);
  const toSettings = async () => {
    await go(page, "/settings/");
    await row.waitFor({ timeout: 20000 });
    await row.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
  };

  await go(page, "/");
  await toSettings();
  const line = await page.getByText(en["settings.clicksHint"], { exact: true }).count();
  must((await row.getAttribute("aria-checked")) === "true" && line === 1, `the row stands under On this device with its line, and is on (${await row.getAttribute("aria-checked")}, ${line} line)`);
  must(printMockCheck(await checkMock(page, `[data-row]:has([role="switch"][aria-label="${en["settings.clicks"]}"])`), "the clicks row in Settings"), "the row passes every rule of the mock check on the five palettes");
  await page.screenshot({ path: path.join(SHOTS, "settings-clicks-390.png") });
  await row.tap();
  await page.waitForTimeout(300);
  const kept = await page.evaluate(() => localStorage.getItem("purify:scroll-clicks"));
  must((await row.getAttribute("aria-checked")) === "false" && kept === "off", `a finger turns it off, and the phone keeps the choice (${kept})`);

  // Off: an event's steps by hand, and a rule prayed to its end.
  await go(page, "/history/great-schism-1054/");
  await page.waitForSelector("[data-event-thread] li[data-step]", { timeout: 20000 });
  await page.evaluate(() => {
    const t = document.querySelector("[data-event-thread]");
    window.scrollTo({ top: window.scrollY + t.getBoundingClientRect().top - 140, behavior: "instant" });
  });
  await page.waitForTimeout(800);
  const stepAt = () => page.evaluate(() => document.querySelector('[data-event-thread] li[aria-current="step"]')?.dataset.step ?? null);
  await page.evaluate(() => (window.__pulses = []));
  const firstStep = await stepAt();
  await swipe(6);
  const laterStep = await stepAt();
  must(laterStep !== null && laterStep !== firstStep && (await pulses()) === 0, `off: a hand through an event's steps feels nothing (${await pulses()} clicks; from step ${firstStep} to ${laterStep})`);

  await go(page, "/prayers/evening/");
  await page.waitForSelector("[data-prayer-reader] [data-step]", { timeout: 20000, state: "attached" });
  await page.waitForTimeout(900);
  await beginPrayer(page);
  await page.evaluate(() => (window.__pulses = []));
  await swipe(120);
  const words = await page.evaluate(() => document.querySelector("[data-rule-end] [data-rule-complete-words]")?.textContent?.trim() ?? "");
  must(words === en["prayers.reader.complete"] && (await pulses()) === 0, `off: a rule prayed to its end, each prayer passing and the rule completing, keeps the phone still (${await pulses()} clicks; "${words}")`);

  // On again: the click comes back.
  await toSettings();
  await row.tap();
  await page.waitForTimeout(300);
  must((await row.getAttribute("aria-checked")) === "true" && (await page.evaluate(() => localStorage.getItem("purify:scroll-clicks"))) === null, "a finger turns it on again, and nothing is kept");
  await go(page, "/history/great-schism-1054/");
  await page.waitForSelector("[data-event-thread] li[data-step]", { timeout: 20000 });
  await page.evaluate(() => {
    const t = document.querySelector("[data-event-thread]");
    window.scrollTo({ top: window.scrollY + t.getBoundingClientRect().top - 140, behavior: "instant" });
  });
  await page.waitForTimeout(800);
  await page.evaluate(() => (window.__pulses = []));
  await swipe(6);
  must((await pulses()) >= 2, `on: the click is back as each step comes to the reading place (${await pulses()} clicks)`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();

  // A browser never clicks, so the row is not offered there.
  {
    const { ctx, page, errors } = await open({ width: 1280, height: 860, phone: false });
    await go(page, "/");
    await go(page, "/settings/");
    await page.waitForSelector('[role="switch"]', { timeout: 20000 });
    await page.waitForTimeout(600);
    const there = await page.locator(`[role="switch"][aria-label="${en["settings.clicks"]}"]`).count();
    must(there === 0, `in a browser the row is not there (${there})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// 74. St Cyril on John opens no section inside a sentence (1.9, F-49; the
// arbiter's word of 2026-11-11). The ingest cut a section at each italic
// quotation, so 614 of 1,070 began in the middle of a sentence and John 1:1's
// note on the rail opened "mete out heaven with the span". Each open
// sentence now stands whole at the head of the section it runs on in. Walked
// here: the rail's file for John 1 as the apps fetch it, the work at its
// second section and at the longest sentence carried (158 words, into
// section 794), that a paragraph left as an empty slot draws nothing and
// moves no paragraph's number, and what becomes of a word mark made over
// words that have since been carried: it is not drawn, and Saved keeps its
// words. lib/saints/__tests__/cyrilJohnOpenings.test.ts holds every section
// and every note.
await section(74, async () => {
  console.log("\n74. St Cyril on John opens no section inside a sentence");
  const work = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/saints/cyril-of-alexandria/commentary-on-john.json"), "utf8"));
  const sec = (n) => work.sections.find((x) => x.n === n);
  const WORK = "/saints/cyril-of-alexandria/commentary-on-john/";
  const paragraphs = (page, n) =>
    page.evaluate((num) => [...document.querySelectorAll(`[data-mk^="saint|cyril-of-alexandria|commentary-on-john|${num}|"]`)].map((h) => ({ idx: Number(h.getAttribute("data-mk").split("|")[4]), text: (h.querySelector("[data-mk-text]")?.textContent ?? "").trim(), tall: Math.round(h.getBoundingClientRect().height) })), n);

  // The rail's file, as the apps fetch it.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/bible/john/1/");
    const notes = await page.evaluate(async () => {
      const chapter = await (await fetch("/bible-data/commentary/john/1.json")).json();
      return Object.values(chapter).flat().filter((n) => /Cyril of Alexandria/.test(n.author) && !n.summary).map((n) => ({ section: n.at?.section, text: n.text, span: n.span ?? null }));
    });
    // In the apps a note the library holds is its place and a span of its section's words, not a second copy of them (lib/bible/chapterExtras.ts).
    for (const n of notes) {
      const whole = (sec(n.section)?.paragraphs ?? []).filter((p) => p.trim() !== "").join("\n\n");
      n.opens = (n.span ? whole.slice(n.span[0], n.span[1]) : n.text).slice(0, 74);
    }
    must(notes.every((n) => n.opens.length > 20), `John 1's rail: every note of St Cyril's has its words, from the work where the apps keep them (${notes.filter((n) => n.opens.length <= 20).length} without)`);
    const first = notes.find((n) => n.section === 2);
    must(Boolean(first) && first.opens.startsWith("But since it was necessary in some sort to mete out heaven with the span,"), `John 1's rail: the note that opened "mete out heaven with the span" opens on its sentence (${first ? first.opens.slice(0, 44) : "not found"})`);
    const small = notes.filter((n) => /^[\s"“‘(\[]*[a-z]/.test(n.opens));
    must(notes.length > 20 && small.length === 0, `John 1's rail: none of St Cyril's ${notes.length} notes opens with a small letter (${small.length})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The work: section 2, and the slot section 1 keeps.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, `${WORK}#s2`);
    await page.waitForSelector('[data-mk^="saint|cyril-of-alexandria|commentary-on-john|2|"]', { timeout: 30000 }).catch(() => {});
    const two = await paragraphs(page, 2);
    must(two.length > 0 && two[0].idx === 0 && two[0].text.startsWith("But since it was necessary in some sort to mete out heaven with the span,"), `the work's second section opens on the whole sentence (${two[0] ? two[0].text.slice(0, 40) : "none"})`);
    must(two.every((p) => p.text.length > 0) && two.map((p) => p.idx).join() === sec(2).paragraphs.map((p, i) => (p ? i : null)).filter((i) => i !== null).join(), `every paragraph of it keeps its own number (${two.map((p) => p.idx).join(",")})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, `${WORK}#s1`);
    await page.waitForSelector('[data-mk^="saint|cyril-of-alexandria|commentary-on-john|1|"]', { timeout: 30000 }).catch(() => {});
    const one = await paragraphs(page, 1);
    const kept = sec(1).paragraphs.map((p, i) => (p ? i : null)).filter((i) => i !== null);
    must(sec(1).paragraphs.at(-1) === "" && one.map((p) => p.idx).join() === kept.join() && one.every((p) => p.text.length > 0 && p.tall > 10), `the first section's last paragraph, which was all one open sentence, is a slot that draws nothing; the others keep their numbers (${one.map((p) => p.idx).join(",")} of ${sec(1).paragraphs.length})`);
    must(/[.?!]["”’)\]]*$/.test(one.at(-1)?.text ?? ""), `and the section ends on a full stop ("…${(one.at(-1)?.text ?? "").slice(-32)}")`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The longest sentence carried: 158 words, from section 793 into 794.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, `${WORK}#s794`);
    await page.waitForSelector('[data-mk^="saint|cyril-of-alexandria|commentary-on-john|794|"]', { timeout: 30000 }).catch(() => {});
    const to = await paragraphs(page, 794);
    const sentence = (to[0]?.text ?? "").split(/(?<=[.?!])\s+(?=[A-Z])/)[0];
    must(to[0]?.text.startsWith("For we shall not have so nearly reached the verge of madness") && sentence.includes("entered into him, finding his heart ready and open") && sentence.split(/\s+/).length > 158, `section 794 opens on the 158-word sentence whole, and runs on in it (${sentence.split(/\s+/).length} words in its first sentence)`);
    await page.screenshot({ path: path.join(SHOTS, "cyril-john-794.png") });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, `${WORK}#s793`);
    await page.waitForSelector('[data-mk^="saint|cyril-of-alexandria|commentary-on-john|793|"]', { timeout: 30000 }).catch(() => {});
    const from = await paragraphs(page, 793);
    must(from.length > 0 && /[.?!]["”’)\]]*$/.test(from.at(-1).text), `section 793 ends on a full stop ("…${(from.at(-1)?.text ?? "").slice(-36)}")`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Section 452 was the translator's footnote, not St Cyril's: no page of it, and the next section opens as it did.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, `${WORK}#s453`);
    await page.waitForSelector('[data-mk^="saint|cyril-of-alexandria|commentary-on-john|453|"]', { timeout: 30000 }).catch(() => {});
    const next = await paragraphs(page, 453);
    const body = await page.evaluate(() => document.body.innerText);
    must(next.length > 0 && next[0].idx === 4 && next[0].text.startsWith("25 Some therefore of them of Jerusalem said"), `Book 5 opens on its first lemma, its paragraphs numbered as before (first is ${next[0]?.idx})`);
    must(!body.includes("memorial of a promise that we too shall rest"), "the translator's footnote is not on the page");
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A word mark made before the mend, over words that have since gone forward.
  {
    const lastIdx = sec(793).paragraphs.length - 1;
    const carried = sec(794).paragraphs[0].split(/(?<=[.?!])\s+(?=[A-Z])/)[0];
    const old = `${sec(793).paragraphs[lastIdx]} ${carried}`.trim();
    const q = "entered into him, finding his heart ready and open";
    const s = old.indexOf(q);
    const mark = { id: "walk74", s, e: s + q.length, q, pre: old.slice(Math.max(0, s - 32), s), suf: old.slice(s + q.length, s + q.length + 32), color: "blue", cite: "St. Cyril of Alexandria, Commentary on the Gospel of John, Book 9, on John 13:26", href: `/saints/cyril-of-alexandria/commentary-on-john#p-793-${lastIdx}`, at: new Date().toISOString() };
    must(s > 0 && !sec(793).paragraphs[lastIdx].includes(q), "a mark is made as it would have been before: over words of section 793's last paragraph that have since been carried");
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: { [`purify:saint:cyril-of-alexandria:commentary-on-john:793:${lastIdx}`]: JSON.stringify({ marks: [mark], at: mark.at }) } });
    await go(page, "/saved/");
    await page.waitForSelector("[data-saved-row]", { timeout: 20000 }).catch(() => {});
    const row = await page.evaluate(() => {
      const r = document.querySelector("[data-saved-row]");
      return r ? { href: r.getAttribute("href"), text: r.textContent ?? "" } : null;
    });
    must(!!row && row.text.includes(q) && row.text.includes("St. Cyril of Alexandria"), `Saved keeps the mark's words and whose they are (${row ? "found" : "no row"})`);
    await go(page, `${WORK}#s793`);
    await page.waitForSelector('[data-mk^="saint|cyril-of-alexandria|commentary-on-john|793|"]', { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const drawn = await page.evaluate(() => ({
      painted: document.querySelectorAll('[data-mk^="saint|cyril-of-alexandria|commentary-on-john|793|"] [data-mk-id], [data-mk^="saint|cyril-of-alexandria|commentary-on-john|794|"] [data-mk-id]').length,
      stored: Object.keys(localStorage).filter((k) => k.startsWith("purify:saint:cyril-of-alexandria:commentary-on-john:")).map((k) => [k, (JSON.parse(localStorage.getItem(k) ?? "{}").marks ?? []).length]),
    }));
    must(drawn.painted === 0, `in the work the mark is not drawn: its words are no longer in its paragraph, and it is not painted over other words (${drawn.painted} painted)`);
    must(drawn.stored.length === 1 && drawn.stored[0][1] === 1, `and opening the work does not throw it away (${JSON.stringify(drawn.stored)})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// 75. The councils' bands draw their pictures with no signal, and a picture
// that does not come leaves no grey (1.9, the arbiter's word of 2026-11-11
// on the councils index: "carry the seven pictures in the apps", "and B as
// the fallback, so any band whose picture fails drops its layer, as an
// event's do since note 5"). The seven are History's pictures, which the
// apps ask of the website (lib/history/media.ts); the apps carry the seven as
// AVIF (lib/media/carried.ts) and draw that first, the website's JPEG behind
// it (components/ui/BandPicture.tsx). This walk has no network, as a phone
// with no signal: the seven come from the bundle. With the bundle's AVIFs
// refused, each band takes the website's JPEG when it comes, and with
// neither, the picture's layer is gone whole, its grey with it, and the band
// is the page's own ground under its name and line.
// lib/media/__tests__/carried.test.ts and lib/ui/__tests__/galleryBand.test.ts
// hold the source.
await section(75, async () => {
  console.log("\n75. The councils' bands draw their pictures offline, and a picture that does not come leaves no grey");
  const seven = JSON.parse(fs.readFileSync(path.resolve("lib/media/carriedCovers.json"), "utf8")).historyAvif;
  const there = seven.filter((p) => fs.existsSync(path.join(OUT, p)));
  must(seven.length === 7 && there.length === 7, `the export carries the seven councils' pictures (${there.length} of ${seven.length} in out/)`);

  // In a test build each is a card under its question (section 98), held to the same.
  // Each of the seven bands brought into view in turn, so the four below the
  // first screen are asked for, then read: its picture's layer, the picture
  // drawn and from where, and what lies where the picture would be.
  const bands = async (page) => {
    await page.waitForSelector("#councils-title ~ :is(ul, ol) > li > a", { timeout: 20000 });
    const count = await page.locator("#councils-title ~ :is(ul, ol) > li > a").count();
    for (let i = 0; i < count; i++) {
      await page.evaluate((k) => document.querySelectorAll("#councils-title ~ :is(ul, ol) > li > a")[k].scrollIntoView({ block: "center", behavior: "instant" }), i);
      await page.waitForTimeout(350);
    }
    await page.waitForTimeout(1200);
    const out = [];
    for (let i = 0; i < count; i++) {
      out.push(
        await page.evaluate((k) => {
          const a = document.querySelectorAll("#councils-title ~ :is(ul, ol) > li > a")[k];
          a.scrollIntoView({ block: "center", behavior: "instant" });
          const layer = a.querySelector("[data-band-picture]");
          const img = layer?.querySelector("img") ?? null;
          const r = a.getBoundingClientRect();
          const at = document.elementFromPoint(r.left + r.width * 0.85, r.top + r.height * 0.5);
          // The ground one sees there: a band with none of its own shows the page's through it.
          const seen = (el) => {
            for (let e = el; e; e = e.parentElement) {
              const c = getComputedStyle(e).backgroundColor;
              if (c !== "rgba(0, 0, 0, 0)") return c;
            }
            return "none";
          };
          const ground = seen(document.getElementById("councils-title"));
          return {
            href: a.getAttribute("href"),
            layer: !!layer,
            drawn: !!img && img.complete && img.naturalWidth > 0,
            src: img?.currentSrc ?? "",
            named: (a.querySelector("h2, .council-card-asks")?.textContent ?? "").trim().length > 0 && (a.querySelector(".line-clamp-2, small")?.textContent ?? "").trim().length > 0,
            bare: !!at && a.contains(at) && !at.closest("[data-band-picture]") && (seen(at) === ground || (a.matches(".council-card") && seen(at) === getComputedStyle(a).backgroundColor)),
            under: at ? `${at.tagName.toLowerCase()}${at.closest("[data-band-picture]") ? " in the picture's layer" : ""} ${seen(at)}` : "nothing",
          };
        }, i),
      );
    }
    return out;
  };
  const slugOf = (b) => b.href.replace(/^\/councils\//, "").replace(/\/$/, "");

  // With no signal, as the walk always is: the seven from the bundle.
  {
    const { ctx, page, asked, missing, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/");
    await go(page, "/councils/");
    const got = await bands(page);
    must(got.length === 7, `seven bands, one for each Ecumenical Council (${got.length})`);
    const own = got.filter((b) => b.layer && b.drawn && b.src.startsWith(`${ORIGIN}/history/media/`) && b.src.endsWith(".avif"));
    must(own.length === 7, `each draws its picture from the app's own file, with no signal (${got.map((b) => `${slugOf(b)} ${b.drawn ? b.src.replace(ORIGIN, "").split("/").pop() : "not drawn"}`).join("; ")})`);
    must(seven.every((p) => asked.includes(p)) && !missing.some((p) => p.startsWith("/history/media/")), `the seven are asked of the bundle and every one is there (${missing.filter((p) => p.startsWith("/history/media/")).join(", ") || "none missing"})`);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SHOTS, "councils-offline-390.png") });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The bundle's AVIFs refused, as on a phone that cannot draw one, and the
  // website's JPEGs served from the folder the website serves them from.
  // Registered after the shell's own answer, so asked first.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await ctx.route(/\/history\/media\/[^/?#]+$/, (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith(".avif")) return route.abort();
      if (url.origin === ORIGIN) return route.fallback();
      const file = path.resolve("public", url.pathname.slice(1));
      return fs.existsSync(file) ? route.fulfill({ path: file, contentType: "image/jpeg" }) : route.abort();
    });
    await go(page, "/");
    await go(page, "/councils/");
    const got = await bands(page);
    const jpeg = got.filter((b) => b.layer && b.drawn && !b.src.startsWith(ORIGIN) && /\/history\/media\/[a-z0-9-]+\.v\d+\.jpg$/.test(b.src));
    must(got.length === 7 && jpeg.length === 7, `an AVIF that does not come gives way to the website's JPEG behind it (${got.map((b) => `${slugOf(b)} ${b.drawn ? b.src.split("/").pop() : "not drawn"}`).join("; ")})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Neither: the bundle's AVIFs refused and the website out of reach.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await ctx.route(/\/history\/media\/[^/?#]+$/, (route) => (new URL(route.request().url()).pathname.endsWith(".avif") ? route.abort() : route.fallback()));
    await go(page, "/");
    await go(page, "/councils/");
    const got = await bands(page);
    must(got.length === 7 && got.every((b) => !b.layer), `a band whose picture does not come drops the picture's layer whole (${got.filter((b) => b.layer).map(slugOf).join(", ") || "every layer gone"})`);
    must(got.every((b) => b.bare), `where the picture was to be, the band is the page's own ground: no grey box, no broken picture (${got.map((b) => `${slugOf(b)}: ${b.under}`).join("; ")})`);
    must(got.every((b) => b.named), `and each band keeps its name and its line (${got.filter((b) => !b.named).map(slugOf).join(", ") || "all seven"})`);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SHOTS, "councils-no-pictures-390.png") });
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// 76. The saints' list is as long before its rows are drawn as after (1.9,
// the arbiter's word of 2026-11-11: "let the undrawn card's height follow the
// width at the two ends (about 310), so a card that draws in never moves the
// page"). The list draws only the rows near the screen and gives every other
// row a height to stand in for it (app/globals.css, .cv-row). It was a list
// of cards until 2026-12-18, whose room stepped with the width because a card
// was as tall as its wrapped lines; a row is near one height at every width (70px,
// measured at eight widths the day the rows came, the page in three layers),
// and at the drawing's 68px the undrawn list was 15% short of itself. This
// takes the measure again, on this export, because the number is the rows' of
// the day it was taken: a row redrawn, or a name that wraps more, and this is
// what says so. A phone of its own at each width, newly opened, so no row has
// been drawn before the list is measured; then every row is drawn, and it is
// measured again.
await section(76, async () => {
  for (const width of [320, 360, 412, 600, 768, 1024, 1280]) {
    const { ctx, page, errors } = await open({ width, height: 844, phone: true, set: { "purify.motion": "off" } });
    await go(page, "/");
    await go(page, "/saints/");
    await page.waitForSelector(".cv-row a", { timeout: 20000, state: "attached" });
    await page.waitForTimeout(900);
    const list = () =>
      page.evaluate(() => {
        const rows = [...document.querySelectorAll(".cv-row")];
        // A row whose contents the browser is not drawing: its own box is there, at the height it was given.
        const undrawn = rows.filter((c) => c.firstElementChild && !c.firstElementChild.checkVisibility({ contentVisibilityAuto: true })).length;
        return { cards: rows.length, undrawn, height: rows[0].parentElement.getBoundingClientRect().height, given: getComputedStyle(rows.at(-1)).containIntrinsicSize };
      });
    const before = await list();
    await page.addStyleTag({ content: ".cv-row { content-visibility: visible !important; }" });
    await page.waitForTimeout(700);
    const after = await list();
    const off = before.height - after.height;
    const part = Math.abs(off) / after.height;
    must(before.cards > 100 && before.undrawn >= before.cards * 0.8 && after.undrawn === 0, `at ${width} wide the list is measured before its rows are drawn (${before.undrawn} of ${before.cards} not yet drawn) and again with every one drawn`);
    must(
      part <= 0.05,
      `at ${width} wide the saints' list is as long before its rows are drawn as after, within 5%: ${Math.round(before.height)}px and ${Math.round(after.height)}px, ${off >= 0 ? "+" : ""}${Math.round(off)}px (${(part * 100).toFixed(1)}%), each row not yet drawn given ${before.given}`,
    );
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// 77. Back into a deep row of an age lands it where the reader left it (1.9, the arbiter's word of 2026-11-11, then of the
// one long timeline; since 2.2 of an age's page). A reader far down the page opens an event and comes Back: the row they
// tapped stands where it stood under their thumb, with the browser's own anchoring and without it, as WebKit has none.
await section(77, async () => {
  for (const anchoring of [true, false]) {
    const how = anchoring ? "with the browser's anchoring" : "with no anchoring, as WebKit";
    const { ctx, page, errors } = await open({ width: 360, height: 640, phone: true, set: { "purify.motion": "off" } });
    await go(page, "/");
    await go(page, "/history/ages/imperial-conciliar/");
    await page.waitForSelector(".history-event", { timeout: 20000, state: "attached" });
    await page.waitForTimeout(900);
    if (!anchoring) await page.addStyleTag({ content: "html { overflow-anchor: none !important; }" });
    const href = await page.evaluate(() => [...document.querySelectorAll(".history-event")].at(-1)?.getAttribute("href") ?? null);
    const where = () => page.evaluate((to) => Math.round([...document.querySelectorAll(".history-event")].find((a) => a.getAttribute("href") === to)?.getBoundingClientRect().top ?? -9999), href);
    // Down by hand until the last row stands in the screen's middle.
    for (let k = 0; k < 20 && (await where()) > 360; k++) {
      await page.mouse.wheel(0, Math.min(400, (await where()) - 300));
      await page.waitForTimeout(160);
    }
    await page.waitForTimeout(700);
    const left = await where();
    await tap(page.locator(`.history-age-events ${linkTo(href)}`));
    await page.waitForFunction(() => !!document.querySelector("h1#event-title"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const away = await page.evaluate(() => location.pathname);
    await page.goBack();
    await page.waitForTimeout(2400);
    const back = await page.evaluate(() => location.pathname);
    const came = await where();
    must(
      !!href && bare(away) === bare(href) && back === "/history/ages/imperial-conciliar/" && left > 0 && left < 640 && Math.abs(came - left) <= 2,
      `360 wide, ${how}: Back into an age's last row (${href}) puts it where it stood under the thumb (${left}px from the top when it was opened, ${came}px on coming back; ${away} then ${back})`,
    );
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// Section 78: each thing once on a screen (2.1, the fifty, 47 and 10, his yes of 2026-12-14). His rule
// of 2026-11-22 ("multiplicity optimization ... the screens we have know it shows the same stuff twice
// which ruins immersion") had no check: Today said the Nativity Fast three times (the star, the lead,
// The Fast), and Discover, History and the reading room each showed two searches.
await section(78, async () => {
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  // Every place a phrase is drawn and can be seen: text a screen reader alone hears does not count.
  const seen = (scope, phrase) =>
    scope.evaluate((root, words) => {
      const places = new Set();
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!(node.textContent ?? "").includes(words)) continue;
        const el = node.parentElement;
        if (!el || el.closest("[aria-hidden=true], .sr-only") || el.getClientRects().length === 0) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        places.add(el);
      }
      return [...places].map((el) => (el.closest("#today-first-line") ? "the day's line" : el.closest(".one-ask") ? "the card that asks" : el.tagName.toLowerCase()));
    }, phrase);

  // Today on a day of the Nativity Fast: 14 December 2026, its thirtieth day.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await page.clock.setFixedTime(new Date("2026-12-14T10:30:00"));
    await go(page, "/");
    await page.waitForFunction(() => !!document.querySelector('#today-first [data-f="fast-is"]:not([hidden])') && !!document.querySelector(".one-ask a"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(900);
    const content = page.locator("[data-route-content]").first();
    // Once, and in one place: the day's line, over the greeting. The card that offers the fast's path does not say it again.
    const fast = await seen(content, "Nativity Fast");
    must(fast.length === 1 && fast[0] === "the day's line", `Today names the Nativity Fast once, on the day's line (${fast.join(", ") || "nowhere"})`);
    const lead = ((await page.locator("#today-first").first().innerText().catch(() => "")) ?? "").replace(/\s+/g, " ");
    must(!lead.includes("until Pascha"), "no count to Pascha in December, before the Triodion");
    // The generic check: no line of three words or more stands twice on the page.
    const lines = await content.evaluate((root) =>
      root.innerText
        .split("\n")
        .map((l) => l.replace(/\s+/g, " ").trim())
        .filter((l) => l.split(" ").length >= 3),
    );
    const twice = [...new Set(lines.filter((l, i) => lines.indexOf(l) !== i))];
    must(lines.length > 4 && twice.length === 0, `no line says the same thing twice on Today (${twice.join(" | ") || `${lines.length} lines, each once`})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The Saints page opens on the saint of the day (the fifty, 36): St John Chrysostom on 13 November.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await page.clock.setFixedTime(new Date("2026-11-13T10:30:00"));
    await go(page, "/saints/");
    await page.waitForFunction(() => !!document.querySelector("[data-saints-today] a"), null, { timeout: 15000 }).catch(() => {});
    await page.waitForFunction(() => document.querySelectorAll('a[href^="/saints/"]').length > 50, null, { timeout: 20000 }).catch(() => {});
    const first = await page.evaluate(() => {
      const today = document.querySelector("[data-saints-today] a");
      const pinned = [...document.querySelectorAll("a[href^='/saints/']")].find((a) => /theotokos/.test(a.getAttribute("href") ?? ""));
      const his = [...document.querySelectorAll("a")].filter((a) => /^\/saints\/john-chrysostom\/?$/.test(a.getAttribute("href") ?? "")).length;
      return { href: today?.getAttribute("href") ?? null, before: Boolean(today && pinned && today.compareDocumentPosition(pinned) & Node.DOCUMENT_POSITION_FOLLOWING), his, line: (today?.innerText ?? "").replace(/\s+/g, " ") };
    });
    must(/^\/saints\/john-chrysostom\/?$/.test(first.href ?? "") && first.before, `the Saints page opens on the saint of the day, St John Chrysostom, before the Theotokos (${first.href ?? "no card"})`);
    must(first.his === 1, `and he stands once on the page, out of the grid below (${first.his} cards)`);
    must(first.line.includes(en["saints.readHisLife"]) && !first.line.includes(en["saints.readHerLife"]), `his card says "${en["saints.readHisLife"]}", not the Theotokos' "${en["saints.readHerLife"]}"`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // The Plus sheet says what stays free once, where Plus is sold: just above Join Plus (the fifty, 44).
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/discover/");
    await page.waitForTimeout(2500);
    await tap(page.getByRole("button", { name: /Plus/ }).first());
    await page.waitForFunction(() => !!document.querySelector("[role=dialog] [data-plans-dock]"), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const keep = await page.evaluate((words) => {
      const d = document.querySelector("[role=dialog]");
      // On a short phone it stands at the end of the list instead (KEEP_IN_LIST, components/billing/KeptPaywall.tsx): the one that is seen is counted.
      const said = [...(d?.querySelectorAll("p") ?? [])].filter((p) => p.textContent.trim() === words && p.getClientRects().length > 0);
      const dock = d?.querySelector("[data-plans-dock]");
      const line = dock?.querySelector("[data-dock-keep]");
      const join = [...(dock?.querySelectorAll("button, a") ?? [])].find((b) => b.textContent.trim() === "Join Plus");
      return { count: said.length, inDock: !!line && said[0] === line, above: !!line && !!join && Boolean(line.compareDocumentPosition(join) & Node.DOCUMENT_POSITION_FOLLOWING) };
    }, en["plus.general.keep"]);
    must(keep.count === 1 && keep.inDock && keep.above, `the Plus sheet says what stays free once, just above Join Plus (${keep.count} said, ${keep.inDock ? "in the dock" : "not in the dock"}, ${keep.above ? "above" : "not above"} the button)`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // One search on a phone's screen.
  const searchesOn = async (to, wait) => {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, to);
    await page.waitForSelector(wait, { timeout: 20000, state: "attached" }).catch(() => {});
    await page.waitForTimeout(900);
    const count = await page.evaluate((label) => {
      const shown = (el) => el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0;
      const main = document.querySelector("[data-route-content]") ?? document.body;
      return {
        bar: [...main.querySelectorAll(`[data-tab-topbar] button[aria-label="${label}"], [data-mobile-topbar] button[aria-label="${label}"]`)].filter(shown).length,
        page: [...main.querySelectorAll("[data-search-door], input[type=search]")].filter((el) => shown(el) && !el.closest("[data-tab-topbar], [data-mobile-topbar]")).length,
      };
    }, en["search.open"]);
    must(errors.length === 0, `${to}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
    return count;
  };
  const discover = await searchesOn("/discover/", "[data-tab-topbar]");
  must(discover.bar === 1 && discover.page === 0, `Discover: one search, the bar's magnifier (bar ${discover.bar}, page ${discover.page})`);
  const history = await searchesOn("/history/", ".history-ages");
  must(history.bar === 1 && history.page === 0, `History: one search, the bar's magnifier, opened on History (bar ${history.bar}, page ${history.page})`);
  const room = await searchesOn("/reading/", "[data-reading-home]");
  must(room.bar === 0 && room.page === 1, `the reading room: one search, the room's own field (bar ${room.bar}, page ${room.page})`);

  // Spoken names that run together (the fifty, 48): "John 1:1" and its "27" commentaries were two runs of
  // words, set apart on the screen and read as "John 1:127". A name a screen reader says is its text runs
  // joined as written, so a run ending in a digit met by one starting with a digit, with nothing between,
  // is a number glued to another.
  for (const to of ["/", "/prayers/", "/discover/", "/bible/john/1/", "/saints/john-chrysostom/", "/calendar/", "/account/"]) {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, to);
    await page.waitForTimeout(2200);
    const glued = await page.evaluate(() => {
      const found = [];
      const named = document.querySelectorAll("button, a[href], [role=button], [role=dialog], [role=tab], h1, h2, h3, label");
      for (const el of named) {
        if (el.hasAttribute("aria-label") || el.closest("[aria-hidden=true]") || el.getClientRects().length === 0) continue;
        const runs = [];
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (n.parentElement?.closest("[aria-hidden=true]") && !n.parentElement?.closest(".sr-only")) continue;
          if ((n.textContent ?? "") !== "") runs.push(n.textContent);
        }
        for (let i = 1; i < runs.length; i++) {
          if (/\d$/.test(runs[i - 1]) && /^\d/.test(runs[i])) found.push(`${runs[i - 1].trim().slice(-20)}|${runs[i].trim().slice(0, 12)}`);
        }
      }
      return [...new Set(found)].slice(0, 6);
    });
    must(glued.length === 0, `${to}: no spoken name runs two numbers together (${glued.join(", ") || "none"})`);
    must(errors.length === 0, `${to}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// ---- 79. The computer's month: each day as wide as its column (2.1).
// His word, 2026-12-17: "your calendar version is unoptimized? why is it so
// bad". A day was square with an 84px floor, and a square's floor is its
// width too, so in the 77px columns of a 1032-wide screen each tile was 84px
// wide: it spilled into the next, the lines doubled and the grid stood off
// the weekday heads. Each tile is measured against its head here, on a
// laptop and on a wide screen (lib/ui/__tests__/calendarCellFits.test.ts).
await section(79, async () => {
  console.log("\n79. The computer's month, each day as wide as its column");
  for (const [width, height] of [[1032, 800], [1440, 900]]) {
    const { ctx, page, errors } = await open({ width, height });
    await go(page, "/calendar/?m=2026-12&d=2026-12-14");
    await page.waitForFunction(() => document.querySelectorAll("[data-mock-why=\"the month grid's lines\"] > *").length >= 28, null, { timeout: 20000 }).catch(() => {});
    const m = await page.evaluate(() => {
      const grid = document.querySelector("[data-mock-why=\"the month grid's lines\"]");
      const heads = grid?.previousElementSibling ? [...grid.previousElementSibling.children] : [];
      const tiles = grid ? [...grid.children] : [];
      const box = (el) => el.getBoundingClientRect();
      const off = [];
      tiles.forEach((tile, i) => {
        const head = heads[i % 7];
        if (!head) return;
        const t = box(tile), h = box(head);
        if (Math.abs(t.left - h.left) > 1 || Math.abs(t.width - h.width) > 1) off.push(`${i}: ${Math.round(t.left)}+${Math.round(t.width)} under ${Math.round(h.left)}+${Math.round(h.width)}`);
      });
      const rows = new Set(tiles.map((t) => Math.round(box(t).top)));
      return { heads: heads.length, tiles: tiles.length, rows: rows.size, off: off.slice(0, 4), offCount: off.length, column: heads[0] ? Math.round(box(heads[0]).width) : 0, tall: tiles[7] ? Math.round(box(tiles[7]).height) : 0 };
    });
    must(m.heads === 7 && m.tiles >= 28 && m.tiles % 7 === 0, `${width}: the month draws its 7 heads and whole weeks (${m.tiles} days in ${m.rows} rows)`);
    must(m.offCount === 0, `${width}: every day stands exactly under its weekday head, as wide as its ${m.column}px column (${m.offCount ? m.off.join("; ") : "none off"})`);
    must(m.tall >= 84, `${width}: and a day is at least 84px tall, so its marks have room (${m.tall}px)`);
    must(errors.length === 0, `${width}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// ---- 80. A day chosen moves its panel alone, on a computer and on a phone (2.1).
// His word, 2026-12-17: "on the site can we optimize the switching between days on the calendar?", then "do the
// same for the phone calendar". Pictured as a page switch, every click dissolved the whole page into itself and
// settled 389 to 419ms later (build 112's export, 1440 wide), two days' words read through each other in the panel
// and both days marked while it moved. Now the month stands still, the chosen day is marked as the move begins, and
// the panel changes through in the fast duration; a month turned still moves the page
// (lib/calendar/__tests__/daySwitch.test.ts). Days of February 2027, so the day chosen is not today.
await section(80, async () => {
  console.log("\n80. A day chosen moves its panel alone, on a computer and on a phone");
  const watchMoves = () => {
    const vt = document.startViewTransition?.bind(document);
    window.__moves = [];
    if (vt) document.startViewTransition = (cb) => {
      const rec = { start: performance.now() };
      window.__moves.push(rec);
      const t = vt(cb);
      t.ready.then(() => {
        rec.ready = performance.now();
        rec.moving = [...new Set(document.getAnimations().map((a) => a.effect?.pseudoElement ?? "").filter(Boolean))];
        const grid = document.querySelector("[data-mock-why=\"the month grid's lines\"]");
        const marked = grid && grid.getBoundingClientRect().width > 0
          ? [...grid.querySelectorAll("a")].filter((a) => /outline-paper\/55/.test(a.className))
          : [...document.querySelectorAll('a[aria-current="true"]')].filter((a) => a.getBoundingClientRect().width > 0);
        rec.marked = [...new Set(marked.map((a) => a.getAttribute("href")?.match(/d=([\d-]+)/)?.[1]))];
      }, () => {});
      t.finished.then(() => { rec.finished = performance.now(); }, () => {});
      return t;
    };
  };
  const result = (page) => page.evaluate(async () => {
    await new Promise((r) => setTimeout(r, 1200));
    const m = window.__moves[0];
    return m ? { moving: m.moving ?? [], marked: m.marked ?? [], settled: m.finished ? Math.round(m.finished - m.start) : null, day: document.querySelector("#cal-day")?.textContent ?? "" } : null;
  });
  for (const [label, size] of [["computer", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844, phone: true }]]) {
    const { ctx, page, errors } = await open(size);
    await ctx.addInitScript(watchMoves);
    await go(page, "/calendar/?m=2027-02&d=2027-02-10&style=new");
    await page.waitForSelector("#cal-day", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    await page.evaluate(() => { window.__moves.length = 0; });
    const day = page.locator("a[href*='d=2027-02-12']").filter({ visible: true }).first();
    if (size.phone) await day.tap(); else await day.click();
    const r = await result(page);
    must(!!r, `${label}: a day chosen is moved, not cut`);
    must(r && r.moving.includes("::view-transition-new(in-page-grows-1)") && !r.moving.includes("::view-transition-old(root)") && !r.moving.includes("::view-transition-new(root)"), `${label}: the day's panel moves alone, the page does not dissolve (${(r?.moving ?? []).filter((x) => /root|grows/.test(x)).join(" ") || "nothing"})`);
    must(r && r.marked.length === 1 && r.marked[0] === "2027-02-12", `${label}: the chosen day alone is marked as the move begins (${(r?.marked ?? []).join(", ") || "none"})`);
    must(r && r.settled !== null && r.settled <= 350, `${label}: and it settles within 350ms (${r?.settled}ms)`);
    must(/12/.test(r?.day ?? ""), `${label}: the panel names the day chosen (${(r?.day ?? "").trim().slice(0, 40)})`);
    await page.evaluate(() => { window.__moves.length = 0; });
    const next = page.locator("a[href*='m=2027-03']").filter({ visible: true }).first();
    if (size.phone) await next.tap(); else await next.click();
    const m = await result(page);
    must(m && m.moving.includes("::view-transition-old(root)"), `${label}: a month turned still moves the page (${(m?.moving ?? []).filter((x) => /root/.test(x)).join(" ") || "nothing"})`);
    must(errors.length === 0, `${label}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// ---- 81. The bars step aside on every tab's long page in the apps (2.1, round 12, 20).
// His yes of 2026-12-20, "as recommended", and his ask: "Test 20 on every tab: tabs back at once, no jump under the
// finger, reduced motion still." On each tab, a finger's swipes down a long page send the tab bar and the top bar
// aside; the first swipe up brings them back at once, as do a tap at the top of the screen and the page's end; with
// the page still, their going and coming moves no word of it; with the reader's Motion off (the apps read no OS
// setting: lib/ui/motionPreference.ts) they never move. A tab that fits in about one screen keeps its bars
// (lib/ui/scrollAway.ts, LONG_PAGE_SCREENS): You, for a new reader.
// From build 118's notes (his 51 and 52, 2026-12-25): both bars move, never a cut, and what stands on the tab bar goes
// down with it and comes back with it (Theology's search, here).
await section(81, async () => {
  console.log("\n81. The bars step aside on every tab's long page in the apps");
  const TABS = [["Today", "/"], ["Bible", "/bible/"], ["Discover", "/discover/"], ["Prayers", "/prayers/"], ["You", "/account/"]];
  const state = (page) =>
    page.evaluate(() => {
      const tab = document.querySelector("[data-tab-bar]");
      return {
        screen: document.body.hasAttribute("data-bars-screen"),
        away: document.body.hasAttribute("data-bars-away"),
        tab: tab ? getComputedStyle(tab).visibility !== "hidden" && Number(getComputedStyle(tab).opacity) > 0.5 : null,
        y: Math.round(window.scrollY),
        room: document.documentElement.scrollHeight - window.innerHeight,
      };
    });
  // A finger's swipe: the hand on the glass, the page moved by it, the hand lifted.
  const swipe = async (page, dy) => {
    await page.dispatchEvent("body", "touchstart", {});
    await page.evaluate((d) => window.scrollBy(0, d), dy);
    await page.waitForTimeout(60);
    await page.dispatchEvent("body", "touchend", {});
  };
  // Both ways, frame by frame: how many places each bar is drawn at, and what stands on the tab bar. The tab bar goes
  // down whole since his N22, so its place is counted; it used to fade where it stood.
  const film = (page) =>
    page.evaluate(async () => {
      const was = document.body.getAttribute("data-bars-away");
      const tab = document.querySelector("[data-tab-bar]");
      const top = document.querySelector(":is([data-tab-topbar].tab-topbar, [data-mobile-topbar]:not([data-plates]), [data-back-bar])");
      const on = [...document.querySelectorAll(":is(.now-playing-lift, .chant-dock, .shop-composer, .theology-search-pill, .on-tab-bar)")].filter((e) => e.getClientRects().length);
      const run = async (go) => {
        const seen = { tab: new Set(), top: new Set(), on: on.map(() => new Set()) };
        go();
        const end = performance.now() + 600;
        while (performance.now() < end) {
          await new Promise((r) => requestAnimationFrame(r));
          seen.tab.add(Math.round(new DOMMatrix(getComputedStyle(tab).transform).m42));
          if (top) seen.top.add(getComputedStyle(top).clipPath);
          on.forEach((e, i) => seen.on[i].add(getComputedStyle(e).translate));
        }
        return { tab: seen.tab.size, top: seen.top.size, on: seen.on.map((s) => s.size), at: on.map((e) => getComputedStyle(e).translate) };
      };
      const back = await run(() => document.body.removeAttribute("data-bars-away"));
      const away = await run(() => document.body.setAttribute("data-bars-away", was ?? "all"));
      return { was, back, away };
    });
  for (const still of [false, true]) {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: still ? { "purify.motion": "off" } : {} });
    const label = still ? "Motion off" : "Motion on";
    for (const [name, to] of TABS) {
      await go(page, to);
      await page.waitForSelector("[data-tab-bar]", { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const start = await state(page);
      if (start.room < 844) {
        must(!start.away && start.tab !== false, `${label}, ${name}: it fits in about one screen (${start.room}px more), so its bars stay`);
        continue;
      }
      for (let i = 0; i < 5; i++) await swipe(page, 140);
      await page.waitForTimeout(700);
      const down = await state(page);
      if (still) {
        must(!down.away && down.tab !== false, `${label}, ${name}: down ${down.y}px, the bars stay still`);
        continue;
      }
      must(start.screen && down.away && down.tab === false, `${label}, ${name}: down ${down.y}px, the bars have stepped aside`);
      const moved = await page.evaluate(async () => {
        const el = document.elementFromPoint(195, 520);
        const at = () => Math.round(el.getBoundingClientRect().top * 10) / 10;
        const away = at();
        // "all", or "foot" on a page whose own row is pinned under the top bar (lib/ui/scrollAway.ts).
        const was = document.body.getAttribute("data-bars-away");
        document.body.removeAttribute("data-bars-away");
        await new Promise((r) => setTimeout(r, 400));
        const back = at();
        document.body.setAttribute("data-bars-away", was ?? "all");
        await new Promise((r) => setTimeout(r, 400));
        return { away, back, again: at() };
      });
      must(moved.away === moved.back && moved.back === moved.again, `${label}, ${name}: nothing under the finger moves as they go and come (${moved.away}, ${moved.back}, ${moved.again})`);
      const f = await film(page);
      must(f.back.tab > 3 && f.away.tab > 3 && (f.was !== "all" || (f.back.top > 3 && f.away.top > 3)), `${label}, ${name}: they move, never a cut (${f.was}: the tab bar in ${f.away.tab} places going and ${f.back.tab} coming, the top bar in ${f.away.top} and ${f.back.top})`);
      await swipe(page, -40);
      await page.waitForTimeout(80);
      must(!(await state(page)).away, `${label}, ${name}: the first swipe up brings them back at once`);
      for (let i = 0; i < 3; i++) await swipe(page, 140);
      await page.waitForTimeout(500);
      if ((await state(page)).away) {
        await page.touchscreen.tap(195, 30);
        await page.waitForTimeout(500);
        must(!(await state(page)).away, `${label}, ${name}: a tap at the top of the screen brings them back`);
      }
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(600);
      must(!(await state(page)).away, `${label}, ${name}: at the page's end they are back`);
    }
    if (!still) {
      await go(page, "/theology/");
      await page.waitForSelector(".theology-search-pill", { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(1200);
      for (let i = 0; i < 5; i++) await swipe(page, 140);
      await page.waitForTimeout(700);
      const f = await film(page);
      const down = parseFloat((f.away.at[0] ?? "").split(" ")[1] ?? "0");
      must(f.away.at.length > 0 && down > 30 && ["none", "0px"].includes(f.back.at[0]) && f.away.on.every((n) => n > 3) && f.back.on.every((n) => n > 3), `${label}, Theology: its search goes down to the foot with the tab bar and comes back with it (${f.away.at[0] ?? "nothing stands there"}, then ${f.back.at[0] ?? "nothing"}; ${f.away.on[0] ?? 0} places going, ${f.back.on[0] ?? 0} coming)`);
    }
    must(errors.length === 0, `${label}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// ---- 82. How you feel: a feeling's picture travels into its page and back (2.1, his yes of 2026-12-20).
// The reading room's How you feel row: a feeling's card carries its icon into the head of the feeling's page, its
// name and fade pictured over it while it does, and Back carries the head into the card it came from
// (lib/ui/routeMotion.ts, data-carry and data-carry-over; components/reading/FeelingsRow.tsx). Every page switch
// is a transition (his word, 2026-11-10); with the reader's Motion off nothing moves.
await section(82, async () => {
  console.log("\n82. How you feel: a feeling's picture travels into its page and back");
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const watch = () => {
    const vt = document.startViewTransition?.bind(document);
    window.__moves = [];
    if (vt) document.startViewTransition = (cb) => {
      const rec = { moving: [] };
      window.__moves.push(rec);
      const t = vt(cb);
      t.ready.then(() => { rec.moving = [...new Set(document.getAnimations().map((a) => a.effect?.pseudoElement ?? "").filter(Boolean))]; }, () => {});
      return t;
    };
  };
  const moves = (page) => page.evaluate(() => (window.__moves ?? []).flatMap((m) => m.moving));
  for (const still of [false, true]) {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true, set: still ? { "purify.motion": "off" } : {} });
    const label = still ? "Motion off" : "Motion on";
    await go(page, "/reading/");
    const door = page.locator("a[href*='/reading/collections/grief']").filter({ has: page.locator("[data-carry]") }).first();
    await door.waitFor({ timeout: 20000 }).catch(() => {});
    if (!(await door.count())) {
      must(false, `${label}: the reading room has a How you feel card for Grief with its picture`);
      await ctx.close();
      continue;
    }
    await door.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await page.evaluate(watch);
    await door.tap();
    await page.waitForURL(/\/reading\/collections\/grief/, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const into = await moves(page);
    const landed = await page.evaluate(() => !!document.querySelector("[data-carry-into]") && !!document.querySelector("h1")?.textContent?.trim());
    if (still) must(into.length === 0, `${label}: Grief opens with nothing moving (${into.join(" ") || "nothing"})`);
    else must(into.includes("::view-transition-group(carried)"), `${label}: the card's picture travels into the head of Grief's page (${into.filter((x) => /carried|root/.test(x)).join(" ") || "nothing"})`);
    must(landed, `${label}: Grief's page stands with its picture at its head and its name`);
    // The app's own Back, in the bar: the browser's own steps through history are its to picture, and the app
    // pictures none of them (lib/ui/routeMotion.ts, noteBrowserStep).
    await page.evaluate(watch);
    await page.locator(`[data-mobile-topbar] [aria-label="${en["nav.back"]}"]`).filter({ visible: true }).first().tap();
    await page.waitForURL((u) => u.pathname.replace(/\/$/, "") === "/reading", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const back = await moves(page);
    if (still) must(back.length === 0, `${label}: Back returns with nothing moving (${back.join(" ") || "nothing"})`);
    else must(back.includes("::view-transition-group(carried)"), `${label}: Back in the bar carries the head into the card it came from (${back.filter((x) => /carried|root/.test(x)).join(" ") || "nothing"})`);
    must(new URL(page.url()).pathname.replace(/\/$/, "") === "/reading", `${label}: Back is the reading room again (${new URL(page.url()).pathname})`);
    must(errors.length === 0, `${label}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

/**
 * 83. A page arrives whole, and the tap is answered at once (2.1, his word of 2026-12-24: "the app feels clunky in
 * regards to things loading in and pages opening up"; docs/plans/v2.1/smooth.md). On build 116 the words of Prayers
 * came in a second after their page, a saint's icon took 900 ms, and the tab being left stayed lit until the next
 * page was drawn. So: on the first frame of a page a reader has asked for, nothing in its sight is still coming in;
 * the tapped tab is lit, and the tapped card held, before the page is there; and two costs that came with every
 * switch stay away, the page's colour scheme taken out of the head and written back, and its code put in twice; and
 * the computer's half of a page, which no app shows, is not drawn (276 of the 518 elements of Prayers were that).
 */
await section(83, async () => {
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  const TAB = (h) => `[data-tab-bar] a[href="${h}"]`;
  const IN = (h) => `[data-route-content] a[href="${h}"]`;
  await go(page, "/");
  await page.waitForSelector("[data-tab-bar]", { timeout: 20000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => (window.__scheme = document.querySelector('meta[name="color-scheme"]')));
  const WAY = [
    ["Discover", TAB("/discover/"), "/discover/"],
    ["Saints", IN("/saints/"), "/saints/"],
    ["a saint's page", '[data-saint-row] >> nth=0', null],
    ["Prayers", TAB("/prayers/"), "/prayers/"],
    ["You", TAB("/account/"), "/account/"],
    ["the Bible", '[data-tab-bar] a[href^="/bible/"]', null],
    ["Today", TAB("/"), "/"],
  ];
  for (const [name, sel, to] of WAY) {
    const link = page.locator(sel).filter({ visible: true }).first();
    await link.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const href = to ?? (await link.getAttribute("href"));
    const tab = sel.startsWith("[data-tab-bar]");
    await page.evaluate(() => {
      const from = location.pathname;
      const got = { lit: null, held: false, coming: null };
      window.__whole = got;
      const frame = () => {
        if (location.pathname === from) {
          got.lit = document.querySelector('[data-tab-link="lit"]')?.getAttribute("href") ?? got.lit;
          got.held ||= !!document.querySelector("a[data-going]");
          requestAnimationFrame(frame);
          return;
        }
        got.coming = document.getAnimations().filter((a) => {
          const el = a.effect?.target;
          const t = a.effect?.getComputedTiming();
          if (!(a instanceof CSSAnimation) || !el || t.iterations === Infinity || t.endTime < 60 || a.effect.pseudoElement?.startsWith("::view")) return false;
          // What goes with the scroll stands still until a finger moves the page (Discover's great picture): it is not coming in.
          if (a.timeline !== document.timeline) return false;
          if (!el.closest("[data-route-content]")) return false;
          const box = el.getBoundingClientRect();
          return box.width > 0 && box.top < innerHeight && box.bottom > 0;
        }).map((a) => a.animationName);
      };
      requestAnimationFrame(frame);
    });
    await link.tap();
    await page.waitForFunction(() => window.__whole.coming !== null, null, { timeout: 20000 }).catch(() => {});
    const got = await page.evaluate(() => window.__whole);
    await page.waitForTimeout(1200);
    must(got.coming?.length === 0, `${name} arrives whole: nothing in sight is still coming in (${got.coming?.join(" ") || (got.coming ? "nothing" : "it never came")})`);
    if (tab) must(got.lit === href, `${name}: its tab is lit before its page is there (${got.lit})`);
    else must(got.held, `${name}: the card tapped is held until its page is there`);
    const cost = await page.evaluate(() => {
      const srcs = [...document.querySelectorAll("script[src]")].map((s) => s.getAttribute("src"));
      // What the apps never show at any width, counted with all it holds.
      const never = [...document.querySelectorAll("[data-route-content] .native-md-hidden")].reduce((n, e) => n + 1 + e.querySelectorAll("*").length, 0);
      return { scheme: !!window.__scheme?.isConnected, twice: srcs.filter((s, i) => srcs.indexOf(s) !== i), held: !!document.querySelector("a[data-going]"), never };
    });
    must(cost.scheme, `${name}: the colour scheme in the head was not taken out`);
    must(cost.twice.length === 0, `${name}: none of its code was put in twice (${cost.twice.length})`);
    must(!cost.held, `${name}: no link is left held`);
    must(cost.never <= 12, `${name}: the computer's half of the page is not drawn (${cost.never} elements no app shows)`);
  }
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

/*
 * 84. The top bar names its page in one face, on every page (2.1, "one top bar on every page", his yes of 2026-12-26).
 * Where the name is the page's own h1 it was in Lora at 700, by the sitewide heading rule, and in DM Sans at 600 where
 * it is the bar's copy of a heading further down. Read as the browser drew it; the name need not be in sight yet.
 * Saints and Chants wear the older back bar, which names nothing (data-back-bar): their name stands on the page.
 */
await section(84, async () => {
  console.log("\n84. The top bar names its page in one face");
  const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
  const faces = {};
  for (const to of ["/", "/discover/", "/prayers/", "/prayers/prayer-rope/", "/settings/", "/settings/space/", "/calendar/", "/reading/", "/whats-new/", "/history/", "/theology/"]) {
    await go(page, to);
    const name = page.locator("[data-mobile-topbar] :is(h1, [data-topbar-title]), [data-tab-topbar] h1").first();
    await name.waitFor({ state: "attached", timeout: 20000 }).catch(() => {});
    const drawn = await name.evaluate((e) => { const c = getComputedStyle(e); return `${c.fontFamily === getComputedStyle(document.body).fontFamily ? "the app's sans" : c.fontFamily.split(",")[0]} at ${c.fontWeight}`; }).catch(() => "no name");
    (faces[drawn] ??= []).push(to);
  }
  must(Object.keys(faces).length === 1 && Boolean(faces["the app's sans at 600"]), `every page's name is in the app's sans at 600 (${JSON.stringify(faces)})`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

/*
 * 85. The windows a tap opens, by touch in the app (2.1, reader-errors: since the mend of December 26 their code is
 * fetched by the tap, components/ui/openedByTap.tsx, and it had been walked on the website alone). Each opens; and where
 * its code never comes the page is loaded again once, then stands, and one line says so, clear of the tab bar and of the
 * player at the foot. The words chosen in a homily, which a touch of the walk's cannot hold, are walked on the website.
 */
await section(85, async () => {
  console.log("\n85. The windows a tap opens, and the line when one does not come");
  const en = JSON.parse(fs.readFileSync("lib/i18n/messages/en.json", "utf8"));
  const picture = (page) => page.locator('[role="dialog"] canvas, [role="dialog"] [role="tablist"]').first();
  const sheet = (page) => page.locator('[role="dialog"]').last();
  const heldVerse = async (page) => {
    const verse = page.locator("#v3");
    await verse.scrollIntoViewIfNeeded();
    const b = await verse.boundingBox();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x + b.width / 2, y: b.y + 16 }] });
    await page.waitForTimeout(750);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(600);
    await page.getByRole("menuitem", { name: en["bible.strip.image"] }).tap();
  };
  const post = {
    id: "46464646-4646-4646-8646-464646464646", kind: "scripture", title: null, body: null, quote_text: "In the beginning was the Word.", quote_source: "John 1:1", quote_href: "/bible/john/1#v1",
    author_name: "Ben", author_handle: "ben", author_avatar: null, author_verified: false, author_mark: null, author_decoration: null, author_name_color: null, author_clergy: null, like_count: 0, dislike_count: 0, reply_count: 0,
    pinned_at: null, category: null, chapter_ref: null, feast_slug: null, amen_count: 0, praying_count: 0, glory_count: 0, clergy_reply_count: 0, edited_at: null, created_at: new Date(Date.now() - 3 * 3600_000).toISOString(),
  };
  const WINDOWS = [
    { name: "Today's verse", at: "/", tap: (page) => page.locator("[data-route-content]").getByRole("button", { name: en["common.share"], exact: true }).first().tap() },
    { name: "a verse of the Bible", at: "/bible/john/1/", tap: heldVerse },
    { name: "a council's words", at: "/councils/first-nicaea/", tap: (page) => page.locator("[data-council-share]").tap() },
    {
      name: "a passage in Theology",
      at: "/theology/essence-energies/read/",
      tap: async (page) => {
        const part = await page.evaluate(() => Number(document.querySelector("[data-quote-share]").closest("[data-part]").getAttribute("data-part")));
        if (part > 1 && (await page.locator("[data-quote-share]:visible").count()) === 0) await page.locator("[data-part-segments] :is(a, button)").nth(part - 1).tap();
        await page.locator("[data-quote-share]:visible").first().tap();
      },
    },
    // Where a build has the invitation's own page (N28), the card opens that: section 94.
    ...(builtAsNotFound("/parishes/invite/") ? [{ name: "the invitation on Parishes", at: "/parishes/", tap: (page) => page.locator("[data-invite-friend]").first().tap() }] : []),
    { name: "a line shared in Community", at: "/community/", tap: (page) => page.getByRole("button", { name: en["today.verse.shareAsPicture"] }).first().tap() },
    { name: "the atlas of the councils", at: "/councils/", tap: (page) => page.locator(".atlas-door").first().tap(), opened: (page) => sheet(page).locator("svg, img, canvas").first() },
  ];
  const wall = (page) => page.evaluate(() => /We hit a wall|client-side exception|This page couldn.t load/i.test(document.body.innerText));
  const answers = (page) => page.route("**/api/community/posts**", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify({ posts: [post] }) }));
  const parts = [];
  // The one whose code is then taken away: the invitation's, and where that is a page of its own a council's.
  const LOST = builtAsNotFound("/parishes/invite/") ? { at: "/parishes/", by: "[data-invite-friend]", name: "the invitation" } : { at: "/councils/first-nicaea/", by: "[data-council-share]", name: "a council's picture" };
  for (const { name, at, tap, opened = picture } of WINDOWS) {
    const { ctx, page, asked, errors } = await open({ width: 390, height: 844, phone: true });
    page.setDefaultTimeout(12000);
    try {
      await answers(page);
      await go(page, at);
      await page.waitForTimeout(1200);
      const before = asked.length;
      await tap(page);
      await opened(page).waitFor({ state: "visible", timeout: 10000 });
      must(!(await wall(page)) && errors.length === 0, `${name} opens at a tap${errors.length ? `: ${errors[0]}` : ""}`);
      if (at === LOST.at) parts.push(...asked.slice(before).filter((p) => p.startsWith("/_next/static/chunks/") && p.endsWith(".js")));
    } catch (e) {
      must(false, `${name}: ${firstLine(e)}`);
    }
    await ctx.close();
  }

  // The same window with its own code gone for good: the app loads the page again once, since that may bring it and takes
  // nothing, and at the next tap the page stands and one line says so.
  must(parts.length > 0, `the code of ${LOST.name} is fetched by its tap (${parts.length} files)`);
  const { ctx, page } = await open({ width: 390, height: 844, phone: true });
  await page.route((url) => parts.includes(url.pathname), (r) => r.abort());
  await go(page, LOST.at);
  await page.waitForTimeout(1200);
  // A sheet opened or closed changes the address without a load, so what is counted is the page asked for.
  let loads = 0;
  page.on("domcontentloaded", () => loads++);
  const invite = page.locator(LOST.by).first();
  await invite.tap();
  for (let i = 0; i < 40 && loads === 0; i++) await page.waitForTimeout(250);
  await page.waitForLoadState("load");
  await page.waitForTimeout(1500);
  const again = loads;
  await invite.tap();
  await page.locator("[data-undo-bar]").waitFor({ state: "visible", timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(500);
  must(again === 1 && loads === 1 && !(await wall(page)) && (await invite.isVisible()), `its code gone for good: the page is loaded again once, and stands (${again}, then ${loads} loads)`);
  const bare = await page.evaluate(() => {
    const bar = document.querySelector("[data-undo-bar]");
    const tabs = document.querySelector("[data-tab-bar] > div")?.getBoundingClientRect();
    const b = bar?.getBoundingClientRect();
    const front = b ? document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) : null;
    return { says: bar?.textContent ?? null, foot: b ? Math.round(b.bottom) : null, tabs: tabs ? Math.round(tabs.top) : null, front: Boolean(front && bar.contains(front)) };
  });
  must(bare.says === en["bible.wordStudyFailed"] && bare.front && Boolean(bare.tabs) && bare.foot <= bare.tabs, `then a line says so, above the tab bar (${JSON.stringify(bare)})`);
  await page.screenshot({ path: path.join(SHOTS, "did-not-load-390.png") });
  await ctx.close();

  const heard = await open({ width: 390, height: 844, phone: true });
  const bell = fs.readFileSync(path.join(OUT, "audio/ambience/bell.mp3"));
  await heard.ctx.route("https://audio.purifyapp.net/**/*.mp3", (r) => r.fulfill({ status: 200, contentType: "audio/mpeg", headers: { "accept-ranges": "bytes", "access-control-allow-origin": "*" }, body: bell }));
  await go(heard.page, "/bible/john/10/");
  await heard.page.waitForTimeout(1500);
  await heard.page.locator("[data-reader-pill] button", { hasText: "Listen" }).first().tap();
  await heard.page.waitForTimeout(1500);
  await heard.page.locator('[data-tab-bar] a[href^="/discover"]').tap();
  await heard.page.locator("[data-mini-player]").waitFor({ state: "visible", timeout: 12000 }).catch(() => {});
  await heard.page.evaluate(() => window.dispatchEvent(new Event("purify:did-not-load")));
  await heard.page.locator("[data-undo-bar]").waitFor({ state: "visible", timeout: 5000 }).catch(() => {});
  await heard.page.waitForTimeout(500);
  const over = await heard.page.evaluate(() => {
    const bar = document.querySelector("[data-undo-bar]")?.getBoundingClientRect();
    const mini = document.querySelector("[data-mini-player]")?.getBoundingClientRect();
    return bar && mini ? { line: [Math.round(bar.top), Math.round(bar.bottom)], player: [Math.round(mini.top), Math.round(mini.bottom)] } : null;
  });
  must(Boolean(over) && over.line[1] <= over.player[0], `with a chapter playing the line stands above its player (${JSON.stringify(over)})`);
  await heard.page.screenshot({ path: path.join(SHOTS, "did-not-load-player-390.png") });

  // And the journal's Write, which rides on the player too (December 26: it lay 3px over its edge).
  await heard.page.locator('[data-tab-bar] a[href^="/account"]').tap();
  await heard.page.locator('[data-route-content] a[href^="/journal"]:visible').first().tap();
  const write = heard.page.locator(".over-player button:visible").first();
  await write.waitFor({ state: "visible", timeout: 12000 }).catch(() => {});
  await heard.page.waitForTimeout(900);
  const rides = await heard.page.evaluate(() => {
    const button = [...document.querySelectorAll(".over-player button")].find((e) => e.getClientRects().length)?.getBoundingClientRect();
    const mini = document.querySelector("[data-mini-player]")?.getBoundingClientRect();
    return button && mini ? { write: [Math.round(button.top), Math.round(button.bottom)], player: [Math.round(mini.top), Math.round(mini.bottom)] } : null;
  });
  must(Boolean(rides) && rides.write[1] <= rides.player[0], `and so does the journal's Write (${JSON.stringify(rides)})`);
  await heard.page.screenshot({ path: path.join(SHOTS, "write-player-390.png") });
  await heard.ctx.close();
});

/*
 * 86. A new reader's very first screen, with the phone's own bars (2.1's last checker, December 27: "Begin", its only
 * button, stood under the home line on every phone, was cut by the screen's edge on an iPhone 15 and gone altogether in
 * the languages of long words). Whole, and as far above the bar's room as on every later step, in all 21 languages; and
 * the picture over it from side to side, never ending at an edge inside the screen.
 */
await section(86, async () => {
  console.log("\n86. Begin, on the first screen, clear of the phone's own bars");
  const PHONES = [[360, 720, 32, 24], [360, 720, 32, 48], [360, 800, 32, 24], [375, 667, 20, 0], [375, 812, 50, 34], [390, 844, 47, 34], [393, 852, 59, 34], [430, 932, 59, 34], [768, 1024, 24, 20], [820, 1180, 24, 20], [1024, 768, 24, 20], [1366, 1024, 24, 20]];
  const langs = fs.readdirSync("lib/i18n/messages").map((f) => f.replace(".json", ""));
  const wrong = [];
  let looked = 0;
  const walk = async (lang) => {
    const mark = JSON.stringify({ at: "today", from: "welcome", route: "new", seen: [] });
    const { ctx, page } = await open({ width: 390, height: 844, phone: true, set: { "purify:onboarded": "", "CapacitorStorage.purify_locale": lang, "purify:onboarding.first": mark } });
    try {
      const cdp = await ctx.newCDPSession(page);
      await go(page, "/");
      await page.locator('[data-first-steps="today"] .fs-day button').waitFor({ state: "visible", timeout: 25000 });
      await page.waitForTimeout(1200);
      for (const [width, height, top, bottom] of PHONES) {
        await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, topMax: top, bottom, bottomMax: bottom, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(150);
        const at = await page.evaluate(() => {
          const steps = document.querySelector("[data-first-steps]");
          const art = steps.querySelector(".mist-hero-art").getBoundingClientRect();
          const img = steps.querySelector(".mist-hero-art img");
          const words = document.createRange();
          words.selectNodeContents(steps.querySelector("h1"));
          const said = words.getBoundingClientRect();
          // The church stands 4500 of the wide cut's 7600 pixels in, and is some 360 of them wide on each side of its cross.
          const middle = art.left + (art.width * 4500) / 7600;
          const half = (art.width * 360) / 7600;
          const beside = innerWidth < 1024 ? 1 : document.documentElement.dir === "rtl" ? said.left - middle - half : middle - half - said.right;
          const mark = steps.querySelector(".fs-top svg").getBoundingClientRect();
          return { foot: innerHeight - steps.querySelector(".fs-day button").getBoundingClientRect().bottom, scrolls: steps.scrollHeight - steps.clientHeight, edge: Math.min(-art.left, art.right - innerWidth), shape: art.width / art.height / (img.naturalWidth / img.naturalHeight), beside, mark: document.documentElement.dir === "rtl" ? mark.right - said.right : said.left - mark.left };
        });
        looked += 1;
        const clear = at.foot - bottom;
        if (clear < 20 || at.scrolls > 0) wrong.push(`${lang}, ${width}x${height}, bars ${top} and ${bottom}: Begin ${clear.toFixed(1)} above the bar's room${at.scrolls > 0 ? `, and the screen scrolls ${at.scrolls}` : ""}`);
        if (at.edge < 0) wrong.push(`${lang}, ${width}x${height}: the picture ends ${(-at.edge).toFixed(1)} inside the screen`);
        // Until December 27 the apps had the phone's cut alone, and a tablet drew it 2.2 times too wide.
        if (Math.abs(at.shape - 1) > 0.01) wrong.push(`${lang}, ${width}x${height}: the church is drawn ${at.shape.toFixed(2)} times as wide as it is`);
        if (at.beside < 0) wrong.push(`${lang}, ${width}x${height}: the title runs ${(-at.beside).toFixed(1)} into the church`);
        if (Math.abs(at.mark) > 24) wrong.push(`${lang}, ${width}x${height}: Purify's mark stands ${at.mark.toFixed(1)} from the title's own edge`);
        if (lang === "el") await page.screenshot({ path: path.join(SHOTS, `begin-${lang}-${width}x${height}-${bottom}.png`) });
      }
    } catch (e) {
      wrong.push(`${lang}: the first screen did not come (${firstLine(e)})`);
    }
    await ctx.close();
  };
  const left = [...langs];
  await Promise.all([1, 2, 3].map(async () => { while (left.length) await walk(left.shift()); }));
  for (const says of wrong) console.log(`        ${says}`);
  must(looked === langs.length * PHONES.length && wrong.length === 0, `it is whole and clear of the bars, ${looked} times over: ${langs.length} languages on ${PHONES.length} screens`);

  // And every step after it, walked as a reader walks them: the button at a step's foot is whole, clear of the bar, and
  // nothing has to be scrolled to reach it. "Where are you coming from?" is asked again with its answer picked, when its
  // line and Continue come: on the least phone Continue stood under the home line until December 27.
  const STEPS = ["today", "prayer", "account", "background", "background, answered", "church", "church, answered", "intent, answered", "week"];
  const PHONE = { size: { width: 393, height: 852 }, screens: [[393, 852, 59, 34], [375, 812, 50, 34], [360, 800, 32, 24], [360, 720, 32, 24]], langs: ["en", "el", "ka", "ar"] };
  const TABLET = { size: { width: 834, height: 1194 }, screens: [[768, 1024, 24, 20], [834, 1194, 24, 20], [800, 1280, 24, 20], [1024, 768, 24, 20], [1194, 834, 24, 20], [1366, 1024, 24, 20], [1280, 800, 24, 20]], langs: ["en", "de", "ka", "ar"] };
  const low = [];
  const seen = new Set();
  const along = async ({ size, screens }, lang) => {
    const mark = JSON.stringify({ at: "today", from: "welcome", route: "new", seen: [] });
    const { ctx, page } = await open({ ...size, phone: true, set: { "purify:onboarded": "", "CapacitorStorage.purify_locale": lang, "purify:onboarding.first": mark } });
    let step = "today";
    try {
      const cdp = await ctx.newCDPSession(page);
      const on = (name) => page.locator(`[data-first-steps="${name}"]`);
      const foot = () => page.locator("[data-first-steps] [data-first-screen] button.ui-full:visible").last();
      const look = async (name) => {
        step = name;
        await on(name.split(",")[0]).waitFor({ state: "visible", timeout: 25000 });
        await page.waitForTimeout(1300);
        for (const [width, height, top, bottom] of screens) {
          await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, topMax: top, bottom, bottomMax: bottom, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
          await page.setViewportSize({ width, height });
          await page.waitForTimeout(150);
          const at = await page.evaluate(() => {
            const steps = document.querySelector("[data-first-steps]");
            const button = [...steps.querySelectorAll("[data-first-screen] button")].filter((b) => !b.closest(".fs-top, .fs-list, .fs-all li") && b.getClientRects().length).sort((a, b) => a.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom).at(-1);
            return { says: button?.innerText.trim() ?? "", foot: button ? innerHeight - button.getBoundingClientRect().bottom : -1, scrolls: steps.scrollHeight - steps.clientHeight };
          });
          seen.add(`${lang} ${name} ${width}x${height}`);
          const clear = at.foot - bottom;
          // The eleven of "What are you looking for?" scroll by design, behind a button that stays.
          if (name.startsWith("intent")) at.scrolls = 0;
          if (clear < 16 || at.scrolls > 0) low.push(`${lang}, ${name}, ${width}x${height}: "${at.says}" ${clear.toFixed(1)} above the bar's room${at.scrolls > 0 ? `, and the screen scrolls ${at.scrolls}` : ""}`);
          if (lang === "ka" && (height === 720 || height === 768)) await page.screenshot({ path: path.join(SHOTS, `first-step-${name.replace(", ", "-")}-${lang}-${height}.png`) });
        }
      };
      await go(page, "/");
      await look("today");
      await foot().tap();
      await look("prayer");
      await foot().tap();
      await look("account");
      await page.locator("[data-first-steps] [data-first-screen] button:visible").last().tap();
      await look("background");
      await page.locator("[data-first-steps] .ob-pill").first().tap();
      await look("background, answered");
      await foot().tap();
      await look("church");
      await page.locator("[data-first-steps] .fs-list button").nth(1).tap();
      await look("church, answered");
      await foot().tap();
      await on("intent").waitFor({ state: "visible", timeout: 15000 });
      await page.locator("[data-first-steps] .fs-all li > button").first().tap();
      await look("intent, answered");
      await foot().tap();
      await look("week");
    } catch (e) {
      low.push(`${lang}: the walk stopped at "${step}" (${firstLine(e)})`);
    }
    await ctx.close();
  };
  for (const kind of [PHONE, TABLET]) await Promise.all(kind.langs.map((lang) => along(kind, lang)));
  for (const says of low) console.log(`        ${says}`);
  must(seen.size === 4 * STEPS.length * (PHONE.screens.length + TABLET.screens.length) && low.length === 0, `and so is the button of every step after it, ${seen.size} times over: ${STEPS.length} steps, 4 languages, ${PHONE.screens.length} phones and ${TABLET.screens.length} tablets`);
});

/*
 * 87. Today on a tablet has one edge (2.1's last checker, December 27: the first screen's words began at the screen's edge,
 * and the bar's "Today" and every card at the page's column). Asked of the first line, Begin, the day's saint, the bar's
 * title and the card under them; and nothing of the day's row passes the column's other end.
 */
await section(87, async () => {
  console.log("\n87. Today's first screen and the rest of the page begin at one line on a tablet");
  for (const lang of ["en", "ka", "ar"]) {
    const { ctx, page, errors } = await open({ width: 834, height: 1194, phone: true, set: { "CapacitorStorage.purify_locale": lang } });
    await go(page, "/");
    await page.locator(".tf-saint:visible, .tf-readings:visible").first().waitFor({ state: "visible", timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const off = [];
    for (const [width, height] of [[768, 1024], [820, 1180], [1024, 768], [1194, 834], [1366, 1024]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(250);
      const at = await page.evaluate(() => {
        const rtl = document.documentElement.dir === "rtl";
        const seen = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden");
        const words = (e) => {
          const range = document.createRange();
          range.selectNodeContents(e);
          return range.getBoundingClientRect();
        };
        const start = (b) => (rtl ? innerWidth - b.right : b.left);
        const bar = seen("h1")[0];
        const column = document.querySelector(".tf ~ .cascade");
        const inside = column ? start(column.getBoundingClientRect()) + parseFloat(getComputedStyle(column).paddingInlineStart) : NaN;
        const row = seen(".tf-day *:not(img)").map((e) => e.getBoundingClientRect());
        return {
          at: { column: inside, bar: bar ? start(words(bar)) : NaN, line: start(words(seen(".tf-line")[0])), begin: start(seen(".tf-begin")[0].getBoundingClientRect()), day: Math.min(...row.map(start)) },
          past: Math.max(...row.map((b) => (rtl ? b.width && innerWidth - b.left : b.right))) - (innerWidth - inside),
        };
      });
      const lines = Object.values(at.at);
      if (!(Math.max(...lines) - Math.min(...lines) <= 3)) off.push(`${width}: ${JSON.stringify(at.at, (k, v) => (typeof v === "number" ? Math.round(v) : v))}`);
      if (at.past > 3) off.push(`${width}: the day's row passes the column by ${Math.round(at.past)}`);
    }
    must(off.length === 0, `${lang}: one line at five sizes${off.length ? ": " + off.join("; ") : ""}`);
    must(errors.length === 0, `${lang}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

/*
 * 88. A sheet pulled up and down (Edgar, December 28, 2026, of the bell's, on build 121: "pulling this up and down is
 * buggy"). On his own phone's measure, under a real finger: how much of the page one move restyles (404 elements in 121,
 * 16 mended; the count is the same on every machine, where a time is not), whether the sheet jumps when it is caught while
 * it moves (56 and 61 px in 121), and whether the page shows under it when it is pulled past its top.
 */
await section(88, async () => {
  console.log("\n88. A sheet pulled by the finger: nothing else is restyled, it does not jump, and it stands on its own ground");
  const styles = fs.readdirSync(path.join(OUT, "_next/static"), { recursive: true }).filter((f) => String(f).endsWith(".css"));
  const dear = styles.flatMap((f) => dearSelectors(fs.readFileSync(path.join(OUT, "_next/static", String(f)), "utf8")));
  must(styles.length > 0 && dear.length === 0, `no selector of the ${styles.length} built stylesheets makes a small change restyle the page${dear.length ? ": " + dear.map((d) => `${d.selector} (${d.why})`).join("; ") : ""}`);

  const { ctx, page, errors } = await open({ width: 407, height: 904, phone: true });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 40, topMax: 40, bottom: 20, bottomMax: 20 } });
  await go(page, "/");
  await page.waitForTimeout(1500);
  if (!(await tap(page.locator('[data-tour="bell"]:visible').first()))) return;
  await page.waitForTimeout(900);
  const finger = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y === null ? [] : [{ x: 200, y, id: 1 }] });
  const slide = async (from, to, ms) => {
    const n = Math.max(1, Math.round(ms / 16));
    for (let i = 1; i <= n; i++) {
      await finger("touchMove", from + ((to - from) * i) / n);
      await page.waitForTimeout(16);
    }
  };
  // Where the sheet's edge is drawn as a finger lands on it, before the app has heard of it and right after.
  await page.evaluate(() => {
    const panel = [...document.querySelectorAll('[role="dialog"] .will-change-transform')].at(-1);
    const top = () => panel.getBoundingClientRect().top;
    window.__sheet = { top, caught: [] };
    let before = 0;
    window.addEventListener("pointerdown", () => (before = top()), { capture: true });
    window.addEventListener("pointerdown", () => window.__sheet.caught.push(Math.round((top() - before) * 10) / 10));
  });
  const top = () => page.evaluate(() => window.__sheet.top());
  const half = await top();

  const events = [];
  cdp.on("Tracing.dataCollected", (e) => events.push(...e.value));
  const traced = new Promise((done) => cdp.once("Tracing.tracingComplete", done));
  await cdp.send("Tracing.start", { traceConfig: { includedCategories: ["devtools.timeline"] }, transferMode: "ReportEvents" });
  await finger("touchStart", half + 20);
  await slide(half + 20, half - 160, 400);
  await slide(half - 160, half + 60, 400);
  await slide(half + 60, half + 20, 100);
  await finger("touchEnd", null);
  await page.waitForTimeout(500);
  await cdp.send("Tracing.end");
  await traced;
  const counts = events.filter((e) => e.name === "UpdateLayoutTree" && e.ph === "X").map((e) => e.args?.elementCount ?? 0).sort((a, b) => a - b);
  const middle = counts[counts.length >> 1];
  must(counts.length > 20 && middle <= 60, `a move of the finger restyles ${middle} elements of the page's ${await page.evaluate(() => document.querySelectorAll("*").length)} (the middle of ${counts.length} moves; 60 at most)`);
  must(Math.abs((await top()) - half) < 1, "let go where it was taken, it rests where it was");

  // Flicked up and caught on its way; then let go at once, and it goes on to where it was going.
  await finger("touchStart", half + 20);
  await slide(half + 20, half - 70, 64);
  await finger("touchEnd", null);
  await page.waitForTimeout(70);
  await finger("touchStart", Math.max(90, (await top()) + 16));
  await finger("touchEnd", null);
  await page.waitForTimeout(700);
  const full = await top();
  // Pulled down a little from its full height, let go, and caught on its way.
  await finger("touchStart", full + 20);
  await slide(full + 20, full + 100, 96);
  await finger("touchEnd", null);
  await page.waitForTimeout(70);
  await finger("touchStart", (await top()) + 16);
  await finger("touchEnd", null);
  await page.waitForTimeout(700);
  const jumps = (await page.evaluate(() => window.__sheet.caught)).map(Math.abs);
  must(jumps.length === 5 && Math.max(...jumps) < 1, `caught while it moves, up and down, it stays under the finger (${jumps.join(", ")} px)`);
  must(full < half - 60, `and let go there, it goes on: from ${Math.round(half)} to ${Math.round(full)}`);

  // Pulled past its top and held: the foot of the screen is the sheet's own ground, as it is when it rests.
  if ((await top()) > full + 1) {
    await finger("touchStart", half + 20);
    await slide(half + 20, half - 200, 200);
    await finger("touchEnd", null);
    await page.waitForTimeout(700);
  }
  const { default: sharp } = await import("sharp");
  const ground = async () => {
    const { data, info } = await sharp(await page.screenshot({ clip: { x: 0, y: 904 - 8, width: 407, height: 8 } })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const least = [255, 255, 255];
    const most = [0, 0, 0];
    for (let i = 0; i < data.length; i++) {
      const c = i % info.channels;
      least[c] = Math.min(least[c], data[i]);
      most[c] = Math.max(most[c], data[i]);
    }
    return { least, most, one: most.every((m, c) => m - least[c] <= 2) };
  };
  const resting = await ground();
  await finger("touchStart", full + 20);
  await slide(full + 20, 2, 300);
  const past = await top();
  const held = await ground();
  await finger("touchEnd", null);
  must(past < full - 20 && held.one && held.most.every((m, c) => Math.abs(m - resting.most[c]) <= 2), `pulled ${Math.round(full - past)} px past its top, the screen's foot is still the sheet's (${JSON.stringify(resting.most)}, then ${JSON.stringify(held.least)} to ${JSON.stringify(held.most)})`);
  // A slider in a sheet is the thumb's that draws it, though the thumb sinks (the checker of 122: drawn to the 14th
  // century, it stopped at the 8th). And a saint's card on his web comes down by its little bar, as by his name.
  const draw = async (x0, y0, x1, y1, ms) => {
    const at = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: [{ x, y, id: 1 }] });
    await at("touchStart", x0, y0);
    const n = Math.max(2, Math.round(ms / 16));
    for (let i = 1; i <= n; i++) {
      await at("touchMove", x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
      await page.waitForTimeout(16);
    }
  };
  // The size of the letters, in the Bible's own sheet, with nothing scrolled in it: it is then that a sheet takes a pull
  // down. (Until 2.2 it was the slider of the centuries, in the sheet of History's eras.)
  const words = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  await page.setViewportSize({ width: 434, height: 964 });
  await go(page, "/bible/john/1/");
  await page.waitForTimeout(2500);
  if (await tap(page.getByRole("button", { name: words["bible.moreActions"] }))) {
    await page.waitForTimeout(1000);
    const slider = () =>
      page.evaluate(() => {
        const track = document.querySelector('[role="dialog"] .ui-slider');
        const r = track.getBoundingClientRect();
        return { x: r.left, y: r.top + r.height / 2, w: r.width, value: Number(track.getAttribute("aria-valuenow")), max: Number(track.getAttribute("aria-valuemax")), sheet: track.closest(".will-change-transform").getBoundingClientRect().top };
      });
    const before = await slider();
    const x = (value) => before.x + 11 + ((before.w - 22) * value) / before.max;
    const to = before.value === before.max ? 0 : before.max;
    await draw(x(before.value), before.y, x(to), before.y + 16, 400);
    const after = await slider();
    must(before.y < 964 && after.value === to && Math.abs(after.sheet - before.sheet) < 1, `a slider in a sheet goes with a thumb that sinks 16 px (from ${before.value} to ${after.value}, wanted ${to}; the sheet moved ${Math.round(after.sheet - before.sheet)})`);
    await finger("touchEnd", null);
  } else must(false, "the Bible has a sheet with the size of the letters");
  await go(page, "/saints/basil-the-great/web/");
  await page.waitForTimeout(2500);
  const card = () => page.evaluate(() => ((e) => ({ state: e.dataset.state, top: e.getBoundingClientRect().top }))(document.querySelector("[data-saint-web-card]")));
  await draw(200, (await card()).top + 40, 200, (await card()).top - 90, 130);
  await finger("touchEnd", null);
  await page.waitForTimeout(900);
  const stood = await card();
  await draw(200, stood.top + 9, 200, stood.top + 99, 110);
  await finger("touchEnd", null);
  await page.waitForTimeout(900);
  must(stood.state === "tall" && (await card()).state === "short", `a saint's card on his web comes down by its little bar (${stood.state}, then ${(await card()).state})`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 89. The next chapter opens when the reader keeps scrolling past the end, under a thumb.
//
// Edgar, December 28, 2026, on build 121, at the end of the first chapter of On the Mortality: "found another bug when
// you scroll all the way down it doesnt go to the next section". Every finger in these walks lifted perfectly still, and
// a thumb does not: it rolls back a few px, and the page drifts off its end with it (lib/reader/pullOnward.ts). All
// thirteen ways a hand comes to the end: docs/plans/v2.1/pull-onward/pulls.mjs.
await section(89, async () => {
  console.log("\n89. The next chapter opens past the end, under a thumb that rolls back as it lifts");
  for (const at of ["/saints/cyprian-of-carthage/on-the-mortality/", "/bible/titus/1/", "/councils/first-nicaea/the-twenty-canons/"]) {
    const { ctx, page, errors } = await open({ width: 434, height: 964, phone: true });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 46, topMax: 46, bottom: 24, bottomMax: 24 } });
    const finger = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y === null ? [] : [{ x: 210, y, id: 1 }] });
    const slide = async (from, to, ms) => {
      const n = Math.max(1, Math.round(ms / 16));
      for (let i = 1; i <= n; i++) {
        await finger("touchMove", from + ((to - from) * i) / n);
        await page.waitForTimeout(16);
      }
    };
    const where = () => page.evaluate(() => location.pathname + location.hash);
    const end = async (px) => {
      await page.evaluate((px) => window.scrollTo(0, document.documentElement.scrollHeight - innerHeight - px), px);
      await page.waitForTimeout(400);
    };
    await go(page, at);
    await page.waitForTimeout(1800);
    const first = await where();
    // A hard swipe that only runs out at the end never turns the page (a reader's report of November 30).
    await end(200);
    await finger("touchStart", 900);
    await slide(900, 200, 320);
    await finger("touchEnd", null);
    await page.waitForTimeout(1200);
    must((await where()) === first, `${at} a swipe that runs out at the end leaves the page where it is`);
    // The pull, from where the last roll left the page.
    await end(22);
    await finger("touchStart", 760);
    await slide(760, 470, 130);
    await finger("touchMove", 474);
    const ringed = await page.evaluate(() => [...document.querySelectorAll("[data-way-on], [data-keep-on]")].some((e) => getComputedStyle(e).outlineStyle !== "none"));
    await finger("touchEnd", null);
    await page.waitForTimeout(1500);
    const second = await where();
    must(second !== first, `${at} a pull opens the next (${second})`);
    must(!ringed, `${at} and no ring is drawn round its name meanwhile`);
    // And its name can be tapped.
    await end(0);
    const name = page.locator("[data-keep-on], [data-way-on]").first();
    const box = await name.boundingBox();
    if (box && box.height >= 44) await tap(name);
    await page.waitForTimeout(1200);
    must((await where()) !== second, `${at} a tap on the next one's name opens it (${Math.round(box?.height ?? 0)} px high)`);
    must(errors.length === 0, `${at} no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// ---- 90. A thumb between two lines, and a thumb that rolls (2.1, the checker of 122, 2026-12-28).
// Where the verses run on as a paragraph a verse was as tall as its letters, so a hold or two taps between two of its
// lines did nothing. And a thumb rolls back as it lifts: the page goes back a little by itself, and the bars came with it
// though the reader read on (lib/ui/scrollAway.ts, BACK_AFTER_PX).
await section(90, async () => {
  console.log("\n90. A thumb between two lines finds the verse, and a thumb that rolls as it lifts does not bring the bars back");
  const { ctx, page, errors } = await open({ width: 434, height: 964, phone: true });
  const cdp = await ctx.newCDPSession(page);
  const finger = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x, y, id: 1 }] });
  for (const leading of ["normal", "loose"]) {
    await go(page, "/bible/john/1/");
    await page.evaluate((v) => localStorage.setItem("purify.reader.leading", v), leading);
    await go(page, "/bible/john/1/");
    await page.waitForTimeout(1800);
    const verse = '.reading-flow > [id="v5"] p';
    // The middle of the gap between the letters of its first two whole lines.
    const gap = () =>
      page.evaluate((sel) => {
        const p = document.querySelector(sel);
        p.scrollIntoView({ block: "center", behavior: "instant" });
        const words = document.createRange();
        words.selectNodeContents(p.lastElementChild);
        const lines = [];
        for (const r of words.getClientRects()) {
          if (r.width < 2) continue;
          const l = lines.find((l) => Math.abs(l.top - r.top) < 8);
          if (l) Object.assign(l, { left: Math.min(l.left, r.left), right: Math.max(l.right, r.right) });
          else lines.push({ top: r.top, bottom: r.bottom, left: r.left, right: r.right });
        }
        for (let i = 0; i + 1 < lines.length; i++) {
          const [a, b] = [lines[i], lines[i + 1]];
          const left = Math.max(a.left, b.left);
          const right = Math.min(a.right, b.right);
          if (right - left > 60 && b.top > a.bottom) return { x: (left + right) / 2, y: (a.bottom + b.top) / 2, px: Math.round(b.top - a.bottom) };
        }
        return null;
      }, verse);
    let at = await gap();
    await page.waitForTimeout(500); // A tap that lands while the page still glides only stops it.
    must(Boolean(at), `${leading} lines: a verse of two lines, with ${at?.px} px between their letters`);
    if (!at) continue;
    for (let i = 0; i < 2; i++) {
      await finger("touchStart", at.x, at.y);
      await page.waitForTimeout(40);
      await finger("touchEnd");
      await page.waitForTimeout(110);
    }
    await page.waitForTimeout(500);
    must((await page.locator('.reading-flow > [id="v5"]').getAttribute("data-hl")) === "true", `${leading} lines: two taps between them highlight the verse`);
    at = await gap();
    await page.waitForTimeout(500);
    await finger("touchStart", at.x, at.y);
    await page.waitForTimeout(900);
    await finger("touchEnd");
    await page.waitForTimeout(500);
    must((await page.locator('[role="dialog"]:visible').count()) === 1, `${leading} lines: a hold between them opens its window`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(700);
    await page.evaluate(() => localStorage.removeItem("purify:bible:john:1:5"));
  }
  // A prayer's page is one still screen where the prayer has its own, so the guide on bowing is read in its place.
  for (const [where, attr] of [["/bible/john/1/", "data-reader-away"], [PRAYER_SCREEN ? "/prayers/bows/" : "/prayers/morning/", "data-bars-away"]]) {
    await go(page, where);
    await page.waitForTimeout(1500);
    const away = () => page.evaluate((a) => document.body.hasAttribute(a), attr);
    const back = [];
    let came = 0;
    for (let i = 0; i < 4; i++) {
      await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
      await page.waitForTimeout(400);
      await page.evaluate(() => {
        window.__furthest = 0;
        window.onscroll = () => (window.__furthest = Math.max(window.__furthest, scrollY));
      });
      // A hand keeps its own time: it does not wait until the page has answered its last move.
      const sent = [finger("touchStart", 200, 720)];
      const t0 = Date.now();
      const until = async (ms) => page.waitForTimeout(Math.max(0, t0 + ms - Date.now()));
      for (let k = 1; k <= 39; k++) {
        await until(k * 16 - 8);
        sent.push(finger("touchMove", 203, 720 - 330 * (1 - (1 - k / 39) ** 2)));
      }
      for (let k = 1; k <= 4; k++) {
        await until(744 + k * 15 - 8);
        sent.push(finger("touchMove", 203, 390 + 2 * k));
      }
      await until(804);
      sent.push(finger("touchEnd"));
      await Promise.all(sent);
      await page.waitForTimeout(900);
      back.push(await page.evaluate(() => Math.round(window.__furthest - scrollY)));
      if (!(await away())) came++;
    }
    must(came === 0, `${where} read by four slow drags of a thumb that rolls 8 px as it lifts: the page went back ${back.join(", ")} px, and the bars came back ${came} times`);
    // A finger drawn down on purpose brings them. They go with it since 2.1 (N22, lib/ui/followFinger.ts) and finish at
    // the nearer end, so a little of it leaves them as they were, and twice that little has them back.
    for (const [far, brings] of [[48, false], [96, true]]) {
      await finger("touchStart", 200, 400);
      for (let k = 1; k <= far / 6; k++) {
        await finger("touchMove", 200, 400 + k * 6);
        await page.waitForTimeout(16);
      }
      await page.waitForTimeout(120);
      await finger("touchEnd");
      await page.waitForTimeout(600);
      must((await away()) !== brings, `${where} a finger drawn ${far} px down ${brings ? "brings them back" : "leaves them as they were"}`);
    }
  }
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();
});

// ---- 91. What stands low on a page stands over a look's picture (2.1, the checker of 122, 2026-12-28).
// On the 13 looks with a picture at the foot it lay over a chant's player, on a layer above it: holly where Play is. A tap
// still found it, so no walk said a word. Since the one design's step 3 the picture is at the end of a tab's page, in the
// flow (app/pieces.css, .page-end), and on no layer at all. So: it is really there at that end, above the tab bar, and on a
// chant's page no layer of the look is drawn over the player, which is the same with the look's pictures and without.
await section(91, async () => {
  console.log("\n91. A look's picture is at the end of the page, and a chant's player stands whole");
  const { default: sharp } = await import("sharp");
  for (const look of ["christmas2026", "athos", "mosaic", "rose"]) {
    const { ctx, page, errors } = await open({ width: 434, height: 964, phone: true, set: { "purify.reader.theme": look } });
    await go(page, "/prayers/");
    await page.waitForFunction(() => [...document.querySelectorAll(".page-end")].some((e) => e.getClientRects().length), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(600);
    const end = await page.evaluate(async () => {
      const e = [...document.querySelectorAll(".page-end")].find((x) => x.getClientRects().length);
      const r = e?.getBoundingClientRect();
      const url = e ? /url\("?([^")]+)"?\)/.exec(getComputedStyle(e).backgroundImage)?.[1] : null;
      const img = new Image();
      if (url) img.src = url;
      const wide = url ? await img.decode().then(() => img.naturalWidth, () => 0) : 0;
      const tabs = document.querySelector("[data-tab-bar] > div")?.getBoundingClientRect();
      return { worn: document.documentElement.getAttribute("data-look"), tall: r ? Math.round(r.height) : 0, foot: r ? Math.round(r.bottom) : null, tabs: tabs ? Math.round(tabs.top) : null, url: url?.split("/").pop() ?? null, wide };
    });
    must(end.worn === look && end.tall >= 60 && end.wide > 0 && end.tabs !== null && end.foot <= end.tabs, `${look}: worn, and its picture is at the end of Prayers, whole above the tab bar (${end.url}, ${end.wide} wide; ${end.tall} tall, its foot at ${end.foot}, the tab bar at ${end.tabs})`);
    await go(page, "/chants/agni-parthene/");
    await page.waitForSelector(".chant-dock", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const at = await page.evaluate(() => {
      const r = document.querySelector(".chant-dock")?.getBoundingClientRect();
      const layer = (el, which) => { const s = getComputedStyle(el, which); return s.content !== "none" && s.display !== "none"; };
      const layers = [document.documentElement, document.body].flatMap((el) => ["::before", "::after"].filter((w) => layer(el, w)).map((w) => `${el.tagName.toLowerCase()}${w}`));
      return { worn: document.documentElement.getAttribute("data-look"), layers, dock: r ? { x: r.x + 24, y: r.y + 6, width: r.width - 48, height: r.height - 12 } : null };
    });
    must(at.worn === look && at.layers.length === 0 && Boolean(at.dock), `${look}: worn, the player is on the page, and no layer of the look is drawn over it (${at.layers.join(", ") || "none"})`);
    if (!at.dock) { await ctx.close(); continue; }
    const drawn = async () => sharp(await page.screenshot({ clip: at.dock })).removeAlpha().raw().toBuffer();
    const withIt = await drawn();
    await page.addStyleTag({ content: "html::before, html::after, html body::before, html body::after, .page-end { display: none !important; }" });
    await page.waitForTimeout(200);
    const without = await drawn();
    let other = 0;
    for (let i = 0; i < withIt.length; i += 3) if (Math.max(Math.abs(withIt[i] - without[i]), Math.abs(withIt[i + 1] - without[i + 1]), Math.abs(withIt[i + 2] - without[i + 2])) > 6) other++;
    const share = Math.round((other / (withIt.length / 3)) * 1000) / 10;
    must(share < 0.5, `${look}: the player is drawn the same with the look's pictures and without (${share}% of it is not)`);
    must(errors.length === 0, `${look}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// ---- 92. The prayer in a screen of its own (2.1, his notes 83 and 84 of 2026-12-28, and his pick C, "only the words").
// "make a nice smooth animation when you click begin and it makes a dedicated pop up to start the prayer rather then a all in
// one page scroll screen": docs/plans/v2.1/prayer-screen/. Built behind one switch, so an export without it is held to have
// none of it, and one with it to the whole of what he asked: from the prayer's page and from Today, at his phone's measure.
await section(92, async () => {
  console.log(`\n92. The prayer in a screen of its own (this export is built ${PRAYER_SCREEN ? "with it" : "without it"})`);
  const { ctx, page, errors } = await open({ width: 434, height: 964, phone: true, set: { "purify.motion": "on", "purify:chant.ask": "off" } });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 46, topMax: 46, bottom: 24, bottomMax: 24, left: 0, leftMax: 0, right: 0, rightMax: 0 } }).catch(() => {});
  const state = () =>
    page.evaluate(() => {
      const s = document.querySelector("[data-prayer-screen][data-open]");
      const lit = s?.querySelector("[data-line][data-lit]");
      const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0 && getComputedStyle(el).visibility !== "hidden"; };
      return {
        open: Boolean(s), path: location.pathname, hash: location.hash, y: Math.round(scrollY), screens: document.querySelectorAll("[data-prayer-screen][data-open]").length,
        step: lit?.closest("[data-step]")?.id ?? null,
        at: lit ? Math.round((100 * lit.getBoundingClientRect().top) / innerHeight) : null,
        begins: s ? [...s.querySelectorAll("a, button")].filter((b) => seen(b) && b.textContent.trim() === "Begin").length : 0,
        ground: s ? getComputedStyle(s.querySelector(".prayer-screen-ground")).backgroundColor : "",
        drawn: s ? [...s.querySelectorAll("img, canvas, video")].filter((i) => seen(i) && Number(getComputedStyle(i).opacity) > 0).length : 0,
        tabs: [...document.querySelectorAll("nav")].filter((n) => n.querySelectorAll('a[href*="/bible"]').length && seen(n) && Number(getComputedStyle(n.closest(".fixed") ?? n).opacity) > 0.02).length,
      };
    });
  const pull = async (dy, roll) => {
    const send = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: 217, y }] });
    await send("touchStart", 400);
    for (let i = 1; i <= 20; i++) { await send("touchMove", 400 + (dy * i) / 20); await page.waitForTimeout(16); }
    for (let r = 1; r <= roll; r++) { await send("touchMove", 400 + dy - r); await page.waitForTimeout(6); }
    await send("touchEnd");
    await page.waitForTimeout(900);
  };
  await go(page, "/");
  await page.waitForFunction(() => !!document.querySelector("#today-first a[data-pray-hour]"), null, { timeout: 20000 }).catch(() => {});
  // Today stands still, and the prayer waits over it, unseen.
  await page.waitForTimeout(3500);
  const begin = page.locator("#today-first a[data-pray-hour]").first();
  if (!PRAYER_SCREEN) {
    const none = await page.evaluate(() => ({ screens: document.querySelectorAll("[data-prayer-screen]").length, hashes: [...document.querySelectorAll('a[href*="#begin"]')].length }));
    must(none.screens === 0 && none.hashes === 0, `nothing of it is on Today, and no address asks for it (${none.screens} screens, ${none.hashes} addresses)`);
    await go(page, "/prayers/evening/");
    await page.waitForSelector("[data-prayer-reader] [data-line]", { timeout: 20000 });
    must((await page.locator("[data-prayer-screen]").count()) === 0, "nor on a prayer's page");
    await ctx.close();
    return;
  }
  const drawn = () => page.evaluate(() => { const s = document.querySelector("[data-prayer-screen]"); return { prayers: s?.querySelectorAll("[data-step]").length ?? 0, end: Boolean(s?.querySelector("[data-screen-end]")), fills: s ? s.querySelector("[data-prayer-reader]").getBoundingClientRect().bottom >= innerHeight : false }; });
  const before = await drawn();
  await page.evaluate(() => window.scrollTo({ top: 40, behavior: "instant" }));
  await page.waitForTimeout(400);
  await tap(begin);
  await prayerStands(page);
  const over = await state();
  must(over.open && over.path === "/" && over.screens === 1, `Begin on Today opens the prayer over Today (${over.path}${over.hash}, ${over.screens} screen)`);
  must(over.begins === 0 && over.at >= 40 && over.at <= 56, `with no second Begin, its first line lit in the middle (${over.begins} Begin, ${over.step} at ${over.at}% of the height)`);
  must(over.ground === "rgb(0, 0, 0)" && over.drawn === 0 && over.tabs === 0, `pure black, no picture and no tab bar in it (${over.ground}, ${over.drawn} pictures, ${over.tabs} bars)`);
  const whole = await page.waitForFunction(() => Boolean(document.querySelector("[data-prayer-screen] [data-screen-end]")), null, { timeout: 5000 }).then(drawn, () => null);
  must(!before.end && before.fills && whole?.prayers > before.prayers, `over Today only its first prayers wait, to the foot of the screen, and the rest come once it stands (${before.prayers}, then ${whole?.prayers} and its end)`);
  await page.screenshot({ path: path.join(SHOTS, "prayer-screen-today.png") });
  for (const roll of [0, 4, 8]) {
    if (!(await state()).open) { await tap(begin); await prayerStands(page); }
    await pull(330, roll);
    const shut = await state();
    must(!shut.open && shut.path === "/" && shut.y === over.y, `a pull down with a thumb that rolls back ${roll} px closes it, and Today is where it was (${shut.open ? "open" : "closed"}, ${shut.y} px down against ${over.y})`);
  }
  // Prayed to its end: Done, the day kept, and Today says so.
  await tap(begin);
  await prayerStands(page);
  await page.evaluate(async () => { const r = window.__room(); for (let y = 0; y < r.scrollHeight; y += 260) { r.scrollTop = y; await new Promise((ok) => setTimeout(ok, 30)); } });
  await page.waitForTimeout(2400);
  await page.screenshot({ path: path.join(SHOTS, "prayer-screen-end.png") });
  await tap(page.locator("[data-prayer-screen][data-open] [data-screen-done]"));
  await page.waitForTimeout(1000);
  const said = await page.evaluate(() => ({ open: !!document.querySelector("[data-prayer-screen][data-open]"), kept: Object.keys(localStorage).filter((k) => /^purify\.prayers\..*\.dates$/.test(k) && JSON.parse(localStorage.getItem(k) ?? "[]").length > 0) }));
  must(!said.open && said.kept.length === 1, `prayed to its end, Done closes it and the day is kept once (${said.kept.join(", ") || "nothing kept"})`);

  // On its own page: one still screen, one Begin, every word in it once; and an address that names a prayer opens it there.
  await go(page, "/prayers/morning/");
  await page.waitForSelector("[data-prayer-still] > header button", { timeout: 20000 });
  await page.waitForTimeout(1500);
  const still = await page.evaluate(() => ({ scrolls: document.documentElement.scrollHeight - innerHeight, begins: [...document.querySelectorAll("main a, main button")].filter((b) => b.textContent.trim() === "Begin" && getComputedStyle(b).visibility !== "hidden").length, once: document.querySelectorAll('[id="creed"]').length }));
  must(still.scrolls <= 0 && still.begins === 1 && still.once === 1, `its own page is one still screen with one Begin (scrolls ${still.scrolls} px, ${still.begins} Begin, the Creed in it ${still.once} time)`);
  await beginPrayer(page);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(900);
  must(!(await state()).open, "Escape closes it");
  await go(page, "/");
  await go(page, "/prayers/morning/#creed");
  await prayerStands(page);
  await page.waitForTimeout(600);
  const creed = await state();
  must(creed.open && creed.step === "creed" && creed.at >= 38 && creed.at <= 58 && creed.hash === "", `an address that names a prayer opens it there: Saved, learning by heart, a quote kept (${creed.step} at ${creed.at}%${creed.hash ? `, still ${creed.hash}` : ""})`);
  must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
  await ctx.close();

  // Down a prayer and on to another page, by anything that leads there (the chant's name in the player, a notification), and
  // Back: the same line in the same place, and Begin after it begins (the checker's find 23, December 28, 2026).
  for (const [how, set, letters] of [["with motion on", { "purify.motion": "on" }], ["with motion off", { "purify.motion": "off" }], ["with larger letters", { "purify.motion": "on" }, "21px"]]) {
    const back = await open({ width: 434, height: 964, phone: true, set: { ...set, "purify:chant.ask": "off" } });
    const place = () =>
      back.page.evaluate(() => {
        const s = document.querySelector("[data-prayer-screen][data-open]");
        const room = s?.querySelector("[data-prayer-screen-body]");
        if (!room) return { open: false };
        const lines = [...s.querySelectorAll("[data-step] [data-line]")];
        const tops = lines.map((l) => Math.round(l.getBoundingClientRect().top - room.getBoundingClientRect().top));
        const i = Math.max(0, tops.findLastIndex((t) => t <= room.clientHeight / 2));
        return { open: s.getAttribute("role") === "dialog", y: Math.round(room.scrollTop), line: i, top: tops[i], says: lines[i].textContent.trim().slice(0, 24) };
      });
    const larger = () => (letters ? back.page.evaluate((size) => { document.documentElement.style.fontSize = size; }, letters) : null);
    const leave = async (go, to) => {
      await go();
      await back.page.waitForFunction((to) => location.pathname.startsWith(to) && !document.querySelector("[data-prayer-screen][data-open]"), to, { timeout: 15000 }).catch(() => {});
      await back.page.waitForTimeout(800);
      await back.page.goBack();
      await prayerStands(back.page);
      await back.page.waitForTimeout(900);
    };
    for (const [where, address, door] of [["on its own page", "/prayers/evening/", `${PRAYER_HEAD} [data-service-actions] > button`], ["over Today", "/", "#today-first a[data-pray-hour]"]]) {
      await go(back.page, address);
      await back.page.waitForSelector(door, { timeout: 20000 }).catch(() => {});
      await larger();
      await back.page.waitForTimeout(address === "/" ? 3500 : 1200);
      await tap(back.page.locator(door).first());
      await prayerStands(back.page);
      const start = await place();
      await back.page.waitForFunction(() => Boolean(document.querySelector("[data-prayer-screen] [data-screen-end]")), null, { timeout: 5000 }).catch(() => {});
      await back.page.evaluate(() => { const r = document.querySelector("[data-prayer-screen][data-open] [data-prayer-screen-body]"); r.scrollTop = Math.min(1500, (r.scrollHeight - r.clientHeight) * 0.6); });
      await back.page.waitForTimeout(900);
      const was = await place();
      await leave(() => back.page.evaluate(() => window.next.router.push("/calendar/")), "/calendar");
      const now = await place();
      must(was.y > 300 && now.open && now.line === was.line && Math.abs(now.top - was.top) <= 2, `${how}, ${where}: another page and Back, and the reader is at their line ("${was.says}" at ${was.top} px, then ${now.open ? `"${now.says}" at ${now.top} px` : "closed"})`);
      await back.page.keyboard.press("Escape");
      await back.page.waitForTimeout(1200);
      await tap(back.page.locator(door).first());
      await prayerStands(back.page);
      const again = await place();
      must(again.open && Math.abs(again.y - start.y) <= 1, `${how}, ${where}: closed and begun again, it begins (${again.y} px down)`);
    }
    // The guide on bows, tapped before the words have come to rest.
    await go(back.page, "/prayers/hours/first-hour/");
    await back.page.waitForSelector(`${PRAYER_HEAD} [data-service-actions] > button`, { timeout: 20000 }).catch(() => {});
    await larger();
    await back.page.waitForTimeout(1200);
    await beginPrayer(back.page);
    const guide = '[data-prayer-screen][data-open] a[href*="/prayers/bows"]';
    await back.page.evaluate(() => { document.querySelector("[data-prayer-screen][data-open] [data-prayer-screen-body]").scrollTop += 60; });
    await back.page.waitForTimeout(100);
    const was = await place();
    await leave(() => back.page.evaluate((sel) => document.querySelector(sel)?.click(), guide), "/prayers/bows");
    const now = await place();
    must(now.open && now.line === was.line && Math.abs(now.top - was.top) <= 2, `${how}: from an Hour to the guide on bows and back, the same (${was.top} px, then ${now.open ? now.top : "closed"})`);
    must(back.errors.length === 0, `${how}: no page errors${back.errors.length ? ": " + back.errors.slice(0, 2).join(" | ") : ""}`);
    await back.ctx.close();
  }

  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  // The day's "Pray with chant?" on the still page (the tap walk's find, 2026-12-28): its card lay over Chant and Ambience,
  // the control it asks about, at most phones' measure. Nearer than 8 px to a button it does not come, and the
  // day is not spent (at his phone's measure the two outlines touched); where it has room it comes as before. Looked at every
  // tenth of a second, so a card that only flashes is seen too.
  for (const [width, height, comes, letters] of [[360, 640], [375, 667], [390, 844, false], [402, 874, false], [434, 964, false], [434, 964, false, "21px"], [480, 1040, true], [820, 1180, true], [1024, 768]]) {
    const where = `${width} by ${height}${letters ? ", larger letters" : ""}`;
    const ask = await open({ width, height, phone: true, set: { "purify.motion": "on" } });
    const insets = await ask.ctx.newCDPSession(ask.page);
    await insets.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 46, topMax: 46, bottom: 24, bottomMax: 24, left: 0, leftMax: 0, right: 0, rightMax: 0 } }).catch(() => {});
    if (letters) await ask.ctx.addInitScript((size) => document.addEventListener("DOMContentLoaded", () => document.documentElement.style.setProperty("font-size", size, "important")), letters);
    await go(ask.page, "/prayers/morning/");
    await ask.page.waitForSelector(`${PRAYER_HEAD} [data-service-actions] > button`, { timeout: 20000 }).catch(() => {});
    const seen = await ask.page.evaluate(async ([name, head]) => {
      const out = { came: false, over: new Set(), spent: null, controls: 0 };
      for (let i = 0; i < 35; i++) {
        const card = [...document.querySelectorAll("[role=dialog]")].find((d) => d.getAttribute("aria-label") === name);
        const controls = [...document.querySelectorAll(`${head} :is(a[href], button)`)].filter((b) => !card?.contains(b) && b.getClientRects().length && getComputedStyle(b).visibility !== "hidden");
        out.controls = controls.length;
        if (card) {
          out.came = true;
          for (const b of controls) {
            const r = b.getBoundingClientRect();
            const c = card.getBoundingClientRect();
            const on = Math.max(c.left, r.left) - Math.min(c.right, r.right) < 8 && Math.max(c.top, r.top) - Math.min(c.bottom, r.bottom) < 8;
            if (on || card.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) out.over.add(b.getAttribute("aria-label") || b.textContent.trim());
          }
        }
        await new Promise((r) => setTimeout(r, 100));
      }
      return { ...out, over: [...out.over], spent: localStorage.getItem("purify:chant.asked") };
    }, [en["chant.ask.title"], PRAYER_HEAD]);
    must(
      seen.controls >= 3 && seen.over.length === 0 && Boolean(seen.spent) === seen.came && (comes === undefined || seen.came === comes),
      `${where}: the day's question ${seen.came ? "comes" : "does not come"}, on or against ${seen.over.length ? seen.over.join(", ") : "none of the page's controls"}, and the day is ${seen.spent ? "spent" : "not spent"}`,
    );
    must(ask.errors.length === 0, `${where}: no page errors${ask.errors.length ? ": " + ask.errors.slice(0, 2).join(" | ") : ""}`);
    await ask.ctx.close();
  }
});

// ---- 93. Discover's doors, in every language of the app (January 2, 2027). With a word the phone may cut and two lines
// to make even, it cut words that stand whole on a line ("Histo-ria ortodoxa", "Große christ-liche Bücher") and left a
// small one alone ("The / faith, explained"): components/discover/door-wall.css. Each name and the line under it, in 21
// languages at three widths: no word is cut that fits its window whole, one that does not is parted where its language parts
// it (the soft hyphen its catalog writes there, since a phone does not know every language), and none of three letters or
// fewer stands alone on a first or last line that has room for its neighbor. The number of what is new stands beside the
// name's last word, or over its end where the word fills its window, and whole inside the window (the check of Android 126,
// find 10: on a name of two lines it stood at the picture's far edge). Read twice: with the numbers the day has, and with
// one of two figures on every door that can have one.
await section(93, async () => {
  const languages = fs.readdirSync("lib/i18n/messages").map((f) => f.replace(/\.json$/, ""));
  const widths = [360, 390, 434];
  console.log(`\n93. Discover's doors in ${languages.length} languages at ${widths.join(", ")}: no word cut that fits, no small word alone`);
  const read = (each) => {
    const wrong = [];
    let read = 0;
    let numbers = 0;
    if (each) {
      const made = document.querySelector(".door-wall [data-new-count]");
      for (const last of document.querySelectorAll(".door-wall .door-last")) {
        const own = last.querySelector("[data-new-count]") ?? last.appendChild(made.cloneNode(true));
        own.textContent = "12";
      }
    }
    for (const text of document.querySelectorAll(".door-wall > li :is([data-tile-name], .door-line)")) {
      // Every letter of it, in whichever element it stands, and not the number's.
      const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT, (n) => (n.parentElement.closest("[data-new-count]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT));
      const letters = [];
      while (walker.nextNode()) for (let i = 0; i < walker.currentNode.length; i++) letters.push([walker.currentNode, i]);
      const data = letters.map(([n, i]) => n.data[i]).join("");
      if (!letters.length || !text.getClientRects().length) continue;
      read++;
      const words = text.closest(".door-words");
      const { paddingLeft, paddingRight } = getComputedStyle(words);
      const room = words.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
      const range = document.createRange();
      const at = (from, to) => { range.setStart(...letters[from]); range.setEnd(letters[to - 1][0], letters[to - 1][1] + 1); return range; };
      const lines = [];
      let y = null;
      for (let i = 0; i < letters.length; i++) {
        // The first letter of a line answers with the end of the line before it too: where it stands is its last box.
        const r = [...at(i, i + 1).getClientRects()].filter((box) => box.width).at(-1);
        if (!r) continue;
        if (y === null || Math.abs(r.top - y) > r.height / 2) lines.push({ from: i, to: i });
        y = r.top;
        lines.at(-1).to = i + 1;
      }
      const number = text.querySelector("[data-new-count]");
      const pill = number?.getBoundingClientRect();
      if (pill?.width) {
        numbers++;
        const frame = text.closest(".door-frame").getBoundingClientRect();
        const ends = [...at(data.search(/\S+\s*$/), letters.length).getClientRects()].filter((box) => box.width).at(-1);
        const rtl = getComputedStyle(text).direction === "rtl";
        const beside = rtl ? ends.left - pill.right : pill.left - ends.right;
        const level = Math.abs((pill.top + pill.bottom) / 2 - (ends.top + ends.bottom) / 2);
        const over = pill.bottom <= ends.top + 4 && pill.bottom >= ends.top - 24 && pill.left < ends.right + 24 && pill.right > ends.left - 24;
        const whole = pill.left >= frame.left + 1 && pill.right <= frame.right - 1;
        if (!whole || !((beside >= 2 && beside <= 12 && level <= 4) || over)) wrong.push(`the number away: ${data.replace(/\u00ad/g, "")} (${Math.round(beside)} beside, ${Math.round(level)} off its line${whole ? "" : ", cut by the window"})`);
      }
      if (lines.length < 2) continue;
      // As wide as it is on one line of its own.
      const before = text.style.cssText;
      text.style.cssText += ";white-space:nowrap;hyphens:none";
      const wide = (from, to) => at(from, to).getBoundingClientRect().width;
      const say = lines.map((l) => data.slice(l.from, l.to).replace(/\u00ad/g, "").trim()).join(" / ");
      for (const [n, { from }] of lines.entries()) {
        if (!n || /[\s\u200b\-\u2010-\u2014/]$/.test(data.slice(0, from))) continue;
        const start = from - /\S*$/.exec(data.slice(0, from))[0].length;
        const end = from + /^\S*/.exec(data.slice(from))[0].length;
        if (wide(start, end) <= room) wrong.push(`cut: ${say}`);
        else if (data[from - 1] !== "\u00ad") wrong.push(`parted by the letter: ${say}`);
      }
      const small = (l) => data.slice(l.from, l.to).replace(/[^\p{L}\p{N}\s]/gu, "").trim().length <= 3;
      const first = /^\s*\S+\s+\S+/.exec(data);
      const last = /\S+\s+\S+\s*$/.exec(data);
      const beside = pill?.width ? pill.width + 4 : 0;
      // A name of two words has its number on the first line too, were it one line.
      const all = first && !data.slice(first[0].length).trim();
      if ((small(lines[0]) && first && wide(0, first[0].length) + (all ? beside : 0) <= room) || (small(lines.at(-1)) && last && wide(last.index, letters.length) + beside <= room)) wrong.push(`alone: ${say}`);
      text.style.cssText = before;
    }
    return { wrong, read, numbers, lang: document.documentElement.lang };
  };
  const waiting = [...languages];
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let lang = waiting.shift(); lang; lang = waiting.shift()) {
      const { ctx, page, errors } = await open({ width: widths[0], height: 780, phone: true, set: { "CapacitorStorage.purify_locale": lang } });
      await go(page, "/discover/");
      await page.waitForFunction((lang) => document.documentElement.lang === lang && document.querySelectorAll(".door-wall > li .door-line").length > 8, lang, { timeout: 20000 }).catch(() => {});
      await page.evaluate(() => document.fonts.ready.then(() => true));
      for (const width of widths) {
        await page.setViewportSize({ width, height: 780 });
        await page.waitForTimeout(150);
        for (const each of [false, true]) {
          // A page of its own for each width: what the second reading put on the doors goes with it.
          if (each) await page.evaluate(() => (window.__wall = document.querySelector(".door-wall").innerHTML));
          const got = await page.evaluate(read, each);
          if (each) await page.evaluate(() => (document.querySelector(".door-wall").innerHTML = window.__wall));
          must(got.lang === lang && got.read > 20 && got.numbers > (each ? 6 : 0) && got.wrong.length === 0, `${lang} at ${width}: ${got.read} names and lines, ${got.numbers} with a number${each ? " of two figures" : ""}${got.wrong.length ? `, ${got.wrong.length} of them wrong (${got.wrong.join("; ")})` : ""}${got.lang === lang ? "" : ` (the page said lang="${got.lang}")`}`);
        }
      }
      must(errors.length === 0, `${lang}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
      await ctx.close();
    }
  }));
});

/*
 * 94. "Come with me on Sunday" as a page (N28, January 2, 2027), in a build that has it (lib/parishes/comeSwitch.ts). As two
 * people use it. The one who goes opens it from Find a parish, fills in the hour and the church and sends it. The friend, on
 * a phone of their own, opens the link, says yes, tells them, opens it again, and opens it once more when the day is over.
 * What was written reaches nobody else: no request of either phone has a word of it.
 */
await section(94, async () => {
  console.log("\n94. Come with me on Sunday: the one who invites, and the friend");
  const en = JSON.parse(fs.readFileSync("lib/i18n/messages/en.json", "utf8"));
  if (builtAsNotFound("/parishes/invite/")) {
    must(builtAsNotFound("/come/"), "this build has neither of the two pages: their words wait for a priest");
    return;
  }
  const CHURCH = "St. Nicholas Orthodox Church";
  const WHERE = "12 Church Street, Springfield";
  const NAME = "Mary";
  const WEDNESDAY = new Date("2027-01-06T12:00:00Z");
  const asked = [];
  const phone = async (now) => {
    const opened = await open({ width: 390, height: 844, phone: true });
    await opened.ctx.addInitScript(() => { navigator.share = async (what) => { (window.__sent ??= []).push(what); }; });
    await opened.page.clock.setFixedTime(now);
    opened.page.on("request", (r) => asked.push(`${r.url()} ${r.postData() ?? ""}`));
    // The clock writes a space before AM that never breaks.
    opened.sent = () => opened.page.evaluate(() => (window.__sent ?? []).map((what) => ({ ...what, text: what.text.replace(/\u00a0/g, " ") })));
    opened.words = () => opened.page.evaluate(() => (document.querySelector("article.come")?.innerText ?? "").replace(/\u00a0/g, " "));
    /** The link opened from elsewhere, as a friend opens it: never from the page itself. */
    opened.link = async (after) => { await go(opened.page, "/"); await opened.page.waitForTimeout(400); await go(opened.page, `/come/${after}`); };
    /** What is seen of the head: which of the two drawings, and the title. */
    opened.head = () => opened.page.evaluate(() => {
      const seen = (e) => getComputedStyle(e).visibility !== "hidden" && Number(getComputedStyle(e).opacity) > 0.98;
      const title = document.getElementById("come-title");
      return { scene: [...document.querySelectorAll(".come-scene")].filter(seen).map((e) => e.dataset.scene).join(", "), title: ([...title.children].find(seen) ?? title).textContent, bars: [...document.querySelectorAll("[data-mobile-topbar], [data-back-bar]")].filter((e) => e.getClientRects().length).length };
    });
    return opened;
  };

  const one = await phone(WEDNESDAY);
  await go(one.page, "/parishes/");
  await tap(one.page.locator("[data-invite-friend]").first());
  await one.page.locator("[data-maker]").waitFor({ timeout: 15000 });
  await one.page.waitForTimeout(600);
  const blank = await one.head();
  const send = one.page.locator("[data-invite-send]");
  must(blank.scene === "church" && blank.title === en["invite.title"] && blank.bars === 1, `the card on Find a parish opens its page: the church, its title, one top bar (${JSON.stringify(blank)})`);
  const days = await one.page.locator(".come-part-day[aria-pressed]").evaluateAll((all) => all.map((e) => `${e.innerText.replace(/\s+/g, " ")}${e.getAttribute("aria-pressed") === "true" ? " *" : ""}`));
  must(days.join("; ") === "Sunday Jan 10 *; Sunday Jan 17", `the two Sundays ahead are there, and the first is chosen (${days.join("; ")})`);
  must((await send.isDisabled()) && (await one.words()).includes(en["come.needs"]), "nothing can be sent before the hour and the church are in, and the page says so");
  await tap(one.page.getByRole("button", { name: "10:00 AM", exact: true }));
  const lines = one.page.locator('.come-form input[type="text"]');
  for (const [i, text] of [CHURCH, WHERE, NAME].entries()) await lines.nth(i).fill(text);
  must(await send.isEnabled(), "with both it can");
  await tap(send);
  await one.page.locator("[data-invite-sent]").waitFor({ timeout: 8000 });
  await one.page.waitForTimeout(1600);
  const [message] = await one.sent();
  const finish = await one.head();
  must(finish.scene === "door" && finish.title === en["come.sent"], `sent, it has an end of its own, at the open door (${JSON.stringify(finish)})`);
  must(message?.text === `${en["invite.title"]}\nSunday, January 10 · 10:00 AM\n${CHURCH}, ${WHERE}` && /^https:\/\/purifyapp\.net\/[a-z/-]+#1[\w-]{40,}$/.test(message?.url ?? ""), `the message says the day, the hour and the church, and its link is whole (${JSON.stringify(message ?? null).slice(0, 160)})`);
  const hash = `#${String(message?.url).split("#")[1]}`;
  await tap(one.page.getByRole("link", { name: en["come.look"] }));
  await one.page.locator('[data-come="open"] [data-come-yes]').waitFor({ timeout: 15000 });
  await one.page.waitForTimeout(600);
  const own = await one.words();
  must(own.includes(en["come.from"].replace("{name}", NAME)) && own.includes(CHURCH) && own.includes(en["come.own"]), "what the friend will see opens from there, with every word of it, and says whose it is");
  await one.page.screenshot({ path: path.join(SHOTS, "come-own-390.png") });
  // Next week it is one tap: what was filled in is there again, and the day is the Sunday ahead.
  await go(one.page, "/parishes/invite/");
  await one.page.locator("[data-maker] .ui-field").first().waitFor();
  must((await send.isEnabled()) && (await lines.nth(0).inputValue()) === CHURCH, "opened again, the church and the hour are still there, and it can be sent at once");
  must(one.errors.length === 0, `no page errors${one.errors.length ? ": " + one.errors.slice(0, 2).join(" | ") : ""}`);
  await one.ctx.close();

  const friend = await phone(WEDNESDAY);
  await friend.link(hash);
  const yes = friend.page.locator("[data-come-yes]");
  await yes.waitFor({ timeout: 15000 });
  await friend.page.waitForTimeout(600);
  const first = await friend.head();
  const read = await friend.words();
  const fits = await friend.page.evaluate(() => {
    const b = document.querySelector("[data-come-yes]").getBoundingClientRect();
    return { foot: Math.round(b.bottom), room: Math.round(document.querySelector("[data-tab-bar] > div")?.getBoundingClientRect().top ?? innerHeight), wide: document.documentElement.scrollWidth - innerWidth };
  });
  must(first.scene === "church" && first.bars === 1 && [en["come.from"].replace("{name}", NAME), "Sunday · 10:00 AM", CHURCH, WHERE, en["come.there"]].every((w) => read.includes(w)), "the friend's phone shows who asks, the day, the hour, the church, and what happens there");
  must(fits.foot <= fits.room && fits.wide <= 0, `the whole question stands on the first screen, the answer too (${JSON.stringify(fits)})`);
  await tap(yes);
  await friend.page.waitForTimeout(1600);
  const at = await friend.head();
  must(at.scene === "door" && at.title === en["come.see"], `yes: the church has come near, and its door stands open (${JSON.stringify(at)})`);
  await friend.page.screenshot({ path: path.join(SHOTS, "come-yes-390.png") });
  await tap(friend.page.locator("[data-come-tell]"));
  await friend.page.waitForTimeout(300);
  must((await friend.sent())[0]?.text === "I'll come. See you on Sunday, January 10 at 10:00 AM.", "the one who asked is told in the friend's own message");
  await friend.link(hash);
  await friend.page.locator("[data-come-tell]").waitFor({ timeout: 15000 });
  const again = await friend.page.evaluate(() => ({ at: document.querySelector("article.come").dataset.at, walks: document.querySelector("article.come").hasAttribute("data-walk") }));
  must(again.at === "door" && !again.walks, `opened again, it stands at the door already (${JSON.stringify(again)})`);
  await tap(friend.page.locator("[data-come-back]"));
  await friend.page.waitForTimeout(1100);
  must((await friend.head()).scene === "church" && !(await friend.page.evaluate(() => localStorage.getItem("purify:coming"))), "and a friend who cannot come after all takes it back, and nothing of it is kept");
  // A letter lost on the way, and the day after.
  await friend.link(hash.slice(0, -3));
  await friend.page.locator('[data-come="broken"]').waitFor({ timeout: 15000 });
  must((await friend.words()).includes(en["come.broken"]), "a link that lost a part says so");
  must(friend.errors.length === 0, `no page errors${friend.errors.length ? ": " + friend.errors.slice(0, 2).join(" | ") : ""}`);
  await friend.ctx.close();
  const late = await phone(new Date("2027-01-11T12:00:00Z"));
  await late.link(hash);
  await late.page.locator('[data-come="passed"]').waitFor({ timeout: 15000 });
  const closed = await late.page.evaluate(() => document.body.innerText);
  must(closed.includes(en["come.passed"]) && ![NAME, CHURCH, WHERE, "10:00"].some((w) => closed.includes(w)), "the day after it is closed, and nothing that was written is on it");
  await late.ctx.close();
  const told = asked.filter((r) => [NAME, "Nicholas", "Springfield", hash.slice(1, 30)].some((w) => decodeURIComponent(r.split("#")[0]).includes(w)));
  must(asked.length > 20 && told.length === 0, `none of the ${asked.length} things the three phones asked for has a word of it${told.length ? ` (${told.slice(0, 2).join(" | ").slice(0, 200)})` : ""}`);
});

// 95. The heads of Theology (2.1). In Android 123 a picture filled their top under a clear bar: a round button lay on St. Basil's
// brow, a Father's words on his own mouth, and on a tablet the frame cut a crown. Every study and every step of the path opens
// under its subject's icon now, whole, with no word and no button on it, its name under it (or beside it on a phone's side), and
// a study's Begin on the first screen.
await section(95, async () => {
  console.log("\n95. The heads of Theology");
  const under = (rel) => fs.readdirSync(path.join(OUT, rel), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  const studies = under("theology").filter((s) => inBundle(OUT, `/theology/${s}/read/`)).map((s) => `/theology/${s}/`);
  const steps = under("theology/path").map((s) => `/theology/path/${s}/`);
  must(studies.length >= 25 && steps.length === 9, `the build carries every study and every step (${studies.length} and ${steps.length})`);
  const few = ["/theology/vestments/", "/theology/council-of-florence/", "/theology/holy-tradition/", "/theology/path/scripture/"];
  for (const { width, height, foot = 0, list, lang } of [
    { width: 390, height: 844, list: [...studies, ...steps] },
    { width: 360, height: 640, foot: 48, list: few },
    { width: 820, height: 1180, list: few },
    { width: 964, height: 434, list: few },
    { width: 390, height: 844, list: few, lang: "ar" },
  ]) {
    const { ctx, page, errors } = await open({ width, height, phone: true, ...(lang ? { set: { "CapacitorStorage.purify_locale": lang } } : {}) });
    if (foot) {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 24, topMax: 24, bottom: foot, bottomMax: foot, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
    }
    const wrong = [];
    for (const to of list) {
      await go(page, to);
      await page.waitForFunction(() => { const i = document.querySelector("[data-prayer-icon]"); return i?.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
      const icon = await onTheIcon(page, "[data-prayer-icon]");
      const head = await page.evaluate(() => {
        const i = document.querySelector("[data-prayer-icon]")?.getBoundingClientRect();
        const name = document.querySelector("h1")?.getBoundingClientRect();
        return {
          name: Boolean(i && name && (name.top >= i.bottom || name.left >= i.right || name.right <= i.left)),
          begin: Math.round(document.querySelector("[data-study-begin]")?.getBoundingClientRect().bottom ?? -1),
          tabs: Math.round(document.querySelector("[data-tab-bar] > div")?.getBoundingClientRect().top ?? innerHeight),
          wide: document.documentElement.scrollWidth - innerWidth,
        };
      });
      const study = !to.includes("/path/");
      if (!icon.whole || icon.over.length || !head.name || head.wide > 0 || (study && !(head.begin > 0 && head.begin <= head.tabs))) {
        wrong.push(`${to} ${icon.says}${icon.over.length ? `, on it ${icon.over.join(" ")}` : ""}${study ? `, Begin to ${head.begin} of ${head.tabs}` : ""}${head.wide > 0 ? `, ${head.wide}px too wide` : ""}`);
      }
    }
    must(wrong.length === 0, `${width}x${height}${lang ? ` (${lang})` : ""}: ${list.length} heads, each icon whole with nothing on it, the name clear of it, and a study's Begin on the first screen${wrong.length ? `; not so: ${wrong.join(" | ")}` : ""}`);
    must(errors.length === 0, `${width}x${height}${lang ? ` (${lang})` : ""}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// 96. Start here, as seven questions (2.1, N31), in a test build alone until his priest has read their words. Each question is a
// card with its icon whole, Christ's first and on the page itself; each answer a page of its own, the icon whole at its head and
// nothing on it, the question and the first lines on the first screen, one page to go on to, and the next question. Back leads to
// the seven from any of them, and the last has an end.
await section(96, async () => {
  console.log("\n96. Start here, as seven questions");
  if (!TEST_EXPORT) {
    console.log("  not in this export: the words wait for his priest, and /start is the old page (section 17)");
    return;
  }
  const slugs = fs.readdirSync(path.join(OUT, "start"), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== "first-liturgy").map((d) => d.name);
  must(slugs.length === 7, `the build carries a page for each of the seven (${slugs.length})`);
  for (const { width, height, foot = 0, lang, letters } of [
    { width: 390, height: 844 },
    { width: 434, height: 964, foot: 24 },
    { width: 360, height: 640, foot: 48 },
    { width: 820, height: 1180 },
    { width: 964, height: 434 },
    { width: 390, height: 844, lang: "ar" },
    { width: 390, height: 844, letters: 1.5 },
  ]) {
    const at = `${width}x${height}${lang ? ` (${lang})` : ""}${letters ? `, letters at ${letters}` : ""}`;
    const { ctx, page, errors } = await open({ width, height, phone: true, ...(lang ? { set: { "CapacitorStorage.purify_locale": lang } } : {}) });
    if (foot) {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 24, topMax: 24, bottom: foot, bottomMax: foot, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
    }
    if (letters) await page.addInitScript((k) => document.documentElement?.style.setProperty("--letters", String(k)), letters);
    await go(page, "/start/");
    await page.waitForFunction(() => { const i = document.querySelector("[data-question] img"); return i?.complete && i.naturalWidth > 0; }, null, { timeout: 20000 }).catch(() => {});
    const wall = await page.evaluate(() => {
      const wrong = [];
      const links = [...document.querySelectorAll("a[data-question]")];
      for (const a of links) {
        a.scrollIntoView({ block: "center" });
        const card = a.getBoundingClientRect();
        const pic = a.querySelector("[data-carry]").getBoundingClientRect();
        const name = a.querySelector(".start-card-name").getBoundingClientRect();
        const inside = (r) => r.left >= card.left - 1 && r.right <= card.right + 1 && r.top >= card.top - 1 && r.bottom <= card.bottom + 1;
        if (!inside(pic) || !inside(name) || pic.height < 90) wrong.push(`${a.dataset.question}: ${Math.round(pic.width)}x${Math.round(pic.height)} in ${Math.round(card.width)}x${Math.round(card.height)}`);
        if (!(name.top >= pic.bottom || name.left >= pic.right || name.right <= pic.left)) wrong.push(`${a.dataset.question}: its name lies on its picture`);
      }
      scrollTo(0, 0);
      const begin = document.querySelector("a[data-question] .ui-quiet")?.getBoundingClientRect();
      const tabs = document.querySelector("[data-tab-bar] > div")?.getBoundingClientRect().top ?? innerHeight;
      return { n: links.length, first: links[0]?.dataset.question, box: getComputedStyle(links[0]).backgroundColor, begin: begin ? Math.round(begin.bottom) : -1, tabs: Math.round(tabs), wide: document.documentElement.scrollWidth - innerWidth, wrong };
    });
    must(wall.n === 7 && wall.first === "christ" && wall.wrong.length === 0 && wall.wide <= 0, `${at}: seven questions, Christ's first, each picture whole in its place and no word on it${wall.wrong.length ? `; not so: ${wall.wrong.join(" | ")}` : ""}`);
    must(wall.box === "rgba(0, 0, 0, 0)" && wall.begin > 0 && wall.begin <= wall.tabs, `${at}: Christ's stands in no box, and its Begin is on the first screen (to ${wall.begin} of ${wall.tabs})`);
    await page.screenshot({ path: path.join(SHOTS, `start-wall-${width}${lang ?? ""}${letters ?? ""}.png`) });

    // From the first to the last by Next.
    await tap(page.locator("a[data-question]").first());
    await page.waitForFunction(() => document.querySelector("[data-question-page]"), null, { timeout: 15000 }).catch(() => {});
    const wrong = [];
    const seen = [];
    for (let i = 0; i < 7; i++) {
      await page.waitForFunction((n) => document.querySelectorAll("[data-question-page]").length === 1 && document.querySelector("[data-question-page]").dataset.questionPage !== n, seen.at(-1) ?? "", { timeout: 15000 }).catch(() => {});
      await page.waitForFunction(() => { const p = document.querySelector("[data-prayer-icon]"); const i = p?.matches("img") ? p : p?.querySelector("img"); return i?.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(700);
      const icon = await onTheIcon(page, "[data-question-page] [data-prayer-icon]");
      const head = await page.evaluate(() => {
        const i = document.querySelector("[data-prayer-icon]").getBoundingClientRect();
        const name = document.querySelector("h1").getBoundingClientRect();
        const text = document.querySelector(".start-answer-words > p").getBoundingClientRect();
        return {
          id: document.querySelector("[data-question-page]").dataset.questionPage,
          name: name.top >= i.bottom || name.left >= i.right || name.right <= i.left,
          lines: Math.round(text.top + 48),
          tabs: Math.round(document.querySelector("[data-tab-bar] > div")?.getBoundingClientRect().top ?? innerHeight),
          door: Boolean(document.querySelector("[data-question-door]")),
          next: Boolean(document.querySelector("[data-question-next]")),
          end: Boolean(document.querySelector("[data-question-end]")),
          wide: document.documentElement.scrollWidth - innerWidth,
          top: scrollY,
        };
      });
      seen.push(head.id);
      if (!icon.stands || icon.over.length || !head.name || head.wide > 0 || head.top > 1 || !head.door || head.next === (i === 6) || head.end !== (i === 6)) wrong.push(`${head.id} ${icon.says}${icon.over.length ? `, on it ${icon.over.join(" ")}` : ""}${head.top > 1 ? `, opened ${head.top}px down` : ""}`);
      if (!letters && head.lines > head.tabs) wrong.push(`${head.id}: its answer begins at ${head.lines - 48} of ${head.tabs}`);
      if (i === 0 || i === 6) await page.screenshot({ path: path.join(SHOTS, `start-${head.id}-${width}${lang ?? ""}${letters ?? ""}.png`) });
      if (i < 6) await tap(page.locator("a[data-question-next]").first());
    }
    must(new Set(seen).size === 7 && wrong.length === 0, `${at}: from the first question to the last by Next, each icon whole with nothing on it, its answer begun on the first screen, and one page to go on to${wrong.length ? `; not so: ${wrong.join(" | ")}` : ""}`);

    // The end is seen, and then one step back is the seven, each with its check and Begin gone.
    await page.locator("[data-question-end]").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector("[data-question-end]")?.dataset.read === "true", null, { timeout: 5000 }).catch(() => {});
    must(await page.evaluate(() => document.querySelector("[data-question-end]")?.dataset.read === "true"), `${at}: the last question's end closes its ring once it is on the screen`);
    await page.goBack();
    await page.waitForFunction(() => document.querySelectorAll("a[data-question]").length === 7, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(600);
    const back = await page.evaluate(() => ({ at: location.pathname, checks: document.querySelectorAll(".start-card-read").length, begin: document.querySelectorAll("a[data-question] .ui-quiet").length }));
    must(/^\/start\/?$/.test(back.at) && back.checks === 7 && back.begin === 0, `${at}: one step back is the seven, each with its check (${back.at}, ${back.checks} checks)`);
    must(errors.length === 0, `${at}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// 97. Your first Liturgy, made new (2.1, N27), in a test build alone until his priest has read its words. It asks nothing first:
// its first page says what the Liturgy is, and has one button; then six parts, each a page of its own. Ten answers, seen at once.
// What there is at the door, what is noticed and the service itself, each beside a plan of the church which stays on the screen
// while its part is read, its mark on the thing being read. The kind of church last, and an end with the day and the checklist.
await section(97, async () => {
  console.log("\n97. Your first Liturgy, made new");
  if (!TEST_EXPORT) {
    console.log("  not in this export: the words wait for his priest, and the guide is the old one (section 37)");
    return;
  }
  const en = JSON.parse(fs.readFileSync(path.resolve("lib/i18n/messages/en.json"), "utf8"));
  const PARTS = ["before-you-go", "when-you-get-there", "what-you-will-notice", "during-the-liturgy", "after-the-liturgy", "which-church", "you-are-ready"];
  const missing = PARTS.filter((slug) => !inBundle(OUT, `/start/first-liturgy/${slug}/`));
  must(missing.length === 0, `the build carries a page for each of the six parts and for the end${missing.length ? `; not ${missing.join(", ")}` : ""}`);
  const onPart = (page, slug) =>
    page.waitForFunction((to) => location.pathname.replace(/\/$/, "").endsWith(to) && document.querySelectorAll("[data-walk-page]").length === 1 && document.querySelector("h1#walk-title"), slug, { timeout: 15000 }).catch(() => {});
  for (const { width, height, foot = 0, lang, letters } of [
    { width: 390, height: 844 },
    { width: 434, height: 964, foot: 24 },
    { width: 360, height: 640, foot: 48 },
    { width: 820, height: 1180 },
    { width: 964, height: 434 },
    { width: 390, height: 844, lang: "ar" },
    { width: 390, height: 844, letters: 1.5 },
  ]) {
    const at = `${width}x${height}${lang ? ` (${lang})` : ""}${letters ? `, letters at ${letters}` : ""}`;
    const { ctx, page, errors } = await open({ width, height, phone: true, ...(lang ? { set: { "CapacitorStorage.purify_locale": lang } } : {}) });
    if (foot) {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 24, topMax: 24, bottom: foot, bottomMax: foot, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
    }
    if (letters) await page.addInitScript((k) => document.documentElement?.style.setProperty("--letters", String(k)), letters);
    await go(page, "/start/first-liturgy/");
    await page.waitForFunction(() => { const i = document.querySelector("img[data-prayer-icon]"); return i?.complete && i.naturalWidth > 0; }, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(500);
    const icon = await onTheIcon(page, "img[data-prayer-icon]");
    const open_ = await page.evaluate(() => ({
      begin: Math.round(document.querySelector("[data-walk-begin]")?.getBoundingClientRect().bottom ?? -1),
      tabs: Math.round(document.querySelector("[data-tab-bar] > div")?.getBoundingClientRect().top ?? innerHeight),
      parts: document.querySelectorAll("[data-walk-parts] a").length,
      asks: document.querySelectorAll("[data-route-content] [role=radio]").length,
      bars: document.querySelectorAll("[data-mobile-topbar]").length,
      wide: document.documentElement.scrollWidth - innerWidth,
    }));
    must(icon.whole && icon.over.length === 0 && (letters || (open_.begin > 0 && open_.begin <= open_.tabs)) && open_.parts === 6 && open_.asks === 0 && open_.bars === 1 && open_.wide <= 0, `${at}: the first page has its icon whole, one button on the first screen, six parts, and asks nothing (${icon.says}; Begin to ${open_.begin} of ${open_.tabs}; ${open_.parts} parts, ${open_.asks} questions, ${open_.bars} bar)`);
    await page.screenshot({ path: path.join(SHOTS, `walk-open-${width}${lang ?? ""}${letters ?? ""}.png`) });
    await tap(page.locator("[data-walk-begin]"));
    await onPart(page, PARTS[0]);
    await page.waitForTimeout(600);

    // Ten answers, all there without a tap, and one opened.
    const rows = page.locator("[data-plain-row]");
    const tall = await rows.nth(2).evaluate((e) => e.getBoundingClientRect().height);
    await tap(rows.nth(2).locator("summary"));
    await page.waitForTimeout(700);
    const row = await rows.nth(2).evaluate((e) => ({ open: e.open, tall: e.getBoundingClientRect().height, more: e.querySelector(".plain-more")?.textContent?.trim().length ?? 0 }));
    must((await rows.count()) === 10 && row.open && row.tall > tall + 30 && row.more > 60, `${at}: ten short answers, and a tap lets more down where it stands (${await rows.count()}, from ${Math.round(tall)} to ${Math.round(row.tall)}px)`);

    // The three parts beside the plan: read down to the end, the plan is always on the screen, and every item has its turn.
    const wrong = [];
    for (const [i, slug] of PARTS.slice(1, 4).entries()) {
      await tap(page.locator("[data-walk-next]"));
      await onPart(page, slug);
      await page.waitForTimeout(700);
      const seen = new Set();
      const off = [];
      const room = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const step = Math.max(40, Math.round(room / 60));
      for (let y = 0; y <= room + step; y += step) {
        await page.evaluate((to) => scrollTo(0, to), Math.min(y, room));
        await page.waitForTimeout(30);
        const now = await page.evaluate(() => {
          const plan = document.querySelector("[data-church-plan] svg").getBoundingClientRect();
          const bar = document.querySelector("[data-mobile-topbar]").getBoundingClientRect();
          const li = document.querySelector("[data-walk-item][data-here]");
          const name = li?.querySelector("h2").getBoundingClientRect();
          const box = li?.getBoundingClientRect();
          return { id: li?.dataset.walkItem, n: document.querySelectorAll("[data-here]").length, plan: plan.top >= bar.bottom - 1 && plan.bottom <= innerHeight + 1, item: Boolean(box && box.bottom > bar.bottom && box.top < innerHeight), name: Math.round(name?.top ?? -1) };
        });
        seen.add(now.id);
        if (!now.plan || now.n !== 1 || !now.item) off.push(`${y}: ${now.id}${now.plan ? "" : ", no plan"}${now.item ? "" : ", not on the screen"}`);
      }
      const all = await page.evaluate(() => [...document.querySelectorAll("[data-walk-item]")].map((li) => li.dataset.walkItem));
      const numbers = await page.evaluate(() => document.querySelector(".plan-mark text").textContent);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (room >= 24 && (seen.size !== all.length || numbers !== String(all.length))) off.push(`its turn: ${all.filter((id) => !seen.has(id)).join(", ") || `the mark says ${numbers}`}`);
      if (wide > 0) off.push(`${wide}px too wide`);
      if (off.length) wrong.push(`${slug}: ${off.slice(0, 3).join("; ")}`);
      await page.screenshot({ path: path.join(SHOTS, `walk-${i + 2}-${width}${lang ?? ""}${letters ?? ""}.png`) });
    }
    must(wrong.length === 0, `${at}: in the three parts at the church the plan stays on the screen, and its mark keeps to the one being read, each in its turn${wrong.length ? `; not so: ${wrong.join(" | ")}` : ""}`);

    await tap(page.locator("[data-walk-next]"));
    await onPart(page, PARTS[4]);
    await page.waitForTimeout(500);
    await tap(page.locator("[data-walk-next]"));
    await onPart(page, PARTS[5]);
    await page.waitForTimeout(600);
    const kinds = await page.locator("[data-walk-kind] [role=radio]").count();
    await tap(page.locator("[data-walk-kind] [role=radio]").first());
    await page.waitForFunction(() => document.querySelector("[data-walk-kind]")?.dataset.walkKind === "greek", null, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(700);
    const kind = await page.evaluate(() => ({ id: document.querySelector("[data-walk-kind]")?.dataset.walkKind, customs: document.querySelectorAll(".walk-customs > li").length, left: document.querySelectorAll("[data-walk-kind] [role=radio]").length }));
    must(kinds === 12 && kind.id === "greek" && kind.customs > 2 && kind.left === 0, `${at}: twelve kinds of church, and the chosen one alone with its customs under it (${kinds}, then ${kind.id}, ${kind.customs} customs)`);

    await tap(page.locator("[data-walk-next]"));
    await onPart(page, PARTS[6]);
    await page.waitForFunction(() => document.querySelector(".walk-end")?.dataset.read === "true", null, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(900);
    const boxes = page.getByRole("checkbox");
    const list = await page.evaluate(() => ({ closed: document.querySelector(".walk-end")?.dataset.read === "true", on: [...document.querySelectorAll("[role=checkbox]")].map((b) => b.getAttribute("aria-checked")).join(","), wide: document.documentElement.scrollWidth - innerWidth }));
    await page.screenshot({ path: path.join(SHOTS, `walk-ready-${width}${lang ?? ""}${letters ?? ""}.png`) });
    must(list.closed && list.on === "false,false,false,false,true,false" && list.wide <= 0, `${at}: at the end the ring closes, and the checklist knows the Liturgy's part was read (${list.on})`);
    await tap(page.getByRole("radio").nth(1));
    await tap(boxes.first());
    await page.waitForTimeout(500);

    // One step back is the first page, read through: its checks, and the reader's own plan.
    await page.goBack();
    await page.waitForFunction(() => document.querySelector("[data-walk-opening]"), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(700);
    const back = await page.evaluate(() => ({ at: location.pathname.replace(/\/$/, ""), checks: document.querySelectorAll("[data-walk-parts] svg.mx-auto").length, plan: document.querySelector("[data-walk-plan]")?.textContent?.trim() ?? "" }));
    must(back.at === "/start/first-liturgy" && back.checks === 6 && /2/.test(back.plan) && back.plan.length > 12, `${at}: one step back is the first page, every part with its check, and the reader's plan with its day (${back.at}, ${back.checks} checks, "${back.plan}")`);
    must(errors.length === 0, `${at}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Why: the source's own words, and a door to its page, opened on them.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, `/start/first-liturgy/${PARTS[1]}/`);
    await page.waitForFunction(() => document.querySelectorAll("[data-plain-note]").length >= 3, null, { timeout: 20000 }).catch(() => {});
    const note = page.locator('[data-walk-item="icons"] [data-plain-note]');
    await tap(note.locator("summary"));
    await page.waitForTimeout(800);
    const why = await note.evaluate((e) => ({ open: e.open, quote: e.querySelector("blockquote")?.textContent ?? "", href: e.querySelector("figure a")?.getAttribute("href") ?? "" }));
    must(why.open && why.quote.includes("honour which is paid to the image passes on"), "why people kiss icons opens the Seventh Council's words where they stand");
    await tap(note.locator("figure a"));
    await page.waitForFunction(() => location.pathname.includes("/councils/second-nicaea/"), null, { timeout: 15000 }).catch(() => {});
    must(new URL(page.url()).pathname.startsWith("/councils/second-nicaea/the-decree-on-the-holy-icons"), `and its door opens the decree itself (${new URL(page.url()).pathname})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // A reader who has read it through opens their plan from Today, and who is half way goes on there.
  {
    const plan = { v: 1, kind: "greek", date: "2026-10-18", step: "ready", furthest: 8, done: true, reached: 7, checked: ["time"], hiddenFor: null };
    const { ctx, page } = await open({ width: 390, height: 844, phone: true, set: { "purify:firstLiturgy": JSON.stringify(plan) } });
    await page.clock.setFixedTime(new Date("2026-10-14T10:30:00"));
    await go(page, "/");
    await page.waitForFunction(() => !!document.querySelector("#first-liturgy-reminder"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    const door = await page.evaluate(() => document.querySelector("#first-liturgy-reminder")?.closest("section")?.querySelector("a")?.getAttribute("href") ?? "");
    must(door.replace(/\/$/, "") === `/start/first-liturgy/${PARTS[6]}`, `Today's reminder opens the reader's own plan (${door || "no door"})`);
    await ctx.close();
  }
  {
    const { ctx, page } = await open({ width: 390, height: 844, phone: true, set: { "purify:firstLiturgy": JSON.stringify({ v: 1, reached: 3 }) } });
    await go(page, "/start/first-liturgy/");
    await page.waitForFunction((word) => document.querySelector("[data-walk-begin]")?.textContent?.startsWith(word), en["common.continue"], { timeout: 15000 }).catch(() => {});
    const on = await page.evaluate(() => ({ says: document.querySelector("[data-walk-begin]")?.textContent ?? "", to: document.querySelector("[data-walk-begin]")?.getAttribute("href") ?? "" }));
    must(on.says.startsWith(en["common.continue"]) && on.to.replace(/\/$/, "").endsWith(PARTS[2]), `who stopped in part 3 goes on there ("${on.says}", ${on.to})`);
    await ctx.close();
  }
});

// 98. The councils in plain words (2.1, N39), in a test build alone until his priest has read them. The list says what a council
// is and asks the question each of the seven answered; a council's page begins with the short answer; a hard word opens its note
// under the paragraph, one at a time, and the text above it never moves; and the row "In plain words" puts all of it away, for
// every council at once. It is on for everyone, and off for who has said that they are Orthodox.
// lib/clarity/__tests__/notes.test.ts holds the source.
await section(98, async () => {
  console.log("\n98. The councils in plain words");
  const ONE = "/councils/first-nicaea/";
  const read = (page) =>
    page.evaluate(() => ({
      row: document.querySelector("[data-plain-words]")?.dataset.plainWords ?? "",
      answer: document.querySelector("[data-council-plain]")?.textContent?.trim().length ?? 0,
      words: document.querySelectorAll("[data-hard-word]").length,
      notes: document.querySelectorAll(".hard-note").length,
      wide: document.documentElement.scrollWidth - innerWidth,
      waits: /review/i.test(document.querySelector("main")?.textContent ?? ""),
    }));
  const turned = (page, to) => page.waitForFunction((t) => document.querySelector("[data-plain-words]")?.dataset.plainWords === t, to, { timeout: 15000 }).catch(() => {});

  for (const [width, height, phone, lang, letters] of [
    [390, 844, true],
    [360, 740, true],
    [844, 390, true],
    [834, 1194, true],
    [390, 844, true, "ar"],
    [390, 844, true, null, "1.5"],
  ]) {
    const set = { ...(lang ? { "purify:locale": lang } : {}), ...(letters ? { "purify:textscale": letters } : {}) };
    const { ctx, page, errors } = await open({ width, height, phone, set });
    const at = `${width}x${height}${lang ? `, ${lang}` : ""}${letters ? `, letters at ${letters}` : ""}`;
    await go(page, "/councils/");
    if (!(await page.locator("[data-council-card]").count())) {
      console.log("  --  not a test build: the councils' list is the old one (section 75)");
      await ctx.close();
      return;
    }
    const list = await page.evaluate(() => ({
      asks: [...document.querySelectorAll("[data-council-card] .council-card-asks")].map((e) => e.textContent.trim()),
      over: [...document.querySelectorAll("[data-council-card]")].filter((a) => {
        const words = a.querySelector(".council-card-words").getBoundingClientRect();
        const picture = a.querySelector(".council-card-picture").getBoundingClientRect();
        return words.left < picture.right - 1 && words.right > picture.left + 1 && words.top < picture.bottom - 1 && words.bottom > picture.top + 1;
      }).length,
      rows: [...document.querySelectorAll("[data-council-row]")].filter((a) => a.querySelector(".ui-words small")?.textContent.trim()).length,
      wide: document.documentElement.scrollWidth - innerWidth,
    }));
    must(list.asks.length === 7 && new Set(list.asks).size === 7 && list.over === 0 && list.rows === 12 && list.wide <= 0, `${at}: the seven are seven questions, no word on an icon, and the twelve local ones say what each was about (${list.asks.length}, ${list.over} over, ${list.rows}, ${list.wide}px over)`);
    await page.screenshot({ path: path.join(SHOTS, `councils-plain-${width}${lang ?? ""}${letters ?? ""}.png`) });

    await tap(page.locator('[data-council-card="first-nicaea"]'));
    await page.waitForFunction((to) => location.pathname === to && document.querySelector("[data-council-plain]"), ONE, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(900);
    const first = await read(page);
    must(first.row === "on" && first.answer > 200 && first.words > 15 && first.notes === 0 && first.wide <= 0 && !first.waits, `${at}: a council begins with its short answer, and its hard words are marked, none of them open (${first.answer} letters, ${first.words} words, ${first.wide}px over)`);

    // A word opens its note under its own paragraph, and the word stays where it was under the finger.
    const word = page.locator("[data-hard-word]").nth(2);
    await word.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(400);
    const from = await word.evaluate((e) => e.getBoundingClientRect().top);
    await word.click({ position: { x: 8, y: 8 } });
    await page.waitForSelector(".hard-note", { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(900);
    const open1 = await word.evaluate((e) => {
      const note = document.querySelector(".hard-note");
      const mine = document.getElementById(e.getAttribute("aria-controls"));
      const box = note?.getBoundingClientRect();
      return { top: e.getBoundingClientRect().top, open: e.getAttribute("aria-expanded"), n: document.querySelectorAll(".hard-note").length, mine: Boolean(mine && note && mine.contains(note)), seen: Boolean(box && box.bottom <= innerHeight && box.top > 0), wide: document.documentElement.scrollWidth - innerWidth };
    });
    must(open1.open === "true" && open1.n === 1 && open1.mine && Math.abs(open1.top - from) <= (open1.seen ? 400 : 1) && open1.seen && open1.wide <= 0, `${at}: a hard word opens its note under its own paragraph, whole on the screen (${open1.n} open, the word moved ${Math.round(open1.top - from)}px)`);
    await page.screenshot({ path: path.join(SHOTS, `councils-note-${width}${lang ?? ""}${letters ?? ""}.png`) });
    await word.click({ position: { x: 8, y: 8 } });
    await page.waitForFunction(() => !document.querySelector(".hard-note"), null, { timeout: 5000 }).catch(() => {});
    must((await read(page)).notes === 0, `${at}: a second tap puts it away`);

    // The switch puts all of it away, and the next council knows.
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(300);
    await tap(page.locator("[data-plain-words] [role=switch]"));
    await turned(page, "off");
    await page.waitForTimeout(700);
    const off = await read(page);
    must(off.row === "off" && off.answer === 0 && off.words === 0 && off.wide <= 0, `${at}: the switch leaves the account alone, with no mark in it (${off.row}, ${off.answer} letters, ${off.words} words)`);
    await go(page, "/councils/gangra/");
    await turned(page, "off");
    const next = await read(page);
    must(next.row === "off" && next.words === 0, `${at}: and the next council knows (${next.row}, ${next.words} words)`);
    must(errors.length === 0, `${at}: no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }

  // Whoever has said that they are Orthodox has the account alone, and can ask for the plain words with one tap.
  {
    const { ctx, page } = await open({ width: 390, height: 844, phone: true, set: { "purify:level": "practicing" } });
    await go(page, ONE);
    await turned(page, "off");
    await page.waitForTimeout(500);
    const was = await read(page);
    await tap(page.locator("[data-plain-words] [role=switch]"));
    await turned(page, "on");
    await page.waitForTimeout(700);
    const now = await read(page);
    must(was.row === "off" && was.answer === 0 && was.words === 0 && now.row === "on" && now.answer > 200 && now.words > 15, `a reader who is Orthodox has the account alone, and one tap explains it (${was.words}, then ${now.words} words)`);
    await ctx.close();
  }

  // Every council's page has its words, and a note's own door opens the page it names.
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844, phone: true });
    await go(page, "/councils/");
    const all = await page.evaluate(() => [...document.querySelectorAll("[data-council-card], [data-council-row]")].map((a) => a.getAttribute("href")));
    const bare = [];
    for (const href of all) {
      await go(page, href);
      await turned(page, "on");
      await page.waitForTimeout(150);
      const r = await read(page);
      if (r.words < 3 || r.wide > 0 || r.waits) bare.push(`${href}: ${r.words} words, ${r.wide}px over${r.waits ? ", speaks of a review" : ""}`);
    }
    must(all.length === 19 && bare.length === 0, `all nineteen councils have their hard words marked, and none says that a text awaits review (${bare.slice(0, 3).join("; ") || all.length})`);
    await go(page, ONE);
    await turned(page, "on");
    const word = page.locator('[data-hard-word="arianism"]');
    await word.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(300);
    await word.click();
    const door = page.locator(".hard-note a");
    await door.waitFor({ timeout: 5000 }).catch(() => {});
    const to = (await door.getAttribute("href").catch(() => null)) ?? "";
    await page.waitForTimeout(700);
    await tap(door);
    await page.waitForFunction((t) => t && location.pathname.startsWith(t), to, { timeout: 15000 }).catch(() => {});
    must(to.length > 1 && new URL(page.url()).pathname.startsWith(to), `a note's door opens the page that says more (${to})`);
    must(errors.length === 0, `no page errors${errors.length ? ": " + errors.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

// Section 99: the page of Purify Plus (the update notes' N72), and what lies under its prices. On January 2, 2027, from 1024
// wide, the price, the renewal line, Restore, Terms and Privacy stood see-through over the pictures of the parts. So every word
// of the plans' foot is asked what its ground is, at the top of the page and with the parts passing: the foot's own while it is
// held over them, or, where it stands in a column of its own, that column's. What the stores ask to see is in sight each time,
// and from 1024 wide nothing stands over a part at all. Then the sheet a lock opens, over Today: the same, and under its last
// line there is one plain ground down to its edge, inside its round corners. On a tablet the parts were seen there as a
// hairline, and its foot stood out of the corners. The phone's store is stood in for (scripts/lib/phone-store.mjs),
// and so is the reader (scripts/lib/phone-reader.mjs).
await section(99, async () => {
  console.log("\n98. The page of Purify Plus, and what lies under its prices");
  const { phoneStore } = await import("./lib/phone-store.mjs");
  const { default: sharp } = await import("sharp");
  const { phoneReader } = await import("./lib/phone-reader.mjs");
  const who = phoneReader(OUT);
  // The stand-in is the store's plugin alone: the phone's others are not there to answer.
  const faults = (errors) => errors.filter((e) => !/plugin is not implemented/.test(e));
  const feet = (page) =>
    page.evaluate(() => {
      const dock = document.querySelector("[role=dialog] [data-plans-dock]") ?? document.querySelector("[data-plans-dock]");
      if (!dock) return null;
      const held = getComputedStyle(dock).position === "sticky";
      const ground = (el) => {
        const { backgroundColor: c, backgroundImage } = getComputedStyle(el);
        const alpha = /(?:rgba\([^)]*,|\/)\s*([\d.]+)\)$/.exec(c);
        return backgroundImage !== "none" || (c !== "transparent" && (!alpha || Number(alpha[1]) === 1));
      };
      const gone = (el) => {
        for (let e = el; e && e !== dock; e = e.parentElement) if (Number(getComputedStyle(e).opacity) < 0.1) return true;
        return false;
      };
      const through = [];
      let words = 0;
      const walker = document.createTreeWalker(dock, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const said = (n.textContent ?? "").trim();
        if (!said || gone(n.parentElement)) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
          if (r.width < 2 || r.height < 2) continue;
          for (const x of [r.left + 1, r.left + r.width / 2, r.right - 1]) {
            const stack = document.elementsFromPoint(x, r.top + r.height / 2);
            if (!stack.length || !dock.contains(stack[0])) continue;
            words += 1;
            const under = stack.find(ground);
            if (!under || !(dock.contains(under) || (!held && under.contains(dock)))) through.push(`${said.slice(0, 24)} over ${under?.closest("[data-plus-feature]") ? "a part of Plus" : (under?.tagName.toLowerCase() ?? "nothing")}`);
          }
        }
      }
      const inSight = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!at && (el.contains(at) || at.contains(el));
      };
      const pay = dock.querySelector("[data-dock-pay]");
      const asked = { price: pay?.querySelector("p"), restore: [...(pay?.querySelectorAll("button") ?? [])].at(-1), terms: pay?.querySelector('a[href*="terms"]'), privacy: pay?.querySelector('a[href*="privacy"]') };
      const scope = dock.closest("[role=dialog]") ?? document;
      const parts = [...scope.querySelectorAll("[data-plus-feature]")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
      const d = dock.getBoundingClientRect();
      return {
        held, words, through: [...new Set(through)],
        unseen: Object.entries(asked).filter(([, el]) => !inSight(el)).map(([k]) => k),
        price: /\$\d/.test(asked.price?.textContent ?? ""),
        over: parts.filter((r) => r.left < d.right - 1 && r.right > d.left + 1).length,
        first: parts[0] ? { w: Math.round(parts[0].width), whole: parts[0].bottom <= innerHeight } : null,
      };
    });
  const reader = async (width, height) => {
    const opened = await open({ width, height, phone: true, set: who.set });
    await phoneStore()(opened.ctx);
    await who.answer(opened.ctx);
    const cdp = await opened.ctx.newCDPSession(opened.page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 24, topMax: 24, bottom: 20, bottomMax: 20, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
    const { page } = opened;
    const at = `${width}x${height}`;
    const wide = width >= 1024;
    const plans = () => page.waitForFunction(() => document.querySelectorAll("[data-plan-choice] [data-plan]").length === 2, null, { timeout: 9000 }).catch(() => {});
    const look = async (where) => {
      const f = await feet(page);
      must(
        !!f && f.words > 9 && f.through.length === 0 && f.unseen.length === 0 && f.price,
        `${at}, ${where}: nothing is seen through the prices, and the price, Restore, Terms and Privacy are in sight (${f ? `${f.held ? "held over the parts" : "in its own column"}; ${f.words} places asked${f.through.length ? `; through: ${f.through.slice(0, 3).join(", ")}` : ""}${f.unseen.length ? `; not in sight: ${f.unseen.join(", ")}` : ""}` : "no plans"})`,
      );
      if (wide && f) must(!f.held && f.over === 0, `${at}, ${where}: the plans stand beside the parts, not over them (${f.over} parts under them)`);
      return f;
    };
    return { ...opened, at, wide, plans, look };
  };
  for (const [width, height] of [[360, 640], [390, 844], [834, 1194], [1024, 1100], [1180, 820], [1280, 800]]) {
    const { ctx, page, errors, at, wide, plans, look } = await reader(width, height);
    await go(page, "/pricing/");
    await plans();
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(SHOTS, `plus-page-${at}.png`) });
    const first = await look("as it opens");
    if (wide && first) must(first.first?.whole && first.first.w <= 600, `${at}: the first part is whole in sight, ${first.first?.w}px wide`);
    await page.evaluate(() => window.scrollTo(0, 420));
    await page.waitForTimeout(700);
    await look("with the parts passing");
    await page.evaluate(() => window.scrollTo(0, 0));
    await tap(page.getByRole("button", { name: /^(Purify )?Pro$/ }).first());
    await plans();
    await page.waitForTimeout(500);
    await look("Pro");
    must(faults(errors).length === 0, `no page errors${faults(errors).length ? ": " + faults(errors).slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
  for (const [width, height] of [[390, 844], [834, 1194], [1024, 1100], [1180, 820]]) {
    const { ctx, page, errors, at, plans, look } = await reader(width, height);
    await go(page, "/");
    await tap(page.getByRole("button", { name: /^(Purify )?Plus$/ }).first());
    await plans();
    await page.waitForTimeout(1600);
    await page.screenshot({ path: path.join(SHOTS, `plus-sheet-${at}.png`) });
    await look("the sheet over Today");
    const foot = await page.evaluate(() => {
      const dock = document.querySelector("[role=dialog] [data-plans-dock]");
      const panel = dock?.closest(".ui-sheet");
      if (!panel) return null;
      const [p, d] = [panel.getBoundingClientRect(), dock.getBoundingClientRect()];
      const last = Math.max(...[...dock.querySelectorAll("[data-dock-pay] :is(a, button)")].map((e) => e.getBoundingClientRect().bottom));
      const c = getComputedStyle(panel);
      return { x: Math.max(d.left, p.left + 30), right: Math.min(d.right, p.right - 30), y: last, bottom: Math.min(p.bottom, innerHeight), card: p.bottom < innerHeight - 2, radius: Number.parseFloat(c.borderBottomLeftRadius), cut: c.overflowX !== "visible" };
    });
    if (foot) {
      const clip = { x: Math.ceil(foot.x), y: Math.ceil(foot.y), width: Math.floor(foot.right) - Math.ceil(foot.x), height: Math.floor(foot.bottom - 2) - Math.ceil(foot.y) };
      const { data, info } = await sharp(await page.screenshot({ clip })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      let most = 0;
      for (let i = 0; i < data.length; i += 1) most = Math.max(most, Math.abs(data[i] - data[i % info.channels]));
      must(most <= 3, `${at}: under the sheet's last line there is one plain ground down to its edge (${clip.height} points, ${most} of 255 between any two places)`);
    }
    must(!!foot && (!foot.card || (foot.radius > 0 && foot.cut)), `${at}: ${foot?.card ? "the sheet is a card, and its foot keeps inside its round corners" : "the sheet stands on the screen's foot"}`);
    must(faults(errors).length === 0, `no page errors${faults(errors).length ? ": " + faults(errors).slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
});

await browser.close();
if (!everySection) console.log(`\nOnly the sections chosen were walked: ${walked.join(", ") || "none"}.`);
console.log(failed ? `\n${failed} check(s) failed.` : "\nEvery check passed.");
process.exit(failed ? 1 : 0);
