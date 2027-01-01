// Every word on three screens touched once: does the touch land in the word's own verse? Nothing opens: each touch is caught.
//   node touch-a-word.mjs /bible/john/1/ "as it is" 12 3      (the finger's half width, the screens)
// READER_OUT names another export, such as one with the patch.
import { phone, browser } from "../phone.mjs";
const [, , address = "/bible/john/1/", how = "as it is", radius = "1", screens = "3"] = process.argv;
const r = Number(radius);
const p = await phone(address, { scale: 1, ready: "#v1" });
await p.page.evaluate((how) => {
  window.__hit = null;
  for (const k of ["touchstart", "touchend", "touchmove", "touchcancel", "click", "mousedown", "mouseup", "contextmenu", "pointerdown"]) window.addEventListener(k, (e) => { if (k === "touchstart") { const v = e.target.closest?.("[data-verse]"); window.__hit = { verse: v?.id ?? null, mark: !!e.target.closest?.("button") }; } e.stopImmediatePropagation(); e.preventDefault(); }, { capture: true, passive: false });
  if (how === "clickable") for (const el of document.querySelectorAll("[data-verse] p")) el.onclick = () => {};
}, how);
let all = 0, other = 0, own = 0; const sample = [];
for (let s = 0; s < Number(screens); s++) {
  const words = await p.page.evaluate(() => [...document.querySelectorAll("[data-verse] [data-word-idx]")].map((w) => { const b = w.getClientRects()[0]; return b ? { v: w.closest("[data-verse]").id, t: w.textContent, x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2) } : null; }).filter((w) => w && w.y > 80 && w.y < innerHeight - 190));
  for (const w of words) {
    await p.cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: w.x, y: w.y, radiusX: r, radiusY: r }] });
    await p.cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    const hit = await p.page.evaluate(() => window.__hit);
    all++;
    if (hit?.verse !== w.v) { other++; if (sample.length < 12) sample.push(`${w.v} "${w.t}" -> ${hit?.verse}`); } else if (hit?.mark) own++;
  }
  await p.page.evaluate(() => scrollBy({ top: innerHeight - 280, behavior: "instant" })); await p.page.waitForTimeout(350);
}
console.log(`${address} ${how}, finger ${r * 2}px: ${all} words; ${other} answered by another verse (${(100 * other / all).toFixed(1)}%), ${own} by their own verse's number (${(100 * own / all).toFixed(1)}%)\n   ${sample.join(", ")}`);
await browser.close();
