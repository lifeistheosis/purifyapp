// Row 7: his panel. node r7-admin.mjs <widths>   Screens in each window and place beside my own sums; Languages.
process.env.TREE ??= "/home/user/checker/tonight";
import fs from "node:fs"; import { execFileSync } from "node:child_process";
const { launch, open } = await import("/home/user/checker/house/walk/lib.mjs"); const S = "/home/user/checker/shots/r7"; fs.mkdirSync(S, { recursive: true });
const sql = (q) => execFileSync("psql", ["-h", "/var/lib/postgresql/house", "-p", "54332", "-U", "postgres", "-d", "postgres", "-Atc", q]).toString().trim();
const K = { 390: { kind: "p390" }, 434: { kind: "p390", over: { viewport: { width: 434, height: 964 } } }, 820: { kind: "t820" }, 1440: { kind: "d1440" } };
const b = await launch(); const site = process.env.SITE ?? "round";
for (const w of (process.argv[2] ?? "390,1440").split(",")) {
  const o = await open(b, { site, path: "/admin#tab=screens", reader: "owner", ...K[w], wait: 2500 }); const p = o.page;
  for (const days of [7, 30, 90]) {
    const name = { 7: /^7 days$|^Week$|^7d$/i, 30: /^30 days$|^Month$|^30d$/i, 90: /^90 days$|^3 months$|^90d$/i }[days];
    const btn = p.getByRole("button", { name }).or(p.getByRole("tab", { name })).or(p.getByRole("radio", { name })).first();
    if (await btn.count()) { await btn.click(); await p.waitForTimeout(1800); } else console.log("no button for", days, (await p.locator("button:visible").allInnerTexts()).slice(0, 40).join(" | "));
    for (const pl of ["All", "Apps", "Website"]) {
      const t = p.getByRole("button", { name: new RegExp(`^(${pl}|${{ All: "Everywhere|Both|All places", Apps: "The apps|Apps", Website: "The website|Web" }[pl]})$`, "i") }).or(p.getByRole("tab", { name: new RegExp(`^(${pl}|${{ All: "Everywhere|Both", Apps: "The apps", Website: "The website|Web" }[pl]})$`, "i") })).first();
      if (await t.count()) { await t.click(); await p.waitForTimeout(500); } else if (days === 7) console.log("no place button", pl);
      const said = await p.evaluate(() => { const all = [...document.querySelectorAll("p, span, div")].filter((e) => !e.children.length || e.tagName === "P"); const f = (re) => all.map((e) => e.innerText?.replace(/\s+/g, " ").trim()).find((x) => re.test(x ?? "")); return { reminded: f(/^Of the devices back after a week/), few: f(/^From \d+ returns after a week on/), opened: f(/new devices? opened Purify in this window/), over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
      const pf = { All: "", Apps: " and props->>'platform' in ('ios','android','desktop')", Website: " and props->>'platform' = 'web'" }[pl];
      const [back, withR, asked, opens] = ["name='came_back' and props->>'day'='7' and props ? 'reminders'", "name='came_back' and props->>'day'='7' and props->>'reminders'='true'", "name='reminders_set' and props->>'to'='on' and props->>'where' in ('questions','card')", "name='first_open'"].map((q) => +sql(`select count(*) from analytics_events where ts > now() - interval '${days} days' and ${q}${pf}`));
      const pct = (a, c) => Math.round((a / c) * 100); const want = back >= 30 && opens ? `Of the devices back after a week, ${pct(withR, back)}% had prayer reminders on (${withR} of ${back}). Of new devices, ${pct(asked, opens)}% turn them on when asked (${asked} of ${opens}).` : null;
      const ok = want ? said.reminded === want && !said.few : !said.reminded && /^From 30 returns/.test(said.few ?? "");
      console.log(ok && said.over <= 0 ? "ok " : "NO ", w, days, pl, `back ${back}`, "|", said.reminded ?? said.few, ok ? "" : `| WANT ${want}`, said.over > 0 ? `OVER ${said.over}` : "");
      if (pl === "All") { const el = p.getByText(/^Of the devices back after a week|^From \d+ returns after a week on/).first(); if (await el.count()) { await el.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await p.waitForTimeout(300); await p.screenshot({ path: `${S}/screens-${site}-${w}-${days}.png` }); await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); } else await p.screenshot({ path: `${S}/screens-${site}-${w}-${days}.png`, fullPage: false }); }
    }
  }
  console.log(w, "console:", JSON.stringify(o.said.filter((x) => !/interest-cohort|preloaded using/.test(x)).slice(0, 6)), "bad:", JSON.stringify(o.bad.slice(0, 6)));
  await o.ctx.close();
}
await b.close();
