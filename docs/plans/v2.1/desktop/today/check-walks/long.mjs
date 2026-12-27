// A page left open: the hour turning while it stands, a night, three days in a sleeping laptop, and a frozen tab.
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const browser = await launch();
const words = (p) => p.evaluate(() => { const r = document.getElementById("today-first"); return r.innerText.replace(/\s*\n+\s*/g, " | ").slice(0, 230) + ` [${r.dataset.part}] ` + r.querySelector("[data-f=picture]").getAttribute("src") + " " + r.querySelector("[data-f=begin]").getAttribute("href"); });
const start = (day, more = {}) => open(browser, { site: "round", kind: "p390", path: "/prayers/today", day, store: { "purify:secondchance.done": "1", ...(more.store ?? {}) }, wait: 1200 });
await Promise.all([
  (async () => { const o = await start("2027-01-01T21:58:00Z", { store: { "purify.prayers.morning.dates": '["2027-01-01"]' } }); const a = await words(o.page); await o.page.clock.runFor(200_000); await o.page.waitForTimeout(300); console.log(`open at 16:58, then 17:01\n   ${a}\n   ${await words(o.page)}`); await o.ctx.close(); })(),
  (async () => { const o = await start("2027-01-02T04:58:00Z", { store: { "purify.prayers.evening.dates": '["2027-01-01"]' } }); const a = await words(o.page); await o.page.clock.runFor(200_000); await o.page.waitForTimeout(300); console.log(`open at 23:58, then 00:01\n   ${a}\n   ${await words(o.page)}`); await o.ctx.close(); })(),
  (async () => { const o = await start("2027-01-01T13:30:00Z"); const a = await words(o.page); await o.page.clock.fastForward(5 * 24 * 3600_000); await o.page.waitForTimeout(400); console.log(`asleep five days (January 6, Theophany)\n   ${a}\n   ${await words(o.page)}`); await o.page.screenshot({ path: "/home/user/check/mine/out/long-theophany.png" }); await o.page.clock.fastForward(24 * 3600_000); await o.page.waitForTimeout(400); console.log(`   and a day more\n   ${await words(o.page)}`); await o.ctx.close(); })(),
  (async () => { const o = await start("2027-01-01T13:30:00Z"); const a = await words(o.page); await o.page.clock.setFixedTime(new Date("2027-01-04T23:30:00Z")); const b = await words(o.page); await o.page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await o.page.waitForTimeout(400); console.log(`a frozen tab, looked at again on January 4 at 18:30\n   ${a}\n   before it hears: ${b}\n   ${await words(o.page)}`); await o.ctx.close(); })(),
]);
await browser.close();
