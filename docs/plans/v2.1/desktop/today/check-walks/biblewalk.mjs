/* eslint-disable -- a walk kept as it ran */
// The Bible's front page in use: Begin from the Epistle to the Gospel, one reading, the reader's place, old links, Back.
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const DAY = process.env.DAY ?? "2027-01-04T14:00:00Z", which = (process.argv[2] ?? "begin,place,old").split(",");
const browser = await launch(); const out = {};
const at = (p) => p.evaluate(() => { const v = [...document.querySelectorAll("[data-verse]")].find((e) => e.getBoundingClientRect().top > 60); return `${location.pathname}${location.search}${location.hash} "${(document.querySelector("h1")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 40)}"`; });
const page = async (kind, reader, path, more = {}) => open(browser, { site: more.site ?? "round", kind, reader, path, day: DAY, wait: more.wait ?? 1300, store: { "purify:secondchance.done": "1", ...(more.store ?? {}) } });
const list = (p) => p.evaluate(() => [...document.querySelectorAll("[data-bible-readings] a")].map((a) => `${a.innerText.replace(/\s+/g, " ").trim()} > ${a.getAttribute("href")}`));
const jobs = [];
if (which.includes("begin")) for (const [kind, reader] of [["p390", null], ["d1440", "catherine"]]) jobs.push(async () => {
  const o = await page(kind, reader, "/bible"), p = o.page, L = []; L.push(`readings: ${(await list(p)).join(" ; ")}`);
  await p.locator("[data-bible-begin]").click(); await p.waitForTimeout(1500); L.push(`Begin: ${await at(p)}`);
  for (let i = 0; i < 7; i++) {
    const bar = p.locator("[data-readings-flow], [data-readings-bar], [data-flow-next]"); const words = await p.evaluate(() => [...document.querySelectorAll("a,button")].filter((e) => e.getClientRects().length && /next reading|next:|finish|done|^next|gospel|epistle|old testament/i.test((e.getAttribute("aria-label") ?? "") + " " + e.innerText)).map((e) => `${e.tagName} "${(e.innerText || e.getAttribute("aria-label")).replace(/\s+/g, " ").slice(0, 60)}" ${e.getAttribute("href") ?? ""}`)); L.push(`   offers: ${words.join(" ; ").slice(0, 300)}`);
    const next = p.locator('a:visible,button:visible').filter({ hasText: /next reading|^next|up next|gospel|old testament/i }).last(); if (!(await next.count())) break; const was = p.url(); await next.click().catch(() => {}); await p.waitForTimeout(1300); if (p.url() === was) break; L.push(`   on: ${await at(p)}`);
  }
  out[`begin ${kind}`] = L.join("\n   "); await p.screenshot({ path: `out/bible-begin-${kind}.png` }); await o.ctx.close();
});
if (which.includes("place")) jobs.push(async () => {
  const o = await page("p390", null, "/bible"), p = o.page, L = []; const place = () => p.evaluate(() => { const a = document.querySelector("[data-bible-continue]"); return `"${a.innerText.replace(/\s+/g, " ").trim()}" > ${a.getAttribute("href")}`; });
  L.push(`nothing read yet: ${await place()}`); await p.goto(o.base + "/bible/romans/8"); await p.waitForTimeout(1200); await p.evaluate(() => { const v = document.querySelector('[id="v18"], [data-verse="18"]'); v?.scrollIntoView({ block: "start" }); scrollBy(0, -120); }); await p.waitForTimeout(1500);
  await p.goto(o.base + "/bible"); await p.waitForTimeout(1200); L.push(`after Romans 8, down to verse 18: ${await place()}`, `kept: ${await p.evaluate(() => localStorage.getItem("purify:bible:last"))}`);
  await p.locator("[data-bible-continue]").click(); await p.waitForTimeout(1600); L.push(`it opens ${await at(p)} at y ${await p.evaluate(() => Math.round(scrollY))}, verse 18 at ${await p.evaluate(() => Math.round((document.querySelector('[id="v18"], [data-verse="18"]'))?.getBoundingClientRect().top ?? -1))}`);
  await p.goBack(); await p.waitForTimeout(900); L.push(`Back: ${await at(p)}`); out.place = L.join("\n   "); await o.ctx.close();
}, async () => {
  const L = []; for (const site of ["today", "round"]) { const o = await page("d1440", "catherine", "/bible", { site, store: { "purify:bible:last": JSON.stringify({ book: "psalms", bookName: "Psalms", chapter: 50, verse: 12, totalVerses: 21, at: 1798900000000 }) } }); const p = o.page; L.push(`${site === "today" ? "round 2" : "round 3"}: ${await p.evaluate(() => [...document.querySelectorAll('main a[href*="psalms/50"]')].filter((e) => e.getClientRects().length).map((a) => `"${a.innerText.replace(/\s+/g, " ").trim().slice(0, 80)}" > ${a.getAttribute("href")}`).join(" ; "))}`); await o.ctx.close(); } out["a place kept, both trees"] = L.join("\n   ");
});
if (which.includes("old")) jobs.push(async () => {
  const L = []; for (const path of ["/bible#nt", "/bible#ot", "/bible#sources", "/bible?q=John 15:26", "/bible?q=mercy", "/bible/", "/bible?q=Psalm 50"]) { const o = await page("p390", null, path, { wait: 1800 }); const p = o.page; L.push(`${path} > ${await at(p)} y ${await p.evaluate(() => Math.round(scrollY))}${path.includes("#") ? `, its heading at ${await p.evaluate(() => { const e = document.getElementById(location.hash.slice(1)); return e ? Math.round(e.getBoundingClientRect().top) + " " + e.innerText.split("\n")[0] : "none"; })}` : ""}`); await o.ctx.close(); } out.old = L.join("\n   ");
});
const left = jobs.slice(); await Promise.all(Array.from({ length: 4 }, async () => { for (let j = left.shift(); j; j = left.shift()) await j().catch((e) => { out[`failed ${left.length}`] = String(e).slice(0, 400); }); }));
for (const [k, v] of Object.entries(out)) console.log(`== ${k}\n   ${v}`); await browser.close();
