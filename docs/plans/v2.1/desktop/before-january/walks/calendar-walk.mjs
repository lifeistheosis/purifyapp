// The calendar on the saints' days, as a reader opens it: the day's list, its picture, and the page the saint's row opens by touch.
process.env.TREE ??= "/home/user/checker/tonight";
const { launch, open, settle, pool } = await import("/home/user/checker/house/walk/lib.mjs");
const OUT = "/home/user/checker/shots"; const site = process.env.SITE ?? "round"; const b = await launch(); let bad = 0;
const DAYS = [["2027-01-02", /Seraphim of Sarov/], ["2027-01-03", /Malachi/], ["2027-01-17", /Anthony the Great/], ["2027-01-24", /Xenia of Rome/]];
const KINDS = { 390: { kind: "p390", scale: 2 }, 1440: { kind: "d1440" } };
await pool(DAYS.flatMap((d) => Object.keys(KINDS).map((w) => [...d, w])), 4, async ([d, who, w]) => {
  const o = await open(b, { site, ...KINDS[w], path: `/calendar?m=${d.slice(0, 7)}&d=${d}` }); const { page } = o; await settle(page);
  await page.screenshot({ path: `${OUT}/cal-${site}-${d}-${w}.png` });
  const links = await page.evaluate(() => [...document.querySelectorAll("main a[href*='/saints/'], a[href*='/saints/']")].filter((a) => a.getBoundingClientRect().height > 0).map((a) => `${a.getAttribute("href")} "${a.innerText.replace(/\s+/g, " ").slice(0, 70)}" ${[...a.querySelectorAll("img")].map((i) => `${(i.currentSrc || i.src).split("/").pop()} ${i.naturalWidth}x${i.naturalHeight}`).join(",")}`));
  const head = await page.evaluate(() => (document.querySelector("main")?.innerText ?? "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 200)); const at = head.findIndex((x) => who.test(x));
  console.log(`\n== ${d} ${w}: ${o.status}; named ${at >= 0 ? "yes: " + head.slice(Math.max(0, at - 1), at + 3).join(" / ") : "NO"}\n   ${links.slice(0, 6).join("\n   ")}`);
  const a = page.locator("a[href*='/saints/']").filter({ hasText: who }).first(); const there = await a.count(); if (at < 0 || !there) { bad++; console.log("   NO row of the saint"); }
  if (there) { await a.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await page.screenshot({ path: `${OUT}/cal-${site}-${d}-${w}-row.png` }); const x = await a.boundingBox(); if (w === "390") await page.touchscreen.tap(x.x + x.width / 2, x.y + Math.min(x.height / 2, 30)); else await a.click(); await page.waitForURL(/\/saints\//, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(700); const h = await page.locator("h1").first().innerText().catch(() => ""); if (!who.test(h)) bad++; console.log(`   opened ${new URL(page.url()).pathname}: "${h}" ${who.test(h) ? "ok" : "NO"}`); }
  await o.ctx.close();
});
await b.close(); console.log(bad ? `\n${bad} NO` : "\nall yes");
