// Which world does Playwright's listener live in? The same scroll, with and without one locator asked before it; and with the listener taken away in the tool's own world too.
import { launch, open, go } from "../open.mjs";
const b = await launch(); const strip = `(() => { const add = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (kind, fn, how) { if (/^touch/.test(kind) && String(fn).includes("_hitTargetInterceptor")) return; return add.call(this, kind, fn, how); }; })()`;
for (const [name, locator, both] of [["no locator", false, false], ["one locator", true, false], ["one locator, and both worlds", true, true]]) {
  const a = await open(b, { reader: "catherine", reduce: false }); const { page, cdp } = a; const seen = [];
  if (both) { cdp.on("Runtime.executionContextCreated", ({ context: c }) => { if (/playwright/.test(c.name)) { seen.push(c.name.slice(0, 30)); cdp.send("Runtime.evaluate", { contextId: c.id, expression: strip }).catch(() => {}); } }); await cdp.send("Runtime.enable"); }
  await go(page, "/community/"); if (locator) await page.locator("article").nth(40).waitFor({ state: "attached" }); await page.waitForTimeout(4000);
  const events = []; cdp.on("Tracing.dataCollected", (e) => events.push(...e.value)); await cdp.send("Tracing.start", { categories: "cc,benchmark", transferMode: "ReportEvents" });
  const touch = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [p] : [] }); await touch("touchStart", { x: 217, y: 760 }); for (let k = 1; k <= 24; k++) { touch("touchMove", { x: 217, y: 760 - k * 16 }); await new Promise((r) => setTimeout(r, 16)); } await touch("touchEnd"); await page.waitForTimeout(500);
  const over = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await over; const states = {}; for (const e of events) if (e.name === "PipelineReporter" && e.ph === "b") { const k = e.args?.frame_reporter?.scroll_state; states[k] = (states[k] ?? 0) + 1; }
  console.log(name.padEnd(30), JSON.stringify(states), seen.length ? `worlds mended ${seen.length}` : ""); await a.ctx.close();
}
await b.close();
