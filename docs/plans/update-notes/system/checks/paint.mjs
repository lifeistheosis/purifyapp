// paint.mjs <label> <address> <look,...> : what a screen costs to paint, from the browser's own record: the page opened new and swept once by a finger, at his phone's size.
// slow.mjs slows the page's own thread and not the threads that paint, so a drawing's print is measured here: the processor's time (not the clock's) spent on painting, on opening pictures, and the largest single piece of it.
import { launch, openApp, sleep } from "./lib.mjs"; const [label, to = "/", looks = "default"] = process.argv.slice(2); const b = await launch();
const KINDS = { paint: ["RasterTask"], open: ["ImageDecodeTask", "Decode Image", "Decode LazyPixelRef"], list: ["Paint", "PrePaint", "Layerize", "UpdateLayerTree", "Commit"] };
for (const look of looks.split(",")) { const rows = [];
  for (let run = 0; run < 3; run++) { const a = await openApp(b, to, { look, wait: 300 }); const ev = []; a.cdp.on("Tracing.dataCollected", (e) => ev.push(...e.value));
    await a.cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["cc", "devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-cc.debug"] } });
    await a.page.reload({ waitUntil: "load" }); await sleep(2200); for (const d of [-900, 900]) await a.cdp.send("Input.synthesizeScrollGesture", { x: 217, y: 620, yDistance: d, speed: 1400, gestureSourceType: "touch" });
    const end = new Promise((r) => a.cdp.once("Tracing.tracingComplete", r)); await a.cdp.send("Tracing.end"); await end; await a.ctx.close();
    const sum = (names) => { const e = ev.filter((x) => x.ph === "X" && names.includes(x.name)); return [e.reduce((s, x) => s + (x.tdur ?? x.dur ?? 0), 0) / 1000, Math.max(0, ...e.map((x) => (x.tdur ?? x.dur ?? 0) / 1000)), e.length]; }; rows.push({ paint: sum(KINDS.paint), open: sum(KINDS.open), list: sum(KINDS.list) });
  }
  rows.sort((x, y) => x.paint[0] - y.paint[0]); const m = rows[1]; console.log(`${label.padEnd(7)} ${to.padEnd(12)} ${look.padEnd(12)} painting ${m.paint[0].toFixed(0).padStart(4)} ms in ${String(m.paint[2]).padStart(3)} pieces, the largest ${m.paint[1].toFixed(0).padStart(3)} | opening pictures ${m.open[0].toFixed(0).padStart(4)} | the page's own thread ${m.list[0].toFixed(0).padStart(4)}   (three runs: ${rows.map((r) => r.paint[0].toFixed(0)).join(", ")})`);
}
await b.close();
