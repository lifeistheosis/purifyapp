// sel.mjs <port>: which style rules the browser spends its time on, the first way down a slowed computer
import { createRequire } from "node:module";
const { chromium } = createRequire(`${process.env.ROOT}/package.json`)("playwright");
const [port, css] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] }); const c = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); });
const p = await c.newPage(), s = await c.newCDPSession(p); await p.goto(`http://localhost:${port}/`, { waitUntil: "load" }); if (css) await p.addStyleTag({ content: css }); await p.waitForTimeout(2500); await s.send("Emulation.setCPUThrottlingRate", { rate: 4 });
const ev = []; s.on("Tracing.dataCollected", (d) => ev.push(...d.value));
await s.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-blink.debug", "disabled-by-default-devtools.timeline.invalidationTracking", "blink", "blink.animations"] } });
const reach = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
await s.send("Input.synthesizeScrollGesture", { x: 720, y: 450, yDistance: -reach, speed: 1500, gestureSourceType: "mouse", preventFling: true });
const end = new Promise((r) => s.once("Tracing.tracingComplete", r)); await s.send("Tracing.end"); await end;
const sum = {}; for (const e of ev) if (e.name === "SelectorStats" || e.args?.selector_stats) for (const t of (e.args.selector_stats ?? e.args.data ?? {}).selector_timings ?? []) { const k = t.selector, a = (sum[k] ??= [0, 0, 0]); a[0] += (t["elapsed (us)"] ?? 0) / 1000; a[1] += t.match_attempts ?? 0; a[2] += t.match_count ?? 0; }
console.log("all rules", Object.values(sum).reduce((a, b) => a + b[0], 0).toFixed(0), "ms"); for (const [k, v] of Object.entries(sum).sort((a, b) => b[1][0] - a[1][0]).slice(0, 14)) console.log(v[0].toFixed(1), v[1], v[2], k.slice(0, 130));
const inv = {}; for (const e of ev) if (e.name === "StyleRecalcInvalidationTracking") { const d = e.args.data, k = `${d.reason} | ${d.nodeName?.slice(0, 60)} | ${d.extraData ?? ""}`; inv[k] = (inv[k] ?? 0) + 1; }
for (const [k, v] of Object.entries(inv).sort((a, b) => b[1] - a[1]).slice(0, 16)) console.log(v, k);
const N = {}; for (const e of ev) if (e.ph === "X" && /style|Style|Anim|anim/.test(e.name)) { (N[e.name] ??= [0, 0])[0] += e.dur / 1000; N[e.name][1]++; } console.log(Object.entries(N).sort((a, b) => b[1][0] - a[1][0]).slice(0, 14).map(([k, v]) => `${k} ${v[0].toFixed(0)}/${v[1]}`).join("; "));
await b.close();
