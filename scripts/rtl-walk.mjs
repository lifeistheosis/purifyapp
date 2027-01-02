// English reads left to right under Arabic and Urdu (1.9, build 90 note 4).
//
// The app's words are English; only its interface is in 21 languages. Under
// Arabic or Urdu the whole page runs right to left, and English inherits that
// unless it says otherwise, so the rule is that words say their language and
// their direction together (lib/i18n/textDir.ts; the code is read by
// lib/i18n/__tests__/textDirection.test.ts). This reads what the export draws.
//
// One page of every route the export carries, reached the app's way (as
// scripts/stripe-walk.mjs reaches them), in Arabic and in Urdu. A block of
// English is the innermost block whose words hold no Arabic letters and 12 or
// more Latin ones. It fails when it runs right to left, or when the language
// it is announced in is the page's own (no lang nearer than <html>), and the
// walk names the route, the element and its first words. A block the reader
// writes (the journal, a note) says dir="auto" and may be either.
//
// It also reads the lines themselves (2026-12-25). Pieces of English can each
// say they run left to right and still stand in the page's order where two of
// them share a line: run as paragraphs, the Bible's verses did, so John 1 ended
// "And he saith unto things than these." The block that holds the lines sets
// their order, so it says its direction too.
//
//   npm run build:android, then: node scripts/rtl-walk.mjs [out dir] [--only /path,/path] [--lang ar,ur]
//   node scripts/rtl-walk.mjs --self-test   (proves the measure on a page of its own; needs no export)

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { chromium } from "playwright";

import { NATIVE_UA, go, serveLikeTheShell } from "./lib/shell-server.mjs";
import { waitingLine } from "./lib/waiting-words.mjs";

/**
 * The blocks of English on the page that run right to left or are announced
 * in the page's language. Runs in the page. Exported for checkMock-style use.
 */
export function englishOutOfPlace() {
  const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
  const LATIN = /[A-Za-zÀ-ɏ]/g;
  const page = (document.documentElement.getAttribute("lang") || "").toLowerCase();
  const BLOCK = new Set(["block", "list-item", "flex", "grid", "table-cell", "table-caption", "flow-root", "inline-block"]);
  const isBlock = (el) => BLOCK.has(getComputedStyle(el).display);
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  };
  const english = (text) => !ARABIC.test(text) && (text.match(LATIN) || []).length >= 12;
  const out = [];
  for (const el of document.body.querySelectorAll("*")) {
    if (!isBlock(el) || !visible(el)) continue;
    if (["SCRIPT", "STYLE", "SVG", "NOSCRIPT", "TEXTAREA", "INPUT"].includes(el.tagName)) continue;
    const text = (el.innerText || "").replace(/\s+/g, " ").trim();
    if (!english(text)) continue;
    // Innermost: no block inside it holds a block of English of its own.
    const inner = [...el.querySelectorAll("*")].some((c) => isBlock(c) && visible(c) && english((c.innerText || "").replace(/\s+/g, " ").trim()));
    if (inner) continue;
    // A reader's own words may be in any language: they say dir="auto" and run as they are written.
    if (el.closest('[dir="auto"]')) continue;
    // Each run of English words where it sits: a row keeps the page's direction (its chevron, its
    // order) while the English inside it says its language and runs left to right.
    const why = new Set();
    let lang = page;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!(n.textContent.match(LATIN) || []).length) continue;
      const at = n.parentElement;
      if (!at || at.closest('[dir="auto"]')) continue;
      const said = at.closest("[lang]");
      const own = ((said && said !== document.documentElement ? said.getAttribute("lang") : page) || page).toLowerCase();
      if (getComputedStyle(at).direction === "rtl") why.add("runs right to left");
      if (own === page) {
        why.add(`is announced as ${page || "the page's language"}`);
        lang = own;
      } else if (lang === page) lang = own;
    }
    if (!why.size) continue;
    const cls = (el.getAttribute("class") || "").split(/\s+/).filter(Boolean).slice(0, 4).join(".");
    out.push({ tag: el.tagName.toLowerCase(), id: el.closest("[id]")?.id ?? "", cls, lang, why: [...why].join(" and "), words: text.slice(0, 60) });
  }

  // The lines: two pieces of English that follow each other in the text and share a line stand left then
  // right. Read block by block, whatever else the block holds (a verse's own door for a screen reader is in
  // the reader's language, and drawn nowhere). One run of English has a space or a verse's number between its
  // pieces. Any mark there parts them, a list (Matthew · Mark) or a name with its handle in brackets: those
  // are things named in the page's own line, and keep its order.
  const LETTER = /\p{L}/u;
  const HAS_LATIN = /[A-Za-zÀ-ɏ]/;
  const drawn = (el) => {
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === "none" || s.visibility === "hidden" || s.clipPath === "inset(50%)" || p.classList.contains("sr-only")) return false;
    }
    return true;
  };
  const holder = (el) => {
    let p = el;
    while (p && ["inline", "contents"].includes(getComputedStyle(p).display)) p = p.parentElement;
    return p;
  };
  const last = new Map();
  const told = new Map();
  const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = nodes.nextNode(); n; n = nodes.nextNode()) {
    const words = n.textContent.replace(/\s+/g, " ").trim();
    const at = n.parentElement;
    if (!words || !at || ["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA"].includes(at.tagName) || !drawn(at)) continue;
    const block = holder(at);
    if (!block) continue;
    // Another tongue's words, or a mark, part the two: nothing to compare across them.
    if (LETTER.test(words) ? ARABIC.test(words) || !HAS_LATIN.test(words) : !/^[\p{N}\s]+$/u.test(words)) {
      last.delete(block);
      continue;
    }
    if (!LETTER.test(words)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0.5);
    if (!rects.length) continue;
    const before = last.get(block);
    last.set(block, { rect: rects.at(-1), words });
    if (!before) continue;
    const a = before.rect;
    const b = rects[0];
    const shared = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (shared > Math.min(a.height, b.height) / 2 && b.right <= a.left + 1) {
      const had = told.get(block);
      if (had) had.times++;
      else told.set(block, { times: 1, words: `${before.words.slice(-24)} ... ${words.slice(0, 24)}` });
    }
  }
  for (const [el, { times, words }] of told) {
    const cls = (el.getAttribute("class") || "").split(/\s+/).filter(Boolean).slice(0, 4).join(".");
    out.push({ tag: el.tagName.toLowerCase(), id: el.closest("[id]")?.id ?? "", cls, lang: "", why: `lays its English out of order where pieces meet, ${times} time${times === 1 ? "" : "s"}`, words });
  }
  return out;
}

/**
 * A row's English words stand beside its mark (1.9, build 90 note 4, the rows' rule, decided on
 * the arbiter's word of 2026-11-10 after the Fable Theology chat saw it). Under Arabic and Urdu a
 * row runs from the right, its mark (an icon, a picture, a chevron) at its start; an element that
 * says dir="ltr" in it keeps its words left to right but aligns them to the row's start, beside
 * the mark, with rtl:text-right. Left alone, a name that fills the row's width stood at the far
 * side of it. A block of prose (a verse, a paragraph) is no row's name: it keeps to the left edge
 * as English does. Runs in the page; returns each English name standing more than 16px from the
 * row's start side, where a row is a horizontal flex box within three levels up that also holds
 * a mark outside the name. Centred words and words already aligned to the row are not counted.
 */
export function namesAwayFromMark() {
  const out = [];
  for (const el of document.querySelectorAll('[dir="ltr"]')) {
    const r = el.getBoundingClientRect();
    if (r.width < 40 || r.height < 8) continue;
    const s = getComputedStyle(el);
    if (s.display === "inline" || s.visibility === "hidden" || el.classList.contains("sr-only") || el.closest("[aria-hidden='true']")) continue;
    if (["center", "-webkit-center", "right", "end"].includes(s.textAlign)) continue;
    let row = null;
    for (let p = el.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) {
      const ps = getComputedStyle(p);
      if ((ps.display === "flex" || ps.display === "inline-flex") && !ps.flexDirection.startsWith("column")) {
        if ([...p.querySelectorAll("svg, img, picture")].some((m) => !el.contains(m) && m.getBoundingClientRect().width > 6)) {
          row = p;
          break;
        }
      }
    }
    if (!row || getComputedStyle(row).direction !== "rtl") continue;
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((x) => x.width > 0);
    if (!rects.length) continue;
    const gap = Math.round(r.right - Math.max(...rects.map((x) => x.right)));
    if (gap > 16) out.push({ tag: el.tagName.toLowerCase(), id: el.closest("[id]")?.id ?? "", cls: [...el.classList].slice(0, 4).join("."), gap, words: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60) });
  }
  return out;
}

const SELF_TEST = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"></head><body style="width:390px">
<h1>عنوان الصفحة</h1>
<p id="bare">In the beginning was the Word, and the Word was with God.</p>
<p id="lang-only" lang="en">In the beginning was the Word, and the Word was with God.</p>
<p id="both" lang="en" dir="ltr">In the beginning was the Word, and the Word was with God.</p>
<p id="name-inside">قال القديس John Chrysostom في عظته</p>
<p id="own" dir="auto">My own note about this verse, in English.</p>
<a id="row" href="#" style="display:flex"><span lang="en" dir="ltr">St. John Chrysostom, Homilies on Matthew 1</span><span>›</span></a>
<a id="row-bare" href="#" style="display:flex"><span>St. John Chrysostom, Homilies on Matthew 2</span><span>›</span></a>
<div id="run-on"><span lang="en" dir="ltr">In the beginning</span> <span lang="en" dir="ltr">was the Word.</span></div>
<div id="run-on-directed" dir="ltr"><span lang="en">In the beginning</span> <span lang="en">was the Word.</span></div>
<div id="run-on-numbered"><p lang="en" dir="ltr" style="display:inline"><sup>1</sup> In the beginning.</p> <p lang="en" dir="ltr" style="display:inline"><sup>2</sup> The same was.</p></div>
<p id="list">إقرأ أيضا <span lang="en" dir="ltr">Matthew</span> · <span lang="en" dir="ltr">Mark</span></p>
<p id="handle"><strong lang="en" dir="ltr">Markos</strong> (<a href="#" lang="en" dir="ltr">his own page</a>) يشارك التطبيق</p>
<a id="named-row" href="#" style="display:flex;width:390px"><svg width="20" height="20"></svg><span lang="en" dir="ltr" style="flex:1">The Holy Trinity</span></a>
<a id="named-row-beside" href="#" style="display:flex;width:390px"><svg width="20" height="20"></svg><span lang="en" dir="ltr" style="flex:1;text-align:right">The Holy Trinity</span></a>
</body></html>`;

async function selfTest(browser) {
  const page = await browser.newPage();
  await page.setContent(SELF_TEST);
  const found = await page.evaluate(englishOutOfPlace);
  const far = await page.evaluate(namesAwayFromMark);
  await page.close();
  // The bare paragraph and the one with lang alone fail, each for its reason; lang with dir, an
  // English name inside Arabic and a reader's own note pass.
  const got = Object.fromEntries(found.map((f) => [f.id, f.why]));
  // A row of the page's whose English says its language and runs left to right passes; the same row bare fails.
  const want = { bare: "runs right to left and is announced as ar", "lang-only": "runs right to left", "row-bare": "runs right to left and is announced as ar", "run-on": "lays its English out of order where pieces meet, 1 time", "run-on-numbered": "lays its English out of order where pieces meet, 1 time" };
  // A row's English name at the row's far side fails; the same name aligned beside its mark, and prose, pass.
  const farIds = far.map((f) => f.id);
  const ok = JSON.stringify(got) === JSON.stringify(want) && JSON.stringify(farIds) === JSON.stringify(["named-row"]);
  console.log(ok ? "self-test: an unmarked block, one with lang alone and a bare row fail, and so do pieces of English that share a line in the page's order; lang with dir, pieces whose block runs left to right, a list of names, a name and its handle, a row whose English says both, an English name inside Arabic and a reader's own note pass; a row's English name at its far side fails, beside its mark passes" : `self-test FAILED: found ${JSON.stringify(got)} and rows ${JSON.stringify(farIds)}, wanted ${JSON.stringify(want)} and ["named-row"]`);
  return ok;
}

/** Every page in app/ as its route: /saints/[slug] and the rest, groups and private folders left out. */
function patterns(dir = "app", parts = []) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) {
      if (name === "api" || name.startsWith("_") || name.startsWith("@") || name === "__tests__") continue;
      out.push(...patterns(full, /^\(.*\)$/.test(name) ? parts : [...parts, name]));
    } else if (/^page\.(tsx|ts|jsx|js|mdx)$/.test(name)) {
      out.push(parts);
    }
  }
  return out;
}

/** The export's pages, as the app's addresses: every folder with its payload, and the front door. */
function exported(dir, rel = "") {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (!fs.statSync(full).isDirectory() || name === "_next") continue;
    const at = `${rel}/${name}`;
    if (fs.existsSync(path.join(full, "index.txt"))) out.push(at);
    out.push(...exported(full, at));
  }
  return out;
}

function screens(OUT) {
  const pages = ["/", ...exported(OUT).sort()];
  const chosen = [];
  for (const parts of patterns()) {
    const re = new RegExp(
      `^${parts.map((p) => `/${/^\[\[?\.\.\./.test(p) ? ".+" : /^\[.*\]$/.test(p) ? "[^/]+" : p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).join("")}$`,
    );
    const found = parts.length === 0 ? "/" : pages.find((p) => re.test(p));
    if (found && !chosen.includes(found)) chosen.push(found);
  }
  return chosen.sort().map((p) => (p === "/" ? p : `${p}/`));
}

async function main() {
  const argv = process.argv.slice(2);
  const OWN = "/opt/pw-browsers/chromium";
  const browser = await chromium.launch(fs.existsSync(OWN) ? { executablePath: OWN } : {});
  if (argv.includes("--self-test")) {
    const ok = await selfTest(browser);
    await browser.close();
    process.exit(ok ? 0 : 1);
  }
  const take = (flag) => {
    const at = argv.indexOf(flag);
    return at >= 0 ? argv.splice(at, 2)[1].split(",") : null;
  };
  const ONLY = take("--only");
  const LANGS = take("--lang") ?? ["ar", "ur"];
  const OUT = path.resolve(argv[0] ?? "out");
  if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error(`no native export in ${OUT}: run npm run build:android first`);
  if (!(await selfTest(browser))) process.exit(1);

  const list = ONLY ?? screens(OUT);
  console.log(`${list.length} screens, in ${LANGS.join(" and ")}`);
  const failures = [];
  const rows = [];
  let blocks = 0;
  // In a test build a new line of the app's own may still wait for its other languages; no store build is made while one does.
  const waits = waitingLine();
  let waiting = 0;
  for (const lang of LANGS) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA });
    await ctx.addInitScript((l) => {
      try {
        localStorage.setItem("purify:onboarded", "99");
        localStorage.setItem("purify:whatsNewSeen", "99");
        localStorage.setItem("CapacitorStorage.purify_locale", l);
      } catch {}
    }, lang);
    await serveLikeTheShell(ctx, OUT, {});
    const page = await ctx.newPage();
    for (const [i, at] of list.entries()) {
      if (i % 25 === 0) console.log(`  ${lang}: ${i} of ${list.length}`);
      try {
        await go(page, at, { timeout: 15000 });
        await page.waitForTimeout(1500);
        const all = await page.evaluate(englishOutOfPlace);
        const found = all.filter((f) => !waits(f.words));
        waiting += all.length - found.length;
        blocks += found.length;
        for (const f of found) failures.push(`${lang} ${at}: <${f.tag}${f.cls ? `.${f.cls}` : ""}> ${f.why}: "${f.words}"`);
        for (const f of await page.evaluate(namesAwayFromMark)) rows.push(`${lang} ${at}: <${f.tag}${f.cls ? `.${f.cls}` : ""}> ${f.gap}px from the row's start: "${f.words}"`);
      } catch (e) {
        failures.push(`${lang} ${at}: the walk could not measure it (${String(e).split("\n")[0].slice(0, 120)})`);
      }
    }
    await ctx.close();
  }
  await browser.close();
  console.log(failures.length ? `\n${blocks} block(s) of English out of place:` : "\nevery block of English reads left to right, and says it is English");
  for (const f of failures) console.log(`  ${f}`);
  if (waiting) console.log(`\n${waiting} line(s) of the app's own wait for their other languages (lib/i18n/waiting), and are counted here alone`);
  console.log(rows.length ? `\n${rows.length} English name(s) at the far side of their row:` : "\nevery row's English name stands beside its mark");
  for (const f of rows) console.log(`  ${f}`);
  process.exit(failures.length || rows.length ? 1 : 0);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
