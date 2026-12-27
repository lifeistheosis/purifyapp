/* eslint-disable -- a walk kept as it ran */
process.env.TREE = "/home/user/check/r3d"; const { launch, open } = await import("/home/user/house/walk/lib.mjs"); const b = await launch();
for (const stop of [true, false]) { const o = await open(b, { site: "round", kind: "p390", path: "/prayers/today", day: "2027-01-01T14:00:00Z", wait: stop ? 150 : 1500, store: { "purify:secondchance.done": "1" }, route: async (ctx) => { if (stop) await ctx.route(/\/_next\/static\/.*\.js/, (r) => r.abort()); } });
  console.log(stop, o.status, o.page.url(), await o.page.evaluate(() => [!!document.querySelector("#today-first"), document.querySelectorAll("main").length, document.body.innerText.slice(0, 160)])); console.log(o.bad.slice(0, 3), o.said.slice(0, 3)); await o.ctx.close(); }
await b.close();
