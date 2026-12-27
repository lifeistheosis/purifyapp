// Today's saint, fast, Epistle and Gospel against the calendar's own page, the same reader, the same day, New and Old.
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const days = (process.argv[2] ?? "2026-12-28,2027-01-01,2027-01-06,2027-01-07,2027-01-19,2027-02-02,2027-03-15,2027-03-25,2027-04-30,2027-05-02,2027-06-20,2027-08-15,2027-08-28").split(",");
const site = process.argv[3] ?? "round";
const browser = await launch(); const jobs = []; for (const d of days) for (const style of ["new", "old"]) jobs.push({ d, style });
const out = []; let bad = 0; const left = jobs.slice();
const flat = (s) => s.replace(/[\u2066-\u2069]/g, "").replace(/\s+/g, " ").trim();
await Promise.all(Array.from({ length: 4 }, async () => { for (let j = left.shift(); j; j = left.shift()) {
  const base = { site, kind: "p390", day: `${j.d}T14:00:00Z`, store: { "purify:secondchance.done": "1", "purify:calendar.style": j.style }, wait: 900 };
  const o = await open(browser, { ...base, path: "/prayers/today" });
  const t = await o.page.evaluate(() => { const r = document.getElementById("today-first"); const g = (k) => { const e = r.querySelector(`[data-f="${k}"]`); return e && !e.closest("[hidden]") ? e.textContent.trim() : null; }; const row = [...r.querySelectorAll("[data-f=day] a, [data-f=day] button")].filter((e) => !e.closest("[hidden]")); return { date: g("date"), old: g("old"), fast: g("fast"), pascha: g("pascha"), feast: g("feast"), greet: g("greet"), pic: r.querySelector("[data-f=picture]").getAttribute("src"), row: row.map((e) => [...e.querySelectorAll("*")].filter((x) => !x.children.length && x.textContent.trim()).map((x) => x.textContent.trim())), hrefs: row.map((e) => e.getAttribute("href")) }; });
  await o.page.goto(`${o.base}/calendar`, { waitUntil: "load" }); await o.page.waitForSelector("[data-cal-day]"); await o.page.waitForTimeout(700);
  const c = await o.page.evaluate(() => { const p = document.querySelector("[data-calendar-ready]"); const day = p.querySelector("[data-cal-day]"); return { text: day.innerText, hrefs: [...day.querySelectorAll("a")].map((a) => a.getAttribute("href")) }; });
  const cal = flat(c.text), miss = [];
  const has = (w) => w === null || cal.toLowerCase().includes(flat(w).toLowerCase());
  if (!has(t.fast)) miss.push(`fast "${t.fast}"`); if (!has(t.feast)) miss.push(`feast "${t.feast}"`);
  for (const r of t.row) { const name = r[r.length - 1]; if (!has(name)) miss.push(`"${r.join(" ")}"`); }
  if (miss.length) bad++;
  out.push([j.d, j.style, `${miss.length ? "NOT THE SAME: " + miss.join("; ") : "the same"}\n      Today:    ${t.date}${t.old ? ` (${t.old})` : ""} · ${t.fast}${t.pascha ? ` · ${t.pascha}` : ""} · ${t.feast ?? t.greet} · ${t.row.map((r) => r.join(": ")).join(" ; ")} · ${t.pic}\n      Calendar: ${cal.slice(0, 420)}`]);
  await o.ctx.close();
} }));
for (const r of out.sort((a, b) => (a[0] + a[1]).localeCompare(b[0] + b[1]))) console.log(`${r[0]} ${r[1]}: ${r[2]}`);
console.log(out.length, "days,", bad, "not the same"); await browser.close();
