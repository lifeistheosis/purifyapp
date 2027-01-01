// A phone that holds the Portuguese Bible as it was downloaded, and a website that has it mended since. What the reader
// sees, what is fetched, what is left on the phone, and what a lost signal does. In an export made with renew-bible.patch:
//   READER_OUT=<the export> node renew.mjs <a public/ folder with the mended Bible> [folder for pictures]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { browser, go, inBible, phone, ROOT, shot } from "../phone.mjs";

const mended = path.resolve(process.argv[2]), to = path.resolve(process.argv[3] ?? "."); fs.mkdirSync(to, { recursive: true });
const ID = "pt-almeida-1911", OLD = "e441c57d0914", NEW = JSON.parse(fs.readFileSync(path.join(mended, "bibles", ID, "index.json"), "utf8")).version;
const WAS = "e de num testifica", IS = "e de mim testifica"; // John 8:18
let wrong = 0;
const say = (good, what) => { if (!good) wrong++; console.log(`${good ? "✓" : "✗"} ${what}`); };
const until = async (test, ms = 60000) => { for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 50))) if (await test()) return true; return false; };

/** A reader's phone with the old Bible downloaded, and the website it asks. */
async function withTheOld() {
  const site = fs.mkdtempSync(path.join(os.tmpdir(), "site-")), serve = (from) => { fs.rmSync(path.join(site, "bibles"), { force: true }); fs.symlinkSync(path.join(from, "bibles"), path.join(site, "bibles")); };
  serve(path.join(ROOT, "public"));
  const p = await phone("/bible/john/8/", { ready: "#v1", pub: site, scale: 2 });
  const asked = []; let left = Infinity;
  await p.ctx.route("https://purifyapp.net/bibles/**", (r) => { const f = new URL(r.request().url()).pathname.split("/").pop(); if (left <= 0) return r.abort("internetdisconnected"); left--; asked.push(f); return r.fallback(); });
  await inBible(p, /Almeida/);
  await p.page.waitForFunction((t) => document.body.innerText.includes(t), WAS, { timeout: 30000 });
  await p.page.waitForTimeout(3500);
  const listing = () => p.page.evaluate((id) => JSON.parse(localStorage.getItem("purify:bibles.saved") ?? "{}")[id], ID);
  // The plugin's own files, as it keeps them in a browser.
  const files = () => p.page.evaluate((id) => new Promise((done) => { const open = indexedDB.open("Disc"); open.onsuccess = () => { const all = open.result.transaction("FileStorage").objectStore("FileStorage").getAllKeys(); all.onsuccess = () => { open.result.close(); done(all.result.filter((k) => k.includes(`/${id}/`))); }; }; }), ID);
  return { p, files, asked, listing, mend: () => serve(mended), signal: (n) => { left = n; } };
}
/** The app closed and opened again on a chapter. */
async function openAgain(w, address) {
  await w.p.page.close(); w.asked.length = 0;
  w.p.page = await w.p.ctx.newPage(); w.errors = []; w.p.page.on("pageerror", (e) => w.errors.push(String(e).slice(0, 200)));
  await go(w.p.page, address);
}
const shows = (w, text) => w.p.page.waitForFunction((t) => document.body.innerText.includes(t), text, { timeout: 20000 });
const books = (w) => w.asked.filter((f) => f !== "index.json");
/** The files on the phone, and how many of them are named with the hash of their new words. */
const kept = async (w) => { const all = await w.files(); return { all: all.length, fresh: all.filter((k) => /\.[0-9a-f]{12}\.json$/.test(k)).length, twice: all.length - new Set(all.map((k) => k.replace(/\.[0-9a-f]{12}\.json$/, ".json"))).size }; };

// 1. The mended words come, and the reader sees nothing of it.
{
  const w = await withTheOld(), before = await w.listing(), had = await kept(w);
  say(before.version === OLD && had.all === 66 && !had.fresh, `downloaded as it is today: version ${before.version}, ${had.all} books`);
  const log = () => w.p.page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => /downloads/.test(k))));
  const told = await log();
  w.mend(); await openAgain(w, "/bible/john/8/"); await shows(w, WAS); await w.p.page.waitForTimeout(900);
  const was = await w.p.page.evaluate(() => {
    window.__changes = [];
    new MutationObserver((all) => { for (const m of all) window.__changes.push(`${m.type} ${m.target.nodeName} ${m.attributeName ?? ""}`); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
    return document.body.innerText;
  });
  const start = Date.now();
  const came = await until(async () => (await w.listing()).version === NEW);
  const took = ((Date.now() - start) / 1000).toFixed(1);
  await w.p.page.waitForTimeout(500);
  const now = await w.p.page.evaluate(() => ({ text: document.body.innerText, changes: window.__changes }));
  say(came, `opened again with the website mended: version ${(await w.listing()).version} after ${took} s (the first 2.5 of them the page is left alone)`);
  say(books(w).length === 60 && new Set(books(w)).size === 60, `fetched ${books(w).length} books of 66, each once, and the list ${w.asked.filter((f) => f === "index.json").length} time`);
  say(now.text === was && now.changes.length === 0, `the page being read: the same words, ${now.changes.length} changes on it while they came${now.changes.length ? `: ${[...new Set(now.changes)].slice(0, 5).join("; ")}` : ""}`);
  say((await log()) === told, "the bell's list of downloads: untouched");
  const has = await kept(w);
  say(has.all === 66 && has.fresh === 60 && !has.twice, `on the phone: ${has.all} files, ${has.fresh} of them new, ${has.twice} old ones left beside them`);
  await shot(w.p, path.join(to, "renew-1-reading.jpg"));
  // The next chapter, and back: what each frame shows.
  await w.p.page.evaluate(([a, b]) => { window.__seen = []; const look = () => { const t = document.querySelector("main")?.innerText ?? ""; const s = t.includes(a) ? "old" : t.includes(b) ? "new" : /Jesus/.test(t) ? "another chapter" : "no words"; if (window.__seen.at(-1) !== s) window.__seen.push(s); requestAnimationFrame(look); }; look(); }, [WAS, IS]);
  for (const c of [9, 8]) { const door = w.p.page.locator(`a[href*="/bible/john/${c}"]`).first(); await door.scrollIntoViewIfNeeded(); await door.click(); await w.p.page.waitForURL(`**/bible/john/${c}/**`); await w.p.page.waitForTimeout(1800); }
  const seen = await w.p.page.evaluate(() => window.__seen);
  say(seen.at(-1) === "new", `on to chapter 9 and back to 8, frame by frame: ${seen.join(", ")}`);
  await shot(w.p, path.join(to, "renew-2-after.jpg"));
  await openAgain(w, "/bible/john/8/"); await shows(w, IS); await w.p.page.waitForTimeout(3500);
  say(books(w).length === 0 && w.asked.length === 1, `opened a third time: the mended words at once, the list asked ${w.asked.length} time, no book`);
  say(w.errors.length === 0, `errors ${w.errors.length} ${w.errors[0] ?? ""}`);
  await w.p.ctx.close();
}
// 2. The signal is lost after the list and ten books, and comes back another day.
{
  const w = await withTheOld(); w.mend(); w.signal(11);
  await openAgain(w, "/bible/john/8/"); await shows(w, WAS); await w.p.page.waitForTimeout(6000);
  const half = await w.listing(), n = Object.keys(half.renewed ?? {}).length, then = await kept(w);
  say(half.version === OLD && n === 10 && then.all === 66 && then.fresh === 10, `signal lost: ${n} books new, ${66 - n} as they were, ${then.all} files, still listed as ${half.version}`);
  for (const [address, text] of [["/bible/genesis/1/", "No principio creou Deus"], ["/bible/romans/1/", "desobedientes aos pães"]]) { await openAgain(w, address); await shows(w, text); }
  say(true, "with no signal a new book opens (Genesis 1), and an old one (Romans 1)");
  w.signal(Infinity); await openAgain(w, "/bible/john/8/");
  const came = await until(async () => (await w.listing()).version === NEW);
  say(came && books(w).length === 50, `signal back: the other ${books(w).length} books, and version ${(await w.listing()).version}`);
  const end = await kept(w);
  say(end.all === 66 && end.fresh === 60 && w.errors.length === 0, `on the phone: ${end.all} files, ${end.fresh} of them new; errors ${w.errors.length}`);
  await w.p.ctx.close();
}
console.log(wrong ? `${wrong} WRONG` : "all as it should be");
await browser.close();
process.exit(wrong ? 1 : 0);
