// bars.mjs <tag> [look] [pages,...|all] : the top of every page of the app before anyone scrolls (434 by 112, on a phone, nothing moving): the bar, its buttons and what lies behind them. Of the export in APP_OUT.
// bars.mjs <tag-before> = <tag-now> : lists each page whose top differs, and lays those on one sheet (PICS/bars.png).
// For a change that should leave the bars alone. Step 2 laid the page's own color on the bar that lies clear over a saint's picture, and no check of ours looked there.
import { launch, openApp, sheet, PICS, TREE } from "./lib.mjs"; import { PAGES } from "./screens.mjs"; import { createRequire } from "node:module"; import fs from "node:fs";
const sharp = createRequire(`${TREE}/package.json`)("sharp"); const [A, B = "default", C = "all"] = process.argv.slice(2); const t0 = Date.now(); const b = await launch(); let code = 0;
if (B !== "=") {
  const q = C === "all" ? [...PAGES] : C.split(","); const n = q.length; const css = process.env.CSS ? fs.readFileSync(process.env.CSS, "utf8") : "";
  await Promise.all(Array.from({ length: +(process.env.AT_ONCE ?? 3) }, async () => { while (q.length) { const to = q.shift(); try { const a = await openApp(b, to, { look: B, scale: 1, w: 434, h: 964, reduce: true }); if (css) { await a.page.addStyleTag({ content: css }); await a.page.waitForTimeout(300); } await a.page.screenshot({ path: `${PICS}/bar-${A}-${to.replace(/\W+/g, "_")}.png`, clip: { x: 0, y: 0, width: 434, height: 112 } }); await a.ctx.close(); } catch (e) { console.log(to, String(e).slice(0, 120)); } } }));
  console.log(`${n} tops, ${Math.round((Date.now() - t0) / 1000)} s`);
} else {
  const off = []; const names = fs.readdirSync(PICS).filter((f) => f.startsWith(`bar-${A}-`)).map((f) => f.slice(`bar-${A}-`.length)); let missing = 0;
  for (const n of names) { const two = [A, C].map((t) => `${PICS}/bar-${t}-${n}`); if (!fs.existsSync(two[1])) { missing++; continue; } const [x, y] = await Promise.all(two.map((f) => sharp(f).removeAlpha().raw().toBuffer())); let d = 0; for (let i = 0; i < x.length; i += 3) if (Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])) > 8) d++; if (d > 40) off.push([n.slice(0, -4), d, two]); }
  off.sort((p, r) => r[1] - p[1]); for (const [to, d] of off) console.log(`${to} ${((d / (434 * 112)) * 100).toFixed(1)}%`);
  if (off.length) await sheet(b, off.slice(0, 28).flatMap(([to, , two]) => [[`before ${to}`, two[0]], [`now ${to}`, two[1]]]), `${PICS}/bars.png`, { cols: 4 });
  console.log(`${names.length} tops, ${off.length} differ, ${missing} not there now`); code = off.length || missing ? 1 : 0;
}
await b.close(); process.exit(code);
