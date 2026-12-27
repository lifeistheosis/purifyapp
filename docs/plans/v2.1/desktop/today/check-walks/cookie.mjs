// Broken session cookies on both trees, on Today and another page.
process.env.TREE = "/home/user/check/r3d";
const { launch, open, cookiesFor } = await import("/home/user/house/walk/lib.mjs");
const browser = await launch();
const raw = (await cookiesFor("catherine", "http://x")).map((c) => c.value).join("");
const json = Buffer.from(raw.slice(7), "base64url").toString();
const N = "sb-127-auth-token";
const cases = {
  "percent signs": [[N, "base64-%%%garbage"]],
  "half of it (truncated base64)": [[N, raw.slice(0, 900)]],
  "second piece lost": [[`${N}.0`, raw.slice(0, 1200)]],
  "first piece lost": [[`${N}.1`, raw.slice(1200)]],
  "older form, address-coded": [[N, encodeURIComponent(json).slice(0, 3900)]],
  "older form cut inside a code": [[N, encodeURIComponent(json).slice(0, encodeURIComponent(json).indexOf("%22", 40) + 2)]],
  "not json": [[N, "base64-" + Buffer.from("hello").toString("base64url")]],
  "whole beside stale pieces": [[N, raw], [`${N}.0`, raw.slice(0, 500)]],
};
const jobs = []; for (const [n, c] of Object.entries(cases)) for (const site of ["today", "round"]) for (const path of ["/prayers/today"]) jobs.push({ n, c, site, path });
for (const site of ["today", "round"]) jobs.push({ n: "percent signs", c: cases["percent signs"], site, path: "/saints" });
const out = []; const left = jobs.slice();
await Promise.all(Array.from({ length: 4 }, async () => { for (let j = left.shift(); j; j = left.shift()) {
  const base = j.site === "round" ? "http://localhost:3100" : "http://localhost:3101";
  const o = await open(browser, { site: j.site, kind: "p390", path: j.path, day: "2027-01-01T13:30:00Z", wait: 1500, route: async (ctx) => ctx.addCookies(j.c.map(([name, value]) => ({ name, value, url: base }))) });
  const w = await o.page.evaluate(() => [location.pathname, /couldn.t load/.test(document.body.innerText) ? "CRASHED" : "stands", (document.querySelector("#today-first [data-f=greet]")?.textContent ?? document.querySelector("main")?.innerText.match(/Good [^\n]*/)?.[0] ?? "-")]);
  out.push([`${j.n} ${j.path}`, j.site === "today" ? "round 2" : "round 3", w.join(" "), [...new Set(o.said)].filter((x) => /THROWN/.test(x)).join(";").slice(0, 160)]);
  await o.ctx.close();
} }));
for (const r of out.sort((a, b) => (a[0] + a[1]).localeCompare(b[0] + b[1]))) console.log(r.join(" | "));
await browser.close();
