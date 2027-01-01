// lifted.mjs <name=lift,...> : N26. Discover in Dark with its drawings' light lifted: the same files, laid as their own mask in Dark's own white, and a part of the same drawing laid on it again.
// 0 is the file as it is. 0.6 lays 0.6 of it again: the dim middle comes up most, the black stays black, and the moon keeps its face (at 1 it burns out).
import { launch, openApp, shot, sheet, PICS } from "./lib.mjs"; const todo = process.argv.slice(2).map((a) => a.split("=")); const b = await launch(); const out = [];
await Promise.all(todo.map(async ([n, k], i) => { const a = await openApp(b, "/discover/", { look: "default" }); const m = `var(--sheet),var(--sheet),linear-gradient(rgb(0 0 0 / ${k}),rgb(0 0 0 / ${k}))`;
  if (+k) await a.page.addStyleTag({ content: `html .tile .print{display:block!important}html .tile .printed{visibility:hidden!important}html .tile .print::before{-webkit-mask:${m}!important;mask:${m}!important;mask-mode:luminance,luminance,alpha!important;mask-composite:add,intersect!important}` });
  await a.page.waitForTimeout(500); out[i] = [n, await shot(a.page, `n26-${n}`)]; await a.ctx.close(); }));
await sheet(b, out, `${PICS}/n26.png`, { cols: todo.length }); await b.close();
