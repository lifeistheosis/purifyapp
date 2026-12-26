/* The pictures. From the repository's root, once run.mjs has both versions ready:
     WORK=<folder> node docs/plans/underseers/archive/shoot/shots.mjs <folder for the pictures> <sharpness> <phone|pc|both> [a screen's id ...]
   A phone's at 3 and a computer's at 2 are the ones on his page. Then webp.py. */
import fs from "node:fs"; import * as R from "./rig.mjs"; import { ITEMS } from "./items.mjs";
const [to, scale, size, ...only] = process.argv.slice(2); fs.mkdirSync(to, { recursive: true }); const b = await R.launch(), jobs = []; let bad = 0;
for (const it of ITEMS) if (!only.length || only.includes(it.id)) for (const s of size === "both" ? ["phone", "pc"] : [size]) if (it[s]) for (const v of it.only ? [it.only] : ["v20", "v21"]) jobs.push([it, s, v]);
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const [it, s, v] = jobs.shift(), how = it[s], t = Date.now(); const { ctx, page } = await R.open(b, v, s, { scale: Number(scale), state: how.state?.[v] ?? {}, answers: how.answers, ...(how.open ?? {}) });
  try { await R.go(page, how.route); await R.settle(page); if (how.do) { await how.do(page, v); await R.settle(page, 500); } await page.screenshot({ path: `${to}/${it.id}-${s}-${v}.png` }); console.log(it.id, s, v, Math.round((Date.now() - t) / 100) / 10 + "s"); } catch (e) { bad++; console.log(it.id, s, v, "FAILED", String(e.message).split("\n")[0].slice(0, 170)); await page.screenshot({ path: `${to}/${it.id}-${s}-${v}.png` }).catch(() => {}); } await ctx.close(); } })); await b.close(); process.exit(bad ? 1 : 0);
