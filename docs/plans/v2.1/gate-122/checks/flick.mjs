// flick.mjs <name>... : a flick on the sheet's handle at the machine's speed and four times slower: does it leave, and how late were the moves heard
// (the hook reads the clock as it hears a move, not when the finger made it). SLOWS=1,4  PX=60  MS=80
import { launch, his, sleep, SHEET, sheetNow } from "./lib.mjs"; import { OPEN } from "./open.mjs"; const tag = process.env.TAG ?? "new"; const b = await launch(); const PX = +(process.env.PX ?? 60), MS = +(process.env.MS ?? 80); const slows = (process.env.SLOWS ?? "1,4").split(",").map(Number); const settle = +(process.env.SETTLE ?? 900);
for (const name of process.argv.slice(2)) {
  const o = OPEN[name]; const a = await his(b, o.page, { ...o.how, wait: 2200 }); const { page, t } = a;
  try {
    await o.open(a); await sleep(400);
    await page.evaluate((src) => { window.__panel = new Function(`return (${src})`)(); window.__heard = []; for (const n of ["pointerdown", "pointermove", "pointerup"]) window.addEventListener(n, (e) => { window.__heard.push([n[7], +e.timeStamp.toFixed(1), +performance.now().toFixed(1), Math.round(e.clientY)]); }, { capture: true, passive: true }); }, SHEET.panel);
    const line = [];
    for (const slow of slows) for (const roll of [0, 4, 8]) {
      if (!(await sheetNow(page))) { await o.open(a); } await sleep(settle); await a.slow(slow); await sleep(200);
      const top = await page.evaluate(() => { window.__heard = []; return window.__panel().getBoundingClientRect().top; }); await t.draw(217, top + 13, 217, top + 13 + PX, MS, roll); await sleep(900); await a.slow(1); await sleep(200);
      const g = await sheetNow(page); const h = await page.evaluate(() => window.__heard); const d = h.find((q) => q[0] === "d"), last = h.filter((q) => q[0] === "m").reduce((x, q) => (q[3] > (x?.[3] ?? -1) ? q : x), null); const vMade = last && d ? (last[3] - d[3]) / (last[1] - d[1]) : 0, vHeard = last && d ? (last[3] - d[3]) / (last[2] - d[2]) : 0;
      line.push(`${slow}x roll ${roll}: ${g ? "STAYS" : "leaves"} (made at ${vMade.toFixed(2)}, heard at ${vHeard.toFixed(2)} px/ms, ${h.filter((q) => q[0] === "m").length} moves, the touch heard ${d ? (d[2] - d[1]).toFixed(0) : "?"} ms late)`);
    }
    console.log(`${line.some((l) => /STAYS/.test(l)) ? "NO " : "ok "} ${tag} ${name}: a flick of ${PX} in ${MS}\n     ${line.join("\n     ")}`);
  } catch (e) { console.log("NO ", tag, name, "the walk itself", String(e).replace(/\s+/g, " ").slice(0, 200)); }
  await a.ctx.close();
}
await b.close();
