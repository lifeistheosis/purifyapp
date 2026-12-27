// Coming to Today from another page of the site, leaving by Begin and by the saint, and Back.
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const browser = await launch();
const rec = () => { const go = () => { let last = ""; window.__f = []; const t0 = performance.now(); const tick = () => { const r = document.getElementById("today-first"); let s = "not here"; if (r && r.getClientRects().length) { const g = (k) => { const e = r.querySelector(`[data-f="${k}"]`); return e && !e.closest("[hidden]") ? e.textContent.trim() : ""; }; const i = r.querySelector("[data-f=picture]"); s = `"${g("date")}" "${g("fast")}" "${g("feast") || g("greet")}" "${g("prayer")}" row=${[...r.querySelectorAll("[data-f=day] a")].filter((a) => !a.closest("[hidden]")).length} pic=${(i.currentSrc || i.getAttribute("src") || "none").split("/").pop()} ${i.complete && i.naturalWidth ? "drawn" : "coming"} op=${getComputedStyle(i).opacity} y=${Math.round(scrollY)}`; } if (s !== last) { window.__f.push([Math.round(performance.now() - t0), s]); last = s; } if (performance.now() - t0 < 4000) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }; window.__rec = go; };
await Promise.all([["p390", null], ["d1440", "catherine"], ["d1440", null], ["p390", "catherine"]].map(async ([kind, reader]) => {
  const o = await open(browser, { site: "round", kind, reader, path: "/saints", wait: 1500, store: { "purify:secondchance.done": "1" }, route: async (ctx) => ctx.addInitScript(rec) });
  const p = o.page, lines = [];
  await p.evaluate(() => window.__rec());
  if (kind[0] === "p") { const m = p.locator("header button[aria-label]").last(); await m.click(); await p.waitForTimeout(700); }
  await p.evaluate(() => window.__rec()); await p.locator('a[href="/prayers/today"]:visible').first().click(); await p.waitForTimeout(2600);
  lines.push(`from /saints by the bar: ${(await p.evaluate(() => window.__f.map((f) => f.join(" ")))).join("\n      ")}`);
  // down the page, into the Gospel, and Back
  await p.evaluate(() => scrollTo(0, 300)); await p.waitForTimeout(300); const y = await p.evaluate(() => scrollY);
  const row = p.locator("#today-first [data-f=day] a:visible"); const n = await row.count(); const to = await row.nth(n - 1).getAttribute("href"); await row.nth(n - 1).click(); await p.waitForTimeout(2000); lines.push(`the last reading (${to}) opens ${new URL(p.url()).pathname + new URL(p.url()).hash}: "${(await p.evaluate(() => document.querySelector("h1")?.innerText ?? "")).slice(0, 60)}"`);
  await p.evaluate(() => window.__rec()); await p.goBack(); await p.waitForTimeout(1800); lines.push(`Back from y ${y}: ${(await p.evaluate(() => window.__f.map((f) => f.join(" ")))).join("\n      ")}`);
  await p.evaluate(() => scrollTo(0, 0)); await p.locator("#today-first [data-f=begin]").click(); await p.waitForTimeout(1500); lines.push(`Begin opens ${new URL(p.url()).pathname}`); await p.goBack(); await p.waitForTimeout(1000); lines.push(`Back: ${new URL(p.url()).pathname}`);
  console.log(`== ${kind} ${reader ?? "guest"}\n   ${lines.join("\n   ")}\n   said: ${[...new Set(o.said)].filter((x) => !/interest-cohort|preload|40[14] /.test(x)).join(" ; ").slice(0, 300) || "nothing"}`);
  await o.ctx.close();
}));
await browser.close();
