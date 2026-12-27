// The three layout tiles of the share sheet, measured: is any name broken inside a word, cut, or out of its tile?
// Run in a copy with the website built and started.
//   node tiles.mjs <port> <outDir> words [locale ...]     21 languages, seven widths, this machine's letters and Android's, the phone's text at 1 and at 1.3
//   node tiles.mjs <port> <outDir> shot <name> <width> <locale>
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(new URL("../../../../../../package.json", import.meta.url))("playwright");
const [port, out, what, ...rest] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const ALL = ["en", "ar", "bg", "de", "el", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];
const WIDTHS = [320, 360, 375, 390, 393, 402, 430];
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
async function open(w, h, locale, dpr = 1) {
  const c = await b.newContext({ colorScheme: "dark", viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify.motion.notice", "1"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished", "2.1": "finished" })); });
  await c.addCookies([{ name: "purify_locale", value: locale, url: `http://localhost:${port}` }]);
  const p = await c.newPage(); p.setDefaultTimeout(20_000);
  await p.goto(`http://localhost:${port}/councils/chalcedon`, { waitUntil: "load" }); await p.waitForTimeout(700);
  await p.locator("[data-council-share]").click(); await p.locator("[data-quote-looks]").waitFor(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
  return { c, p };
}
const read = (p) => p.evaluate(() => {
  const row = document.querySelector("[data-quote-looks] [role=group]"), sheet = row.closest("[role=dialog]");
  const tiles = [...row.querySelectorAll("button")].map((tile) => {
    const label = tile.lastElementChild, node = label.firstChild, box = tile.getBoundingClientRect(), pic = tile.querySelector("canvas").getBoundingClientRect(), broken = [];
    for (const m of node.data.matchAll(/\S+/gu)) { const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length); if (new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size > 1) broken.push(m[0]); }
    const r = document.createRange(); r.selectNodeContents(label); const words = r.getBoundingClientRect();
    return { name: node.data, broken, cut: label.scrollWidth > label.clientWidth + 1 || label.scrollHeight > label.clientHeight + 1, room: Math.round(10 * Math.min(words.left - box.left, box.right - words.right, words.top - box.top, box.bottom - words.bottom)) / 10, tile: [box.top, box.width, box.height].map((v) => Math.round(v * 10) / 10), pic: [pic.width, pic.height].map((v) => Math.round(v * 10) / 10), over: pic.bottom > words.top + 1 && pic.right > words.left && pic.left < words.right };
  });
  const y = (e) => Math.round(e.getBoundingClientRect().top * 10) / 10;
  return { tiles, side: sheet.scrollWidth - sheet.clientWidth, still: [y(sheet), y(sheet.querySelector("canvas")), y(sheet.querySelector("[role=tablist]")), y(row), y(document.querySelectorAll("[data-quote-looks] [role=group]")[1]), Math.round(sheet.getBoundingClientRect().height)] };
});
if (what === "shot") { const [name, w, locale] = rest; const { p } = await open(+w, +w < 700 ? 844 : 900, locale, 2); await p.screenshot({ path: `${out}/${name}.png` }); console.log(JSON.stringify(await read(p))); }
if (what === "words") {
  let bad = 0; const still = {};
  for (const l of rest.length ? rest : ALL) { const { c, p } = await open(390, 844, l); const lines = [];
    for (const zoom of [1, 1.3]) for (const android of [false, true]) {
      // As a phone's own letters setting does it: every size by the same measure, fixed boxes as they are.
      await p.evaluate(([z, a]) => { const sheet = document.querySelector("[data-quote-looks]").closest("[role=dialog]"); for (const e of sheet.querySelectorAll("*")) { e.style.fontSize = ""; e.style.fontFamily = ""; } const set = [...sheet.querySelectorAll("*")].map((e) => [e, parseFloat(getComputedStyle(e).fontSize), getComputedStyle(e).fontFamily]); for (const [e, s, f] of set) { if (z !== 1) e.style.fontSize = `${s * z}px`; if (a) e.style.fontFamily = f.split(",").filter((x) => !/Fallback"?$/.test(x.trim())).join(","); } }, [zoom, android]);
      for (const w of WIDTHS) { await p.setViewportSize({ width: w, height: 844 }); await p.waitForTimeout(90); const r = await read(p); const said = [];
        for (const t of r.tiles) { if (t.broken.length) said.push(`${t.name} broken`); else if (t.cut) said.push(`${t.name} cut`); if (t.room < 2) said.push(`${t.name} room ${t.room}`); if (t.over) said.push(`${t.name} under the picture`); if (Math.abs(t.pic[0] / t.pic[1] - 38 / 44) > 0.02) said.push(`picture ${t.pic}`); }
        if (new Set(r.tiles.map((t) => t.tile[0])).size > 1 || new Set(r.tiles.map((t) => t.tile[2])).size > 1 || Math.abs(r.tiles[0].tile[1] - r.tiles[2].tile[1]) > 0.6) said.push(`tiles ${JSON.stringify(r.tiles.map((t) => t.tile))}`); if (r.side > 0) said.push(`sheet goes ${r.side} aside`);
        still[`${l} ${w} ${zoom} ${android ? "android" : "here"}`] = [...r.still, r.tiles[0].tile[2]]; if (said.length) lines.push(`   ${w} x${zoom} ${android ? "android" : "here"}: ${said.join(", ")}`); }
    }
    console.log(lines.length ? `NO ${l}\n${lines.join("\n")}` : `ok ${l}`); bad += lines.length; await c.close(); }
  fs.writeFileSync(`${out}/still.json`, JSON.stringify(still)); console.log(bad ? `${bad} FAILED` : "all well");
}
await b.close();
