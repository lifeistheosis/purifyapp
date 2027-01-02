// Where else the three stand: the saints' list, the saints' own search, the site's Search, their books and the Reading shelves. Any picture of theirs: its file, its own size, its shown size.
process.env.TREE ??= "/home/user/checker/tonight";
const { launch, open, settle, through, measure, pool } = await import("/home/user/checker/house/walk/lib.mjs");
const OUT = "/home/user/checker/shots/r2"; const b = await launch(); let bad = 0;
const VEN = { kind: "p430", over: { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36" } };
const KINDS = { 434: VEN, 1440: { kind: "d1440" } };
const theirs = (page) => page.evaluate(() => [...document.images].filter((i) => /anthony-the-great|prophet-malachi|xenia-of-rome|life-of-antony|malachi/.test(decodeURIComponent(i.currentSrc || i.src))).map((i) => { const r = i.getBoundingClientRect(); return `${decodeURIComponent(i.currentSrc || i.src).replace(/^https?:\/\/[^/]+/, "").slice(0, 120)} own ${i.naturalWidth}x${i.naturalHeight} shown ${Math.round(r.width)}x${Math.round(r.height)} at y ${Math.round(r.y + scrollY)}`; }));
const PAGES = [
  ["list", "/saints", async (p, w) => { for (const [s, n] of [["anthony-the-great", "anthony"], ["prophet-malachi", "malachi"], ["xenia-of-rome", "xenia"]]) { const a = p.locator(`a[href='/saints/${s}']`).first(); if (!(await a.count())) { console.log(`   ${w} list: no door to ${s} on the first screenful of the list`); continue; } await a.scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/list-${n}-${w}.png` }); } }],
  ...["Anthony the Great", "Malachi", "Xenia of Rome"].map((q) => [`search-${q.split(" ")[0]}`, `/search?q=${encodeURIComponent(q)}`, async (p, w) => { await p.waitForTimeout(1200); await p.screenshot({ path: `${OUT}/search-${q.split(" ")[0]}-${w}.png` }); }]),
  ["life-of-antony", "/saints/anthony-the-great/life-of-antony", async (p, w) => { await p.screenshot({ path: `${OUT}/book-antony-${w}.png` }); }],
  ["reading", "/reading", async (p, w) => { await p.screenshot({ path: `${OUT}/reading-${w}.png` }); }],
];
await pool(PAGES.flatMap((d) => Object.keys(KINDS).map((w) => [...d, w])), 4, async ([name, path, then, w]) => {
  const o = await open(b, { site: "round", ...KINDS[w], path, wait: 900 }); const { page } = o; await through(page); await then(page, w); const t = await theirs(page); const m = await measure(page);
  console.log(`${w} ${name}: ${o.status} h1 ${m.h1[0]} · wide ${m.wide ?? "no"} · empty ${m.empty.join(";") || 0}\n   ${[...new Set(t)].slice(0, 9).join("\n   ") || "none of theirs"}\n   ${o.bad.filter((x) => !/campaigns\/open/.test(x)).join(";") || "all well"}`);
  await o.ctx.close();
});
await b.close();
