/* The kit's own check on what opens, at any width: node docs/plans/underseers/checks/kit.mjs 1650 880 theology february overseer week */
import * as L from "./lab.mjs";
const { checkMock, PALETTES } = await import("../../../../scripts/mock-check.mjs"); const [,, W, H, ...keys] = process.argv, w = +W, h = +H, touch = w < 600; let bad = 0;
const s = await L.serve({ "/": L.page("panel") }), b = await L.launch();
await Promise.all(keys.map(async (k) => { const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: "dark", timezoneId: "America/New_York", hasTouch: touch, isMobile: touch, reducedMotion: "reduce" }), p = await c.newPage(); await p.goto(s.url + "/"); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
  await p.evaluate((k) => document.querySelector(k === "week" || k === "live" ? `.corner.${k}` : `.node[data-key="${k}"]`).click(), k); await p.waitForTimeout(500); const r = await checkMock(p, "#sheet", { palettes: PALETTES }); const f = [...new Set((r.failures || []).map((x) => `${x.check} | ${x.what} | ${x.detail}`))], un = [...new Set(r.unmeasured || [])]; const side = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const good = !f.length && side <= 0; if (!good) bad++; console.log(`${good ? "ok  " : "NO  "} ${k} at ${w}${side > 0 ? " wider by " + side : ""}${f.length ? "\n     " + f.slice(0, 8).join("\n     ") : ""}${un.length ? ` (${un.length} on pictures, by eye)` : ""}`); await c.close(); }));
await b.close(); s.close(); process.exit(bad ? 1 : 0);
