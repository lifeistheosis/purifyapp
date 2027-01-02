// The picker of a book and a chapter (N4), used on the app's own export with a real finger: at his phone's size, the phone's Back, a
// keyboard, motion off, the largest letters, a phone on its side, and every look by its pixels.
//   READER_OUT=<export> node picker.mjs hand | keys | looks [en|ar] [width height] | big | side | calm
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { browser, drag, phone, pressBack, ROOT, shell, shot, tap } from "../phone.mjs";

const { checkMock, EVERY } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);
const en = createRequire(import.meta.url)(path.join(ROOT, "lib/i18n/messages/en.json"));
const [, , part = "hand", lang = "en", W = "434", H = "964"] = process.argv;
let faults = 0;
const say = (ok, what) => { if (!ok) faults++; console.log(`${ok ? "ok    " : "FAULT "}${what}`); };
const PLACES = JSON.stringify({ john: [3, 16, 36, 50], psalms: [50, 10, 21, 40], luke: [10, 27, 42, 30], genesis: [22, 8, 24, 20], tobit: [4, 5, 21, 10] });

const state = (p) =>
  p.page.evaluate(() => {
    const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getBoundingClientRect().height > 0 && (x.querySelector("[data-books-sheet], [data-book-chapters], [data-book-found], [data-books-versions]")));
    const at = { path: location.pathname, hash: location.hash };
    if (!d) return { open: false, ...at };
    d.setAttribute("data-mine", "");
    const box = (s) => { const e = typeof s === "string" ? d.querySelector(s) : s; if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom), r: Math.round(r.right) }; };
    const list = d.querySelector("[data-books-sheet]"), pane = d.querySelector("[data-book-chapters]"), panel = d.querySelector(".bp-panel") ?? d;
    return {
      open: true, ...at, view: d.querySelector("[data-books-versions]") ? "versions" : d.querySelector("[data-book-found]") ? "find" : "books",
      name: d.querySelector("h2")?.textContent.trim() ?? null, by: d.querySelector(".bp-title p")?.textContent.trim() ?? null,
      picked: d.querySelector("[data-open-book]")?.dataset.book ?? null, chapters: pane?.dataset.bookChapters ?? null, count: pane?.querySelectorAll("ol button").length ?? 0,
      lit: pane?.querySelector("[data-lit]")?.textContent ?? null, about: pane?.querySelector(".bp-about")?.textContent ?? null, when: pane?.querySelector(".bp-count")?.textContent ?? null,
      panel: box(panel), head: box(".bp-head"), list: box(list), pane: box(pane), tab: box(".bp-tab"), row: box("[data-open-book]"), litBox: box("[data-lit]"), find: box(".bp-find"), foot: box("[data-books-doors]"),
      listTop: list ? Math.round(list.scrollTop) : null, paneTop: pane ? Math.round(pane.scrollTop) : null, version: d.querySelector("[data-books-version]")?.textContent.trim() ?? null,
      hits: [...d.querySelectorAll("[data-book-hit], [data-book-search]")].map((b) => b.textContent.replace(/\s+/g, " ").trim()), was: [...d.querySelectorAll("[data-book-found] li")].map((b) => b.textContent.replace(/\s+/g, " ").trim()),
      wide: d.scrollWidth > d.clientWidth + 1 || (pane && pane.scrollWidth > pane.clientWidth + 1) || (list && list.scrollWidth > list.clientWidth + 1),
    };
  });
const openIt = (p) => tap(p, "[data-title-books]", { after: 1100 });
const chapter = (slug, n) => `[data-book-chapters="${slug}"] button[aria-label="${en["bible.chapterN"].replace("{n}", n)}"]`;
const type = async (p, words) => { await p.page.keyboard.press("Control+A"); await p.page.keyboard.type(words, { delay: 20 }); await p.page.waitForTimeout(300); };
const seen = (b, box) => !!b && !!box && b.y >= box.y - 1 && b.b <= box.b + 1;

if (part === "hand") {
  const p = await phone("/bible/romans/8/", { scale: 1, ready: "#v1", init: shell, set: { "purify:bible:places": PLACES } });
  await openIt(p);
  let s = await state(p);
  say(s.open && s.name === "Romans" && s.picked === "romans" && s.chapters === "romans" && s.count === 16 && s.lit === "8", `opens on Romans, 16 chapters beside the list, 8 lit ("${s.by}"; "${s.when}"; "${s.about}")`);
  say(seen(s.row, s.list) && seen(s.litBox, s.pane) && Math.abs(s.tab.y - s.row.y) <= 1 && s.tab.h === s.row.h && Math.abs(s.tab.r - s.pane.x) <= 1 && !s.wide, `its row and the 8 are in sight, the tab lies on the row and meets the chapters (row ${s.row.y}, tab ${s.tab.y}; tab to ${s.tab.r}, chapters from ${s.pane.x})`);
  const before = s;
  // Another book in sight: the head, the list and the sheet stay where they are, and only what it says changes.
  await tap(p, '[data-book="ephesians"]', { after: 60 });
  const halfway = await state(p);
  await p.page.waitForTimeout(700);
  s = await state(p);
  say(s.name === "Ephesians" && s.chapters === "ephesians" && s.count === 6 && s.lit === null && Math.abs(s.tab.y - s.row.y) <= 1, `a tap on Ephesians: named on top, its 6 chapters beside the list, none lit, the tab on its row`);
  say(s.head.h === before.head.h && s.panel.y === before.panel.y && s.list.y === before.list.y, `and nothing jumps: head ${before.head.h} to ${s.head.h}, sheet ${before.panel.y} to ${s.panel.y}, the two sides ${before.list.y} to ${s.list.y}`);
  say(halfway.name === "Ephesians" && halfway.tab.y > before.tab.y && halfway.tab.y < s.tab.y + 1, `60 ms after the tap the name is there and the tab on its way (${before.tab.y}, ${halfway.tab.y}, ${s.tab.y})`);
  // A finger drawn over each side moves that side alone.
  const x1 = Math.round(s.list.x + s.list.w / 2), x2 = Math.round(s.pane.x + s.pane.w / 2), y = Math.round(s.list.y + s.list.h * 0.6);
  let was = s;
  await drag(p, -200, { x: x1, from: y }); s = await state(p);
  say(s.open && s.listTop > was.listTop + 100 && s.panel.y === was.panel.y && s.paneTop === was.paneTop, `a finger up over the books: the list goes ${was.listTop} to ${s.listTop}, the sheet and the chapters stay`);
  was = s; await drag(p, 200, { x: x1, from: y - 120 }); s = await state(p);
  say(s.open && s.listTop < was.listTop - 100 && s.panel.y === was.panel.y, `and down: ${was.listTop} to ${s.listTop}, the sheet stays`);
  // The Psalms: far down the list, and 151 chapters of their own.
  for (let i = 0; i < 14 && !(await p.page.evaluate(() => { const l = document.querySelector("[data-books-sheet]").getBoundingClientRect(), r = document.querySelector('[data-book="psalms"]').getBoundingClientRect(); return r.top > l.top + 30 && r.bottom < l.bottom; })); i++) await drag(p, 260, { x: x1, from: y - 160, after: 350 });
  await tap(p, '[data-book="psalms"]', { after: 800 }); s = await state(p);
  say(s.name === "Psalms" && s.count === 151 && s.lit === "50" && seen(s.litBox, s.pane), `the Psalms: 151, and 50, where the reader left them, lit and in sight (${s.when})`);
  was = s; await drag(p, -220, { x: x2, from: y }); s = await state(p);
  say(s.open && s.paneTop > was.paneTop + 100 && s.listTop === was.listTop && s.panel.y === was.panel.y, `a finger over the chapters moves them alone (${was.paneTop} to ${s.paneTop})`);
  await tap(p, chapter("psalms", 50).replace('"]', '"]'), { after: 1600 }).catch(async () => { await drag(p, 220, { x: x2, from: y - 120 }); await tap(p, chapter("psalms", 50), { after: 1600 }); });
  s = await state(p);
  say(!s.open && /^\/bible\/psalms\/50\/?$/.test(s.path) && (await p.page.evaluate(() => { const r = document.getElementById("v10")?.getBoundingClientRect(); return !!r && r.top > 40 && r.bottom < innerHeight; })), `the lit 50 goes to Psalm 50 at the verse it was left at (${s.path}${s.hash}, verse 10 on the screen)`);
  // The chapter on the screen: the sheet only goes.
  await p.page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.page.waitForTimeout(600);
  await openIt(p); await p.page.evaluate(() => { window.__same = true; });
  const marks = await p.page.evaluate(() => history.length);
  await tap(p, chapter("psalms", 50), { after: 1000 }); s = await state(p);
  say(!s.open && /psalms\/50/.test(s.path) && (await p.page.evaluate((m) => window.__same && history.length === m, marks)), `a tap on the chapter being read closes the sheet and goes nowhere`);
  // The field: where the reader was, the phone's Back out of it and then out of the sheet, and never off the page.
  await openIt(p); await tap(p, "[data-mine] [data-search-field] input, [role=dialog] [data-search-field] input", { after: 700 }); s = await state(p);
  say(s.view === "find" && s.was.length === 5 && !/^Psalms/.test(s.was[0]), `the field shows where the reader was, without the chapter on the screen: ${s.was.join(" | ")}`);
  await type(p, "118"); s = await state(p);
  say(/^Psalms? 118/.test(s.hits[0] ?? "") && s.hits.length === 3, `a number alone is a chapter of the open book, a psalm by both its numbers: ${s.hits.join(" | ")}`);
  await type(p, "rom 8 28"); s = await state(p);
  say(/^Romans 8:28/.test(s.hits[0] ?? ""), `"rom 8 28": ${s.hits.join(" | ")}`);
  let b = await pressBack(p); s = await state(p);
  say(s.open && s.view === "books" && b.heard > 0, `the phone's Back leaves the field and keeps the sheet`);
  b = await pressBack(p, { after: 1100 }); s = await state(p);
  say(!s.open && /psalms\/50/.test(s.path), `a second Back closes the sheet and stays on the chapter (${s.path})`);
  // A verse of the chapter on the screen.
  await p.page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.page.waitForTimeout(600);
  await openIt(p); await tap(p, "[role=dialog] [data-search-field] input", { after: 500 }); await type(p, "50:17"); await p.page.keyboard.press("Enter"); await p.page.waitForTimeout(1800); s = await state(p);
  const at = await p.page.evaluate(() => { const r = document.getElementById("v17")?.getBoundingClientRect(); return r ? [Math.round(r.top), Math.round(r.bottom), innerHeight] : null; });
  say(!s.open && /psalms\/50/.test(s.path) && at && at[0] > 40 && at[1] < at[2], `"50:17" and the keyboard's key: the verse of this same chapter is brought to the screen (${s.path}${s.hash}, ${at})`);
  // A book found is picked, not gone to.
  await p.page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.page.waitForTimeout(600);
  await openIt(p); await tap(p, "[role=dialog] [data-search-field] input", { after: 500 }); await type(p, "tob"); await tap(p, "[data-book-hit]", { after: 900 }); s = await state(p);
  say(s.view === "books" && s.name === "Tobit" && s.picked === "tobit" && seen(s.row, s.list) && s.lit === "4", `"tob": Tobit is picked, its row in sight and the chapter it was left at lit ("${s.by}", ${s.count} chapters)`);
  // The versions, and back.
  await tap(p, "[data-books-version]", { after: 900 }); s = await state(p);
  say(s.view === "versions", `the version turns the sheet to the versions ("${s.name}")`);
  await pressBack(p); s = await state(p);
  say(s.view === "books" && s.name === "Tobit", `Back turns it to the books, the picked one kept`);
  // The words for the search of every verse.
  await tap(p, "[role=dialog] [data-search-field] input", { after: 500 }); await type(p, "love one another"); s = await state(p);
  await tap(p, "[data-book-search]", { after: 1800 });
  const search = await p.page.evaluate(() => { const i = [...document.querySelectorAll("[data-search-field] input, input[type=search]")].find((e) => e.getBoundingClientRect().height > 0); return { words: i?.value ?? null, rows: document.querySelectorAll("[role=dialog] a[href*='/bible/']").length }; });
  say(search.words === "love one another", `"${s.hits.at(-1)}" opens the one search with the words in it ("${search.words}", ${search.rows} verses)`);
  say(p.errors.length === 0, `no error on the page${p.errors.length ? `: ${p.errors[0]}` : ""}`);
  await p.ctx.close();

  // The sheet's own ways out, and the line under the title.
  const q = await phone("/bible/john/3/", { scale: 1, ready: "#v1", init: shell });
  await openIt(q); s = await state(q);
  await drag(q, 420, { x: 217, from: s.head.y + 20, after: 1200 }); s = await state(q);
  say(!s.open, `drawn down by its head the sheet closes`);
  await tap(q, "[data-title-translation]", { after: 1100 }); s = await state(q);
  say(s.view === "versions", `the line under the title opens the same sheet on the versions`);
  await tap(q, '[data-books-versions] button[aria-current="true"]', { after: 1100 }); s = await state(q);
  say(!s.open, `and the version chosen there closes it`);
  await openIt(q); await tap(q, "[role=dialog] [data-search-field] input", { after: 700 }); s = await state(q);
  say(s.view === "find" && s.was.length === 0, `a reader with no other place yet sees what can be typed ("${await q.page.locator("[data-book-found]").innerText()}")`);
  await tap(q, ".bp-cancel", { after: 800 }); s = await state(q);
  say(s.view === "books" && s.name === "John", `Cancel leaves the field`);
  const foot = await q.page.locator("[data-books-doors] a").innerText();
  await tap(q, "[data-books-doors] a", { after: 2200 }); s = await state(q);
  say(!s.open && /^\/bible\//.test(s.path) && /#v\d+/.test(s.hash), `today's readings (${foot.replace(/\n/g, ": ")}) open the first at its verse (${s.path}${s.hash})`);
  say(q.errors.length === 0, `no error on the page${q.errors.length ? `: ${q.errors[0]}` : ""}`);
  await q.ctx.close();
  // What left the picker is one Back away.
  const r = await phone("/bible/", { scale: 1 });
  const doors = await r.page.evaluate(() => [...document.querySelectorAll('a[href^="/plans"], a[href^="/journal"]')].filter((a) => a.getBoundingClientRect().height > 0).map((a) => `${a.textContent.trim()} ${a.getAttribute("href")}`));
  say(doors.some((d) => /\/plans/.test(d)) && doors.some((d) => /\/journal/.test(d)), `the plans and the journal stand on the Bible's own page (${doors.join(", ")})`);
  await r.ctx.close();
}

if (part === "keys") {
  // A keyboard, and what a screen reader is told.
  const p = await phone("/bible/romans/8/", { scale: 1, ready: "#v1", w: 1032, h: 800 });
  await openIt(p);
  let s = await state(p);
  say(s.open && s.panel.w <= 560 && s.panel.h >= 600, `on a tablet it is a card of ${s.panel.w} by ${s.panel.h}`);
  const walk = [];
  for (let i = 0; i < 9; i++) { await p.page.keyboard.press("Tab"); walk.push(await p.page.evaluate(() => { const e = document.activeElement; return (e.getAttribute("aria-label") || e.textContent || e.tagName).trim().slice(0, 40); })); }
  console.log(`      Tab goes through: ${walk.join(" | ")}`);
  await p.page.keyboard.press("Escape"); await p.page.waitForTimeout(900); s = await state(p);
  say(!s.open, `Escape closes it`);
  const back = await p.page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.tagName);
  // The house's own sheet keeps no keyboard inside it (components/ui/Sheet.tsx), here or anywhere: told to the design's builder.
  console.log(`      the focus after it: "${back}"`);
  await openIt(p); await tap(p, "[role=dialog] [data-search-field] input", { after: 600 }); await p.page.keyboard.press("Escape"); await p.page.waitForTimeout(700); s = await state(p);
  say(s.open && s.view === "books", `Escape in the field leaves the field alone`);
  await p.ctx.close();
}

if (part === "looks") {
  const w = Number(W), h = Number(H);
  const p = await phone(lang === "en" ? "/bible/romans/8/" : "/bible/romans/8/", { scale: 1, ready: "#v1", w, h, l: lang, set: { "purify:bible:places": PLACES } });
  await openIt(p); await state(p);
  const held = async (what) => {
    await state(p);
    const r = await checkMock(p.page, "[data-mine]", { pixels: true, palettes: EVERY });
    say(r.failures.length === 0, `${w} ${lang}: ${what}, in every look${r.failures.length ? `: ${r.failures.length} faults\n        ${r.failures.slice(0, 8).map((f) => `${f.check} [${f.palette}] ${f.what}: ${f.detail}`.slice(0, 220)).join("\n        ")}` : ""}`);
  };
  await held("the books beside their chapters");
  await tap(p, "[data-books-version]", { after: 900 }); await held("the versions");
  await p.page.keyboard.press("Escape"); await p.page.waitForTimeout(800);
  await tap(p, "[role=dialog] [data-search-field] input", { after: 800 }); await held("where the reader was");
  await type(p, lang === "ar" ? "رومية 8" : "ps 23"); await held("what the field finds");
  say(p.errors.length === 0, `no error on the page${p.errors.length ? `: ${p.errors[0]}` : ""}`);
  await p.ctx.close();
}

if (part === "big") {
  for (const [letters, w, h, l] of [[1.3, 360, 780, "en"], [1.6, 434, 964, "en"], [2, 360, 780, "ru"]]) {
    const p = await phone("/bible/1-thessalonians/2/", { scale: 1, ready: "#v1", w, h, l, set: { "purify:bible:places": PLACES } });
    await p.page.evaluate((n) => { document.documentElement.style.setProperty("--letters", String(n)); document.documentElement.style.setProperty("-webkit-text-size-adjust", `${n * 100}%`); dispatchEvent(new Event("resize")); }, letters);
    await p.page.waitForTimeout(500);
    await openIt(p); const s = await state(p);
    const cut = await p.page.evaluate(() => [...document.querySelectorAll("[data-mine] h2, [data-mine] p, [data-mine] button, [data-mine] small")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible" && e.clientWidth > 0).map((e) => e.textContent.trim().slice(0, 40)));
    say(s.open && !s.wide && cut.length === 0, `${letters * 100}% letters, ${w} wide, ${l}: nothing runs over the edge or is cut${cut.length ? `: ${cut.join(", ")}` : ""} (${s.chapters ? "the chapters" : ""}${s.list ? " and the list" : ""})`);
    await shot(p, path.join(process.env.PICS ?? ".", `picker-big-${letters}-${l}.jpg`));
    await p.ctx.close();
  }
}

if (part === "side") {
  const p = await phone("/bible/psalms/118/", { scale: 1, ready: "#v1", w: 964, h: 434 });
  await p.page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.page.waitForTimeout(700);
  await openIt(p); const s = await state(p);
  say(s.open && !s.wide && seen(s.litBox, s.pane) && seen(s.row, s.list) && s.pane.h > 180, `a phone on its side: the two sides have ${s.pane?.h} of ${434}, the picked book and the lit chapter in sight`);
  await shot(p, path.join(process.env.PICS ?? ".", "picker-side.jpg"));
  await p.ctx.close();
}

if (part === "calm") {
  for (const calm of [false, true]) {
    const p = await phone("/bible/romans/8/", { scale: 1, ready: "#v1", calm, set: calm ? { "purify.motion": "off" } : {} });
    await openIt(p);
    await p.page.evaluate(() => { window.__moved = new Set(); const look = () => { for (const a of document.getAnimations()) if (a.effect?.target?.closest?.("[role=dialog]")) window.__moved.add(`${a.effect.target.className.toString().split(" ").slice(0, 2).join(".")} ${a.animationName ?? a.transitionProperty ?? "moved"}`); requestAnimationFrame(look); }; look(); });
    await tap(p, '[data-book="ephesians"]', { after: 600 }); await tap(p, "[role=dialog] [data-search-field] input", { after: 600 }); await tap(p, ".bp-cancel", { after: 600 });
    // The house's answer to a press is a dimming, not a movement, and stays.
    const moved = (await p.page.evaluate(() => [...window.__moved])).filter((m) => !m.endsWith("press-dim"));
    say(calm ? moved.length === 0 : moved.length > 0, `motion ${calm ? "off: nothing moves" : "on"}${moved.length ? `: ${moved.join(", ")}` : ""}`);
    await p.ctx.close();
  }
}
await browser.close();
console.log(faults ? `${faults} FAULT(S)` : "no faults");
process.exit(faults ? 1 : 0);
