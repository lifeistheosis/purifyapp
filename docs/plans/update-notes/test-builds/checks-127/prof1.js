// a member's profile in Community, opened by a thumb from a name
if (S.p) { try { await S.p.ctx.close(); } catch {} } const a = S.p = await L.open(b, "/", { reader: "catherine", wait: 3300, init: S.PLUGS, look: S.PL ?? null, w: S.PW ?? 434, h: S.PH ?? 964 }); const out = []; const P = (n) => a.shot(`n7/pr-${S.PT ?? ""}${n}`);
await L.go(a.page, "/community/"); await L.sleep(2200); await P("0");
const names = await a.page.evaluate(() => [...document.querySelectorAll("main button, main a")].filter((e) => e.checkVisibility()).map((e) => (e.getAttribute("aria-label") || e.innerText).replace(/\s+/g, " ").trim().slice(0, 50)).filter(Boolean).slice(0, 40)); out.push(names);
return out;
