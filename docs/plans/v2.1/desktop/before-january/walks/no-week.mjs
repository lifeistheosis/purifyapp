// Who has no first week meets the Today that was checked: this tree (3100) beside December 29's (3102), to the pixel.
//   node no-week.mjs <kind,kind> [palettes]
import fs from "node:fs"; import { execFileSync } from "node:child_process";
process.env.TODAY_PORT ??= "3102"; process.env.ROUND_PORT ??= "3100";
const { launch, open, pool, settle } = await import("/home/user/checker/house/walk/lib.mjs");
const dir = "/home/user/checker/shots/no-week"; fs.mkdirSync(dir, { recursive: true });
const browser = await launch(); const DAY = "2027-01-01T10:00:00-05:00"; let bad = 0;
const plan = ["whatIsPrayer", "maryOfEgypt", "nicaea", "schism", "signOfCross", "creed", "churchYear"]; const base = { "purify:fasting-rule": "hidden", "purify:calendar.style": "new" };
const onb = { ...base, "purify:onboarded": "99", "purify:level": "inquirer", "purify:depth": "inquirer", "purify:background": "none", "purify:intent": "quiet", "purify:intents": '["quiet"]' };
const WHO = {
  "a stranger": { store: base, fresh: true },
  "here long ago, no week": { store: { ...onb, "purify:onboarded.day": "2026-10-02", "purify:keep": "done" } },
  "the week was finished": { store: { ...onb, "purify:firststeps.eligible": "1", "purify:onboarded.day": "2026-12-20", "purify:keep": "done", "purify:week": JSON.stringify({ at: 7, day: "2026-12-27", passed: 0, closed: true, plan }) } },
  "the week was passed twice": { store: { ...onb, "purify:firststeps.eligible": "1", "purify:onboarded.day": "2026-12-28", "purify:keep": "done", "purify:week": JSON.stringify({ at: 7, day: "2026-12-30", passed: 2, plan }) } },
  "signed in, no Plus": { reader: "catherine", store: onb },
  "signed in, Plus": { reader: "plus", store: onb },
};
const ven = { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2 }; const KIND = { 390: { kind: "p390", scale: 2 }, 434: { kind: "p430", over: ven }, 820: { kind: "t820", scale: 1 }, 1440: { kind: "d1440", scale: 1 } };
const jobs = []; for (const k of process.argv[2].split(",")) for (const p of (process.argv[3] ?? "dark,parchment").split(",")) for (const [who, w] of Object.entries(WHO)) jobs.push({ k, p, who, w });
await pool(jobs, 2, async ({ k, p, who, w }) => {
  const shot = {}; const facts = {};
  await Promise.all(["today", "round"].map(async (site) => {
    const o = await open(browser, { site, path: "/prayers/today", wait: 2200, ...KIND[k], palette: p === "dark" ? null : p, day: DAY, ...w }); await settle(o.page, 900);
    facts[site] = await o.page.evaluate(() => ({ h: document.documentElement.scrollHeight, cards: [...document.querySelectorAll(".week-card")].filter((c) => { const r = c.getBoundingClientRect(); return r.height > 0 && getComputedStyle(c).visibility !== "hidden"; }).length, slot: Math.round(document.querySelector("[data-week-slot]")?.getBoundingClientRect().height ?? 0), cls: +(window.__clsTotal ?? 0).toFixed(4), words: document.body.innerText.replace(/\s+/g, " "), dialogs: [...document.querySelectorAll("[role=dialog]")].map((d) => d.innerText.slice(0, 60)) }));
    const VH = o.page.viewportSize().height; shot[site] = [];
    for (let y = 0, n = 0; y < facts[site].h && n < 8; y += VH - 80, n++) { await o.page.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), y); await o.page.waitForTimeout(450); const f = `${dir}/${k}-${p}-${who.replace(/\W+/g, "-")}-${site}-${n}.png`; await o.page.screenshot({ path: f }); shot[site].push(f); }
    await o.ctx.close();
  }));
  let px = 0; for (let n = 0; n < Math.max(shot.today.length, shot.round.length); n++) { if (!shot.today[n] || !shot.round[n]) { px += 1e6; continue; } try { execFileSync("compare", ["-metric", "AE", shot.today[n], shot.round[n], "null:"], { stdio: "pipe" }); } catch (e) { px += Number(String(e.stderr).trim().split(" ")[0]) || 1; console.log(`   differs on screen ${n + 1}: ${shot.round[n]}`); } }
  const a = facts.today, b = facts.round; const same = px === 0 && a.words === b.words && a.h === b.h; if (!same || b.cards || b.slot) bad++;
  console.log(`${same && !b.cards && !b.slot ? "yes" : "NO "} ${k} ${p} ${who}: ${px} pixels differ, tall ${a.h} and ${b.h}, cards ${b.cards}, slot ${b.slot}, moved ${a.cls} and ${b.cls}${b.dialogs.length ? `, windows ${JSON.stringify(b.dialogs)}` : ""}${a.words === b.words ? "" : `\n     words differ at: ${(() => { let i = 0; while (a.words[i] === b.words[i]) i++; return `"${a.words.slice(i - 30, i + 60)}" | "${b.words.slice(i - 30, i + 60)}"`; })()}`}`);
});
console.log(bad ? `${bad} NO` : "all yes"); await browser.close();
