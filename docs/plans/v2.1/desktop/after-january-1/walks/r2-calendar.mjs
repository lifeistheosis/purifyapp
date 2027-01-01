// The three saints' days in the calendar at five widths, and the saint's row opened by touch.
process.env.TREE ??= "/home/user/checker/tonight";
const { launch, open, settle, measure, pool } = await import("/home/user/checker/house/walk/lib.mjs");
const OUT = "/home/user/checker/shots/r2"; const b = await launch(); let bad = 0;
const VEN = { kind: "p430", over: { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36" } };
const KINDS = { 434: VEN, 390: { kind: "p390", scale: 2 }, 820: { kind: "t820" }, land: { kind: "land" }, 1440: { kind: "d1440" } };
const DAYS = [["2027-01-03", /Malachi/], ["2027-01-17", /Anthony the Great/], ["2027-01-24", /Xenia of Rome/]];
await pool(DAYS.flatMap((d) => Object.keys(KINDS).map((w) => [...d, w])), 4, async ([d, who, w]) => {
  const o = await open(b, { site: "round", ...KINDS[w], path: `/calendar?m=${d.slice(0, 7)}&d=${d}`, wait: 900 }); const { page } = o; await settle(page, 200);
  await page.screenshot({ path: `${OUT}/cal-${d}-${w}.png` });
  const pics = await page.evaluate(() => [...document.images].filter((i) => /saints\/icons/.test(i.currentSrc || i.src) && i.getBoundingClientRect().width > 0).map((i) => { const r = i.getBoundingClientRect(); return `${decodeURIComponent((i.currentSrc || i.src)).split("/").pop()} ${i.naturalWidth}x${i.naturalHeight} shown ${Math.round(r.width)}x${Math.round(r.height)}`; }));
  const a = page.locator("a[href*='/saints/']").filter({ hasText: who }).first(); const there = await a.count(); let opened = "NO row";
  if (there) { await a.scrollIntoViewIfNeeded(); await page.waitForTimeout(200); await page.screenshot({ path: `${OUT}/cal-${d}-${w}-row.png` }); const x = await a.boundingBox(); if (/p390|p430|t820|land/.test(KINDS[w].kind)) await page.touchscreen.tap(x.x + x.width / 2, x.y + Math.min(x.height / 2, 30)); else await a.click(); await page.waitForURL(/\/saints\//, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(500); const h = await page.locator("h1").first().innerText().catch(() => ""); opened = `${new URL(page.url()).pathname} "${h}" ${who.test(h) ? "ok" : "NO"}`; if (!who.test(h)) bad++; } else bad++;
  console.log(`${d} ${w}: ${o.status}; ${pics.slice(0, 5).join(" ; ")}\n   opened ${opened}; ${o.bad.filter((x) => !/campaigns\/open/.test(x)).join(";") || "all well"}`);
  await o.ctx.close();
});
await b.close(); console.log(bad ? `${bad} NO` : "all yes");
