process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const browser = await launch();
await Promise.all([["p390", "/bible", "[data-bible-begin]"], ["d1440", "/prayers/today", "#today-first [data-f=day] a:visible"]].map(async ([kind, path, sel]) => {
  const o = await open(browser, { site: "round", kind, path, day: "2027-03-24T14:00:00Z", wait: 1500, store: { "purify:secondchance.done": "1" } }); const p = o.page, seen = [];
  await p.locator(sel).first().click();
  for (let i = 0; i < 8; i++) { await p.waitForTimeout(1500); const b = await p.evaluate(() => [...document.querySelectorAll("button")].filter((e) => e.getClientRects().length && /^(Next|Done|Finish)/.test(e.innerText.trim())).map((e) => e.innerText.replace(/\s+/g, " ").trim())); seen.push(`${p.url().replace(o.base, "")} [${b.join(",")}]`); const n = p.locator("button:visible").filter({ hasText: /^\s*Next/ }).last(); if (!(await n.count())) break; await n.click(); }
  console.log(`${path} ${kind}: ${seen.join("\n    > ")}`); await o.ctx.close();
}));
for (const site of ["today", "round"]) for (const kind of ["p320", "p360", "p390"]) { const o = await open(browser, { site, kind, path: "/bible", day: "2027-01-04T14:00:00Z", wait: 700, store: { "purify:secondchance.done": "1" } }); console.log(site === "today" ? "round 2" : "round 3", kind, "bar:", await o.page.evaluate(() => [...document.querySelectorAll("header a, header button")].filter((e) => e.getClientRects().length && e.getBoundingClientRect().top < 90).map((e) => (e.getAttribute("aria-label") || e.innerText).replace(/\s+/g, " ").trim().slice(0, 40)).join(" | "))); await o.ctx.close(); }
await browser.close();
