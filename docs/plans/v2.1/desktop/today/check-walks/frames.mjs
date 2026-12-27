// What stands on the screen in every frame while Today opens, with the browser's own clock moved (nothing else replaced).
//   node frames.mjs            both trees, guest and reader, phone and computer, slow phone
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const DAY = process.env.DAY ?? "2027-01-01T13:30:00Z";
const browser = await launch();
const init = ({ day, turn }) => {
  const D = Date, off0 = +new D(day) - D.now(); let off = off0;
  class S extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }
  window.Date = S; window.__turn = (ms) => { off += ms; };
  window.__f = []; window.__sh = []; window.__lcp = null; window.__p = {};
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__p[e.name] = Math.round(e.startTime); }).observe({ type: "paint", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = { at: Math.round(e.startTime), what: (e.element?.dataset?.f ?? e.element?.className ?? e.element?.tagName ?? "?") + " " + (e.url ? e.url.split("/").pop() : (e.element?.textContent ?? "").slice(0, 30)), size: e.size }; }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__sh.push([Math.round(e.startTime), +e.value.toFixed(4), e.sources.map((s) => `${s.node?.nodeType === 1 ? s.node.tagName + "." + String(s.node.className).slice(0, 30) : s.node?.parentElement?.className ?? "?"} ${Math.round(s.previousRect.top)}>${Math.round(s.currentRect.top)}`).slice(0, 3)]); }).observe({ type: "layout-shift", buffered: true });
  let last = "";
  const tick = () => {
    const r = document.getElementById("today-first"), m = document.querySelector("main");
    let s;
    if (r) { const on = r.getClientRects().length > 0; const g = (k) => { const e = r.querySelector(`[data-f="${k}"]`); return e && !e.closest("[hidden]") ? e.textContent.trim() : ""; }; const img = r.querySelector("[data-f=picture]"); s = on ? `date="${g("date")}" fast="${g("fast")}" title="${g("feast") || g("greet")}" prayer="${g("prayer")}" row=${r.querySelector("[data-f=day]").dataset.held === undefined ? [...r.querySelectorAll("[data-f=day] a")].filter((a) => !a.closest("[hidden]")).length : "held"} pic=${img.getAttribute("src") ?? "none"}${img.dataset.coming !== undefined ? " coming" : ""}` : "in the page, not shown"; }
    else s = m && m.getClientRects().length ? `main: ${(m.innerText || "").replace(/\s+/g, " ").slice(0, 110)}` : "nothing yet";
    if (s !== last) { window.__f.push([Math.round(new Event("x").timeStamp), s]); last = s; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  if (turn) new MutationObserver((_, o) => { const e = document.querySelector('[data-f="greet"]'), h = document.querySelector('[data-f="feast"]'); if (e?.textContent || h?.textContent) { off += turn; o.disconnect(); window.__turned = true; } }).observe(document, { subtree: true, childList: true, characterData: true });
};
export async function frames({ site, kind = "p390", reader = null, slow = false, day = DAY, turn = 0, store = {}, wait = 2500, cookies = null, tz = "America/New_York", hook = null }) {
  const o = await open(browser, { site, kind, path: "/prayers/today", reader, store: { "purify:secondchance.done": "1", ...store }, over: { timezoneId: tz }, wait: slow ? 6000 : wait, route: async (ctx, page) => { await ctx.addInitScript(init, { day, turn }); if (cookies) { await ctx.clearCookies(); await ctx.addCookies(cookies); } if (slow) { const c = await ctx.newCDPSession(page); await c.send("Network.enable"); await c.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 7.5e5 / 8 }); await c.send("Emulation.setCPUThrottlingRate", { rate: 4 }); } if (hook) await hook(ctx, page); } });
  const r = await o.page.evaluate(() => ({ f: window.__f, sh: window.__sh, lcp: window.__lcp, p: window.__p, turned: window.__turned }));
  return { ...r, o };
}
if (process.argv[1].endsWith("frames.mjs")) {
  const all = [];
  const jobs = []; for (const site of ["today", "round"]) for (const [reader, kind] of [[null, "p390"], ["catherine", "p390"], ["catherine", "d1440"]]) jobs.push({ site, reader, kind, slow: true });
  for (let i = 0; i < jobs.length; i += 2) await Promise.all(jobs.slice(i, i + 2).map(async (j) => { const r = await frames(j); await r.o.ctx.close(); all.push([`${j.reader ?? "guest"} ${j.kind} ${j.site === "today" ? "round 2" : "round 3"}`, r]); }));
  for (const [n, r] of all.sort((a, b) => a[0].localeCompare(b[0]))) { console.log(`== ${n}: first paint ${r.p["first-paint"]}, first words ${r.p["first-contentful-paint"]}, largest ${JSON.stringify(r.lcp)}, moved ${r.sh.reduce((a, s) => a + s[1], 0).toFixed(4)} ${JSON.stringify(r.sh.filter((s) => s[1] > 0.002)).slice(0, 400)}`); for (const f of r.f) console.log("   ", f[0], f[1].slice(0, 330)); }
  await browser.close();
}
