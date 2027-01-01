// node slow-story.mjs [look] : on an older phone, each tap from card to card of the story: frames the page missed in the 600 ms after the finger lifts
import { launch, openApp } from "./lib.mjs";
const look = process.argv[2] ?? "default"; const b = await launch();
const { ctx, page, cdp } = await openApp(b, "/", { look, day: "2027-01-17", time: "09:20", wait: 3500 });
await page.evaluate(() => { window.__f = []; const t = (x) => { window.__f.push(x); requestAnimationFrame(t); }; requestAnimationFrame(t); });
const box = await page.locator(".tf-saint[data-story]").first().boundingBox();
const tap = async (x, y) => { await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1, radiusX: 12, radiusY: 12 }] }); await new Promise((r) => setTimeout(r, 70)); const t = await page.evaluate(() => performance.now()); cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }).catch(() => {}); return t; };
await tap(box.x + 60, box.y + 60); await page.waitForSelector(".story"); await new Promise((r) => setTimeout(r, 2000));
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 }); await new Promise((r) => setTimeout(r, 1000));
const n = await page.evaluate(() => document.querySelectorAll(".story .ui-track > i").length); const out = [];
for (let i = 2; i <= n; i++) {
  const from = await tap(300, 520); await new Promise((r) => setTimeout(r, 900));
  out.push(await page.evaluate(([from, i]) => { const f = window.__f.filter((x) => x >= from - 20 && x <= from + 600); let lost = 0, longest = 0; for (let k = 1; k < f.length; k++) { const d = f[k] - f[k - 1]; longest = Math.max(longest, d); lost += Math.max(0, Math.round(d / 16.67) - 1); } const on = document.querySelectorAll(".story .ui-track > i[data-on]").length; return `card ${i}${on === i ? "" : ` (shows ${on})`}: ${lost} missed, stood still ${Math.round(longest)} ms`; }, [from, i]));
}
console.log(look); console.log(out.join("\n")); await ctx.close(); await b.close();
