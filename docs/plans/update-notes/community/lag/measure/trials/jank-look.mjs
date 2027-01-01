// What Chrome's own report of a scroll says, whole, for three frames; and which kinds of it there are.
import { launch, open, go } from "../open.mjs";
const b = await launch(); const { page, cdp, ctx } = await open(b, { reader: "catherine", reduce: false }); await go(page, "/community/"); await page.waitForFunction(() => document.querySelectorAll("article").length > 40); await page.waitForTimeout(2500); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
const ev = []; cdp.on("Tracing.dataCollected", (e) => ev.push(...e.value)); await cdp.send("Tracing.start", { categories: "cc,benchmark,input,input.scrolling,viz", transferMode: "ReportEvents" });
const touch = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [p] : [] }); for (let i = 0; i < 2; i++) { await touch("touchStart", { x: 217, y: 760 }); const t0 = performance.now(); for (let k = 1; k <= 30; k++) { touch("touchMove", { x: 217, y: 760 - k * 16 }); await new Promise((r) => setTimeout(r, Math.max(0, t0 + k * 16.67 - performance.now()))); } await touch("touchEnd"); await page.waitForTimeout(260); }
const over = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await over;
const names = {}; for (const e of ev) if (/scroll|jank|EventLatency/i.test(e.name)) names[`${e.name} ${e.ph} ${e.cat}`] = (names[`${e.name} ${e.ph} ${e.cat}`] ?? 0) + 1; console.log(JSON.stringify(names, null, 0).slice(0, 1800));
const j = ev.filter((e) => e.name === "ScrollJankV4" && e.args?.scroll_jank_v4); console.log(j.length); for (const e of [j[3], j[10], j.find((x) => x.args.scroll_jank_v4.is_janky)]) console.log(e.ph, e.ts, e.dur, JSON.stringify(e.args).slice(0, 1500));
await ctx.close(); await b.close();
