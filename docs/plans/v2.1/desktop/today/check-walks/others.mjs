// Every other place that reads the changed clocks, at one in the morning, by day and in the evening, both trees: the words that differ, and a picture. node others.mjs
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs"); const D = process.env.D ?? "2026-12-28";
const TIMES = { "01:00": `${D}T06:00:00Z`, "10:00": `${D}T15:00:00Z`, "18:00": `${D}T23:00:00Z` };
const PLACES = [["/prayers", "p390", null], ["/prayers", "d1440", null], ["/prayers/hours", "p390", null], ["/prayers/hours", "d1440", null], ["/prayers/personal", "p390", "catherine"], ["streak", "p390", "catherine"], ["streak", "d1440", "catherine"], ["search", "p390", null], ["search", "d1440", null], ["/account", "p390", "catherine"]];
const got = {}, jobs = []; for (const [time, day] of Object.entries(TIMES)) for (const [path, kind, reader] of PLACES) for (const site of ["today", "round"]) jobs.push({ time, day, path, kind, reader, site });
const b = await launch(); const left = jobs.slice();
await Promise.all(Array.from({ length: 5 }, async () => { for (let j = left.shift(); j; j = left.shift()) { const key = `${j.time} ${j.path} ${j.kind}`; try {
  const at = j.path === "streak" ? "/prayers/today" : j.path === "search" ? "/saints" : j.path; const o = await open(b, { site: j.site, kind: j.kind, reader: j.reader, path: at, day: j.day, wait: 1300, store: { "purify:secondchance.done": "1" } });
  let scope = "main";
  if (j.path === "streak") { const t = o.page.locator("[data-bar-streak]:visible, button[aria-haspopup=dialog]:has([data-flame]):visible, [data-streak-open]:visible").first(); if (await t.count()) { await t.click({ timeout: 3000 }).catch(() => {}); await o.page.waitForTimeout(900); } scope = "[role=dialog]"; }
  if (j.path === "search") { await o.page.keyboard.press("Control+k"); await o.page.waitForTimeout(900); scope = "[role=dialog]"; }
  (got[key] ??= {})[j.site] = await o.page.evaluate((s) => { const m = document.querySelector(s); if (!m) return null; return [...m.innerText.split("\n").map((x) => x.replace(/[\u2066-\u2069]/g, "").trim()).filter(Boolean), ...[...m.querySelectorAll("a[href]")].filter((e) => e.getClientRects().length).map((e) => `> ${e.getAttribute("href")}`), ...[...m.querySelectorAll("[aria-current],[data-now],[data-lit]")].map((e) => `now: ${e.textContent.replace(/\s+/g, " ").trim().slice(0, 50)}`)]; }, scope);
  await o.page.screenshot({ path: `out/oth-${j.time.slice(0, 2)}-${j.path.split("/").pop()}-${j.kind}-${j.site}.png` }); await o.ctx.close(); } catch (e) { (got[key] ??= {})[j.site] = [`FAILED ${e.message.slice(0, 80)}`]; } } }));
await b.close(); const less = (x, y) => { const c = y.slice(); return x.filter((l) => { const i = c.indexOf(l); if (i >= 0) { c.splice(i, 1); return false; } return true; }); };
for (const k of Object.keys(got).sort()) { const a = got[k].today, c = got[k].round; if (!a || !c) { console.log(k, "NOT THERE", !!a, !!c); continue; } const out = less(a, c), inn = less(c, a); console.log(`${k}: ${a.length} lines, ${out.length || inn.length ? `r2 only: ${out.join(" | ").slice(0, 260)} || r3 only: ${inn.join(" | ").slice(0, 260)}` : "the same"}`); }
