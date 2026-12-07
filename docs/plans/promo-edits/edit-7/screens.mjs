// Promo edit 7, the 2.0 trailer's intro: the real pages its search and article shots are filmed from.
//
//   node docs/plans/promo-edits/edit-7/screens.mjs            # the few states the storyboard needs
//   node docs/plans/promo-edits/edit-7/screens.mjs --full     # every keystroke and every step of each highlight
//
// Nothing here is drawn. Google's own page is opened and the question is put in its own search field; each
// article is the publisher's own page, opened as any visitor opens it, and the highlight is the browser's own
// text selection, stepped a letter at a time. The only things changed on a page are the selection's colour (the
// reference's blue, so it reads the same whether or not the window has focus) and the cookie and sign-up layers
// that stand over the words, which are hidden. Google is switched to its dark theme with its own Settings menu. Every headline, sentence and figure is the publisher's.
//
// Written to .promo/edit-7/web/ (outside git): PNG files, and screens.json with where each thing is on them.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..", "..", "..");
const OUT = path.join(ROOT, ".promo", "edit-7", "web");
const FULL = process.argv.includes("--full");
fs.mkdirSync(OUT, { recursive: true });

// What the reader in the film types. A plain question, as a person would put it to a search engine.
export const QUERY = "Is Christianity dying in America";

// The articles, in the order the film reads them: the fall first, then the turn.
// `phrases` are the words the highlight is drawn across, each the publisher's own, found on the page as written.
// `sweeps` names the phrases the film watches being highlighted a letter at a time, and from how close:
// [phrase number, "close" or "wide"]. With --full those get every step; the rest keep four states.
export const ARTICLES = [
  {
    id: "pew2019",
    source: "Pew Research Center, 17 October 2019",
    url: "https://www.pewresearch.org/religion/2019/10/17/in-u-s-decline-of-christianity-continues-at-rapid-pace/",
    phrases: ["Decline of Christianity Continues at Rapid Pace", "down 12 percentage points over the past decade"],
    sweeps: [[0, "close"]],
  },
  {
    id: "gallup2021",
    source: "Gallup, 29 March 2021",
    url: "https://news.gallup.com/poll/341963/church-membership-falls-below-majority-first-time.aspx",
    phrases: ["Falls Below Majority for First Time", "dropping below 50% for the first time"],
  },
  {
    id: "pew2025",
    source: "Pew Research Center, 26 February 2025",
    url: "https://www.pewresearch.org/religion/2025/02/26/decline-of-christianity-in-the-us-has-slowed-may-have-leveled-off/",
    phrases: ["Has Slowed, May Have Leveled Off", "shows signs of leveling off"],
    sweeps: [[0, "close"]],
  },
  {
    id: "barna2025",
    source: "Barna, September 2025",
    url: "https://www.barna.com/research/young-adults-lead-resurgence-in-church-attendance/",
    phrases: ["Young Adults Lead a Resurgence in Church Attendance"],
    sweeps: [[0, "wide"]],
  },
];

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const VIEW = { width: 1440, height: 900 };
const meta = { query: QUERY, google: {}, articles: {} };

/** Hide what stands over the words: cookie bars, sign-up sheets, sticky heads. */
const CLEAR = () => {
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el);
    if ((s.position === "fixed" || s.position === "sticky") && el.offsetHeight > 0) el.style.setProperty("display", "none", "important");
  }
  document.documentElement.style.overflow = "auto";
  document.body.style.overflow = "auto";
};

/** Find `phrase` in a heading or a paragraph of the page, bring it into the window, and remember how to select it. */
const LOCATE = (phrase) => {
  const flat = (t) => t.replace(/[\u00a0\s]+/g, " ");
  const blocks = [...document.querySelectorAll("h1,h2,h3,p,li,figcaption,blockquote")].filter((el) => {
    if (el.closest("nav,footer,script,style,noscript")) return false;
    const r = el.getBoundingClientRect();
    return r.width > 60 && r.height > 8 && flat(el.textContent).includes(phrase);
  });
  // the innermost block that holds it: a paragraph before the list item around it
  const block = blocks.find((el) => !blocks.some((o) => o !== el && el.contains(o)));
  if (!block) return null;
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let text = "";
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    nodes.push([n, text.length]);
    text += n.nodeValue;
  }
  // positions in the text as written (white space is not collapsed here, so letters keep their own offsets)
  const at = flat(text) === text ? text.indexOf(phrase) : (() => {
    const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\u00a0\\s]+"));
    const m = re.exec(text);
    return m ? [m.index, m[0].length] : -1;
  })();
  const start = Array.isArray(at) ? at[0] : at;
  const len = Array.isArray(at) ? at[1] : phrase.length;
  if (start < 0) return null;
  const point = (i, end) => {
    let k = nodes.length - 1;
    while (k > 0 && (end ? nodes[k][1] >= i : nodes[k][1] > i)) k--;
    return [nodes[k][0], i - nodes[k][1]];
  };
  window.__sel = { start, len, point };
  block.scrollIntoView({ block: "center", inline: "nearest" });
  return { len };
};

/** Where the located phrase and its block are in the window now. */
const WHERE = () => {
  const s = window.__sel;
  const r = document.createRange();
  r.setStart(...s.point(s.start, false));
  r.setEnd(...s.point(s.start + s.len, true));
  const w = r.getBoundingClientRect();
  const block = r.startContainer.parentElement.closest("h1,h2,h3,p,li,figcaption,blockquote");
  const b = block.getBoundingClientRect();
  return { phrase: { x: w.x, y: w.y, w: w.width, h: w.height }, block: { x: b.x, y: b.y, w: b.width, h: b.height }, lines: [...r.getClientRects()].map((q) => [q.x, q.y, q.width, q.height]) };
};

/** Select the first `k` letters of the located phrase; answer where the selection ends (window coordinates). */
const SELECT = (k) => {
  const s = window.__sel;
  const sel = getSelection();
  sel.removeAllRanges();
  if (k <= 0) return null;
  const r = document.createRange();
  r.setStart(...s.point(s.start, false));
  r.setEnd(...s.point(s.start + Math.min(k, s.len), true));
  sel.addRange(r);
  const rects = [...r.getClientRects()].filter((q) => q.width > 0.5);
  const last = rects[rects.length - 1];
  return last ? { x: last.right, y: last.top, h: last.height, rects: rects.map((q) => [q.x, q.y, q.width, q.height]) } : null;
};

const browser = await chromium.launch();

// ------------------------------------------------------------------ Google, with the question in its field
{
  const shoot = async (scale, states, wide) => {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale, colorScheme: "dark", locale: "en-US", userAgent: UA });
    const page = await ctx.newPage();
    await page.goto("https://www.google.com/?hl=en", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await page.waitForTimeout(2500);
    // The reference films Google's dark page. Google's own switch for it: Settings, Dark theme.
    if ((await page.evaluate(() => getComputedStyle(document.body).backgroundColor)) === "rgb(255, 255, 255)") {
      await page.getByText("Settings", { exact: true }).last().click({ timeout: 8000 });
      await page.waitForTimeout(800);
      await page.getByText(/Dark theme/i).first().click({ timeout: 8000 });
      await page.waitForTimeout(2500);
    }
    const field = page.locator('textarea[name="q"], input[name="q"]').first();
    await field.waitFor({ timeout: 20_000 });
    const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const box = await page.evaluate(() => {
      const f = document.querySelector('textarea[name="q"], input[name="q"]');
      let el = f;
      // the rounded bar that holds the field
      for (let i = 0; i < 8 && el.parentElement; i++) {
        el = el.parentElement;
        const r = el.getBoundingClientRect();
        if (r.width > 400 && r.height >= 40 && parseFloat(getComputedStyle(el).borderRadius) > 10) break;
      }
      const r = el.getBoundingClientRect();
      const t = f.getBoundingClientRect();
      return { bar: [r.x, r.y, r.width, r.height], field: [t.x, t.y, t.width, t.height], font: getComputedStyle(f).font };
    });
    meta.google.background = dark;
    meta.google.bar = box.bar;
    meta.google.field = box.field;
    meta.google.font = box.font;
    for (const k of states) {
      // The field's own value, set without the keystroke events that open the suggestions under it.
      await page.evaluate((v) => {
        const f = document.querySelector('textarea[name="q"], input[name="q"]');
        f.value = v;
      }, QUERY.slice(0, k));
      await page.waitForTimeout(60);
      if (wide) {
        await page.screenshot({ path: path.join(OUT, `google-wide-${String(k).padStart(2, "0")}.png`) });
      } else {
        const [x, y, w, h] = box.bar;
        const clip = { x: Math.max(0, x - 260), y: Math.max(0, y - 150), width: Math.min(1920 - Math.max(0, x - 260), w + 520), height: h + 300 };
        meta.google.strip = { clip, scale };
        await page.screenshot({ path: path.join(OUT, `google-strip-${String(k).padStart(2, "0")}.png`), clip });
      }
    }
    await ctx.close();
  };
  const all = Array.from({ length: QUERY.length + 1 }, (_, i) => i);
  await shoot(2, [QUERY.length], true);
  await shoot(4, FULL ? all : [0, 18, QUERY.length], false);
  console.log("google:", meta.google.background, "bar", meta.google.bar.map((v) => Math.round(v)).join(","), meta.google.font);
}

// ------------------------------------------------------------------ the articles
for (const a of ARTICLES) {
  const info = { source: a.source, url: a.url, phrases: [] };
  for (const [scale, kind] of [[2, "wide"], [6, "close"]]) {
    const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: scale, colorScheme: "light", locale: "en-US", userAgent: UA });
    const page = await ctx.newPage();
    try {
      await page.goto(a.url, { waitUntil: "domcontentloaded", timeout: 60_000 });
      await page.waitForTimeout(4000);
      await page.evaluate(() => document.fonts.ready.then(() => 1));
      await page.addStyleTag({ content: "::selection{background:#1f3fd8 !important;color:#fff !important} html{scroll-behavior:auto !important}" });
      await page.evaluate(CLEAR);
      if (kind === "wide") info.title = await page.title();
      for (let i = 0; i < a.phrases.length; i++) {
        const phrase = a.phrases[i];
        const found = await page.evaluate(LOCATE, phrase);
        if (!found) {
          console.log(`  ${a.id}: NOT ON THE PAGE: "${phrase}"`);
          continue;
        }
        await page.waitForTimeout(600);
        await page.evaluate(CLEAR);
        const where = await page.evaluate(WHERE);
        const swept = FULL && (a.sweeps ?? []).some(([n, how]) => n === i && how === kind);
        const steps = swept ? Array.from({ length: found.len + 1 }, (_, k) => k) : [0, Math.round(found.len * 0.3), Math.round(found.len * 0.55), found.len];
        const rec = { phrase, where, steps: [] };
        // Close: the lines around the phrase, six device pixels to each CSS pixel, for the camera that sits on the words.
        const cx = Math.max(0, where.phrase.x - 380);
        const cy = Math.max(0, where.phrase.y - 150);
        const clip = { x: cx, y: cy, width: Math.min(VIEW.width - cx, where.phrase.w + 760), height: Math.min(VIEW.height - cy, where.phrase.h + 300) };
        if (kind === "close") rec.clip = clip;
        for (const k of steps) {
          const end = await page.evaluate(SELECT, k);
          const name = `${a.id}-${i}-${kind}-${String(k).padStart(3, "0")}.png`;
          if (kind === "wide") {
            await page.screenshot({ path: path.join(OUT, name) });
          } else {
            await page.screenshot({ path: path.join(OUT, name), clip });
          }
          rec.steps.push({ k, end, file: name });
        }
        if (!info[kind]) info[kind] = [];
        info[kind].push(rec);
        if (kind === "wide") info.phrases.push(phrase);
      }
      console.log(`${a.id} ${kind}: ${info.title ?? ""} (${(info[kind] ?? []).length} of ${a.phrases.length} phrases)`);
    } catch (e) {
      console.log(`${a.id} ${kind}: FAILED ${String(e).split("\n")[0].slice(0, 140)}`);
    }
    await ctx.close();
  }
  meta.articles[a.id] = info;
}
await browser.close();
fs.writeFileSync(path.join(OUT, "screens.json"), JSON.stringify(meta, null, 1));
console.log("Open every picture and look at it before it is used.");
