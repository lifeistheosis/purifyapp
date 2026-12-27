// Today's first paint: what the script wrote, what React wrote over it, whether they are the same nodes and words, and what was said.
//   node first.mjs <jobs.json> [site]
import fs from "node:fs";
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const OUT = "/home/user/check/mine/out";
const jobs = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const browser = await launch();
const spy = () => {
  window.__bad = []; document.addEventListener("securitypolicyviolation", (e) => window.__bad.push(`${e.effectiveDirective} ${e.blockedURI} ${e.sourceFile ?? ""}:${e.lineNumber} ${e.disposition}`));
  window.__say = []; window.__first = null; window.__fp = null;
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "first-paint") window.__fp = e.startTime; }).observe({ type: "paint", buffered: true }); } catch {}
  const now = () => new Event("x").timeStamp; /* the real clock: the walk replaces performance.now */
  const name = (n) => { const e = n.nodeType === 1 ? n : n.parentElement; return e?.closest?.("[data-f]")?.dataset.f ?? e?.className ?? e?.nodeName; };
  new MutationObserver((list) => {
    const r = document.getElementById("today-first"); if (!r) return; if (!window.__first) { window.__first = r; window.__nodes = [...r.querySelectorAll("[data-f]")]; }
    for (const m of list) {
      if (!r.contains(m.target)) continue;
      if (m.type === "characterData") { if (m.oldValue !== m.target.data) window.__say.push([Math.round(now()), name(m.target), `"${m.oldValue}" > "${m.target.data}"`]); }
      else if (m.type === "attributes") { const v = m.target.getAttribute(m.attributeName); if (m.oldValue !== v && !["style", "class"].includes(m.attributeName)) window.__say.push([Math.round(now()), name(m.target), `${m.attributeName}: ${m.oldValue} > ${v}`]); }
      else { const a = [...m.addedNodes].map((n) => n.textContent.slice(0, 40)).join("|"), b = [...m.removedNodes].map((n) => n.textContent.slice(0, 40)).join("|"); if (a !== b) window.__say.push([Math.round(now()), name(m.target), `nodes "${b}" > "${a}"`]); }
    }
  }).observe(document, { subtree: true, childList: true, characterData: true, characterDataOldValue: true, attributes: true, attributeOldValue: true });
};
export const look = () => {
  const r = document.getElementById("today-first"); if (!r) return null;
  const seen = (e) => { const h = e.closest("[hidden]"); return !h || !r.contains(h); };
  const g = (k) => { const e = r.querySelector(`[data-f="${k}"]`); return e && seen(e) ? e.textContent.trim() : null; };
  const img = r.querySelector("[data-f=picture]");
  return { date: g("date"), old: g("old"), fast: g("fast"), pascha: g("pascha"), nameday: g("nameday"), feast: g("feast"), greet: g("greet"), who: g("who"), begin: r.querySelector("[data-f=begin]").getAttribute("href"), prayer: g("prayer"), minutes: g("minutes"), prayed: g("prayed"), pic: img.getAttribute("src"), wide: r.querySelector("[data-f=wide]").getAttribute("srcset"), part: r.dataset.part ?? null, held: r.querySelector("[data-f=day]").dataset.held !== undefined, rows: [...r.querySelectorAll("[data-f=day] a")].filter(seen).map((a) => a.textContent.replace(/\s+/g, " ").trim()), wideBy: document.documentElement.scrollWidth - innerWidth };
};
let bad = 0;
async function one(j) {
  const at = j.at, common = { site: process.argv[3] ?? "round", kind: j.kind ?? "p390", path: "/prayers/today", reader: j.reader ?? null, lang: j.lang ?? "en", palette: j.palette ?? null, reduce: !!j.reduce, store: { "purify:secondchance.done": "1", ...(j.store ?? {}) } };
  const over = { timezoneId: j.tz ?? "America/New_York", ...(j.nojs ? { javaScriptEnabled: false } : {}) };
  const wire = (extra) => async (ctx, page) => {
    await ctx.addInitScript(spy);
    if (j.cookies) await ctx.addCookies(j.cookies.map((c) => ({ url: "http://localhost:3100", ...c })));
    if (j.nostore) await ctx.addInitScript(() => { for (const k of ["localStorage", "sessionStorage"]) Object.defineProperty(window, k, { get() { throw new DOMException("no", "SecurityError"); } }); });
    if (j.enforce) await ctx.route("**/prayers/today", async (r) => { const a = await r.fetch(); const h = a.headers(); h["content-security-policy"] = h["content-security-policy-report-only"]; delete h["content-security-policy-report-only"]; await r.fulfill({ response: a, headers: h }); });
    if (extra) await extra(ctx, page);
  };
  const out = { name: j.name };
  // As the script leaves it: none of the app's own code runs.
  if (!j.nojs) {
    const o = await open(browser, { ...common, over, day: at, wait: 250, route: wire(async (ctx) => ctx.route(/\/_next\/static\/.*\.js/, (r) => r.abort())) });
    out.asleep = await o.page.evaluate(look); out.sleepSaid = o.said.filter((s) => /Content Security|script/i.test(s) && !/ERR_FAILED/.test(s)); await o.page.screenshot({ path: `${OUT}/first-${j.name}-asleep.png` }); await o.ctx.close();
  }
  const o = await open(browser, { ...common, over, day: at, wait: j.wait ?? 1600, route: wire(j.turn ? async (ctx, page) => page.addInitScript((to) => { window.__turn = to; }, j.turn) : null) });
  if (j.nojs) { await o.page.screenshot({ path: `${OUT}/first-${j.name}.png`, fullPage: false }); const txt = await o.page.locator("#today-first").innerText().catch((e) => String(e)); console.log(`${j.name}: no script at all: "${txt.replace(/\n+/g, " | ").slice(0, 300)}" ${o.status}`); await o.ctx.close(); return; }
  out.awake = await o.page.evaluate(look);
  Object.assign(out, await o.page.evaluate(() => ({ same: window.__first === document.getElementById("today-first") && window.__nodes.every((n) => n.isConnected), fp: window.__fp, late: window.__say.filter((s) => window.__fp !== null && s[0] > window.__fp), csp: [...new Set(window.__bad)], cls: +window.__clsTotal.toFixed(4), moved: window.__cls.filter((x) => x.v > 0.001) })));
  await o.page.screenshot({ path: `${OUT}/first-${j.name}.png` });
  const said = [...new Set(o.said)].filter((x) => !/interest-cohort|preload|Failed to load resource: the server responded with a status of 40[14]/.test(x));
  const diff = Object.keys(out.awake).filter((k) => JSON.stringify(out.awake[k]) !== JSON.stringify(out.asleep?.[k]));
  const late = out.late.filter((s) => !(s[2].startsWith("nodes") && ["day", "tf-day"].includes(s[1])) && !/data-coming/.test(s[2]));
  if (diff.length || !out.same || said.length || out.cls > 0.001) bad++;
  console.log(`${j.name}: ${diff.length ? "DIFFERS " + diff.map((k) => `${k}: ${JSON.stringify(out.asleep?.[k])} > ${JSON.stringify(out.awake[k])}`).join(" ; ") : "script and React the same"}; ${out.same ? "same nodes" : "OTHER NODES"}; moved ${out.cls}${out.moved.length ? " " + JSON.stringify(out.moved).slice(0, 300) : ""}; after the first paint: ${late.length ? late.map((s) => s.slice(1).join(" ")).join(" ; ").slice(0, 500) : "nothing written that differs"}; script-src said: ${out.csp.filter((x) => /script/.test(x)).join(" ; ") || "nothing"}${said.length ? "\n   SAID " + said.join("\n   ") : ""}${out.sleepSaid.length ? "\n   ASLEEP SAID " + [...new Set(out.sleepSaid)].join(" ; ").slice(0, 300) : ""}\n   ${JSON.stringify(out.awake)}`);
  await o.ctx.close();
}
const left = jobs.slice();
await Promise.all(Array.from({ length: 4 }, async () => { for (let j = left.shift(); j; j = left.shift()) await one(j).catch((e) => { bad++; console.log(`${j.name}: FAILED ${String(e).slice(0, 300)}`); }); }));
await browser.close();
console.log(jobs.length, "walked,", bad, "to look at");
