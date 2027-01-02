const res = {}; if (S.a) await S.a.ctx.close(); S.a = null;
for (const [n, o] of [["360", { w: 360, h: 640 }], ["390", { w: 390, h: 844 }], ["412", { w: 412, h: 915 }], ["434-light", { look: "parchment" }], ["434-ar", { lang: "ar" }], ["tablet", { w: 820, h: 1180 }], ["none", { reader: null }]]) {
  const a = await L.open(b, "/prayers/personal/", { reader: "plus", wait: 2600, scale: 1, ...o });
  res[n] = await a.page.evaluate(() => { const t = [...document.querySelectorAll("[role=tab]")][1]; if (!t) return "no tabs: " + document.querySelector("main")?.innerText.slice(0, 120); const r = t.getBoundingClientRect(); let dead = 0; for (let y = 1; y < r.height; y++) { const p = document.elementFromPoint(r.left + r.width / 2, r.top + y); if (!t.contains(p)) dead++; } return `${t.innerText.trim()} @${Math.round(r.top)}-${Math.round(r.bottom)}: ${dead} of ${Math.round(r.height)} px dead`; }); await a.ctx.close(); }
return res;
