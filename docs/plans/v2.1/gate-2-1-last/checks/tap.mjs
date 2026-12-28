// tap.mjs <port> <label> [rounds]: a tap on a link of the website, by touch on a phone or by mouse on a computer, on a processor
// four times slower: when the new page is drawn (its own heading or text on screen), and when the machine is quiet again.
import { launch, open } from "/home/user/house/walk/lib.mjs";
const [port, label, rounds = "3", want] = process.argv.slice(2);
const site = { "3100": "round", "3101": "today" }[port];
const b = await launch();
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const WAYS = [
  ["a reading on Today", "p390", "/today", 'main a[href^="/bible/"]'],
  ["a tile of Discover", "p390", "/discover", 'main a[href="/theology"], main a[href="/saints"]'],
  ["a chapter from the Bible's front", "p390", "/bible/john", 'main a[href^="/bible/john/"]'],
  ["the next chapter", "p390", "/bible/john/3", 'a[href="/bible/john/4"]'],
  ["a saint from the list", "p390", "/saints", 'main a[href^="/saints/"]'],
  ["a computer: Bible in the menu", "d1440", "/today", 'header a[href="/bible"], nav a[href="/bible"]'],
  ["a computer: the next chapter", "d1440", "/bible/john/3", 'a[href="/bible/john/4"]'],
].filter((w) => !want || w[0].includes(want));
const out = [];
for (const [name, kind, path, sel] of WAYS) {
  const got = [];
  for (let i = 0; i < +rounds; i++) {
    const { ctx, page } = await open(b, { site, kind, path, wait: 2500, reduce: false });
    const cdp = await ctx.newCDPSession(page);
    const links = page.locator(sel); let link = null;
    for (let k = 0; k < Math.min(await links.count(), 40); k++) { const l = links.nth(k); if (await l.isVisible()) { const box = await l.boundingBox(); if (box && box.width > 20 && box.height > 10) { link = l; break; } } }
    if (!link) { got.push(null); await ctx.close(); continue; }
    await link.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
    const href = await link.getAttribute("href");
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); await page.waitForTimeout(300);
    await page.evaluate((path) => {
      window.__t = { long: [] };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__t.long.push([e.startTime, e.duration]); }).observe({ type: "longtask" });
      addEventListener("click", (e) => { window.__t.at ??= e.timeStamp; }, { capture: true });
      const old = document.querySelector("main")?.innerText.slice(0, 400);
      const look = () => {
        const t = window.__t; if (t.at && !t.shown) {
          const m = [...document.querySelectorAll("main")].at(-1); const text = m?.innerText.trim() ?? "";
          if (location.pathname !== path && text.length > 80 && text.slice(0, 400) !== old && m.getBoundingClientRect().height > 200) t.shown = performance.now();
        }
        requestAnimationFrame(look);
      }; requestAnimationFrame(look);
    }, path.split("?")[0]);
    const ev = []; cdp.on("Tracing.dataCollected", (e) => ev.push(...e.value.filter((v) => v.name === "UpdateLayoutTree" || v.name === "Layout")));
    await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { recordMode: "recordContinuously", includedCategories: ["devtools.timeline"] } });
    const box = await link.boundingBox(); const x = box.x + box.width / 2, y = box.y + Math.min(box.height / 2, 60);
    if (kind.startsWith("p")) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
    await page.waitForFunction(() => window.__t?.shown && performance.now() - window.__t.shown > 1500, null, { timeout: 25000 }).catch(() => {});
    const t = await page.evaluate(() => { const t = window.__t; const after = t.long.filter((l) => l[0] + l[1] > t.at); const quiet = Math.max(t.shown ?? 0, ...after.map((l) => l[0] + l[1])); return { shown: t.shown ? t.shown - t.at : null, quiet: quiet - t.at, block: after.reduce((a, l) => a + Math.max(0, l[1] - 50), 0), at: location.pathname }; });
    const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await done;
    const st = ev.filter((e) => e.name === "UpdateLayoutTree"); t.parts = st.reduce((a, e) => a + (e.args?.elementCount ?? 0), 0); t.style = st.reduce((a, e) => a + (e.dur ?? 0), 0) / 1000;
    got.push({ ...t, href }); await ctx.close();
  }
  const g = got.filter((x) => x && x.shown);
  out.push(g.length ? `${name.padEnd(34)} ${kind}  drawn ${med(g.map((x) => x.shown)).toFixed(0).padStart(5)} ms (${g.map((x) => x.shown.toFixed(0)).join(", ")})  quiet ${med(g.map((x) => x.quiet)).toFixed(0).padStart(5)} ms (${g.map((x) => x.quiet.toFixed(0)).join(", ")})  held ${med(g.map((x) => x.block)).toFixed(0).padStart(5)} ms  restyled ${med(g.map((x) => x.parts))} parts in ${med(g.map((x) => x.style)).toFixed(0)} ms  ${path} > ${g[0].at}` : `${name.padEnd(34)} ${kind}  NOT TAPPED ${path} ${JSON.stringify(got)}`);
}
await b.close();
console.log(`${label}\n` + out.join("\n"));
