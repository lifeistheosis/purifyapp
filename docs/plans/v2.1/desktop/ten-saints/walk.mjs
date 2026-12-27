#!/usr/bin/env node
// The ten great saints on the built website, seen, measured and tapped (README.md beside this file, "Checked").
//
//   NEXT_PUBLIC_SITE_URL=https://purifyapp.net node scripts/gate/website.mjs build      with the live website's own address, so that Share gives its links
//   node scripts/gate/website.mjs start --port 3100 [--day 2027-01-01T06:00:00Z]
//   node docs/plans/v2.1/desktop/ten-saints/walk.mjs http://localhost:3100 --see      the ten pages, their days on the calendar and their books, in four languages
//                                                                         --words    the ten pages in all 21 languages: each its own words, nothing cut or run over
//                                                                         --look     checkMock with pixels on the seven palettes, at four widths, English and Arabic
//                                                                         --doors    Life, Writings, Web and Hymns in all 21 languages: each word whole, at ten widths
//                                                                         --month    the computer's month, all twelve, at eleven widths: a word whole where it fits, and a hyphen where it does not
//                                                                         --share    Share tapped, and the link it gives opened
//                                                                         --marks    what is told as new on the server's day, and what the pages count
//                                                                         --history  a saint's events in Orthodox History under their true name, and the two Empresses Theodora
//   --only <text> keeps the cases whose name holds it; --shots <folder> keeps a picture of each case of --see and --share.
//
// It reads and never writes: whatever is not a plain read is refused before it leaves the browser.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const { checkMock, printMockCheck, WORN } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const args = process.argv.slice(2);
const SITE = (args[0] ?? "").replace(/\/$/, "");
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(SITE)) throw new Error("say the server on this machine first, http://localhost:3100");
const has = (f) => args.includes(f);
const after = (f) => (has(f) ? args[args.indexOf(f) + 1] : null);
const ONLY = after("--only");
const SHOTS = after("--shots");
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

/** What answers 404 to everyone on the live website too: a feature that is closed (app/api/campaigns/open/route.ts). */
const CLOSED = ["/api/campaigns/open"];
/**
 * Older, and on the live website today: on the calendar the browser and the server write a date differently in these
 * languages, and React says so (error 418). In Georgian and Nepali the month and the days turn English in Chrome, which
 * has no date words for them; in the others it is a space nobody sees. Told to the Overseer on December 27.
 */
const DATES_DIFFER = ["ru", "uk", "bg", "ka", "ne"];
/**
 * The ten, with the days of 2027 whose line on the calendar opens them, by the New Calendar. St. John's other day, the
 * fourth Sunday of Great Lent (April 11), is named by the season's label alone and opens nothing, as every Sunday of Lent does.
 */
const TEN = {
  "demetrius-of-thessalonica": ["2027-10-26"],
  "panteleimon-the-healer": ["2027-07-27"],
  "john-climacus": ["2027-03-30"],
  "macrina-the-younger": ["2027-07-19"],
  "joachim-and-anna": ["2027-09-09", "2027-07-25"],
  "olga-of-kiev": ["2027-07-11"],
  "vladimir-of-kiev": ["2027-07-15"],
  "andrew-of-crete": ["2027-07-04"],
  "charalampus-of-magnesia": ["2027-02-10"],
  "blaise-of-sebaste": ["2027-02-11"],
};
const SAINTS = Object.keys(TEN);
const json = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const WORKS = SAINTS.flatMap((s) => {
  const at = path.join(ROOT, "data/saints", s);
  return fs.existsSync(at) ? fs.readdirSync(at).filter((f) => f.endsWith(".json")).map((f) => `/saints/${s}/${f.slice(0, -5)}`) : [];
});
const TONGUES = fs.readdirSync(path.join(ROOT, "lib/i18n/messages")).filter((f) => /^[\w-]+\.json$/.test(f)).map((f) => f.slice(0, -5));
const OWN = Object.fromEntries(TONGUES.filter((l) => l !== "en").map((l) => [l, json(`data/pages/saints.${l}.json`)]));
const flat = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const OWN_CHROMIUM = "/opt/pw-browsers/chromium";
const browser = await chromium.launch({ args: ["--hide-scrollbars"], ...(fs.existsSync(OWN_CHROMIUM) ? { executablePath: OWN_CHROMIUM } : {}) });

/** A reader who has been here before, on the website: a phone or a tablet with a finger, a computer with a mouse. */
async function reader({ w = 390, h = w < 700 ? 844 : 1000, l = "en", desk = w >= 1024, scale = 1, now = null, share = null, keep = {} }) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: "dark", timezoneId: "America/New_York", locale: l === "en" ? "en-US" : l,
    isMobile: !desk, hasTouch: !desk, ...(desk ? {} : { userAgent: PHONE }), bypassCSP: true,
  });
  await ctx.addCookies([{ name: "purify_locale", value: l, url: SITE }]);
  await ctx.addInitScript(({ lang, share, keep }) => {
    const values = { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:tour": JSON.stringify({ "2.0": "finished" }), "purify:language": lang, ...keep };
    for (const [k, v] of Object.entries(values)) if (v !== null && localStorage.getItem(k) === null) localStorage.setItem(k, v);
    // "Purify is better in the app" steps in once a visit, at a phone's first tap: answered already.
    sessionStorage.setItem("purify.appNudge.seen", "1");
    if (share === "sheet") Object.defineProperty(navigator, "share", { configurable: true, value: async (given) => { window.__shared = given; } });
    if (share === "copy") {
      Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
      // The browser's one clipboard is shared by the four pages open at a time: each keeps what it wrote there itself.
      const write = navigator.clipboard?.writeText.bind(navigator.clipboard);
      if (write) navigator.clipboard.writeText = async (text) => { await write(text); window.__copied = text; };
    }
  }, { lang: l, share, keep });
  await ctx.route("**/*", (r) => {
    const q = r.request();
    return q.method() === "GET" && !/\/api\/(analytics|visit)/.test(q.url()) ? r.continue() : r.abort();
  });
  if (share === "copy") await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: SITE });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`error: ${String(e.message).slice(0, 160)}`));
  page.on("console", (m) => { if (m.type() === "error" && /hydrat|did not match|Minified React/i.test(m.text())) errors.push(m.text().slice(0, 160)); });
  page.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(SITE) && r.request().method() === "GET" && !CLOSED.some((c) => r.url() === SITE + c)) errors.push(`${r.status()} at ${r.url().slice(SITE.length, SITE.length + 100)}`); });
  if (now) await page.clock.install({ time: new Date(now) });
  return { ctx, page, errors };
}

/**
 * Back at the top the pinned row of doors goes, in a quarter of a second. It is counted in frames the page has drawn, not
 * in seconds: with eight pages open at once one can go for seconds without drawing, and nothing on it moves until it does.
 */
const rowGoes = (page) => page.evaluate(async () => {
  const row = document.querySelector(".saint-doors-pin");
  const gone = () => !row || (!row.hasAttribute("data-pinned") && Number(getComputedStyle(row).opacity) === 0);
  const drawn = () => new Promise((r) => { requestAnimationFrame(() => r(true)); setTimeout(() => r(false), 15_000); });
  for (let frames = 0; !gone() && frames < 120; frames++) if (!(await drawn())) return "the page drew nothing for 15 seconds, so it is not judged: run it again";
  return gone() ? null : "the pinned row of doors stays at the top of the page";
});

/** Every picture that shows has come, the words of the reader's language too; the page at its top. */
async function settled(page, first = null) {
  if (first) await page.waitForFunction((t) => document.body.innerText.replace(/\s+/g, " ").includes(t), first, { timeout: 15_000 }).catch(() => {});
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < Math.min(tall, 30_000); y += 800) { await page.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), y); await page.waitForTimeout(50); }
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const missing = () => page.evaluate(() => [...document.querySelectorAll("main img")].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 0 && r.left < innerWidth && r.right > 0 && !(i.complete && i.naturalWidth); }).map((i) => i.currentSrc || i.src));
  let left = await missing();
  for (let i = 0; i < 60 && left.length; i++) { await page.waitForTimeout(150); left = await missing(); }
  await page.evaluate(() => document.fonts.ready);
  await rowGoes(page);
  await page.waitForTimeout(400);
  return left;
}

/** What is wrong with the words on the screen: cut, broken, past their block or past the page. */
const wordsOn = (page) => page.evaluate(() => {
  const said = [];
  const hiddenByClip = (e) => { for (; e; e = e.parentElement) if (getComputedStyle(e).clipPath === "inset(50%)") return true; return false; };
  const goesOnAtOurs = (node, m) => {
    const letters = [...m[0]].map((letter, k) => { const r = document.createRange(); r.setStart(node, m.index + k); r.setEnd(node, m.index + k + 1); return { letter, k, top: [...r.getClientRects()].findLast((q) => q.width > 0)?.top }; }).filter((l) => l.letter !== "\u00AD" && l.top !== undefined);
    return letters.every((l, i) => i === 0 || l.top - letters[i - 1].top <= 4 || m[0][l.k - 1] === "\u00AD");
  };
  const side = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (side > 0) said.push(`the page is ${side}px too wide`);
  const walk = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode, box = node.parentElement;
    if (!node.textContent.trim() || !box.getClientRects().length || box.closest(".sr-only, [role=dialog], aside, svg, [data-saint-web]")) continue;
    // Not on the screen: the name in the top bar before the page is scrolled, a button that shows itself to a keyboard alone.
    if (!box.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || hiddenByClip(box)) continue;
    let block = box;
    while (getComputedStyle(block).display.startsWith("inline")) block = block.parentElement;
    // A row that ends in "…" on purpose (an event's name under "In Orthodox History").
    if (getComputedStyle(block).textOverflow === "ellipsis") continue;
    const edge = block.getBoundingClientRect();
    for (const m of node.textContent.matchAll(/[^\s\u00a0/-]+/g)) {
      const range = document.createRange();
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const parts = [...range.getClientRects()].filter((r) => r.width > 0);
      // Where the browser may hyphenate, a word can go on with a hyphen. Never an English one that begins with a capital.
      // A word with our own soft hyphens, a long name in the month's squares, goes on at one of them and nowhere else
      // (that it could not stand whole is --month's to say).
      const hyphened = m[0].includes("\u00AD") ? goesOnAtOurs(node, m) : getComputedStyle(box).hyphens === "auto" && (box.closest("[lang]").lang !== "en" || /^[^\p{L}]*\p{Ll}/u.test(m[0]));
      if (new Set(parts.map((r) => Math.round(r.top / 4))).size > 1 && !hyphened) said.push(`"${m[0].replaceAll("\u00AD", "-")}" is broken in two`);
      for (const r of parts) if (r.right > edge.right + 1 || r.left < edge.left - 1) said.push(`"${m[0]}" runs over by ${Math.round(Math.max(r.right - edge.right, edge.left - r.left))}px`);
    }
  }
  return [...new Set(said)];
});

/** In Arabic and Urdu: the saint's English name over his title, and each English fact under its label, on the page's own side. */
const sidesOn = (page) => page.evaluate(() => {
  if (document.documentElement.dir !== "rtl") return [];
  const said = [];
  const edge = (e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.max(...[...r.getClientRects()].filter((q) => q.width > 0).map((q) => q.right)); };
  const seen = (e) => e && e.getClientRects().length > 0;
  const h1 = document.querySelector("h1#saint-name"), title = h1?.nextElementSibling;
  if (seen(h1) && seen(title) && getComputedStyle(title).textAlign !== "center" && Math.abs(edge(h1) - edge(title)) > 4) said.push(`the name stands ${Math.round(edge(title) - edge(h1))}px from its side`);
  for (const dd of document.querySelectorAll("dd")) { const dt = dd.previousElementSibling; if (seen(dd) && seen(dt) && Math.abs(edge(dd) - edge(dt)) > 4) said.push(`"${dd.innerText.trim().slice(0, 30)}" stands ${Math.round(edge(dt) - edge(dd))}px from its side`); }
  return said;
});

/** The heading's own block, the entry and the notice, as the page shows them. */
const headOf = (page) => page.evaluate(() => {
  const seen = (e) => e && e.getClientRects().length > 0;
  const h1 = document.querySelector("h1#saint-name");
  return {
    dir: document.documentElement.dir, lang: document.documentElement.lang, name: h1?.innerText.trim() ?? null,
    text: document.body.innerText.replace(/\s+/g, " "),
    notice: [...document.querySelectorAll('main [role="status"]')].filter(seen).map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean),
    marks: document.querySelectorAll("[data-new-edge], [data-new-mark], [data-new-page]").length,
  };
});

/** Four at a time, said in their order. */
async function each(list, name, work) {
  const todo = list.filter((o) => !ONLY || name(o).includes(ONLY));
  const left = [...todo];
  const said = new Map();
  const t = Date.now();
  await Promise.all([0, 1, 2, 3].map(async () => { while (left.length) { const o = left.shift(); try { said.set(o, await work(o)); } catch (e) { said.set(o, [`it stopped: ${String(e.message).split("\n")[0].slice(0, 200)}`]); } } }));
  let wrong = 0;
  for (const o of todo) { const r = said.get(o); if (r.length) { wrong++; console.log(`FAIL ${name(o)}: ${r.join("; ")}`); } }
  console.log(`${todo.length - wrong} of ${todo.length} right (${Math.round((Date.now() - t) / 1000)} s)`);
  return wrong === 0;
}
const at = (o) => `${o.w >= 1024 ? "computer" : o.w >= 700 ? "tablet" : "phone"} ${o.w}, ${o.l ?? "en"}`;
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name.replace(/[^\w-]+/g, "_")}.jpg`), type: "jpeg", quality: 78 }); };

/** One saint's page: the right words in the right language, the right way round, its picture, and nothing marked. */
async function saintPage(o) {
  const { ctx, page, errors } = await reader({ ...o, scale: SHOTS ? 2 : 1 });
  const wrong = [];
  const answer = await page.goto(`${SITE}/saints/${o.s}`, { waitUntil: "load", timeout: 60_000 });
  if (answer.status() !== 200) wrong.push(`it answers ${answer.status()}`);
  const own = OWN[o.l]?.[o.s];
  const pictures = await settled(page, own ? flat(own.shortBio).slice(0, 80) : null);
  if (pictures.length) wrong.push(`no picture: ${pictures[0]}`);
  const row = await rowGoes(page);
  if (row) wrong.push(row);
  const seen = await headOf(page);
  if (seen.lang !== o.l) wrong.push(`the page is in "${seen.lang}"`);
  if ((seen.dir === "rtl") !== ["ar", "ur"].includes(o.l)) wrong.push(`it runs ${seen.dir}`);
  if (own) {
    if (!seen.text.includes(flat(own.shortBio))) wrong.push("the entry is not in its own words");
    if (!seen.text.includes(flat(own.epithet.split("·")[0]))) wrong.push("the line under the name is not in its own words");
  }
  if (o.s === "john-climacus" && !seen.text.includes(flat(json(`lib/i18n/messages/${o.l}.json`)["saints.movableFeast.fourthSundayOfLent"]))) wrong.push("the fourth Sunday of Great Lent is not named");
  if (seen.notice.length) wrong.push(`it says "${seen.notice[0].slice(0, 60)}"`);
  if (seen.marks) wrong.push(`${seen.marks} marks of something new`);
  if (/[\u2013\u2014]/.test(own ? own.shortBio + own.epithet : "")) wrong.push("a long dash");
  wrong.push(...(await wordsOn(page)).slice(0, 3), ...(await sidesOn(page)).slice(0, 2), ...new Set(errors));
  await shot(page, `page-${o.s}-${o.l}-${o.w}`);
  await ctx.close();
  return wrong;
}

/** A saint's day on the calendar: the line stands there and opens the page. */
async function saintDay(o) {
  const { ctx, page, errors } = await reader({ ...o, scale: SHOTS ? 2 : 1 });
  const wrong = [];
  const answer = await page.goto(`${SITE}/calendar?m=${o.day.slice(0, 7)}&d=${o.day}&style=${o.old ? "old" : "new"}`, { waitUntil: "load", timeout: 60_000 });
  if (answer.status() !== 200) wrong.push(`it answers ${answer.status()}`);
  await settled(page);
  const line = page.locator(`main a[href^="/saints/${o.s}"]:visible`).first();
  if (!(await line.count())) wrong.push("no line of the day opens the saint");
  wrong.push(...(await wordsOn(page)).slice(0, 3));
  // The computer's month grid says the saint's name without its title, whole.
  const cells = o.w >= 1024 ? await page.evaluate(() => [...document.querySelectorAll('main a[href*="d="]')].filter((a) => a.getClientRects().length > 0).map((a) => a.innerText.replace(/\s+/g, " ").trim()).filter((says) => /^\d{1,2}\b/.test(says))) : [];
  if (o.w >= 1024 && cells.length < 28) wrong.push(`the month grid has ${cells.length} days`);
  for (const says of cells) if (/^\d+ and /.test(says)) wrong.push(`a day of the month reads "${says.slice(0, 40)}"`);
  if (await line.count()) {
    await line.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await shot(page, `day-${o.day}-${o.s}-${o.l}-${o.w}${o.old ? "-old" : ""}`);
    await (o.w >= 1024 ? line.click() : line.tap());
    await page.waitForURL(`**/saints/${o.s}`, { timeout: 20_000 }).catch(() => wrong.push(`a tap leads to ${page.url().slice(SITE.length)}`));
    if (!(await page.locator("h1#saint-name").first().waitFor({ state: "visible", timeout: 15_000 }).then(() => true, () => false))) wrong.push("the page did not come");
  }
  wrong.push(...[...new Set(errors)].filter((e) => !(DATES_DIFFER.includes(o.l) && /#418/.test(e))));
  await ctx.close();
  return wrong;
}

/** A new book: it opens, and its page has words. */
async function bookPage(o) {
  const { ctx, page, errors } = await reader({ ...o, scale: SHOTS ? 2 : 1 });
  const wrong = [];
  const answer = await page.goto(`${SITE}${o.to}`, { waitUntil: "load", timeout: 60_000 });
  if (answer.status() !== 200) wrong.push(`it answers ${answer.status()}`);
  const pictures = await settled(page);
  if (pictures.length) wrong.push(`no picture: ${pictures[0]}`);
  const { words, marks } = await page.evaluate(() => ({ words: document.querySelector("main").innerText.split(/\s+/).length, marks: document.querySelectorAll("[data-new-edge], [data-new-mark], [data-new-page]").length }));
  if (words < 120) wrong.push(`only ${words} words`);
  if (marks) wrong.push(`${marks} marks of something new`);
  wrong.push(...(await wordsOn(page)).slice(0, 3), ...new Set(errors));
  await shot(page, `book-${o.to.split("/").pop()}-${o.l}-${o.w}`);
  await ctx.close();
  return wrong;
}

const FOUR = ["en", "ar", "ru", "ka"], SEEN = [390, 1440];
async function see() {
  console.log("The ten pages");
  let ok = await each(SEEN.flatMap((w) => FOUR.flatMap((l) => SAINTS.map((s) => ({ s, w, l })))), (o) => `${o.s}, ${at(o)}`, saintPage);
  console.log("Their days on the calendar");
  ok = (await each(SEEN.flatMap((w) => FOUR.flatMap((l) => SAINTS.flatMap((s) => TEN[s].map((day) => ({ s, day, w, l }))))), (o) => `${o.day} ${o.s}, ${at(o)}`, saintDay)) && ok;
  console.log("The same days on the Old Calendar, thirteen days later");
  const later = (day) => new Date(Date.parse(day) + 13 * 86_400_000).toISOString().slice(0, 10);
  ok = (await each(SEEN.flatMap((w) => SAINTS.flatMap((s) => TEN[s].map((day) => ({ s, day: later(day), old: true, w, l: "en" })))), (o) => `${o.day} ${o.s}, ${at(o)}, Old Calendar`, saintDay)) && ok;
  console.log("Their books");
  return (await each(SEEN.flatMap((w) => WORKS.map((to) => ({ to, w, l: "en" }))), (o) => `${o.to}, ${at(o)}`, bookPage)) && ok;
}
const words = () => each([360, 1440].flatMap((w) => TONGUES.flatMap((l) => SAINTS.map((s) => ({ s, w, l })))), (o) => `${o.s}, ${at(o)}`, saintPage);

/** The doors of a saint's page, Life, Writings, Web and Hymns: from 360 wide up each word is whole, and each door stands inside its row. */
const FROM_360 = [360, 374, 375, 379, 380, 390, 412, 800, 1032, 1440];
async function doorsOn(o) {
  const { ctx, page } = await reader({ l: o.l });
  const wrong = [];
  await page.goto(`${SITE}/saints/${o.s}`, { waitUntil: "load", timeout: 60_000 });
  await page.locator("main [role=group].set-track [id^=saint-door-]").first().waitFor({ state: "visible", timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready);
  for (const w of FROM_360) {
    await page.setViewportSize({ width: w, height: 844 });
    await page.waitForTimeout(120);
    const { n, said } = await page.evaluate(() => {
      const row = [...document.querySelectorAll("main [role=group].set-track")].find((e) => e.getClientRects().length && e.querySelector("[id^=saint-door-]"));
      if (!row) return { n: 0, said: [] };
      const said = [], edge = row.getBoundingClientRect();
      for (const door of row.children) {
        const b = door.getBoundingClientRect(), over = Math.max(b.right - edge.right, edge.left - b.left);
        if (over > 0.3) said.push(`${door.innerText.trim()} stands ${over.toFixed(1)}px past its row`);
        const walk = document.createTreeWalker(door, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) for (const m of walk.currentNode.textContent.matchAll(/\S+/g)) {
          const word = document.createRange();
          word.setStart(walk.currentNode, m.index);
          word.setEnd(walk.currentNode, m.index + m[0].length);
          const parts = [...word.getClientRects()].filter((r) => r.width > 0);
          if (new Set(parts.map((r) => Math.round(r.top / 4))).size > 1) said.push(`"${m[0]}" is broken in two`);
          if (parts.some((r) => r.right > b.right + 0.3 || r.left < b.left - 0.3)) said.push(`"${m[0]}" runs over its door`);
        }
      }
      return { n: row.children.length, said };
    });
    if (n < 2) wrong.push(`${w}: ${n} doors`);
    for (const s of said) wrong.push(`${w}: ${s}`);
  }
  await ctx.close();
  return wrong;
}
const doors = () => each(TONGUES.flatMap((l) => ["demetrius-of-thessalonica", "john-climacus"].map((s) => ({ s, l }))), (o) => `${o.s}, ${o.l}`, doorsOn);

/**
 * The computer's month, every name read letter by letter as it is drawn: a word that fits its square stands whole, a
 * wider one goes on to the next line at a soft hyphen and nowhere else, and a name with no room is cut at its end, with
 * its dots inside the square and none after a hyphen, and said whole to a reader who hears the page.
 */
async function monthOn(o) {
  const { ctx, page } = await reader({ w: 1440, l: o.l });
  const wrong = new Set();
  await page.goto(`${SITE}/calendar?m=${o.m}&d=${o.m}-01&style=${o.style}`, { waitUntil: "load", timeout: 60_000 });
  await page.locator("[data-day-name]:visible").first().waitFor({ state: "visible", timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready);
  for (const w of [1024, 1032, 1080, 1112, 1133, 1180, 1194, 1210, 1280, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: 1000 });
    await page.waitForTimeout(200);
    const { n, said } = await page.evaluate(() => {
      const said = [], names = [...document.querySelectorAll("[data-day-name]")].filter((e) => e.getClientRects().length);
      const rtl = document.documentElement.dir === "rtl";
      for (const name of names) {
        const node = [...(name.querySelector("[aria-hidden]") ?? name).childNodes].find((c) => c.nodeType === Node.TEXT_NODE);
        const text = node.textContent, heard = name.querySelector(".sr-only")?.textContent ?? null, reads = text.replaceAll("\u00AD", "-");
        const box = name.getBoundingClientRect(), style = getComputedStyle(name);
        const wide = (word) => { const e = document.createElement("span"); e.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${style.font}`; e.textContent = word; document.body.append(e); const px = e.getBoundingClientRect().width; e.remove(); return px; };
        // Where each letter is drawn: a soft hyphen that is not at a line's end is drawn nowhere.
        const at = [...text].map((_, i) => { const letter = document.createRange(); letter.setStart(node, i); letter.setEnd(node, i + 1); return [...letter.getClientRects()].findLast((r) => r.width > 0) ?? null; });
        for (const m of text.matchAll(/[^\s-]+-?/g)) {
          const letters = [...m[0]].map((letter, k) => ({ letter, i: m.index + k, r: at[m.index + k] })).filter((l) => l.r && l.letter !== "\u00AD");
          const turns = letters.filter((l, k) => k > 0 && l.r.top - letters[k - 1].r.top > 4);
          if (!turns.length) continue;
          if (wide(m[0].replaceAll("\u00AD", "")) <= box.width - 1 / 30) said.push(`"${reads}": a word is parted that fits its square whole`);
          if (turns.some((l) => text[l.i - 1] !== "\u00AD")) said.push(`"${reads}": a word is broken without a hyphen`);
        }
        if (name.scrollHeight > name.clientHeight + 1) said.push(`"${reads}" is cut by the browser`);
        if (text.endsWith("\u2026")) {
          const dots = at.at(-1);
          if (!dots || dots.left < box.left - 0.6 || dots.right > box.right + 0.6 || dots.bottom > box.bottom + 3) said.push(`"${reads}": its dots stand outside the square`);
          if (!/[\p{L}\d)']\u2026$/u.test(text)) said.push(`"${reads}": dots after "${text.at(-2)}"`);
          if (!heard?.startsWith(text.slice(0, -1).replaceAll("\u00AD", ""))) said.push(`"${reads}" is not said whole`);
        } else if (heard) said.push(`"${reads}" is said twice`);
        const drawn = at.filter(Boolean);
        const edge = rtl ? Math.max(...drawn.map((r) => r.right)) - box.right : Math.min(...drawn.map((r) => r.left)) - box.left;
        if (style.direction !== "ltr") said.push(`"${reads}" is read from the right`);
        if (Math.abs(edge) > 1.5) said.push(`"${reads}" stands ${edge.toFixed(1)}px off its edge`);
      }
      return { n: names.length, said };
    });
    if (n < 25) wrong.add(`${w}: ${n} names`);
    for (const s of said) wrong.add(`${w}: ${s}`);
  }
  await ctx.close();
  return [...wrong];
}
const months = () => each([["en", "new"], ["en", "old"], ["ar", "new"], ["ur", "new"], ["ka", "new"]].flatMap(([l, style]) => Array.from({ length: 12 }, (_, m) => ({ l, style, m: `2027-${String(m + 1).padStart(2, "0")}` }))), (o) => `${o.m}, ${o.l}, ${o.style} calendar`, monthOn);

/** checkMock on the page and on its bar, on the seven palettes. */
async function look(o) {
  const { ctx, page } = await reader(o);
  await page.goto(`${SITE}${o.to}`, { waitUntil: "load", timeout: 60_000 });
  const own = o.s ? OWN[o.l]?.[o.s] : null;
  await settled(page, own ? flat(own.shortBio).slice(0, 80) : null);
  const wrong = [];
  // The page's top bar on a phone, with Share and Save in it: measured by itself where the page does not hold it.
  const bar = "[data-mobile-topbar]";
  const parts = [...o.parts, ...((await page.locator(`${bar}:visible`).count()) && !(await page.locator(`main ${bar}`).count()) ? [bar] : [])];
  for (const part of parts) {
    if (!(await page.locator(part).count())) { wrong.push(`nothing is ${part}`); continue; }
    const result = await checkMock(page, part, { pixels: true, palettes: WORN });
    if (result.failures.length) { printMockCheck(result, `${o.to}, ${at(o)}`); wrong.push(`${result.failures.length} failures in ${part}`); }
    for (const u of result.unmeasured) (look.unmeasured ??= new Set()).add(`${o.to}: ${JSON.stringify(u)}`);
    for (const u of result.byEye) { const says = typeof u === "string" ? u : JSON.stringify(u); const all = (look.byEye ??= new Map()); all.set(says, (all.get(says) ?? 0) + 1); }
  }
  await ctx.close();
  return wrong;
}
async function looks() {
  const cases = [390, 800, 1032, 1440].flatMap((w) => ["en", "ar"].flatMap((l) => [
    ...SAINTS.map((s) => ({ s, to: `/saints/${s}`, w, l, parts: ["main"] })),
    ...SAINTS.map((s) => ({ to: `/calendar?m=${TEN[s][0].slice(0, 7)}&d=${TEN[s][0]}&style=new`, w, l, parts: ["main"] })),
  ]));
  const ok = await each(cases, (o) => `${o.to}, ${at(o)}`, look);
  if (look.unmeasured?.size) { console.log(`Not measured, to be looked at by eye: ${look.unmeasured.size}`); for (const u of [...look.unmeasured].slice(0, 40)) console.log(`  ${u}`); }
  if (look.byEye?.size) { console.log("To be judged by eye, and on how many screens:"); for (const [u, n] of [...look.byEye].sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(`  ${n}  ${u.slice(0, 300)}`); }
  return ok;
}

/** Share, as a reader taps it: the phone's own sheet or a copied link, and the link opened by somebody else. */
async function share(o) {
  const { ctx, page, errors } = await reader({ ...o, scale: SHOTS ? 2 : 1 });
  const wrong = [];
  await page.goto(`${SITE}/saints/${o.s}`, { waitUntil: "load", timeout: 60_000 });
  await settled(page);
  const label = json(`lib/i18n/messages/${o.l}.json`)["common.share"];
  const buttons = page.locator(`button[aria-label="${label}"]:visible`);
  const n = await buttons.count();
  if (n !== 1) wrong.push(`${n} Share buttons show`);
  const place = n ? await buttons.first().evaluate((b) => { const r = b.getBoundingClientRect(); return { top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), under: Boolean(b.closest("[data-saint-actions]")) }; }) : null;
  if (place && (place.w < 44 || place.h < 44)) wrong.push(`Share is ${place.w} by ${place.h}`);
  if (place && place.under !== o.w >= 768) wrong.push(`Share stands ${place.under ? "under the title" : "in the bar"}`);
  await shot(page, `share-${o.s}-${o.l}-${o.w}`);
  if (n) await (o.w >= 1024 ? buttons.first().click() : buttons.first().tap());
  // It says so for a moment, in the button's own name and where a screen reader hears it.
  const copied = json(`lib/i18n/messages/${o.l}.json`)["common.linkCopied"];
  const told = o.share === "copy" && n ? await page.locator(`button[aria-label="${copied}"]:visible`).first().waitFor({ state: "visible", timeout: 1700 }).then(() => true, () => false) : true;
  await page.waitForTimeout(400);
  const given = o.share === "sheet" ? await page.evaluate(() => window.__shared ?? null) : { url: await page.evaluate(() => window.__copied ?? null) };
  const want = `/saints/${o.s}`;
  let link = null;
  try { link = new URL(given?.url ?? ""); } catch { /* said below */ }
  if (!link || link.origin !== "https://purifyapp.net" || link.pathname !== want || link.search || link.hash) wrong.push(`the link given is ${given?.url ?? "nothing"}`);
  if (!told) wrong.push("it does not say the link is copied");
  wrong.push(...new Set(errors));
  await ctx.close();
  if (link) {
    const other = await reader({ w: o.w, l: "en" });
    const answer = await other.page.goto(`${SITE}${link.pathname}${link.search}`, { waitUntil: "load", timeout: 60_000 });
    const name = await other.page.locator("h1#saint-name").first().innerText();
    if (answer.status() !== 200 || !name.trim()) wrong.push("the link does not open the saint");
    await other.ctx.close();
  }
  return wrong;
}
const shares = () => each([390, 800, 1440].flatMap((w) => ["en", "ar", "ru"].flatMap((l) => ["sheet", "copy"].flatMap((share) => SAINTS.map((s) => ({ s, w, l, share }))))).filter((o) => o.l === "en" || ["demetrius-of-thessalonica", "macrina-the-younger"].includes(o.s)), (o) => `${o.s}, ${at(o)}, ${o.share === "sheet" ? "the phone's own sheet" : "copied"}`, share);

/** What is told as new on the server's day, on every page with a door to the ten, and what the pages count. */
async function marks() {
  const manifest = json("data/library/new.json");
  const day = Date.parse(await (await fetch(`${SITE}/`)).headers.get("date"));
  const now = process.env.WALK_NOW ? Date.parse(process.env.WALK_NOW) : day;
  const open = now >= Date.parse(manifest.opens);
  console.log(`${new Date(now).toISOString()}: ${manifest.release} is ${open ? "open" : "not yet told"}`);
  let ok = true;
  const must = (yes, says) => { ok &&= yes; console.log(`  ${yes ? "ok  " : "FAIL"}  ${says}`); };
  for (const w of [390, 1440]) {
    // A reader who had 2.0 and has heard of it, and nothing of what came after.
    const { ctx, page } = await reader({ w, now, keep: { "purify:whatsNewSeen": "2.0" } });
    for (const [to, section] of [["/saints", "saints"], ["/reading", "reading"]]) {
      await page.goto(`${SITE}${to}`, { waitUntil: "load" });
      await page.clock.runFor(2500);
      await page.waitForTimeout(800);
      const tall = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight / innerHeight));
      for (let y = 0; y < Math.min(tall, 120); y++) { await page.evaluate((n) => scrollTo(0, n * innerHeight), y); await page.waitForTimeout(25); }
      const got = await page.evaluate(() => [...document.querySelectorAll("main a[href]")].filter((a) => a.getClientRects().length > 0).map((a) => ({ to: new URL(a.href).pathname.replace(/\/$/, ""), edge: Boolean(a.querySelector("[data-new-edge]") ?? a.parentElement.querySelector(":scope > [data-new-edge]") ?? a.closest("li, article")?.querySelector("[data-new-edge]")) })));
      const mine = (href) => SAINTS.some((s) => href === `/saints/${s}` || href.startsWith(`/saints/${s}/`));
      const stand = new Set(got.filter((d) => mine(d.to)).map((d) => d.to));
      const marked = new Set(got.filter((d) => d.edge).map((d) => d.to));
      must(section === "saints" ? stand.size >= 10 : stand.size >= 1, `${to} at ${w}: ${stand.size} doors to the ten and their books`);
      must(![...marked].some(mine), `${to} at ${w}: none of them is marked as new`);
      const want = manifest.sections[section];
      const have = want.filter((h) => marked.has(h));
      must(open ? have.length > 0 : marked.size === 0, `${to} at ${w}: ${have.length} of ${manifest.release}'s ${want.length} are marked here`);
    }
    await page.goto(`${SITE}/whats-new`, { waitUntil: "load" });
    await page.clock.runFor(2500);
    await page.waitForTimeout(600);
    const note = await page.evaluate(() => document.querySelector("main").innerText.replace(/\s+/g, " "));
    const named = ["Demetrius", "Panteleimon", "Climacus", "Macrina", "Joachim", "Olga of Kiev", "Vladimir of Kiev", "Andrew of Crete", "Charalampus", "Blaise"].filter((n) => note.includes(n));
    must(!named.length, `What's New at ${w} names none of the ten${named.length ? `: it names ${named.join(", ")}` : ""}`);
    console.log(`        it says: ${(note.match(/[^.]*\b(saints|Saints)\b[^.]*\./) ?? ["nothing of saints"])[0].trim().slice(0, 200)}`);
    await ctx.close();
  }
  // What the pages count, wherever a page says how many saints or books there are.
  const { SAINTS: all } = await import(pathToFileURL(path.join(ROOT, "lib/saints/saints.ts")).href);
  const { ctx, page } = await reader({ w: 1440, now });
  const counted = new Map();
  for (const to of ["/", "/saints", "/discover", "/reading", "/about", "/whats-new", "/pricing", "/today"]) {
    await page.goto(`${SITE}${to}`, { waitUntil: "load" });
    await page.waitForTimeout(500);
    const text = await page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
    for (const m of text.matchAll(/(\d[\d,]*)\+? (?:Orthodox )?saints\b/gi)) counted.set(`${to}: "${m[0]}"`, Number(m[1].replace(/,/g, "")));
  }
  const llms = await (await fetch(`${SITE}/llms.txt`)).text();
  for (const m of llms.matchAll(/(\d[\d,]*) (?:Orthodox )?saints\b/gi)) counted.set(`/llms.txt: "${m[0]}"`, Number(m[1].replace(/,/g, "")));
  for (const [where, n] of counted) must(n === all.length || (open && n === 30), `${where} (the site holds ${all.length})`);
  await ctx.close();
  return ok;
}

/** A saint's events in Orthodox History: under their true name, never said to be of his lifetime (988 stood so under St. Olga, who reposed in 969). */
const EVENTS = {
  "olga-of-kiev": ["conversion-of-kievan-rus"],
  "photius-the-great": ["mission-of-cyril-and-methodius", "photian-council", "great-schism-1054"],
  "theodora-the-empress": ["triumph-of-orthodoxy"],
  "justinian-the-great": ["building-of-hagia-sophia", "second-council-of-constantinople"],
};
async function eventsOn(o) {
  const { ctx, page, errors } = await reader({ ...o, scale: SHOTS ? 2 : 1 });
  const wrong = [];
  const says = json(`lib/i18n/messages/${o.l}.json`);
  await page.goto(`${SITE}/saints/${o.s}`, { waitUntil: "load", timeout: 60_000 });
  await settled(page, OWN[o.l]?.[o.s] ? flat(OWN[o.l][o.s].shortBio).slice(0, 80) : null);
  const list = page.locator('main section:has(> ul a[href^="/history/"]):visible');
  if ((await list.count()) !== 1) wrong.push(`${await list.count()} lists of events`);
  else {
    const name = flat(await list.locator("p").first().innerText());
    if (name !== says["saints.inOrthodoxHistory"]) wrong.push(`the list is called "${name}"`);
    const rows = list.locator('ul a[href^="/history/"]');
    const has = await rows.evaluateAll((all) => all.map((a) => new URL(a.href).pathname.split("/").pop()));
    if (has.join() !== EVENTS[o.s].join()) wrong.push(`it holds ${has.join(", ") || "nothing"}`);
    if ((await page.evaluate(() => document.body.innerText.replace(/\s+/g, " "))).includes(says["saints.eventsDuringLife"])) wrong.push("it still says the events were in the saint's lifetime");
    await list.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(300);
    await shot(page, `events-${o.s}-${o.l}-${o.w}`);
    if (has.length) {
      const last = rows.last();
      await (o.w >= 1024 ? last.click() : last.tap());
      await page.waitForURL(`**/history/${has.at(-1)}`, { timeout: 20_000 }).catch(() => wrong.push(`a tap leads to ${page.url().slice(SITE.length)}`));
    }
  }
  wrong.push(...(await wordsOn(page)).slice(0, 3), ...new Set(errors));
  await ctx.close();
  return wrong;
}

/** Who opens whose page in a story: Justinian's wife, who has no page of ours, and the Theodora who restored the icons. */
const PEOPLE = {
  "building-of-hagia-sophia": { "St Theodora": null, "St Justinian the Great": "justinian-the-great" },
  "non-chalcedonian-estrangement": { "Empress Theodora": null },
  "second-iconoclasm": { "Empress Theodora": "theodora-the-empress" },
  "triumph-of-orthodoxy": { "St Theodora the Empress": "theodora-the-empress" },
};
async function peopleOn(o) {
  const { ctx, page, errors } = await reader({ ...o, scale: SHOTS ? 2 : 1 });
  const wrong = [];
  await page.goto(`${SITE}/history/${o.story}`, { waitUntil: "load", timeout: 60_000 });
  const pictures = await settled(page);
  if (pictures.length) wrong.push(`no picture: ${pictures[0]}`);
  const opens = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("#event-people li")].map((li) => [li.querySelector("[lang=en]").innerText.trim(), li.querySelector("a")?.getAttribute("href") ?? null])));
  for (const [name, saint] of Object.entries(PEOPLE[o.story])) {
    if (!(name in opens)) wrong.push(`"${name}" is not among its people`);
    else if (opens[name] !== (saint && `/saints/${saint}`)) wrong.push(`"${name}" opens ${opens[name] ?? "nothing"}`);
  }
  // Nothing on the page of the first two may lead to the later Theodora.
  const led = await page.locator('main a[href^="/saints/theodora-the-empress"]').count();
  if (!Object.values(PEOPLE[o.story]).includes("theodora-the-empress") && led) wrong.push(`${led} links to the other Theodora`);
  const who = Object.keys(PEOPLE[o.story])[0];
  const row = page.locator("#event-people li", { hasText: who }).first();
  await row.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(300);
  await shot(page, `people-${o.story}-${o.l}-${o.w}`);
  const door = row.locator("a");
  if (await door.count()) {
    await (o.w >= 1024 ? door.click() : door.tap());
    await page.waitForURL(`**${opens[who]}`, { timeout: 20_000 }).catch(() => wrong.push(`a tap leads to ${page.url().slice(SITE.length)}`));
  }
  wrong.push(...new Set(errors));
  await ctx.close();
  return wrong;
}
async function history() {
  console.log("Their events, in all 21 languages");
  let ok = await each([390, 1440].flatMap((w) => TONGUES.flatMap((l) => Object.keys(EVENTS).map((s) => ({ s, w, l })))), (o) => `${o.s}, ${at(o)}`, eventsOn);
  console.log("The people of the stories with a Theodora");
  ok = (await each([390, 1440].flatMap((w) => ["en", "ar"].flatMap((l) => Object.keys(PEOPLE).map((story) => ({ story, w, l })))), (o) => `${o.story}, ${at(o)}`, peopleOn)) && ok;
  console.log("How these pages look, on the seven palettes");
  const pages = ["/saints/olga-of-kiev", "/saints/photius-the-great", "/saints/theodora-the-empress", "/history/building-of-hagia-sophia", "/history/triumph-of-orthodoxy", "/history/second-iconoclasm"];
  // On a computer two older small links of a story's page (components/history/EventRelations.tsx) are under 44px.
  ok = (await each([390, 800].flatMap((w) => ["en", "ar"].flatMap((l) => pages.map((to) => ({ to, w, l, parts: ["main"] })))), (o) => `${o.to}, ${at(o)}`, look)) && ok;
  return ok;
}

const jobs = { "--see": see, "--words": words, "--doors": doors, "--month": months, "--look": looks, "--share": shares, "--marks": marks, "--history": history };
const asked = Object.keys(jobs).filter(has);
if (!asked.length) throw new Error(`say what: ${Object.keys(jobs).join(" ")}`);
let ok = true;
for (const job of asked) ok = (await jobs[job]()) && ok;
await browser.close();
console.log(ok ? "\nEvery check passed." : "\nSomething failed.");
process.exit(ok ? 0 : 1);
