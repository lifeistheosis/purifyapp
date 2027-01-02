// Wrapped's ways: pause, hold, quick taps, back, close at once, the phone turned, no network
const res = {}; if (S.a) await S.a.ctx.close(); S.a = null; const a = S.a = await L.open(b, "/", { reader: null, wait: 3200, scale: 1 });
const at = () => a.page.evaluate(() => { const e = document.querySelector(".wrapped"); return e ? `${e.dataset.place} ${e.dataset.scene}${e.dataset.held ? " held" : ""}` : `closed, at ${location.pathname}, scroll ${getComputedStyle(document.body).overflow}/${document.body.style.position || "-"}`; });
const fill = () => a.page.evaluate(() => [...document.querySelectorAll(".wrapped .ui-track > i > b")].map((x) => +(x.style.transform.match(/scaleX\(([\d.]+)/)?.[1] ?? 0)).reduce((s, x) => s + x, 0).toFixed(3));
const open = async (n) => { await L.go(a.page, "/wrapped/"); await L.sleep(900); const r = await a.page.locator("section li button").nth(n).boundingBox(); await a.t.down(200, r.y + r.height / 2); await L.sleep(50); await a.t.up(0); await a.page.waitForSelector(".wrapped"); };
await open(1); await L.sleep(1900); res.start = await at();
// pause by the button in the middle of a flight
const p = await a.page.locator(".wrapped-ways button").first().boundingBox(); const tapP = async () => { await a.t.down(p.x + p.width / 2, p.y + p.height / 2); await L.sleep(50); await a.t.up(0); await L.sleep(150); };
await tapP(); const f0 = await fill(); const n0 = await at(); await L.sleep(1500); res.pause = [n0, f0, await fill(), await at()]; await a.shot("wctl/1-paused"); await tapP(); await L.sleep(900); res.goOn = [await at(), await fill()];
// held by a finger in a flight, and it goes on without a step
await L.sleep(300); const h0 = [await at(), await fill()]; await a.t.down(217, 420); await L.sleep(1500); const h1 = [await at(), await fill()]; await a.shot("wctl/2-held"); await a.t.up(0); await L.sleep(700); res.hold = [h0, h1, [await at(), await fill()]];
// eight quick taps
for (let i = 0; i < 8; i++) { await a.t.down(350, 430); await L.sleep(35); await a.t.up(0); await L.sleep(70); } await L.sleep(150); res.quick = await at(); await L.sleep(2600); await a.shot("wctl/3-after-quick"); res.quickRest = await at();
// back by the start side, twice
for (let i = 0; i < 2; i++) { await a.t.down(40, 430); await L.sleep(35); await a.t.up(0); await L.sleep(250); } res.backTaps = await at();
// turned on its side in a flight
await a.page.setViewportSize({ width: 964, height: 434 }); await L.sleep(1200); await a.shot("wctl/4-turned"); res.turned = await at(); await a.page.setViewportSize({ width: 434, height: 964 }); await L.sleep(1200); await a.shot("wctl/5-back"); res.turnedBack = await at();
// Android's Back
await a.back(900); res.back = await at(); await a.shot("wctl/6-after-back");
// closed at once, before the first stone fell
await a.page.locator("section li button").nth(1).tap(); await a.page.waitForSelector(".wrapped"); await L.sleep(60); await a.page.locator(".wrapped-ways button").last().tap(); await L.sleep(700); res.closedAtOnce = await at();
// opened and closed six times: nothing is left behind
for (let i = 0; i < 6; i++) { await a.page.locator("section li button").nth(1 + (i % 4)).tap(); await a.page.waitForSelector(".wrapped"); await L.sleep(500); await a.page.locator(".wrapped-ways button").last().tap(); await L.sleep(250); } res.six = [await at(), await a.page.evaluate(() => document.querySelectorAll("canvas").length)];
await a.back(900); res.leave = await at(); res.err = S.err(a); return res;
