#!/usr/bin/env node
// His checklist's pictures (README.md beside this file), taken from a built app itself, as his phone opens it.
//
//   APP_OUT=<a build's web folder> node docs/plans/update-notes/checklist/shoot.mjs --as before|after --to <folder> [--only 4,23] [--pages 4]
//
// "before" follows a shot's "old" where it has one, and takes none where "old" is null. Each picture: <number>-<which>.webp,
// 900 wide. What a shot could not reach is said in <as>.json, never drawn.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : process.argv[i + 1]; };
const side = arg("as", "after"), to = arg("to"), only = arg("only")?.split(",").map(Number), AT_ONCE = Number(arg("pages", "4")), WIDE = Number(arg("wide", "900"));
if (!process.env.APP_OUT || !to) { console.error("APP_OUT=<the build> ... --as before|after --to <folder>"); process.exit(2); }
const lib = await import(path.join(process.env.CHECKLIST_LIB ?? path.join(here, "../system/checks"), "lib.mjs"));
const sharp = createRequire(`${lib.TREE}/package.json`)("sharp");
const { launch, openApp, still, sleep } = lib;
fs.mkdirSync(path.join(to, side), { recursive: true });

/** The middle of the smallest control whose name or words match, in sight and not under a sheet's ground. */
const find = (page, words) => page.evaluate((words) => {
  const into = (e) => { let r = e.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 110) { e.scrollIntoView({ block: "center", behavior: "instant" }); r = e.getBoundingClientRect(); } return [r.left + r.width / 2, r.top + Math.min(r.height / 2, 40)]; };
  if (words.startsWith("css:")) { const e = [...document.querySelectorAll(words.slice(4))].find((e) => e.getClientRects().length); return e ? into(e) : null; }
  const R = new RegExp(words, "i");
  const all = [...document.querySelectorAll("button, a, [role=button], [role=tab], [role=radio], [role=switch], [role=option], summary, label, input, [data-verse], li, h1, h2, h3, p, span")];
  const hit = all.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" && (R.test(e.getAttribute("aria-label") ?? "\u0000") || R.test(e.getAttribute("placeholder") ?? "\u0000") || R.test((e.textContent ?? "").trim().replace(/\s+/g, " "))); });
  const control = (e) => (/^(BUTTON|A|INPUT|SUMMARY|LABEL)$/.test(e.tagName) || e.getAttribute("role") ? 0 : 1);
  const e = hit.sort((x, y) => control(x) - control(y) || (x.textContent ?? "").length - (y.textContent ?? "").length)[0];
  if (!e) return null;
  return into(e);
}, words);

async function finger(page, cdp, [what, a, b]) {
  const need = async () => { for (let i = 0; i < 12; i++) { const at = await find(page, a); if (at) return at; await sleep(250); } throw new Error(`nothing says "${a}"`); };
  if (what === "wait") return sleep(a);
  // What takes its own time, as a film that is being made: until it is there, and no longer than so many milliseconds.
  if (what === "until") { for (let t = 0; t < b; t += 500) { if (await page.evaluate((q) => !!document.querySelector(q), a)) return; await sleep(500); } throw new Error(`nothing is ${a}`); }
  if (what === "down") { await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), a); return sleep(500); }
  if (what === "end") { for (let i = 0; i < 3; i++) { await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })); await sleep(350); } return; }
  if (what === "see") { const ok = await page.evaluate((q) => { const e = document.querySelector(q); e?.scrollIntoView({ block: "center", behavior: "instant" }); return !!e; }, a); if (!ok) throw new Error(`nothing is ${a}`); return sleep(600); }
  if (what === "words") { const at = await page.evaluate((w) => { const R = new RegExp(w, "i"); const e = [...document.querySelectorAll("h1,h2,h3,h4,p,span,button,a,label")].filter((e) => e.getClientRects().length && R.test((e.textContent ?? "").trim())).sort((x, y) => x.textContent.length - y.textContent.length)[0]; e?.scrollIntoView({ block: "center", behavior: "instant" }); return !!e; }, a); if (!at) throw new Error(`nothing says "${a}"`); return sleep(600); }
  if (what === "top") { const at = await page.evaluate((w) => { const R = new RegExp(w, "i"); const e = [...document.querySelectorAll("h1,h2,h3,h4,p,span,button,a,label,section")].filter((e) => e.getClientRects().length && R.test((e.textContent ?? "").trim())).sort((x, y) => x.textContent.length - y.textContent.length)[0]; if (!e) return false; scrollTo({ top: scrollY + e.getBoundingClientRect().top - 130, behavior: "instant" }); return true; }, a); if (!at) throw new Error(`nothing says "${a}"`); return sleep(600); }
  if (what === "type") { await page.keyboard.type(a, { delay: 40 }); return sleep(900); }
  if (what === "at") { await page.touchscreen.tap(a, b); return sleep(1100); }
  // Purify Wrapped plays by its own clock: go on until the scene that is meant has begun, and not one further.
  if (what === "scene") { for (let i = 0; i < 60; i++) { if (await page.evaluate((id) => document.querySelector(".wrapped")?.dataset.scene === id, a)) return; await page.touchscreen.tap(330, 520); await sleep(120); } throw new Error(`no scene ${a}`); }
  if (what === "tap") { const at = await need(); await page.touchscreen.tap(...at); return sleep(1300); }
  // A tap a film begins with: the moments are counted from the finger itself.
  if (what === "touch") { const at = await need(); await page.touchscreen.tap(...at); return; }
  if (what === "esc") { await page.keyboard.press("Escape"); return sleep(900); }
  if (what === "long") {
    const [x, y] = await need();
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await sleep(700); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    return sleep(1300);
  }
  if (what === "hold" || what === "press") {
    const [x, y] = await need();
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await sleep(what === "hold" ? 900 : 260);
    return;
  }
  throw new Error(`no finger knows "${what}"`);
}

const SHOTS = process.env.CHECKLIST_SHOTS ?? here, read = (f) => JSON.parse(fs.readFileSync(path.join(SHOTS, f), "utf8"));
const list = fs.existsSync(path.join(SHOTS, "all.json")) ? read("all.json") : {};
for (const f of fs.readdirSync(SHOTS).filter((f) => /^\d+\.json$/.test(f))) list[parseInt(f)] = read(f); // the chat that built it knows best
const jobs = [], copied = [];
for (const k of Object.keys(list).filter((k) => /^\d+$/.test(k)).sort((a, b) => a - b)) {
  const n = Number(k); if (only && !only.includes(n)) continue;
  (list[k].shots ?? []).forEach((s, i) => {
    // What no export can show (a phone's widgets), as the chat that built it photographed it: laid in as it is.
    const made = side === "before" ? (s.old === null ? null : s.old?.picture) : s.picture;
    if (made) { copied.push([path.join(here, "..", made), path.join(to, side, `${n}-${i + 1}.webp`)]); return; }
    if (s.picture || s.before || s.after || !s.open) return;
    if (side === "before" && s.old === null) return;
    jobs.push({ n, i: i + 1, s: side === "before" ? { ...s, ...(s.old ?? {}) } : s });
  });
}
for (const [from, file] of copied) await sharp(from).resize({ width: WIDE, withoutEnlargement: true }).webp({ quality: 84 }).toFile(file);
const b = await launch(), told = copied.map(([, file]) => ({ name: path.basename(file, ".webp"), ok: true }));
async function take({ n, i, s }) {
  const o = { look: s.look ?? null, lang: s.lang ?? "en", letters: s.letters ?? null, store: s.store ?? {}, answers: s.answers ?? {}, ...(s.reader === null ? { reader: null } : {}), ...(s.plus === false ? { plus: false } : {}), ...(s.time ? { time: s.time } : {}), day: s.day ?? "2026-12-30", wait: s.wait ?? (s.open === "/" ? 5200 : 3000), ...(s.w ? { w: s.w } : {}), ...(s.h ? { h: s.h } : {}), scale: 2 };
  let a;
  const name = `${n}-${i}`;
  try {
    // "shop": true, for the page that sells Plus: the phone's store, stood in for, with its plans and their prices. Nothing is bought.
    if (s.shop) o.before = (await import(path.join(here, "../own/checks/phone-store.mjs"))).phoneStore(s.shop === true ? {} : s.shop);
    a = await openApp(b, s.open, o);
    // A shot whose store holds "walk:says" wants a phone that answers about notifications: laid in, and the page opened again.
    if (s.store?.["walk:says"]) {
      const { withThePhone } = await import(path.join(here, "../admin/walks/phone-part.mjs"));
      await withThePhone(a.ctx, { says: s.store["walk:says"] });
      await a.page.reload({ waitUntil: "load" }); await sleep(2600); await still(a.page);
    }
    // The day is held still; from here its seconds go on, since a menu lets no tap in until it has stood a moment.
    await a.page.evaluate(() => { const t = Date.now(), from = performance.now(); Date.now = () => t + performance.now() - from; });
    const steps = s.do ?? [];
    for (const [k, step] of steps.entries()) {
      // A movement shorter than four photographs take: the page's own movements go so many times slower from the last finger on.
      if (s.film && s.slow && k === steps.length - 1) { await a.cdp.send("Animation.enable"); await a.cdp.send("Animation.setPlaybackRate", { playbackRate: 1 / s.slow }); }
      await finger(a.page, a.cdp, step);
    }
    if (s.film) { await film(a.page, s.film.map((ms) => ms * (s.slow ?? 1)), path.join(to, side, `${name}.webp`)); told.push({ name, ok: true }); return; }
    await still(a.page);
    const png = await a.page.screenshot();
    await sharp(png).resize({ width: WIDE }).webp({ quality: 82 }).toFile(path.join(to, side, `${name}.webp`));
    told.push({ name, ok: true });
  } catch (e) {
    told.push({ name, ok: false, why: String(e.message ?? e).split("\n")[0].slice(0, 200) });
  } finally { await a?.ctx.close().catch(() => {}); }
}
/** What moves, as up to four moments in one picture, two beside two, read across: each at its milliseconds after the last finger. */
async function film(page, at, file) {
  const from = Date.now(), shots = [];
  for (const ms of at.slice(0, 4)) { const left = from + ms - Date.now(); if (left > 0) await sleep(left); shots.push(await page.screenshot()); }
  const w = Math.floor((WIDE - 12) / 2), small = await Promise.all(shots.map((s) => sharp(s).resize({ width: w }).png().toBuffer({ resolveWithObject: true })));
  const h = small[0].info.height, rows = Math.ceil(small.length / 2);
  await sharp({ create: { width: w * 2 + 12, height: h * rows + 12 * (rows - 1), channels: 3, background: "#2a2a2e" } }).composite(small.map((s, i) => ({ input: s.data, left: (i % 2) * (w + 12), top: Math.floor(i / 2) * (h + 12) }))).webp({ quality: 82 }).toFile(file);
}
const line = [...jobs], t0 = Date.now();
await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (line.length) await take(line.shift()); }));
await b.close();
const old = fs.existsSync(path.join(to, `${side}.json`)) ? JSON.parse(fs.readFileSync(path.join(to, `${side}.json`), "utf8")) : {};
for (const t of told) old[t.name] = t.ok ? true : t.why;
fs.writeFileSync(path.join(to, `${side}.json`), JSON.stringify(old, null, 1));
for (const t of told.filter((t) => !t.ok)) console.log(`NO ${t.name}: ${t.why}`);
console.log(`${told.filter((t) => t.ok).length} of ${jobs.length + copied.length} pictures, ${Math.round((Date.now() - t0) / 1000)} s`);
