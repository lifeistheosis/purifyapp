/* eslint-disable -- a walk kept as it ran */
// Today kept by the site's own cache (public/sw.js, every visitor): opened on January 4, then without a signal on January 5, 6 and 7. Both trees.
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const browser = await launch();
await Promise.all(["today", "round"].map(async (site) => {
  const o = await open(browser, { site, kind: "p390", path: "/prayers/today", day: "2027-01-04T14:00:00Z", store: { "purify:secondchance.done": "1" }, wait: 2500 });
  const p = o.page; const base = o.base; const lines = [];
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1)); await p.reload(); await p.waitForTimeout(2500); // the second visit is the one the cache keeps
  const see = () => p.evaluate(() => (document.querySelector("main")?.innerText ?? document.body.innerText).replace(/\s*\n+\s*/g, " | ").slice(0, 230));
  lines.push(`January 4, with a signal: ${await see()}`, `   kept: ${await p.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).filter((r) => /today/.test(r.url)).map((r) => k + " " + new URL(r.url).pathname)))).flat().slice(0, 6).join(", "))}`);
  await o.ctx.setOffline(true);
  for (const d of ["2027-01-05", "2027-01-06", "2027-01-07"]) { await p.clock.setFixedTime(new Date(`${d}T14:00:00Z`)); await p.goto(`${base}/prayers/today`, { waitUntil: "load" }).catch((e) => lines.push(String(e).slice(0, 100))); await p.waitForTimeout(400); const a = await see(); await p.waitForTimeout(2500); lines.push(`${d}, no signal, at once: ${a}\n   and awake: ${await see()}`); await p.screenshot({ path: `/home/user/check/mine/out/offline-${site}-${d}.png` }); }
  console.log(`== ${site === "today" ? "round 2" : "round 3"}\n${lines.join("\n")}`); await o.ctx.close();
}));
await browser.close();
