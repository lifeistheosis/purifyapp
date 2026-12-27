// trace.mjs <port> [css]: what the page's thread does on the first way down, by kind and by place on the page
import { createRequire } from "node:module";
const { chromium } = createRequire(`${process.env.ROOT}/package.json`)("playwright");
const [port, css, stay="2500"] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const c = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); });
const p = await c.newPage(); const s = await c.newCDPSession(p);
await p.goto(`http://localhost:${port}/`, { waitUntil: "load" }); if (css) await p.addStyleTag({ content: css }); await p.waitForTimeout(+stay);
await s.send("Emulation.setCPUThrottlingRate", { rate: 4 });
const ev = []; s.on("Tracing.dataCollected", (d) => ev.push(...d.value));
await s.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "v8.execute"] } });
const reach = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const fr = p.evaluate((ms) => new Promise((d) => { const g = []; let l = performance.now(), a = l; const f = (t) => { g.push([Math.round(scrollY / 500) * 500, t - l]); l = t; t - a < ms ? requestAnimationFrame(f) : d(g); }; requestAnimationFrame(f); }), reach / 1.5);
await s.send("Input.synthesizeScrollGesture", { x: 720, y: 450, yDistance: -reach, speed: 1500, gestureSourceType: "mouse", preventFling: true });
const g = await fr; const at = {}; for (const [y, d] of g) (at[y] ??= []).push(d);
console.log(Object.entries(at).map(([y, d]) => `${y}:${(1000 / (d.reduce((a, b) => a + b) / d.length)).toFixed(0)}`).join(" "));
const end = new Promise((r) => s.once("Tracing.tracingComplete", r)); await s.send("Tracing.end"); await end;
const ul = ev.filter((e) => e.name === "UpdateLayoutTree" && e.ph === "X"); const n = ul.map((e) => [e.args.elementCount, Math.round(e.dur / 1000)]); console.log("styles", ul.length, "elements", n.reduce((a, b) => a + (b[0] ?? 0), 0), "largest", JSON.stringify(n.sort((a, b) => b[1] - a[1]).slice(0, 14)));
const main = ev.find((e) => e.name === "thread_name" && e.args.name === "CrRendererMain" && ev.some((x) => x.pid === e.pid && x.name === "Layout")) ?? ev.find((e) => e.name === "UpdateLayoutTree");
const sum = {}, big = {}; for (const e of ev) if (e.ph === "X" && e.pid === main.pid && e.dur) { const k = (e.tid === main.tid ? "" : "~") + e.name; (sum[k] ??= [0, 0])[0] += e.dur / 1000; sum[k][1]++; if (e.name === "FunctionCall") { const n = `${e.args.data?.functionName} ${e.args.data?.url?.split("/").pop()}:${e.args.data?.columnNumber}`; big[n] = (big[n] ?? 0) + e.dur / 1000; } }
console.log(Object.entries(sum).sort((a, b) => b[1][0] - a[1][0]).slice(0, 22).map(([k, v]) => `${k} ${v[0].toFixed(0)}ms/${v[1]}`).join("; "));
console.log(Object.entries(big).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v.toFixed(0)}ms`).join("; "));
await b.close();
