// Discover's boxes, photographed and measured. Run in a copy that holds the patch, beside a built website.
//   node boxes.mjs <port> <outDir> shot <name=WxH[:key,key]> ...   keys: full, orthodox, noshop, order, dpr2, check (the seven palettes, slow), one (the app's alone), light, black, a locale
//   node boxes.mjs <port> <outDir> words                          every line and name, whole and inside its box: 21 languages, 7 widths, as drawn here and as Android draws it
//   node boxes.mjs <port> <outDir> first                          nothing moves as the page starts, and who sees the lines
import fs from "node:fs";
import { createRequire } from "node:module";
const root = new URL("../../../../../../", import.meta.url);
const { chromium } = createRequire(new URL("package.json", root))("playwright");
const { checkMock, printMockCheck } = await import(new URL("scripts/mock-check.mjs", root).href);
const [PORT, out, what, ...specs] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const LOCALES = fs.readdirSync(new URL("lib/i18n/messages", root)).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
let bad = 0;
const say = (ok, line) => { console.log(ok ? "  ok  " : "  FAIL", line); if (!ok) bad++; };
async function page(w, h, { locale, set = {}, dpr = 1, before } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, colorScheme: "dark", timezoneId: "America/New_York", hasTouch: w < 800, isMobile: w < 800 });
  await c.addInitScript((s) => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify.motion.notice", "1"); localStorage.setItem("purify:whatsNewSeen", "2.0"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished", "2.1": "finished" })); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, set);
  if (before) await c.addInitScript(before);
  if (locale) await c.addCookies([{ name: "purify_locale", value: locale, url: `http://localhost:${PORT}` }]);
  await c.route((u) => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), (r) => r.abort());
  const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(`http://localhost:${PORT}/discover`, { waitUntil: "load", timeout: 60_000 });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
  return { c, p, errs };
}
const LIST = ":is([data-door-tiles],[data-door-grid])";
/** Of the list on screen: each box, and whether its words are whole and inside it. */
const read = (p) => p.evaluate((LIST) => [...document.querySelectorAll(`${LIST} > [data-door]`)].filter((li) => li.getBoundingClientRect().width > 0).map((li) => {
  const box = li.querySelector("a > span").getBoundingClientRect(), n = li.querySelector("[data-tile-name]"), l = li.querySelector("[data-door-line]"), nr = n.getBoundingClientRect(), lr = l?.getBoundingClientRect();
  const inside = (r) => r.top >= box.top + 6 && r.bottom <= box.bottom - 2 && r.left >= box.left + 2 && r.right <= box.right - 2;
  const rows = (e, r) => Math.round(r.height / parseFloat(getComputedStyle(e).lineHeight));
  return { href: li.dataset.door, x: Math.round(box.x), y: Math.round(box.y + scrollY), w: Math.round(box.width), h: Math.round(box.height), name: n.textContent, line: l?.textContent ?? "", nameRows: rows(n, nr), lineRows: l && lr.height ? rows(l, lr) : 0, ok: inside(nr) && n.scrollWidth <= n.clientWidth + 1 && (!l || !lr.height || (inside(lr) && l.scrollWidth <= l.clientWidth + 1)), top: Math.round(nr.top - box.top) };
}), LIST);

if (what === "shot") for (const spec of specs) {
  const [name, rest] = spec.split("="); const [size, keys = ""] = rest.split(":"); const [w, h] = size.split("x").map(Number); const k = new Set(keys.split(",").filter(Boolean));
  const set = k.has("orthodox") ? { "purify:level": "practicing", "purify:background": "orthodox" } : {};
  if (k.has("order")) set["purify:discover-order"] = JSON.stringify(["/community", "/start", "/shop", "/chants"]);
  const { c, p, errs } = await page(w, h, { locale: [...k].find((x) => LOCALES.includes(x)), set, dpr: k.has("dpr2") ? 2 : 1 });
  if (k.has("noshop")) await p.evaluate(() => document.querySelectorAll('[data-door="/shop"]').forEach((e) => e.remove()));
  const mode = k.has("light") ? "parchment" : k.has("black") ? "black" : ""; if (mode) await p.evaluate((m) => document.documentElement.setAttribute("data-reading-mode", m), mode);
  await p.evaluate(async () => { for (const i of document.images) i.loading = "eager"; await Promise.race([new Promise((r) => setTimeout(r, 4000)), Promise.all([...document.images].map((i) => i.decode().catch(() => {})))]); }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: k.has("full") });
  const got = await read(p);
  console.log(name, `${got.length} boxes ${got[0]?.w}x${got[0]?.h}`, "whole on the first screen", got.filter((t) => t.y + t.h <= h).length, "page", await p.evaluate(() => document.documentElement.scrollHeight), "sideways", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), "first", got.slice(0, 4).map((t) => t.href).join(" "), got.every((t) => t.ok) ? "" : "NOT WHOLE", errs.join(" "));
  if (k.has("check") || k.has("one")) for (const m of k.has("one") ? [""] : ["", "parchment", "black", "candlelight", "monastery", "councils", "cappadocian"]) { await p.evaluate((x) => (x ? document.documentElement.setAttribute("data-reading-mode", x) : document.documentElement.removeAttribute("data-reading-mode")), m); await p.waitForTimeout(350); const sel = (await p.locator("[data-door-grid]").isVisible().catch(() => false)) ? "[data-door-grid]" : "[data-door-tiles]"; if (printMockCheck(await checkMock(p, sel, { pixels: true }), `${name} ${m || "app"}`)) console.log("== PASS", name, m || "app"); else { bad++; console.log("== FAIL", name, m || "app"); } }
  await c.close();
}

if (what === "words") for (const locale of specs.length ? specs : LOCALES) {
  const { c, p } = await page(360, 800, { locale }); const cut = []; let two = new Set(), tight = 999;
  for (const android of [false, true]) {
    if (android) await p.evaluate(() => { for (const el of document.querySelectorAll("[data-tile-name],[data-tile-name] *,[data-door-line],[data-door-line] *")) el.style.fontFamily = getComputedStyle(el).fontFamily.split(",").filter((f) => !/Fallback"?$/.test(f.trim())).join(","); });
    for (const w of [320, 360, 390, 768, 820, 1024, 1440]) {
      await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(120); await p.evaluate(() => document.fonts.ready);
      for (const t of await read(p)) { if (!t.ok) cut.push(`${t.href} at ${w}`); if (t.lineRows > 1 || t.nameRows > 1) two.add(`${t.href} ${t.nameRows}+${t.lineRows} at ${w}`); tight = Math.min(tight, t.top); }
    }
  }
  say(!cut.length, `${locale}: all whole${cut.length ? `; not: ${[...new Set(cut)].join(", ")}` : ""}; least room over a name ${tight}px; more than a line each: ${[...two].slice(0, 6).join(", ") || "none"}`);
  await c.close();
}

if (what === "first") for (const [w, h] of [[390, 844], [1440, 900]]) for (const [who, set, lines] of [["said Practicing", { "purify:level": "practicing", "purify:background": "orthodox" }, false], ["Orthodox, nothing after", { "purify:background": "orthodox" }, false], ["learning", { "purify:level": "learning", "purify:background": "orthodox" }, true], ["a Catholic asking", { "purify:level": "inquirer", "purify:background": "catholic" }, true], ["said nothing", {}, true], ["their own order", { "purify:discover-order": JSON.stringify(["/community", "/start", "/shop"]) }, true]]) {
  const { c, p, errs } = await page(w, h, { set, before: () => { const LIST = ":is([data-door-tiles],[data-door-grid])"; const look = () => { const t = [...document.querySelectorAll(`${LIST} > [data-door]`)].filter((e) => e.getBoundingClientRect().width > 0); if (t.length < 10) return void requestAnimationFrame(look); window.__first = t.map((e) => { const r = e.getBoundingClientRect(), n = e.querySelector("[data-tile-name]").getBoundingClientRect(); return [e.dataset.door, Math.round(r.top + scrollY), Math.round(r.left), Math.round(n.top + scrollY)].join(); }).sort(); }; requestAnimationFrame(look); } });
  const rest = await p.evaluate((LIST) => ({ now: [...document.querySelectorAll(`${LIST} > [data-door]`)].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const r = e.getBoundingClientRect(), n = e.querySelector("[data-tile-name]").getBoundingClientRect(); return [e.dataset.door, Math.round(r.top + scrollY), Math.round(r.left), Math.round(n.top + scrollY)].join(); }).sort(), first: window.__first ?? [], lines: [...document.querySelectorAll(`${LIST} [data-door-line]`)].filter((e) => e.getBoundingClientRect().height > 0).length }), LIST);
  const moved = rest.now.filter((x, i) => { const a = x.split(","), f = (rest.first[i] ?? "").split(","); return a.slice(1).some((v, j) => Math.abs(v - f[j + 1]) > 1 || f[0] !== a[0]); });
  say((lines ? rest.lines === rest.now.length : rest.lines === 0) && !moved.length && !errs.length, `${w}: ${who}: ${rest.lines} lines on ${rest.now.length} boxes, ${moved.length} moved as the page started ${moved.slice(0, 2).join(" | ")} ${errs.join(" ")}`);
  await c.close();
}
await b.close(); console.log(bad ? `${bad} FAILED` : "all well"); process.exit(bad ? 1 : 0);
