import { launch, open } from "/home/user/house/walk/lib.mjs";
const b = await launch(); const { ctx, page } = await open(b, { site: "round", kind: "p390", path: "/bible/john/1", wait: 2500, reduce: false });
const cdp = await ctx.newCDPSession(page); const ev = []; cdp.on("Tracing.dataCollected", (e) => ev.push(...e.value));
await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { recordMode: "recordContinuously", includedCategories: ["devtools.timeline", "blink", "disabled-by-default-devtools.timeline", "blink.debug"] } });
console.log(await page.evaluate(async () => { const leaf = document.querySelector("main a[href], main button"); for (let i = 0; i < 5; i++) { leaf.classList.toggle("group"); getComputedStyle(leaf).color; await new Promise((r) => requestAnimationFrame(r)); } return leaf.outerHTML.slice(0, 200); }));
const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await done;
const names = {}; for (const e of ev) names[e.name + "/" + e.ph] = (names[e.name + "/" + e.ph] ?? 0) + 1; console.log(ev.length, JSON.stringify(names).slice(0, 1500)); console.log(JSON.stringify(ev.filter((e) => /LayoutTree|RecalcStyle|updateStyle/i.test(e.name)).slice(0, 4)).slice(0, 1200)); await b.close();
