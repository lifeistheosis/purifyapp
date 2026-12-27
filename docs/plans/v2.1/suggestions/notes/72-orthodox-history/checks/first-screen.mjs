// first-screen.mjs <port> <path> ...   how long each page is, and what a first visit loads before a finger moves: how many pictures, and how heavy
import { start, visit } from "./page.mjs";

const [port, ...paths] = process.argv.slice(2);
const b = await start();
for (const p of paths) for (const [w, h, dpr] of [[390, 844, 3], [1440, 900, 2]]) {
  const got = [];
  const { ctx, page } = await visit(b, port, p, { w, h, dpr, wait: 3500, before: (page) => page.on("response", async (r) => { if (r.request().resourceType() === "image") got.push((await r.body().catch(() => "")).length); }) });
  const r = await page.evaluate(() => ({
    seen: [...document.images].filter((i) => { const q = i.getBoundingClientRect(); return q.width > 0 && q.top < innerHeight && q.bottom > 0; }).length,
    tall: document.querySelector("main").getBoundingClientRect().height / innerHeight, parts: document.querySelectorAll("*").length,
  }));
  console.log(`${p} ${w}: ${r.tall.toFixed(1)} screens; ${r.seen} pictures on the first, ${got.length} loaded at once, ${Math.round(got.reduce((s, n) => s + n, 0) / 1024)} KB; ${r.parts} elements`);
  await ctx.close();
}
await b.close();
