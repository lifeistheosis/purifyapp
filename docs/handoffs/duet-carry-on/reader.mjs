// The stand-in's three pieces of the reader (N65, N66, N68), by a finger on the app's own export at his phone's size.
//
//   READER_OUT=<export> SHOTS=<folder> node docs/handoffs/duet-carry-on/reader.mjs
//
// The website and the recordings are stood in for: nothing is asked of either. The Bibles that are downloaded come from public/.
import path from "node:path";
import { browser, bring, files, hold, phone, pressBack, shell, tap } from "../../plans/update-notes/reader/phone.mjs";

const SHOTS = process.env.SHOTS ?? "/tmp/shots";
let wrong = 0;
const must = (ok, what) => { if (!ok) wrong += 1; console.log(`${ok ? "ok  " : "WRONG"} ${what}`); };
const shot = (p, name) => p.page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
const item = (t) => `[data-verse-focus] [role=menuitem]:has-text("${t}")`;
const count = (p, s) => p.page.locator(s).count();

/** A minute of a soft tone: a recording of the right kind to play, and nothing of anybody's. */
const TONE = (() => {
  const rate = 8000, n = rate * 60, b = Buffer.alloc(44 + n);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write("data", 36); b.writeUInt32LE(n, 40);
  for (let i = 0; i < n; i += 1) b[44 + i] = 128 + Math.round(20 * Math.sin((i * 2 * Math.PI * 220) / rate));
  return b;
})();
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
/** Every recording is the tone. A five minute timer comes after fifteen seconds: each long wait is 285 seconds shorter. */
async function listening(p) {
  const tone = (r) => r.fulfill({ status: 200, headers: { ...CORS, "content-type": "audio/wav", "accept-ranges": "bytes" }, body: TONE });
  await p.ctx.route(/\.mp3(\?|$)/, tone);
}
const SHORT = `{ const own = window.setTimeout; window.setTimeout = (f, ms, ...a) => own(f, ms > 290000 ? ms - 285000 : ms, ...a); }`;

/** N68: the five speeds in a list, from the dock and from the full player; the voice goes quiet, stops, and comes back as loud. */
async function sleep({ w = 434, h = 964, l = "en", look, name = "", letters } = {}) {
  const p = await phone("/bible/john/3/", { scale: 1, w, h, l, ready: "#v1", init: SHORT, set: { ...(look ? { "purify.reader.theme": look } : {}), ...(letters ? { "purify:letters": letters } : {}) } });
  await listening(p);
  await tap(p, "[data-read-aloud-play]", { after: 2500 });
  const level = () => p.page.evaluate(() => { const a = window.__player; return a ? { level: a.volume, going: !a.paused, rate: a.playbackRate } : null; });
  must((await level())?.going, `${name} the chapter is read aloud`);
  const t = await p.page.evaluate(() => document.documentElement.lang);
  const speed = p.page.locator('[data-dock-card] button[aria-haspopup=dialog], [data-reader-dock] button[aria-haspopup=dialog]').filter({ hasText: "1×" }).first();
  await tap(p, speed, { after: 900 });
  const rows = await p.page.evaluate(() => [...document.querySelectorAll("[data-speed]")].map((b) => { const r = b.getBoundingClientRect(); return [b.dataset.speed, Math.round(r.height), Math.round(r.bottom) <= innerHeight, b.getAttribute("aria-pressed")]; }));
  must(rows.length === 5 && rows.every((r) => r[1] >= 44 && r[2]), `${name} five speeds in a list, each a finger high and on the screen: ${rows.map((r) => `${r[0]} ${r[1]}`).join(", ")} (${t})`);
  must(rows.filter((r) => r[3] === "true").map((r) => r[0]).join() === "1", `${name} 1 is the one that is on`);
  await shot(p, `speeds${name}`);
  await tap(p, '[data-speed="0.75"]', { after: 900 });
  must((await count(p, "[data-speed]")) === 0 && (await level()).rate === 0.75, `${name} 0.75 is one tap away, and the list is put away`);
  if (!name) {
    await tap(p, 'button[aria-label*="leep timer"]', { after: 900 });
    await shot(p, "timer");
    await tap(p, p.page.locator("[role=dialog] button").filter({ hasText: /^5 min/ }).first(), { after: 200 });
    const heard = [];
    for (let s = 0; s < 18; s += 1) { const now = await level(); heard.push(`${now.going ? now.level.toFixed(2) : "off"}`); await p.page.waitForTimeout(1000); }
    const at = heard.indexOf("off"), on = heard.slice(0, at).map(Number);
    must(at > 12 && on[0] === 1 && on.at(-1) < 0.1 && on.every((v, i) => i === 0 || v <= on[i - 1]), `the voice goes quiet and then stops: ${heard.join(" ")}`);
    must((await level()).level === 1, "and is as loud as before for the next Play");
  }
  must(p.errors.length === 0, `${name} no error on the page ${p.errors.join(" | ")}`);
  await p.ctx.close();
}

/** N66: the linked verses, one left by, and Back. */
async function links() {
  const p = await phone("/bible/john/1/", { scale: 1, ready: "#v1", init: shell });
  await bring(p, "#v29", 430); await hold(p, "#v29 [data-word-idx='3']"); await tap(p, item("Study"), { after: 1000 });
  await tap(p, '[role=dialog] button:has-text("Cross-references")', { after: 1600 });
  const all = await count(p, "[data-linked]");
  const row = p.page.locator("[data-linked]").nth(Math.min(5, all - 1));
  const name = await row.getAttribute("data-linked");
  await row.scrollIntoViewIfNeeded(); await p.page.waitForTimeout(300);
  await shot(p, "links-before");
  await tap(p, row, { after: 2600 });
  const there = await p.page.evaluate(() => location.pathname + location.hash);
  must(!/john\/1\//.test(there) && (await count(p, "[data-linked]")) === 0, `its link opens ${there}, with no sheet over it`);
  await pressBack(p, { after: 2600 });
  const back = await p.page.evaluate((n) => { const e = document.querySelector(`[data-linked="${n}"]`), b = e?.getBoundingClientRect(); return { at: location.pathname, top: b ? Math.round(b.top) : null, h: innerHeight, rows: document.querySelectorAll("[data-linked]").length, scroll: Math.round(scrollY) }; }, name);
  must(/john\/1\//.test(back.at) && back.rows === all && back.top > 150 && back.top < back.h - 80, `Back: the same ${back.rows} linked verses stand open, at the one left by (${name}, ${back.top} of ${back.h})`);
  await shot(p, "links-back");
  await pressBack(p, { after: 1000 });
  must((await count(p, "[data-linked]")) === 0 && /john\/1\//.test(await p.page.evaluate(() => location.pathname)), "Back again puts the list away and stays on the chapter");
  await tap(p, "#v31", { after: 300 });
  await p.page.evaluate(() => history.forward()); await p.page.waitForTimeout(2000);
  await pressBack(p, { after: 2000 });
  must((await count(p, "[data-linked]")) === 0, "once it was put away by the reader it stays away");
  must(p.errors.length === 0, `no error on the page ${p.errors.join(" | ")}`);
  await p.ctx.close();
}

/** N65: a new phone, the World English Bible first for a reader of English, and a Bible downloaded from its row. */
async function compare({ w = 434, h = 964, name = "" } = {}) {
  const p = await phone("/bible/john/1/", { scale: 1, w, h, ready: "#v1", init: files });
  await hold(p, "#v5 [data-word-idx='5']"); await tap(p, item("Study"), { after: 1000 });
  await tap(p, '[role=dialog] button:has-text("Compare")', { after: 2200 });
  const rows = () => p.page.evaluate(() => [...document.querySelectorAll("[data-compare-row]")].map((e) => `${e.dataset.compareRow}${e.dataset.compareDownload ? `:${e.dataset.compareDownload}` : ""}`));
  const first = await rows();
  must(first.join(" ").startsWith("english greek en-web:rest ru-synodal:rest"), `${name} the English, its Greek, then the World English Bible, each other to download: ${first.join(" ")}`);
  const small = await p.page.evaluate(() => [...document.querySelectorAll("[data-compare-download] button")].map((b) => b.getBoundingClientRect()).filter((r) => r.height < 44 || r.width < 44).length);
  must(small === 0, `${name} every button of them is a finger's size`);
  await shot(p, `compare${name}`);
  const row = p.page.locator('[data-compare-row="en-web"]');
  await tap(p, row, { after: 250, dx: 0.3 });
  const going = await rows();
  await shot(p, `compare-going${name}`);
  const came = await p.page.waitForFunction(() => { const e = document.querySelector('[data-compare-row="en-web"]'); return e && !e.dataset.compareDownload && /light/i.test(e.textContent); }, null, { timeout: 60000 }).then(() => true).catch(() => false);
  must(came, `${name} its words stand there by themselves once it has come (${going[2]} on the way)`);
  must((await rows())[2] === "en-web", `${name} and the row stays where it was asked for`);
  await p.page.waitForTimeout(500);
  await shot(p, `compare-came${name}`);
  must(p.errors.length === 0, `${name} no error on the page ${p.errors.join(" | ")}`);
  await p.ctx.close();
}

const all = { sleep: () => sleep(), "sleep-light": () => sleep({ look: "parchment", w: 360, h: 740, name: "-360-light" }), "sleep-ar": () => sleep({ l: "ar", name: "-ar" }), links, compare: () => compare(), "compare-360": () => compare({ w: 360, h: 740, name: "-360" }) };
const asked = process.argv.slice(2);
for (const [n, f] of Object.entries(all)) {
  if (asked.length && !asked.includes(n)) continue;
  console.log(`== ${n}`);
  try { await f(); } catch (e) { wrong += 1; console.log(`WRONG ${n} ended early: ${String(e).slice(0, 400)}`); }
}
await browser.close();
console.log(wrong ? `${wrong} wrong` : "all right");
process.exit(wrong ? 1 : 0);
