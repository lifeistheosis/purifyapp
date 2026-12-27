// What a first visit fetches: pictures, scripts, styles, fonts, on both trees; nothing kept from before.
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const browser = await launch(); const out = [];
const jobs = []; for (const path of ["/prayers/today", "/bible"]) for (const kind of ["p390", "d1440"]) for (const site of ["today", "round"]) jobs.push({ path, kind, site });
const left = jobs.slice();
await Promise.all(Array.from({ length: 4 }, async () => { for (let j = left.shift(); j; j = left.shift()) {
  const got = []; const o = await open(browser, { ...j, day: "2027-01-04T14:00:00Z", store: { "purify:secondchance.done": "1" }, wait: 2500, route: async (ctx, page) => { page.on("requestfinished", async (r) => { try { const s = await r.sizes(); got.push([r.resourceType(), s.responseBodySize, r.url().replace(/^http:\/\/[^/]+/, "").slice(0, 90)]); } catch {} }); } });
  await o.page.waitForTimeout(300); const sum = {}; for (const [t, n] of got) sum[t] = (sum[t] ?? 0) + n;
  out.push(`${j.path} ${j.kind} ${j.site === "today" ? "round 2" : "round 3"}: ${Object.entries(sum).sort().map(([t, n]) => `${t} ${Math.round(n / 1024)}K`).join(", ")}\n      pictures: ${got.filter((g) => g[0] === "image").sort((a, b) => b[1] - a[1]).slice(0, 7).map((g) => `${g[2].split("/").pop().slice(0, 46)} ${Math.round(g[1] / 1024)}K`).join(", ")}`);
  await o.ctx.close();
} }));
console.log(out.sort().join("\n")); await browser.close();
