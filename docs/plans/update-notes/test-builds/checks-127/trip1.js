// Prayers' three icons under a thumb
const a = S.a; const out = []; const P = (n) => a.shot(`n7/tr-${n}`); await L.go(a.page, "/prayers/"); await L.sleep(1500); await a.page.evaluate(() => scrollTo(0, 0)); await L.sleep(300);
const st = () => a.page.evaluate(() => { const r = document.querySelector(".ph-trip"); const says = [...r.querySelectorAll(".ph-says > div")].filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((e) => e.innerText.replace(/\s*\n\s*/g, " | ")); return { lit: r.dataset.lit, now: r.dataset.now, says, panels: [...r.querySelectorAll("[data-panel]")].map((e) => { const q = e.getBoundingClientRect(); return `${e.dataset.panel} ${Math.round(q.left)},${Math.round(q.top)} ${Math.round(q.width)}x${Math.round(q.height)} z${getComputedStyle(e).zIndex}`; }), url: location.pathname, y: scrollY }; });
out.push(["first", await st(), await a.page.evaluate(() => new Date().toString())]); await P("0");
await a.t.draw(300, 330, 130, 334, 160, 4); await L.sleep(900); out.push(["finger left", await st()]); await P("1");
await a.t.draw(300, 330, 130, 334, 160, 4); await L.sleep(900); out.push(["finger left again", await st()]);
await a.t.draw(130, 330, 300, 334, 160, 4); await L.sleep(900); out.push(["finger right", await st()]);
await a.t.draw(230, 330, 205, 332, 120, 2); await L.sleep(900); out.push(["a small pull, let go slowly", await st()]);
const tapPanel = async (id) => { const m = await a.page.evaluate((id) => { const e = document.querySelector(`[data-panel=${id}]`); const q = e.getBoundingClientRect(); for (const fx of [0.5, 0.15, 0.85]) for (const fy of [0.5]) { const x = q.left + q.width * fx, y = q.top + q.height * fy; if (x > 2 && x < innerWidth - 2 && e.contains(document.elementFromPoint(x, y))) return { x, y }; } return null; }, id); if (!m) return "covered whole"; await S.press(a, m, 60, 1000); return m; };
const s = await st(); const sides = ["morning", "midday", "evening"].filter((x) => x !== s.lit);
for (const id of sides) { const m = await tapPanel(id); out.push([`tap ${id}`, m, await st()]); }
const mid = (await st()).lit; const m = await tapPanel(mid); await L.sleep(900); out.push([`tap the middle one (${mid})`, m, await S.at(a), (await S.words(a.page)).slice(0, 120)]); await P("2"); await a.back(1400); out.push(["back", await st()]); await P("3");
const r = await a.tap("^(Begin|Pray again)$", { wait: 1700 }); out.push(["Begin", r && [Math.round(r.x), Math.round(r.y)], await S.at(a)]); await P("4"); await a.back(1400); out.push(["back", await st()]); out.push(S.err(a));
return out;
