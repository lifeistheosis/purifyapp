// The reader's settings in one low sheet (N23) and Focus (N67), used on the app's own export with a real finger: at his phone's size,
// the phone's Back, a Father's book, a chapter read aloud, motion off, the largest letters, a phone on its side, a tablet, and every look
// by its pixels.
//   READER_OUT=<export> node settings.mjs hand | focus | book | dock | looks [en|ar] [width height] | big | side | calm
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { bring, browser, drag, phone, pressBack, ROOT, shell, shot, tap } from "../phone.mjs";

const { checkMock, EVERY } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);
const en = createRequire(import.meta.url)(path.join(ROOT, "lib/i18n/messages/en.json"));
const [, , part = "hand", lang = "en", W = "434", H = "964"] = process.argv;
let faults = 0;
const say = (ok, what) => { if (!ok) faults++; console.log(`${ok ? "ok    " : "FAULT "}${what}`); };
/** A reader the phone last knew to have Plus: kept while the accounts server does not answer (lib/reader/plusModesGate.ts). */
const PLUS = { "purify.reader.plusModes": "1" };

const state = (p) =>
  p.page.evaluate(() => {
    const seen = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
    const dialogs = [...document.querySelectorAll("[role=dialog]")].filter((d) => seen(d.querySelector(".ui-sheet")));
    const d = dialogs.find((x) => x.querySelector("[data-rs]"));
    const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom), r: Math.round(r.right) }; };
    const verse = (n) => document.querySelector(`#v${n} p`) ?? document.getElementById(`v${n}`);
    const v = [...document.querySelectorAll("[id^=v]")].filter((e) => /^v\d+$/.test(e.id));
    const html = document.documentElement;
    const out = {
      path: location.pathname, dialogs: dialogs.map((x) => x.getAttribute("aria-label")), open: !!d, y: Math.round(scrollY), focus: html.classList.contains("reader-focus"),
      look: html.dataset.look ?? null, mode: html.dataset.readingMode ?? null, paper: getComputedStyle(document.body).backgroundColor,
      letter: v.length ? parseFloat(getComputedStyle(verse(v[0].id.slice(1))).fontSize) : null, face: v.length ? getComputedStyle(verse(v[0].id.slice(1))).fontFamily.split(",")[0] : null,
      space: v.length ? Math.round(parseFloat(getComputedStyle(verse(v[0].id.slice(1))).lineHeight)) : null,
      // Over the sheet; beside it on a phone on its side, where it is as high as the window.
      inSight: v.filter((e) => { const r = e.getBoundingClientRect(), s = d?.querySelector(".ui-sheet").getBoundingClientRect(); return r.bottom > 0 && r.top < (s && innerHeight >= 500 ? s.top : innerHeight) - 24 && (!s || innerHeight >= 500 || r.left < s.left - 200); }).map((e) => e.id).slice(0, 12),
    };
    if (!d) return out;
    d.setAttribute("data-mine", "");
    const sheet = d.querySelector(".ui-sheet"), scrim = d.firstElementChild, shelf = d.querySelector(".rs-shelf"), looks = [...d.querySelectorAll(".rs-look")].filter(seen);
    const on = looks.find((l) => l.getAttribute("aria-pressed") === "true");
    return {
      ...out, name: d.getAttribute("aria-label"), sheet: box(sheet), scrim: getComputedStyle(scrim).backgroundColor, tiles: [...d.querySelectorAll("[data-reader-tile]")].map((t) => ({ name: t.dataset.readerTile, words: t.innerText.trim(), on: t.getAttribute("aria-pressed"), box: box(t) })),
      size: d.querySelector("input[type=range], [role=slider]")?.getAttribute("aria-valuetext") ?? null, knob: box(d.querySelector(".set-size-dot[data-on], .rs-size input, .rs-size [role=slider]")),
      looks: looks.length, worn: on?.querySelector("[data-tile]").dataset.tile ?? null, wornBox: box(on?.querySelector(".rs-page")), shelf: box(shelf), swept: Math.round(shelf.scrollLeft), locks: d.querySelectorAll(".rs-lock").length,
      rows: [...d.querySelectorAll(".ui-row")].filter(seen).map((r) => `${r.innerText.replace(/\s+/g, " ").trim()}${r.getAttribute("aria-pressed") ? ` (${r.getAttribute("aria-pressed") === "true" ? "on" : "off"})` : ""}`),
      wide: sheet.scrollWidth > sheet.clientWidth + 1, room: [innerWidth, innerHeight],
      small: [...d.querySelectorAll(".ui-sheet button, .ui-sheet a, .ui-sheet input")].filter(seen).map((b) => [b.getAttribute("aria-label") || b.innerText.trim(), b.getBoundingClientRect()]).filter(([, r]) => r.width < 43.5 || r.height < 43.5).map(([n, r]) => `${n} ${Math.round(r.width)}x${Math.round(r.height)}`),
    };
  });
const openIt = (p, after = 1100) => tap(p, p.page.locator(`button[aria-label="${en["bible.moreActions"]}"]`).filter({ visible: true }).first(), { after });
const tile = (n) => `[data-mine] [data-reader-tile="${n}"]`;
/** What can be seen under a page's colors: the paper and the ink of the first verse. */
const look = (id) => `[data-mine] .rs-look:has([data-tile="${id}"])`;
const place = (p, n) => p.page.evaluate((i) => { const r = document.getElementById(`v${i}`).getBoundingClientRect(); return Math.round(r.top); }, n);

if (part === "hand") {
  const p = await phone("/bible/romans/2/", { scale: 1, ready: "#v1", init: shell, set: PLUS });
  let s = await state(p);
  const before = s;
  await openIt(p);
  s = await state(p);
  say(s.open && s.dialogs.length === 1 && s.name === "Romans 2", `one tap on the three dots and one sheet, named ${s.name}`);
  say(s.sheet.y >= s.room[1] * 0.44 && /rgba\(0, 0, 0, 0\)|transparent/.test(s.scrim), `it stands low and nothing darkens the chapter: the sheet from ${s.sheet.y} of ${s.room[1]}, over the page ${s.scrim}`);
  say(s.inSight.length >= 3, `the chapter's own words over it: ${s.inSight.join(", ")}`);
  say(s.tiles.map((t) => t.name).join() === "focus,search,version,bookmark" && new Set(s.tiles.map((t) => t.box.w)).size <= 2 && new Set(s.tiles.map((t) => t.box.y)).size === 1, `four tiles of a size in one row: ${s.tiles.map((t) => `${t.words} ${t.box.w}x${t.box.h}`).join(", ")}`);
  say(s.size === en["settings.sizeLarge"] && s.looks >= 21 && s.worn === "default" && s.locks === 0 && !s.wide, `the size (${s.size}), ${s.looks} looks on one shelf with ${s.worn} worn, nothing wider than the sheet`);
  say(s.small.length === 0, `every button is a finger wide${s.small.length ? `: ${s.small.join("; ")}` : ""}`);
  // The size, by the large A, and by the knob drawn along.
  await tap(p, "[data-mine] .rs-a[data-large]", { after: 600 });
  let n = await state(p);
  say(n.letter > s.letter && n.open && n.sheet.y === s.sheet.y && n.inSight.length >= 2, `the large A: the chapter's letters go ${s.letter} to ${n.letter}, the sheet stays where it is (${n.inSight.join(", ")} over it)`);
  await tap(p, "[data-mine] .rs-a:not([data-large])", { after: 300 }); await tap(p, "[data-mine] .rs-a:not([data-large])", { after: 600 });
  n = await state(p);
  say(n.letter < s.letter && n.size !== s.size, `the small A twice: ${n.letter} (${n.size})`);
  // A face, and a space between the lines.
  const faces = p.page.locator(`[data-mine] [role=group][aria-label="${en["bible.fontLabel"]}"] button`), spaces = p.page.locator(`[data-mine] [role=group][aria-label="${en["bible.lineSpacing"]}"] button`);
  await tap(p, faces.nth(2), { after: 600 }); let m = await state(p);
  say(m.face !== n.face && m.open, `another face: ${n.face} to ${m.face}`);
  await tap(p, faces.nth(0), { after: 400 }); await tap(p, spaces.nth(2), { after: 600 }); m = await state(p);
  say(m.space > n.space && m.open, `more space between the lines: ${n.space} to ${m.space}`);
  await tap(p, spaces.nth(0), { after: 500 });
  // A look: the chapter wears it with the sheet up.
  await tap(p, look("parchment"), { after: 700 }); m = await state(p);
  say(m.worn === "parchment" && m.paper !== s.paper && m.open, `a tap on Light: the chapter's page goes ${s.paper} to ${m.paper}, and it is the one with the ring`);
  await p.page.locator(look("rose")).first().evaluate((e) => e.scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" })); await p.page.waitForTimeout(300);
  await tap(p, look("rose"), { after: 700 }); m = await state(p);
  say(m.worn === "rose" && m.look === "rose" && m.open && m.wornBox.x >= 0 && m.wornBox.r <= 434, `a tap on Roses, one of the sixteen: worn at once (data-look ${m.look}), and whole in sight (${m.wornBox.x} to ${m.wornBox.r})`);
  await p.page.locator(look("default")).first().evaluate((e) => e.scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" })); await tap(p, look("default"), { after: 600 });
  // A finger over the looks: sideways is theirs, up and down the sheet's.
  m = await state(p);
  const y = m.shelf.y + 50;
  await sweep(p, -230, 6, 330, y); n = await state(p);
  say(n.open && n.swept > m.swept + 120 && n.sheet.y === m.sheet.y, `a finger drawn along the looks moves them alone (${m.swept} to ${n.swept}; the sheet stays at ${n.sheet.y})`);
  await drag(p, -330, { x: 217, from: y }); n = await state(p);
  say(n.open && n.sheet.y < m.sheet.y - 100, `a finger up from the looks draws the sheet to its whole height (${m.sheet.y} to ${n.sheet.y}): ${n.rows.join(" | ")}`);
  say(n.rows.length >= 4 && n.rows.at(-1) === en["nav.settings"] && n.small.length === 0, `with the rest under them, and the way to Settings last`);
  await drag(p, 300, { x: 217, from: n.sheet.y + 30 }); n = await state(p);
  if (n.open) { await drag(p, 300, { x: 217, from: n.sheet.y + 30 }); n = await state(p); }
  say(!n.open, `drawn down by its head it closes`);
  for (const [what, at] of [["a tile", (q) => [q.tiles[0].box.x + 50, q.tiles[0].box.y + 30]], ["the looks", (q) => [217, q.shelf.y + 40]]]) {
    await openIt(p); const q = await state(p); const [x, from] = at(q);
    await drag(p, 300, { x, from, after: 1000 }); n = await state(p);
    say(!n.open && !n.focus && n.worn === undefined, `a finger down that begins on ${what} closes it, and taps nothing (focus ${n.focus})`);
  }
  // The phone's Back, and a tap on the chapter.
  await openIt(p); const back = await pressBack(p); n = await state(p);
  say(!n.open && back.heard > 0 && n.path === before.path, `the phone's Back closes it and stays on the chapter`);
  await openIt(p); await tap(p, [217, 300], { after: 900 }); n = await state(p);
  say(!n.open && n.dialogs.length === 0, `a tap on the chapter closes it, and opens nothing`);
  // The bookmark is kept and the sheet stays; the version, its own sheet in place of this one.
  await openIt(p); await state(p); await tap(p, tile("bookmark"), { after: 500 }); n = await state(p);
  say(n.open && n.tiles[3].on === "true", `Bookmark: kept, and seen to be (${n.tiles[3].words} ${n.tiles[3].on})`);
  await tap(p, tile("bookmark"), { after: 500 }); n = await state(p);
  say(n.tiles[3].on === "false", `and taken out again`);
  await tap(p, tile("version"), { after: 1300 }); n = await state(p);
  say(!n.open && n.dialogs.join() === en["bible.translationLabel"], `${m.tiles[2].words}: the versions in its place (${n.dialogs.join(", ")})`);
  await pressBack(p);
  await openIt(p); await state(p); await tap(p, tile("search"), { after: 1600 });
  const door = await p.page.evaluate(() => [...document.querySelectorAll("[role=dialog] input")].some((i) => i.getClientRects().length > 0));
  say(door, `Search: the one search, with its field`);
  say(p.errors.length === 0, `no error on the page${p.errors.length ? `: ${p.errors[0]}` : ""}`);
  await p.ctx.close();

  // Deep in a long chapter: the first verse in sight is kept there while the page changes under it, and as the sheet goes.
  const q = await phone("/bible/john/1/", { scale: 1, ready: "#v1", init: shell, set: PLUS });
  await bring(q, "#v24", 260);
  const was = await place(q, 24), at = await q.page.evaluate(() => Math.round(scrollY));
  await openIt(q); s = await state(q);
  const up = await place(q, 24), first = s.inSight.find((v) => Number(v.slice(1)) > 20), held = await place(q, 22);
  say(s.inSight.includes("v24"), `at John 1:24 the verse stands over the sheet too (${was} to ${up}; the page ${at} to ${s.y})`);
  await tap(q, "[data-mine] .rs-a[data-large]", { after: 700 }); n = await state(q);
  say(Math.abs((await place(q, 22)) - held) <= 24 && n.inSight.includes("v24"), `larger letters: what stood at the top stands there (${first}, and 22 from ${held} to ${await place(q, 22)}), and 24 is still over the sheet`);
  await tap(q, "[data-mine] .rs-a:not([data-large])", { after: 700 });
  await tap(q, `[data-mine] .ui-row:has-text("${en["bible.interlinearGreek"]}")`, { after: 1800 }); n = await state(q);
  const greek = await q.page.evaluate(() => document.querySelectorAll('[lang="grc"], [lang="el"]').length);
  say(n.open && greek > 20 && n.inSight.includes("v22"), `the Greek beside the English, switched on under the words (${greek} Greek words on the page), and the page is still at the same verses (${n.inSight.join(", ")})`);
  await tap(q, `[data-mine] .ui-row:has-text("${en["bible.interlinearGreek"]}")`, { after: 1200 });
  await pressBack(q, { after: 1200 });
  say(Math.abs((await place(q, 24)) - was) <= 24, `closed, the page is where the reader had it (${was}, now ${await place(q, 24)})`);
  say(q.errors.length === 0, `no error on the page${q.errors.length ? `: ${q.errors[0]}` : ""}`);
  await q.ctx.close();
}

/** A finger drawn sideways. */
async function sweep(p, dx, dy, x, y) {
  const touch = (type, pts) => p.cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts });
  await touch("touchStart", [{ x, y }]);
  for (let i = 1; i <= 16; i++) { await touch("touchMove", [{ x: x + (dx * i) / 16, y: y + (dy * i) / 16 }]); await p.page.waitForTimeout(14); }
  await touch("touchEnd", []);
  await p.page.waitForTimeout(800);
}

if (part === "focus") {
  for (const [at, v] of [["/bible/john/1/", 1], ["/bible/romans/8/", 14]]) {
    const p = await phone(at, { scale: 1, ready: "#v1", init: shell });
    if (v > 1) await bring(p, `#v${v}`, 300);
    await openIt(p); await state(p);
    await tap(p, tile("focus"), { after: 1400 });
    const s = await state(p);
    const left = await p.page.evaluate(() => {
      const seen = (e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== "hidden" && Number(c.opacity) > 0.05 && r.bottom > 0 && r.top < innerHeight; };
      // A raised number has a line of no height, so its box has none: its width says that it is there.
      const marks = [...document.querySelectorAll("[data-fathers-mark] sup")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top > 60 && r.top < innerHeight - 160; });
      const colors = [...new Set(marks.map((e) => getComputedStyle(e).color))];
      const r = marks[1]?.getBoundingClientRect(); const second = r ? [Math.round(r.x + r.width / 2), Math.round(r.y)] : null;
      const probe = document.createElement("i"); probe.className = "text-quiet"; document.body.append(probe); const quiet = getComputedStyle(probe).color; probe.remove();
      return { buttons: [...document.querySelectorAll("button, a")].filter(seen).filter((e) => !e.closest("[data-fathers-mark]")).map((e) => (e.getAttribute("aria-label") ?? e.innerText).trim().slice(0, 40)), colors, quiet, second, away: [...document.querySelectorAll("[data-before-you-read], [data-bible-hint], [data-fathers-dot]")].filter(seen).length };
    });
    say(s.focus && !s.open && s.inSight.includes(`v${v}`), `${at}: two taps and Focus is on, at the verse the reader was at (${s.inSight.slice(0, 5).join(", ")})`);
    say(left.away === 0 && left.colors.length === 1 && left.colors[0] === left.quiet, `only the text: nothing over the first verse, no dots, every number the Fathers comment on quiet (${left.colors.join(", ") || "none in sight"} against ${left.quiet})`);
    console.log(`      besides the verses, what can still be tapped on the screen: ${left.buttons.filter((b) => !b.startsWith("Verse actions")).join(" | ") || "nothing"}`);
    await tap(p, left.second, { after: 1500 });
    const o = await state(p);
    say(o.dialogs.length === 1 && o.focus, `a tap on a quiet number still opens the Fathers (${o.dialogs.length} sheet up)`);
    await p.page.keyboard.press("Escape"); await p.page.waitForTimeout(1200);
    const left1 = await state(p);
    say(left1.dialogs.length === 0 && left1.focus, `one press of Escape closes the Fathers and leaves the reader in Focus (${left1.dialogs.length} up, focus ${left1.focus})`);
    await p.page.keyboard.press("Escape"); await p.page.waitForTimeout(600);
    say(!(await state(p)).focus, `and the next one ends it`);
    await drag(p, 90, { from: 400, after: 700 }); await openIt(p); await state(p); await tap(p, tile("focus"), { after: 1200 });
    await tap(p, `button[aria-label="${en["ui.exitFocusReadingOrPress"]}"]`, { after: 900 });
    const e = await state(p);
    say(!e.focus, `and the way out is one tap`);
    say(p.errors.length === 0, `no error on the page${p.errors.length ? `: ${p.errors[0]}` : ""}`);
    await p.ctx.close();
  }
}

if (part === "book") {
  // A Father's book has the same letters and looks behind its own three dots, and the book over them.
  const p = await phone("/saints/john-cassian/conferences/", { scale: 1, init: shell });
  await p.page.evaluate(() => scrollTo({ top: 1400, behavior: "instant" })); await p.page.waitForTimeout(500);
  await drag(p, 60, { from: 400, after: 700 });
  await openIt(p);
  await tap(p, `[role=dialog] button:has-text("${en["bible.readerSettings"]}")`, { after: 1400 });
  const s = await state(p);
  say(s.open && s.name === en["bible.readerSettings"] && s.looks >= 21 && s.tiles.length === 0 && /rgba\(0, 0, 0, 0\)|transparent/.test(s.scrim), `the book's own sheet: ${s.looks} looks, ${s.rows.join(" | ")}; over the page ${s.scrim}, the sheet from ${s.sheet?.y}`);
  const size = () => p.page.evaluate(() => { const e = [...document.querySelectorAll("[data-own-press]")].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.bottom > 60 && r.top < 560 && x.innerText.length > 200; }); return e ? parseFloat(getComputedStyle(e.querySelector("p") ?? e).fontSize) : null; });
  const one = await size(); await tap(p, "[data-mine] .rs-a[data-large]", { after: 700 }); const two = await size();
  say(one !== null && two > one, `and its letters change under the eye (${one} to ${two})`);
  say(p.errors.length === 0, `no error on the page${p.errors.length ? `: ${p.errors[0]}` : ""}`);
  if (process.env.PICS) await shot(p, path.join(process.env.PICS, "book.jpg"));
  await p.ctx.close();
}

if (part === "dock") {
  // A chapter read aloud: the sound's button stands where the pill had it, whether a sound plays or not.
  const p = await phone("/bible/john/1/", { scale: 1, ready: "#v1", init: shell });
  const sound = `button[aria-haspopup="dialog"][aria-label^="${en["ambience.title"]}"]`;
  const pill = await p.page.locator(`[data-reader-pill] ${sound}`).boundingBox();
  await tap(p, p.page.locator("[data-reader-pill] button").filter({ hasText: en["readAloud.listen"] }).first(), { after: 3500 });
  const dock = await p.page.locator(`[data-reader-dock] ${sound}`).boundingBox().catch(() => null);
  say(!!pill && !!dock && dock.width >= 39, `in the pill at ${Math.round(pill?.x)}, ${Math.round(pill?.y)}, and in the dock at ${Math.round(dock?.x)}, ${Math.round(dock?.y)}`);
  const title = await p.page.evaluate(() => { const t = document.querySelector("[data-reader-dock] .reader-dock-card"); return t.innerText.replace(/\s+/g, " ").trim(); });
  if (process.env.PICS) await shot(p, path.join(process.env.PICS, "dock.jpg"));
  await tap(p, `[data-reader-dock] ${sound}`, { after: 1300 });
  const s = await state(p);
  say(s.dialogs.length === 1 && s.dialogs[0] === en["ambience.title"], `one tap and the sounds are open (${s.dialogs.join()}); the card says "${title}"`);
  await pressBack(p); await openIt(p); const r = await state(p);
  say(r.open && !r.rows.some((x) => x.startsWith(en["ambience.title"])), `and the settings hold no second door to them`);
  if (process.env.PICS) await shot(p, path.join(process.env.PICS, "dock-sheet.jpg"));
  say(p.errors.length === 0, `no error on the page${p.errors.length ? `: ${p.errors[0]}` : ""}`);
  await p.ctx.close();
}

if (part === "looks") {
  const w = Number(W), h = Number(H);
  // Plus is asked for only where the page is the Android app, and only an export that carries a purchase key sells it there.
  // Motion is off: the shelf glides to each look the checker puts on, and must stand still while it is turned round for Arabic.
  const android = `(${shell})(); window.androidBridge = { postMessage() {} }; window.Capacitor.getPlatform = () => "android"; window.Capacitor.isNativePlatform = () => true;`;
  for (const [who, set, init] of [["with Plus", PLUS, undefined], ["without Plus", {}, android]]) {
    const p = await phone("/bible/john/1/", { scale: 1, ready: "#v1", w, h, l: lang, set: { ...set, "purify.motion": "off" }, init });
    const more = JSON.parse((await import("node:fs")).readFileSync(path.join(ROOT, `lib/i18n/messages/${lang}.json`), "utf8"))["bible.moreActions"];
    await tap(p, p.page.locator(`button[aria-label="${more}"]`).filter({ visible: true }).first(), { after: 1500 });
    const held = async (what) => {
      await state(p);
      const r = await checkMock(p.page, "[data-mine]", { pixels: true, palettes: EVERY });
      say(r.failures.length === 0, `${w} ${lang}, ${who}: ${what}, in every look${r.failures.length ? `: ${r.failures.length} faults\n        ${r.failures.slice(0, 8).map((f) => `${f.check} [${f.palette}] ${f.what}: ${f.detail}`.slice(0, 220)).join("\n        ")}` : ""}`);
    };
    const s = await state(p);
    await held(`as it opens (${s.locks} locks)`);
    await p.page.evaluate(() => { document.querySelector("[data-mine] .rs-shelf").scrollBy({ left: document.documentElement.dir === "rtl" ? -9999 : 9999, behavior: "instant" }); let e = document.querySelector("[data-mine] [data-rs]").parentElement; while (e && !/auto|scroll/.test(getComputedStyle(e).overflowY)) e = e.parentElement; e?.scrollTo({ top: 9999 }); });
    await drag(p, -300, { from: s.sheet.y + 20 }); await held("at its whole height, the looks swept to their end");
    say(p.errors.length === 0, `no error on the page${p.errors.length ? `: ${p.errors[0]}` : ""}`);
    await p.ctx.close();
  }
}

if (part === "big") {
  for (const [letters, w, h, l] of [[1.3, 360, 780, "en"], [1.6, 434, 964, "en"], [2, 360, 780, "ru"], [1.3, 390, 844, "ar"]]) {
    const p = await phone("/bible/john/1/", { scale: 1, ready: "#v1", w, h, l, set: PLUS });
    await p.page.evaluate((n) => { document.documentElement.style.setProperty("--letters", String(n)); document.documentElement.style.setProperty("-webkit-text-size-adjust", `${n * 100}%`); dispatchEvent(new Event("resize")); }, letters);
    await p.page.waitForTimeout(500);
    const more = JSON.parse((await import("node:fs")).readFileSync(path.join(ROOT, `lib/i18n/messages/${l}.json`), "utf8"))["bible.moreActions"];
    await tap(p, p.page.locator(`button[aria-label="${more}"]`).filter({ visible: true }).first(), { after: 1400 });
    const s = await state(p);
    const cut = await p.page.evaluate(() => [...document.querySelectorAll("[data-mine] .ui-sheet *")].filter((e) => e.children.length === 0 && e.textContent.trim() && e.getClientRects().length && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible").map((e) => e.textContent.trim().slice(0, 30)));
    say(s.open && !s.wide && cut.length === 0 && s.inSight.length >= 1, `${l} ${w} wide, letters at ${letters}: nothing cut or wider than the sheet, the chapter over it (from ${s.sheet?.y} of ${h}; ${s.inSight.slice(0, 3).join(", ")}); tiles ${s.tiles.map((t) => `${t.box.w}x${t.box.h}@${t.box.y}`).join(" ")}${cut.length ? `; cut: ${cut.join(", ")}` : ""}`);
    if (process.env.PICS) await shot(p, path.join(process.env.PICS, `big-${l}-${letters}.jpg`));
    await p.ctx.close();
  }
}

if (part === "side") {
  for (const [what, w, h] of [["a phone on its side", 964, 434], ["a small phone on its side", 780, 360], ["a tablet", 800, 1280], ["a wide tablet", 1032, 1366], ["a tablet on its side", 1280, 800]]) {
    const p = await phone("/bible/john/1/", { scale: 1, ready: "#v1", w, h, set: PLUS });
    await openIt(p, 1500);
    const s = await state(p);
    say(s.open && !s.wide && s.inSight.length >= 1 && s.tiles.length === 4, `${what}, ${w} by ${h}: the sheet ${s.sheet?.w} by ${s.sheet?.h} at ${s.sheet?.x}, ${s.sheet?.y}; the chapter's ${s.inSight.slice(0, 4).join(", ")} beside or over it`);
    if (process.env.PICS) await shot(p, path.join(process.env.PICS, `side-${w}.jpg`));
    await p.ctx.close();
  }
}

if (part === "calm") {
  const p = await phone("/bible/john/1/", { scale: 1, ready: "#v1", set: { ...PLUS, "purify.motion": "off" } });
  say((await p.page.evaluate(() => document.documentElement.dataset.motion)) === "reduce", `motion is off`);
  await openIt(p, 120);
  const a = await state(p);
  await p.page.waitForTimeout(500);
  const b = await state(p);
  say(a.open && a.sheet.y === b.sheet.y, `120 ms after the tap the sheet stands where it will stand (${a.sheet?.y}, ${b.sheet?.y})`);
  const moves = () => p.page.evaluate(() => document.getAnimations().filter((x) => x.effect?.target?.closest?.("[data-mine]") && x.playState === "running").length);
  await tap(p, look("parchment"), { after: 60 }); const m1 = await moves();
  await tap(p, "[data-mine] .rs-a[data-large]", { after: 60 }); const m2 = await moves();
  say(m1 === 0 && m2 === 0, `a look and a size change with nothing moving in the sheet (${m1}, ${m2})`);
  await p.ctx.close();
}

await browser.close();
console.log(faults ? `\n${faults} faults` : "\nall of it");
process.exit(faults ? 1 : 0);
