// Why does a scroll of this page run on the page's own thread? Every listener a touch has to wait for, in the whole page, and the browser's own reason at the scroll's begin.
import { launch, open, go } from "../open.mjs";
const WHERE = (process.argv[2] ?? "/community/").split(","); const b = await launch();
for (const where of WHERE) {
  const a = await open(b, { reader: "catherine", reduce: false }); const { page, cdp } = a; await go(page, where); await page.waitForTimeout(where.startsWith("/community") ? 5000 : 3500);
  const { result } = await cdp.send("Runtime.evaluate", { expression: "window" }); const { result: doc } = await cdp.send("Runtime.evaluate", { expression: "document" });
  const list = []; for (const [n, r] of [["window", result], ["document and under", doc]]) { const { listeners } = await cdp.send("DOMDebugger.getEventListeners", { objectId: r.objectId, depth: -1, pierce: true }); for (const l of listeners) if (/^(touchstart|touchmove|wheel|mousewheel|pointerdown)$/.test(l.type) && !l.passive && !/pointer/.test(l.type)) list.push({ n, type: l.type, capture: l.useCapture, node: l.backendNodeId, script: l.scriptId, line: l.lineNumber, col: l.columnNumber }); }
  for (const l of list) { if (l.node) { const d = await cdp.send("DOM.resolveNode", { backendNodeId: l.node }).catch(() => null); if (d) l.what = (await cdp.send("Runtime.callFunctionOn", { objectId: d.object.objectId, functionDeclaration: "function(){const r=this.getBoundingClientRect?.();return (this.outerHTML??this.nodeName).slice(0,140)+(r?` at ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`:'')}", returnByValue: true })).result.value; } }
  console.log(`== ${where}: waited for: ${list.length ? "" : "none"}`); for (const l of list) console.log("  ", JSON.stringify(l));
  const events = []; cdp.on("Tracing.dataCollected", (e) => events.push(...e.value)); await cdp.send("Tracing.start", { categories: "cc,benchmark,input,latencyInfo,blink,blink.user_timing,disabled-by-default-cc.debug.scheduler", transferMode: "ReportEvents" });
  const touch = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [p] : [] }); await touch("touchStart", { x: 217, y: 760 }); for (let k = 1; k <= 24; k++) { touch("touchMove", { x: 217, y: 760 - k * 16 }); await new Promise((r) => setTimeout(r, 16)); } await touch("touchEnd"); await page.waitForTimeout(500);
  const over = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await over;
  const states = {}; for (const e of events) if (e.name === "PipelineReporter" && e.ph === "b") { const r = e.args?.frame_reporter ?? {}; states[r.scroll_state] = (states[r.scroll_state] ?? 0) + 1; }
  console.log("   frames by who scrolls:", JSON.stringify(states)); const seen = new Set(); for (const e of events) { const s = JSON.stringify(e.args ?? {}); if (/reason/i.test(s + e.name) && /scroll|main_thread/i.test(e.name + s)) { const k = `${e.name} ${s.slice(0, 220)}`; if (!seen.has(k)) { seen.add(k); if (seen.size < 12) console.log("   ", k); } } }
  console.log("    moved", await page.evaluate(() => Math.round(scrollY))); await a.ctx.close();
}
await b.close();
