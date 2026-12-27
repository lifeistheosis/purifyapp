process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const b = await launch();
await Promise.all(["today", "round"].map(async (site) => {
  const o = await open(b, { site, kind: "p390", path: "/prayers/today", reader: "freeweek", day: "2026-12-31T15:00:00Z", wait: 4000 });
  console.log(site, "tier after the first load:", await o.page.evaluate(() => localStorage.getItem("purify:premiumTier")), "| said:", [...new Set(o.said)].map((x) => x.slice(0, 200)).join("\n   "));
  await o.page.goto(o.base + "/prayers/today", { waitUntil: "load" }); await o.page.waitForTimeout(5000);
  console.log(site, "window at the second:", await o.page.evaluate(() => [...document.querySelectorAll("[role=dialog]")].map((d) => d.innerText.replace(/\n+/g, " | ").slice(0, 400))), await o.page.evaluate(() => Object.keys(localStorage).filter((k) => /keep|premium/i.test(k)).map((k) => `${k}=${localStorage[k]}`)));
}));
await b.close();
