// The Bible's page on days with two, three and six readings: what it shows, what moves as it opens, and where Begin leads.
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const browser = await launch(); const rows = []; const jobs = [];
for (const [d, n] of [["2027-01-04", 2], ["2027-03-15", 3], ["2027-03-24", 6]]) for (const kind of ["p390", "p320", "d1440"]) for (const site of ["today", "round"]) jobs.push({ d, n, kind, site });
const left = jobs.slice();
await Promise.all(Array.from({ length: 4 }, async () => { for (let j = left.shift(); j; j = left.shift()) { const o = await open(browser, { site: j.site, kind: j.kind, path: "/bible", day: `${j.d}T14:00:00Z`, wait: 2000, store: { "purify:secondchance.done": "1" } });
  const r = await o.page.evaluate(() => ({ cls: +window.__clsTotal.toFixed(4), what: window.__cls.filter((x) => x.v > 0.003).map((x) => `${x.v} at ${x.at}: ${(x.what ?? []).slice(0, 3).join(" ; ")}`).slice(0, 2), n: document.querySelectorAll("[data-bible-readings] a").length, words: [...document.querySelectorAll("[data-bible-readings] a")].map((a) => a.innerText.replace(/\s+/g, " ").trim()).join(" ; "), wide: document.documentElement.scrollWidth - innerWidth, ot: Math.round(document.getElementById("ot")?.getBoundingClientRect().top ?? -1) }));
  rows.push([`${j.n} readings ${j.kind} ${j.site === "today" ? "round 2" : "round 3"}`, `moved ${r.cls} ${r.what.join(" | ").slice(0, 330)}; shows ${r.n}${j.site === "round" && j.kind === "p390" ? ` (${r.words})` : ""}; wider by ${r.wide}; the Old Testament at ${r.ot}`]); if (j.n === 6 && j.site === "round") await o.page.screenshot({ path: `out/six-${j.kind}.png` }); await o.ctx.close(); } }));
for (const r of rows.sort((a, b) => a[0].localeCompare(b[0]))) console.log(r.join(": "));
const o = await open(browser, { site: "round", kind: "p390", path: "/bible", day: "2027-03-24T14:00:00Z", wait: 1200, store: { "purify:secondchance.done": "1" } }); const p = o.page; const seen = []; await p.locator("[data-bible-begin]").click();
for (let i = 0; i < 7; i++) { await p.waitForTimeout(1100); seen.push(p.url().replace(o.base, "")); const b = p.locator("button:visible").filter({ hasText: /^Next: (Old Testament|Gospel|Epistle)/ }).last(); if (!(await b.count())) { seen.push(`then "${await p.locator("button:visible").filter({ hasText: /Done/ }).last().innerText().catch(() => "no Done")}"`); break; } await b.click(); }
console.log("Begin on the day of six:", seen.join(" > ")); await browser.close();
