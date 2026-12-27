/* eslint-disable -- a walk kept as it ran */
// The free week on both trees, side by side: what Today says of Plus, Keep Plus, the gift's box, the first week's card.
//   DAY=2026-12-31T15:00:00Z node freeweek.mjs
import fs from "node:fs";
process.env.TREE = "/home/user/check/r3d";
const { launch, open, settle } = await import("/home/user/house/walk/lib.mjs");
const DAY = process.env.DAY, OUT = "/home/user/check/mine/out";
const local = new Date(Date.parse(DAY) - 5 * 3600e3).toISOString().slice(0, 10), before = new Date(Date.parse(local) - 864e5).toISOString().slice(0, 10);
const WEEK = { "purify:onboarded.day": before, "purify:firststeps.eligible": "1", "purify:background": "catholic", "purify:intent": "gospels", "purify:keep": "done", "purify:week": JSON.stringify({ at: 1, day: before, passed: 0, plan: ["morningPrayers", "readings", "gospelJohn", "creed", "psalter", "parish", "firstLiturgy"] }) };
const WHO = {
  guest: { reader: null },
  freeweek: { reader: "freeweek", store: { "purify:premiumTier": "plus" } },
  paying: { reader: "plus", store: { "purify:premiumTier": "plus" } },
  gift: { reader: "mallory" },
  firstweek: { reader: "newday", store: WEEK },
  firstweekPlus: { reader: "freeweek", store: { ...WEEK, "purify:premiumTier": "plus" } },
};
export const lines = () => {
  const out = []; const W = innerWidth, H = innerHeight;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const by = new Map();
  while (w.nextNode()) {
    const n = w.currentNode, t = n.textContent.replace(/\s+/g, " ").trim(); if (!t) continue;
    const e = n.parentElement; if (!e || e.closest("script,style,noscript,template")) continue;
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    let block = e; while (block.parentElement && getComputedStyle(block).display.startsWith("inline")) block = block.parentElement;
    const k = by.get(block); if (k) { k.t += " " + t; k.y = Math.min(k.y, b.top + scrollY); } else { const o = { t, y: b.top + scrollY, dlg: !!e.closest("[role=dialog],dialog"), fixed: !!(() => { let p = e; while (p) { if (getComputedStyle(p).position === "fixed") return 1; p = p.parentElement; } return 0; })(), where: e.closest("footer") ? "foot" : e.closest("nav,header") ? "bar" : e.closest("main") ? "main" : "else" }; by.set(block, o); out.push(o); }
  }
  return out.map((o) => ({ ...o, y: Math.round(o.y) }));
};
const browser = await launch();
const jobs = [];
for (const who of Object.keys(WHO)) for (const kind of ["p390", "d1440"]) for (const site of ["today", "round"]) jobs.push({ who, kind, site });
const res = {};
let left = jobs.slice();
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let j = left.shift(); j; j = left.shift()) {
    const id = `${j.who}.${j.kind}.${j.site}`;
    try {
      const o = await open(browser, { site: j.site, kind: j.kind, path: "/prayers/today", ...WHO[j.who], day: DAY, wait: 900, store: { "purify:secondchance.done": "1", ...(WHO[j.who].store ?? {}) } });
      const early = await o.page.evaluate(lines);
      const week0 = await o.page.evaluate(() => { const c = document.querySelector("[data-week-on-today]"); const r = c?.getBoundingClientRect(); return c ? { top: Math.round(r.top + scrollY), h: Math.round(r.height), t: c.innerText.replace(/\n+/g, " | ").slice(0, 300) } : null; });
      await o.page.waitForTimeout(4600);
      const dlg = await o.page.evaluate(() => [...document.querySelectorAll("[role=dialog],dialog[open]")].filter((d) => d.checkVisibility()).map((d) => { const r = d.getBoundingClientRect(); return { r: [r.x, r.y, r.width, r.height].map(Math.round), t: d.innerText.replace(/\n+/g, " | ").slice(0, 600), b: [...d.querySelectorAll("a[href],button")].filter((x) => x.checkVisibility()).map((x) => { const q = x.getBoundingClientRect(); return `${(x.innerText || x.getAttribute("aria-label") || "").replace(/\n+/g, " ").slice(0, 50)}${x.getAttribute("href") ? " > " + x.getAttribute("href") : ""} [${[q.x, q.y, q.width, q.height].map(Math.round)}]`; }) }; }));
      const late = await o.page.evaluate(lines);
      const week = await o.page.evaluate(() => { const c = document.querySelector("[data-week-on-today]"); const r = c?.getBoundingClientRect(); return c ? { top: Math.round(r.top + scrollY), h: Math.round(r.height), t: c.innerText.replace(/\n+/g, " | ").slice(0, 300) } : null; });
      await o.page.screenshot({ path: `${OUT}/fw-${local}-${id}.png` });
      const height = await o.page.evaluate(() => document.documentElement.scrollHeight);
      res[id] = { early, late, dlg, week0, week, said: o.said, bad: o.bad, status: o.status, height };
      await o.ctx.close();
    } catch (e) { res[id] = { failed: String(e).slice(0, 400) }; }
  }
}));
await browser.close();
fs.writeFileSync(`${OUT}/fw-${local}.json`, JSON.stringify(res));
const PLUS = /plus|gift|keep|free|trial|\$ ?\d|week|christmas|subscri/i;
for (const who of Object.keys(WHO)) for (const kind of ["p390", "d1440"]) {
  const a = res[`${who}.${kind}.today`], b = res[`${who}.${kind}.round`];
  if (a.failed || b.failed) { console.log(`${local} ${who} ${kind}: FAILED ${a.failed ?? ""} ${b.failed ?? ""}`); continue; }
  const said = (x) => x.late.filter((l) => PLUS.test(l.t) && !l.dlg).map((l) => `${l.where}@${l.y} ${l.t.slice(0, 90)}`);
  const strip = (x) => x.map((s) => s.replace(/@-?\d+/, ""));
  const sa = said(a), sb = said(b);
  const lost = sa.filter((s) => !strip(sb).includes(strip([s])[0])), won = sb.filter((s) => !strip(sa).includes(strip([s])[0]));
  const da = JSON.stringify(a.dlg), db = JSON.stringify(b.dlg);
  console.log(`${local} ${who} ${kind}: Plus lines ${sa.length} > ${sb.length}${lost.length ? "\n   LOST " + lost.join(" || ") : ""}${won.length ? "\n   NEW " + won.join(" || ") : ""}\n   window: ${a.dlg.length} > ${b.dlg.length} ${da === db ? "the same" : "DIFFERS"} ${b.dlg.map((d) => `"${d.t.slice(0, 160)}" ${d.r}`).join(" / ")}${da !== db ? "\n     before: " + a.dlg.map((d) => `"${d.t.slice(0, 160)}" ${d.r}`).join(" / ") : ""}\n   week: ${a.week ? `${a.week.top}+${a.week.h}` : "none"} > ${b.week ? `${b.week.top}+${b.week.h}` : "none"} ${a.week?.t === b.week?.t ? "same words" : "WORDS DIFFER"} ${b.week ? b.week.t.slice(0, 120) : ""}\n   said: ${[...new Set(b.said)].filter((x) => !/interest-cohort|preload|404/.test(x)).join(" ; ").slice(0, 300) || "-"} | bad: ${b.bad.slice(0, 3).join(" ; ") || "-"} (before: ${[...new Set(a.said)].length}, ${a.bad.length})`);
}
