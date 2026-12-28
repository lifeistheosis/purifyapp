// speed.mjs <port> <label>: what one small change of a style costs on a page of the website, and how long a tap takes to
// bring its page, on a phone's width and a processor four times slower. One site at a time, nothing else running.
import { launch, open } from "/home/user/house/walk/lib.mjs";
const [port, label, only] = process.argv.slice(2);
process.env.ROUND_PORT = port;
const site = { "3100": "round", "3101": "today" }[port];
const b = await launch();
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const out = [];
const trace = async (cdp, work) => {
  const ev = []; const on = (e) => ev.push(...e.value); cdp.on("Tracing.dataCollected", on);
  await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] } });
  await work(); const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await done; cdp.off("Tracing.dataCollected", on);
  return ev;
};
// 1. One change of a style, on pages of each kind: how many elements are restyled, and the time.
if (!only || only === "style") for (const [path, kind] of [["/bible/john/1", "p390"], ["/today", "p390"], ["/discover", "p390"], ["/", "p390"], ["/saints", "p390"], ["/bible/john/1", "d1440"], ["/", "d1440"]]) {
  const { ctx, page } = await open(b, { site, kind, path, wait: 2500, reduce: false });
  const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const all = await page.evaluate(() => document.querySelectorAll("*").length);
  const ev = await trace(cdp, () => page.evaluate(async () => {
    // A class put on one leaf and taken off, twenty times, each drawn: what a press or a hover does.
    const leaf = document.querySelector("main a[href], main button") ?? document.body.firstElementChild;
    for (let i = 0; i < 20; i++) { leaf.classList.toggle("group"); leaf.getBoundingClientRect().width; getComputedStyle(leaf).color; await new Promise((r) => requestAnimationFrame(r)); }
  }));
  const st = ev.filter((e) => e.name === "UpdateLayoutTree" && e.ph === "X").map((e) => ({ n: e.args?.elementCount ?? 0, ms: e.dur / 1000 })).filter((e) => e.n);
  out.push(`style  ${path} ${kind}: of ${all} parts, restyled at one change ${med(st.map((s) => s.n))} (most ${Math.max(...st.map((s) => s.n))}), ${med(st.map((s) => s.ms)).toFixed(1)} ms each, ${st.reduce((a, s) => a + s.ms, 0).toFixed(0)} ms in ${st.length}`);
  await ctx.close();
}
await b.close();
console.log(`${label}\n` + out.join("\n"));
