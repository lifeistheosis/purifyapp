// The pictures of the ten reader tools as they are in the app, and with the patch beside them where there is one.
//   READER_PATCHED=<an export made with the patches> node pictures.mjs word card fathers ...   (none: all of them)
// Each picture is the app's own screen at his phone's size, one to three side by side. A white ring is the finger.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { HERE, OUT, bring, browser, drag, files, go, hold, inBible, middle, phone, sharp, shot, tap, twice } from "./phone.mjs";

const PATCHED = process.env.READER_PATCHED ?? OUT;
const T = fs.mkdtempSync(path.join(os.tmpdir(), "reader-"));
let n = 0;
/** This screen, kept for a picture; `ring` marks the finger. */
async function take(p, ring) {
  const f = path.join(T, `${++n}.jpg`);
  await shot(p, f, { quality: 92 });
  if (!ring) return f;
  const { width, height } = await sharp(f).metadata(), k = width / p.w, [x, y] = ring.map((v) => v * k);
  const svg = `<svg width="${width}" height="${height}"><circle cx="${x}" cy="${y}" r="${24 * k}" fill="rgba(255,255,255,0.16)" stroke="#fff" stroke-width="${2 * k}"/></svg>`;
  const to = path.join(T, `${n}r.jpg`);
  await sharp(f).composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 92 }).toFile(to);
  return to;
}
async function picture(name, screens, { w = 720, gap = 28, from = 0, to = 1 } = {}) {
  const parts = await Promise.all(screens.map(async (f) => { const m = await sharp(f).metadata(); return sharp(f).extract({ left: 0, top: Math.round(m.height * from), width: m.width, height: Math.round(m.height * (to - from)) }).resize({ width: w }).toBuffer({ resolveWithObject: true }); }));
  const h = Math.max(...parts.map((x) => x.info.height));
  await sharp({ create: { width: w * parts.length + gap * (parts.length - 1), height: h, channels: 3, background: "#3a3a3c" } }).composite(parts.map((x, i) => ({ input: x.data, left: i * (w + gap), top: 0 }))).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(HERE, "img", `${name}.jpg`));
  console.log(name, `${Math.round(fs.statSync(path.join(HERE, "img", `${name}.jpg`)).size / 1024)} KB`);
}
const john = (o = {}) => phone("/bible/john/1/", { ready: "#v1", ...o });
const escape = async (p) => { await p.page.keyboard.press("Escape"); await p.page.waitForTimeout(800); };
const item = (t) => `[data-verse-focus] [role=menuitem]:has-text("${t}")`;

const all = {
  // N60: a finger on a word of verse 6 opens verse 7; with the patch, verse 6.
  async word() {
    const p = await john(), at = await middle(p, "#v6 [data-word-idx='3']"), one = await take(p, at);
    await hold(p, at); const two = await take(p); await p.ctx.close();
    const q = await john({ from: PATCHED }); await hold(q, at); const three = await take(q); await q.ctx.close();
    await picture("n60-wrong-verse", [one, two, three]);
  },
  // N60: every word wears the line, and many of them open nothing; with the patch, only those that open.
  async card() {
    const open = async (o) => { const p = await phone("/bible/genesis/1/", { ready: "#v1", ...o }); await bring(p, "#v2", 430); await hold(p, "#v2 [data-word-idx='5']"); return p; };
    const p = await open({}), one = await take(p); await p.ctx.close();
    const q = await open({ from: PATCHED }), two = await take(q);
    await tap(q, "[data-verse-focus] [data-word-idx='2']", { after: 1200 }); const three = await take(q); await q.ctx.close();
    await picture("n60-words-that-open", [one, two, three]);
  },
  // N60, N65, N66: the Bible of his own picture beside the King James: its Study has three rows, and with the patch its words open.
  async web() {
    const study = '[data-verse-focus] [role=menuitem]:has-text("Study")';
    const p = await phone("/bible/romans/2/", { ready: "#v1" }); await bring(p, "#v4", 430); await hold(p, "#v4 [data-word-idx='5']"); await tap(p, study, { after: 1200 }); const one = await take(p); await p.ctx.close();
    const fourth = "[data-downloaded-verse] >> nth=3", open = async (o) => { const q = await phone("/bible/romans/2/", { ready: "#v1", init: files, ...o }); await inBible(q, /World English/); await bring(q, fourth, 430); await hold(q, fourth); return q; };
    const q = await open({}); await tap(q, study, { after: 1200 }); const two = await take(q); await q.ctx.close();
    const r = await open({ from: PATCHED }); await r.page.waitForSelector("[data-verse-focus] [data-word-opens]"); await tap(r, '[data-verse-focus] [data-word-opens]:has-text("repentance")', { after: 1200 }); const three = await take(r); await r.ctx.close();
    await picture("n60-n66-world-english", [one, two, three]);
  },
  // N60: what a word's card says, and every place the word stands.
  async meaning() {
    const p = await john(); await hold(p, "#v1 [data-word-idx='5']"); await tap(p, "[data-verse-focus] [data-word-idx='5']", { after: 1200 });
    const one = await take(p); await tap(p, '[data-word-sheet] button:has-text("Every place")', { after: 3500 }); const two = await take(p); await p.ctx.close();
    await picture("n60-meaning", [one, two]);
  },
  // N61: the first tap's sheet, the next tap's, and where the label of a summary stands.
  async fathers() {
    const p = await john(), mark = (v) => `#v${v} button[aria-label^="Open commentary"]`;
    await tap(p, mark(1), { after: 1700 }); const one = await take(p); await escape(p); await p.page.waitForTimeout(500);
    await tap(p, mark(3), { after: 1700 }); const two = await take(p); await escape(p); await p.page.waitForTimeout(500);
    await bring(p, "#v14", 400); await tap(p, mark(14), { after: 1700 }); const three = await take(p); await p.ctx.close();
    await picture("n61-fathers", [one, two, three]);
  },
  // N62: a note shows at its verse and in the journal; Your saved does not have it.
  async notes() {
    const p = await john(); await twice(p, "#v1 [data-word-idx='5']"); await bring(p, "#v5", 430); await hold(p, "#v5 [data-word-idx='5']");
    await tap(p, item("Note"), { after: 2000 }); await p.page.locator("textarea, [contenteditable=true]").last().click(); await p.page.keyboard.type("The light is not overcome.", { delay: 12 }); await p.page.waitForTimeout(400);
    await tap(p, 'button:has-text("Done")', { after: 2400 }); const one = await take(p);
    await go(p.page, "/saved/"); await p.page.waitForTimeout(1500); const two = await take(p);
    await go(p.page, "/journal/"); await p.page.waitForTimeout(1800); const three = await take(p); await p.ctx.close();
    await picture("n62-two-places", [one, two, three]);
  },
  // N63: where the reader left off.
  async place() {
    const p = await john(); for (let i = 0; i < 3; i++) await drag(p, -560, { after: 450 });
    await go(p.page, "/account/"); await p.page.waitForTimeout(2000); const one = await take(p);
    await tap(p, p.page.locator('a:has-text("John 1")').first(), { after: 2400 }); const two = await take(p); await p.ctx.close();
    await picture("n63-place", [one, two]);
  },
  // N64 and N68: the verse being read, the card held while it plays, and the timer.
  async listen() {
    const p = await phone("/bible/john/3/", { ready: "#v1" });
    await tap(p, "[data-read-aloud-play]", { after: 2500 }); await p.page.evaluate(() => { window.__player.currentTime = 60; }); await p.page.waitForTimeout(2600);
    const one = await take(p); await hold(p, "#v12 [data-word-idx='3']"); const two = await take(p); await escape(p);
    await tap(p, 'button[aria-label*="leep timer"]', { after: 1300 }); const three = await take(p); await p.ctx.close();
    await picture("n64-n68-listening", [one, two, three]);
  },
  // N65: one verse in a list, and seven of the nine Bibles not on the phone.
  async compare() {
    const p = await john(); await hold(p, "#v5 [data-word-idx='5']"); await tap(p, item("Study"), { after: 1100 }); const one = await take(p);
    await tap(p, '[role=dialog] button:has-text("Compare")', { after: 2400 }); const two = await take(p);
    await p.page.evaluate(() => { const e = [...document.querySelectorAll("[role=dialog] li, [role=dialog] section, [role=dialog] article, [role=dialog] p")].filter((x) => /World English/.test(x.textContent)).pop(); e?.scrollIntoView({ block: "end", behavior: "instant" }); });
    await p.page.waitForTimeout(900); const three = await take(p); await p.ctx.close();
    await picture("n65-compare", [one, two, three]);
  },
  // N66: the linked verses, and back with the list shut.
  async links() {
    const p = await john(); await bring(p, "#v29", 430); await hold(p, "#v29 [data-word-idx='3']"); await tap(p, item("Study"), { after: 1000 });
    await tap(p, '[role=dialog] button:has-text("Cross-references")', { after: 1500 }); const one = await take(p);
    await tap(p, p.page.locator("[role=dialog] ol a").nth(1), { after: 2600 }); const two = await take(p);
    await p.page.goBack(); await p.page.waitForTimeout(2400); const three = await take(p); await p.ctx.close();
    await picture("n66-links", [one, two, three]);
  },
  // N67: four steps to focus, and what is left on the page in it.
  async focus() {
    const p = await john(); await tap(p, 'button[aria-label="More actions"]', { after: 1100 }); const one = await take(p);
    await tap(p, '[role=dialog] button:has-text("Reader settings")', { after: 1300 });
    const row = p.page.locator('button:has-text("Focus reading")').last(); await row.scrollIntoViewIfNeeded(); await p.page.waitForTimeout(600); const two = await take(p);
    await tap(p, row, { after: 1500 }); while (await p.page.locator("[role=dialog]").count()) await escape(p); await p.page.waitForTimeout(600); const three = await take(p); await p.ctx.close();
    await picture("n67-focus", [one, two, three]);
  },
  // N69: the picture as it opens, its sizes, and a picture with an icon.
  async image() {
    const p = await john(); await hold(p, "#v5 [data-word-idx='5']"); await tap(p, item("Image"), { after: 2600 }); const one = await take(p);
    await tap(p, '[role=dialog] button:has-text("Christ")', { after: 1500 }); const two = await take(p);
    await tap(p, p.page.locator("[role=dialog] button, [role=dialog] [role=tab], [role=dialog] [role=radio]").filter({ hasText: /^Words$/ }).first(), { after: 1000 }); const three = await take(p); await p.ctx.close();
    await picture("n69-picture", [one, two, three]);
  },
};
// N50: the daily verse of January 8 as it is heard today: its card, and the player's cover and words.
all.verse = async () => {
  const init = `(() => { const D = Date, off = D.parse("2027-01-08T12:00:00Z") - D.now(), now = () => D.now() + off; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(now()); } static now() { return now(); } }; })()`;
  const p = await phone("/", { init }), listen = p.page.locator('button[aria-label="Listen"]').filter({ visible: true }).first();
  await listen.evaluate((e) => scrollBy({ top: e.getBoundingClientRect().top - 560, behavior: "instant" })); await p.page.waitForTimeout(700);
  await tap(p, listen, { after: 2200 }); const one = await take(p);
  await tap(p, 'button[aria-label^="Now playing"]', { after: 1500 }); const two = await take(p);
  await tap(p, 'button[aria-label="Words"], [role=tab]:has-text("Words"), button:has-text("Words")', { after: 1500 }); const three = await take(p);
  console.log("the player:", await p.page.evaluate(() => ({ src: window.__player.currentSrc, at: window.__player.currentTime.toFixed(1), of: window.__player.duration.toFixed(1), paused: window.__player.paused })));
  await p.ctx.close();
  await picture("n50-as-it-is", [one, two, three]);
};
// N54: two verses of the Portuguese Bible as they stand today, and with its misprints mended.
//   READER_MENDED=<a public/ folder with the mend laid on it> node pictures.mjs almeida
all.almeida = async () => {
  const mended = process.env.READER_MENDED; if (!mended) return console.log("almeida: READER_MENDED is not set");
  const rows = [];
  for (const [at, v] of [["/bible/matthew/4/", 16], ["/bible/mark/10/", 39]]) for (const pub of [undefined, mended]) {
    const p = await phone(at, { ready: "#v1", init: files, ...(pub ? { pub } : {}) }); await inBible(p, /Almeida/);
    const verse = `[data-downloaded-verse] >> nth=${v - 1}`; await bring(p, verse, 300);
    const box = await p.page.locator(verse).boundingBox(); rows.push({ f: await take(p), box, w: p.w }); await p.ctx.close();
  }
  // Each verse alone on the page's own ground, the two sides of a row equally tall.
  const w = 720, gap = 28, pad = 10, parts = [];
  for (let i = 0; i < rows.length; i += 2) {
    const pair = await Promise.all(rows.slice(i, i + 2).map(async (r) => { const m = await sharp(r.f).metadata(), k = m.width / r.w; return sharp(r.f).extract({ left: 0, top: Math.round((r.box.y - 2) * k), width: m.width, height: Math.round((r.box.height - 2) * k) }).resize({ width: w }).toBuffer({ resolveWithObject: true }); }));
    const h = Math.max(...pair.map((x) => x.info.height));
    for (const x of pair) { const [r, g, b] = await sharp(x.data).extract({ left: 2, top: 2, width: 1, height: 1 }).raw().toBuffer(); parts.push(await sharp(x.data).extend({ top: pad, bottom: h - x.info.height + pad, background: { r, g, b } }).toBuffer({ resolveWithObject: true })); }
  }
  const top = parts[0].info.height + gap;
  await sharp({ create: { width: w * 2 + gap, height: top + parts[2].info.height, channels: 3, background: "#3a3a3c" } }).composite(parts.map((x, i) => ({ input: x.data, left: (i % 2) * (w + gap), top: i < 2 ? 0 : top }))).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(HERE, "img", "almeida-before-after.jpg"));
  console.log("almeida-before-after", `${Math.round(fs.statSync(path.join(HERE, "img", "almeida-before-after.jpg")).size / 1024)} KB`);
};
const asked = process.argv.slice(2);
for (const k of asked.length ? asked : Object.keys(all)) { try { await all[k](); } catch (e) { console.log(`${k}: ${String(e).slice(0, 300)}`); process.exitCode = 1; } }
await browser.close();
fs.rmSync(T, { recursive: true, force: true });
