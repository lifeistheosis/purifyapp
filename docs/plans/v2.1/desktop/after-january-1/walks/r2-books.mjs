// Malachi's Writings tab and the book it opens; Anthony's Writings and his web; the old journal covers of both on a shared page, and in the reader's own journal.
process.env.TREE ??= "/home/user/checker/tonight";
const { launch, open, settle, through, measure, pool, cookiesFor, READERS } = await import("/home/user/checker/house/walk/lib.mjs");
import { execFileSync } from "node:child_process";
const sql = (q) => execFileSync("psql", ["-h", "/var/lib/postgresql/house", "-p", "54332", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-Atc", q], { encoding: "utf8" }).trim();
const OUT = "/home/user/checker/shots/r2"; const b = await launch(); const BASE = `http://localhost:${process.env.ROUND_PORT}`;
const VEN = { kind: "p430", over: { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36" } };
const KINDS = { 434: VEN, 1440: { kind: "d1440" } };
const theirs = (page) => page.evaluate(() => [...document.images].filter((i) => /anthony-the-great|prophet-malachi|xenia-of-rome/.test(decodeURIComponent(i.currentSrc || i.src)) && i.getBoundingClientRect().width > 0).map((i) => { const r = i.getBoundingClientRect(); return `${decodeURIComponent(i.currentSrc || i.src).replace(/^https?:\/\/[^/]+/, "").slice(0, 90)} own ${i.naturalWidth}x${i.naturalHeight} shown ${Math.round(r.width)}x${Math.round(r.height)}`; }));
// 1. the tabs
await pool(["prophet-malachi", "anthony-the-great"].flatMap((s) => Object.keys(KINDS).map((w) => [s, w])), 4, async ([s, w]) => {
  const o = await open(b, { site: "round", ...KINDS[w], path: `/saints/${s}`, wait: 900 }); const { page } = o;
  const tab = page.locator("button, a, [role=tab]").filter({ hasText: /^Writings$/ }).filter({ visible: true }).first(); const x = await tab.boundingBox({ timeout: 4000 }); if (w === "434") await page.touchscreen.tap(x.x + x.width / 2, x.y + x.height / 2); else await tab.click(); await page.waitForTimeout(900); await settle(page, 200);
  await page.screenshot({ path: `${OUT}/writings-${s}-${w}.png` }); const t = await theirs(page);
  const a = page.locator(`a[href^='/saints/${s}/'], a[href^='/bible/'], a[href^='/reader']`).filter({ visible: true }).first(); const href = (await a.count()) ? await a.getAttribute("href") : null; let went = "no book";
  if (href) { await a.scrollIntoViewIfNeeded(); await page.waitForTimeout(200); const y = await a.boundingBox(); if (w === "434") await page.touchscreen.tap(y.x + y.width / 2, y.y + y.height / 2); else await a.click(); await page.waitForTimeout(2200); await settle(page, 200); await page.screenshot({ path: `${OUT}/book-${s}-${w}.png` }); went = `${new URL(page.url()).pathname} "${await page.locator("h1").first().innerText().catch(() => "")}" with ${(await theirs(page)).join(" ; ") || "none of theirs"}`; }
  console.log(`${w} ${s}, Writings: ${t.join(" ; ")}\n   opens ${href}: ${went}; ${o.bad.filter((x) => !/campaigns\/open/.test(x)).join(";") || "all well"}`); await o.ctx.close();
});
// 2. a shared page with each older cover
sql("delete from public.shared_pages");
const cookie = (await cookiesFor("plus", BASE)).map((c) => `${c.name}=${c.value}`).join("; "); const made = [];
for (const [i, c] of ["anthony-the-great.jpg", "anthony-the-great.v2.jpg", "anthony-the-great.v3.jpg", "prophet-malachi.jpg", "prophet-malachi.v2.jpg", "prophet-malachi.v3.jpg", "xenia-of-rome.jpg", "no-such-saint.jpg"].entries()) { const r = await fetch(`${BASE}/api/journal/share`, { method: "POST", headers: { "content-type": "application/json", cookie }, body: JSON.stringify({ recordId: `22222222-2222-4222-8222-${String(i).padStart(12, "0")}`, body: `# A quiet morning\n\n[[cover ${c}]]\n\nI sat with one psalm this morning.` }) }); const j = await r.json(); made.push([c, r.status, j.id]); }
await pool(made.flatMap((m) => Object.keys(KINDS).map((w) => [...m, w])), 4, async ([c, st, id, w]) => {
  const o = await open(b, { site: "round", ...KINDS[w], path: `/p/${id}`, wait: 700 }); await settle(o.page, 200); await o.page.screenshot({ path: `${OUT}/shared-${c}-${w}.png` }); const t = await o.page.evaluate(() => [...document.images].filter((i) => /saints|covers/.test(i.src)).map((i) => `${decodeURIComponent(i.currentSrc || i.src).replace(/^https?:\/\/[^/]+/, "").slice(0, 90)} own ${i.naturalWidth}x${i.naturalHeight} shown ${Math.round(i.getBoundingClientRect().width)}x${Math.round(i.getBoundingClientRect().height)}`));
  console.log(`${w} shared, cover ${c}: ${st}, ${o.status}; ${t.join(" ; ") || "no picture"}; ${o.bad.filter((x) => !/campaigns\/open/.test(x)).join(";") || "all well"}`); await o.ctx.close();
});
sql("delete from public.shared_pages"); await b.close();
