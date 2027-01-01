// What stands the page's thread still as the rope's page opens: the longest pieces, and what is in them.
import { openApp, launch, go } from "/home/user/purifyapp/docs/plans/v2.1/gate-final/checks/app.mjs"; const b = await launch(); const { page } = await openApp(b, {});
await go(page, "/prayers/"); await page.waitForTimeout(2500); const c = await page.context().newCDPSession(page); await c.send("Emulation.setCPUThrottlingRate", { rate: 6 });
const ev = []; c.on("Tracing.dataCollected", (d) => ev.push(...d.value)); await c.send("Tracing.start", { transferMode: "ReportEvents", categories: "devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-v8.cpu_profiler,toplevel,cc,blink,gpu" });
await go(page, "/prayers/prayer-rope/"); await page.waitForTimeout(6000); const done = new Promise((r) => c.once("Tracing.tracingComplete", r)); await c.send("Tracing.end"); await done;
const main = ev.find((e) => e.name === "thread_name" && e.args?.name === "CrRendererMain" && ev.some((x) => x.tid === e.tid && x.pid === e.pid && x.name === "FunctionCall")); const on = ev.filter((e) => e.ph === "X" && e.tid === main.tid && e.pid === main.pid);
const tasks = on.filter((e) => /RunTask|ThreadControllerImpl::RunTask/.test(e.name)).sort((a, z) => z.dur - a.dur).slice(0, 4);
for (const t of tasks) { console.log(`\n${Math.round(t.dur / 1000)} ms`); const inside = on.filter((e) => e !== t && e.ts >= t.ts && e.ts + e.dur <= t.ts + t.dur && e.dur > 12000).sort((a, z) => a.ts - z.ts || z.dur - a.dur).slice(0, 26); for (const e of inside) console.log("  ", Math.round((e.ts - t.ts) / 1000), Math.round(e.dur / 1000), e.name, JSON.stringify(e.args?.data ?? e.args ?? {}).slice(0, 110)); }
await b.close();
