// webpull.mjs <nudge|exit|admin> : the three sheets that only the website has, by the same thumb: followed, a small pull comes back, a flick leaves with every roll, what a move costs four times slower.
import { sleep, film, cut, SHEET, sheetNow, cost, says, follow, Thumb, PICS } from "./lib.mjs"; process.env.TREE ??= "/home/user/app-new";
const { open, launch, READERS } = await import("/home/user/house/walk/lib.mjs"); const b = await launch(); const which = process.argv[2];
const say = (what, good, more) => console.log(`${good ? "ok" : "NO"} | ${which} | ${what} | ${more}`);
const PAGE = { nudge: { kind: "p430", path: "/saints/", quiet: true }, exit: { kind: "d1280", path: "/shop/", quiet: true }, admin: { kind: "p390", path: "/admin/", reader: "owner" } }[which];
const o = await open(b, { ...PAGE, site: "round", wait: 2500, store: which === "nudge" ? {} : {} }); const { page, ctx } = o; const cdp = await ctx.newCDPSession(page); const t = new Thumb(cdp);
console.log(which, o.status, page.url(), (await page.title()).slice(0, 60));
const bring = async () => {
  if (await sheetNow(page)) return;
  if (which === "nudge") { await page.evaluate(() => sessionStorage.clear()); await page.goto(`${o.base}/saints/`, { waitUntil: "load" }); await page.waitForTimeout(1800); await page.evaluate(() => { sessionStorage.removeItem("purify.appNudge.seen"); sessionStorage.removeItem("purify:window.away"); scrollTo({ top: 700, behavior: "instant" }); }); await sleep(300);
    const q = await page.evaluate(() => { const l = [...document.querySelectorAll("main a[href^='/saints/']")].map((e) => ({ r: e.getBoundingClientRect(), h: e.getAttribute("href") })).find((v) => v.r.height > 20 && v.r.top > 150 && v.r.bottom < innerHeight - 60); return l && { x: l.r.left + l.r.width / 2, y: l.r.top + l.r.height / 2, h: l.h }; }); if (!q) throw new Error("no link on the screen"); await t.down(q.x, q.y); await sleep(60); await t.up(0); await sleep(1300); }
  if (which === "admin") { const m = page.getByRole("button", { name: /^More/ }).filter({ visible: true }).first(); const r = await m.boundingBox({ timeout: 6000 }); await t.down(r.x + r.width / 2, r.y + r.height / 2); await sleep(60); await t.up(0); await sleep(900); }
};
await page.evaluate(() => 0);
await bring(); let s = await sheetNow(page); if (!s) { await page.screenshot({ path: `${PICS}/web-${which}.png` }); console.log("no sheet came; picture kept"); await b.close(); process.exit(); }
await page.screenshot({ path: `${PICS}/web-${which}.png` });
const rest = s.top; const x = s.left + s.width / 2; say("opens", s.scrim !== 0, `"${s.name}" top ${s.top}, ${s.h} high, foot ${s.bottom}, list ${s.room ?? "-"} long`);
await film(page, { p: SHEET.panel }); await t.down(x, rest + 13); await sleep(40); await t.to(x + 6, t.y + 90, 380); await t.to(x, t.y - 90, 380); await t.hold(160); await t.up(4); await sleep(700);
{ const f = follow(await cut(page), "p"); const e = await sheetNow(page); say("follows the finger, comes back to rest", f.worst < 2 && f.drift < 2 && e && Math.abs(e.top - rest) < 1, `worst step ${f.worst} px, drift ${f.drift}, over ${f.frames} frames; rests at ${e?.top}`); }
{ await t.draw(x, rest + 13, x, rest + 13 + 40, 700, 4); await sleep(700); const e = await sheetNow(page); say("a small slow pull comes back", e && Math.abs(e.top - rest) < 1, `rests at ${e?.top}`); }
{ const out = []; for (const roll of [0, 4, 8]) { await bring(); await t.draw(x, rest + 13, x, rest + 13 + 60, 90, roll); await sleep(900); out.push((await sheetNow(page)) ? "STAYS" : "leaves"); } say("a flick of 60 px, roll 0, 4, 8", !out.includes("STAYS"), out.join(", ")); }
await bring(); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
{ const c = await cost(cdp, async () => { await t.down(x, rest + 13); await t.to(x, rest + 13 + 90, 1200); await t.to(x, rest + 13, 1200); await t.up(0); }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); say("one move, four times slower", c.elements < 400 && c.ms < 9, says(c)); }
console.log("said:", o.said.filter((l) => !/ERR_BLOCKED|Failed to load/.test(l)).slice(0, 4)); await b.close();
