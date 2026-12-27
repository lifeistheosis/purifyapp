// red-number.mjs <port>   the red number of a new event, for a reader who had an earlier version: on History's front, in the timeline, and gone after it
import { start, visit } from "./page.mjs";

const [port] = process.argv.slice(2);
const b = await start();
const { page } = await visit(b, port, "/history", { w: 390, dpr: 2, wait: 1500, before: (p) => p.clock.setSystemTime(new Date("2027-01-06T10:00:00Z")) });
const marks = () => page.evaluate(() => [...document.querySelectorAll("[data-new-count]")].map((e) => `${e.closest("a")?.getAttribute("href") ?? "?"}: ${e.textContent}`).join(" | ") || "none");
console.log("History's front:", await marks());
await page.locator(".hf-all").tap(); await page.waitForURL(/timeline/); await page.waitForTimeout(1200);
console.log("the timeline opened:", page.url().replace(/^.*?\d\//, "/"));
await page.goto(`http://localhost:${port}/history`, { waitUntil: "load" }); await page.waitForTimeout(1500);
console.log("back on the front:", await marks());
await b.close();
