// lifted.mjs <name=lift,...> : N26. Discover in Dark with its drawings' light lifted: the same files, under Dark's own two inks, and a part of the same drawing laid on it again.
// 0 is the file as it is. 0.6 lays 0.6 of it again: the dim middle comes up most, the black stays black, and the moon keeps its face (at 1 it burns out).
import { launch, openApp, shot, sheet, PICS } from "./lib.mjs"; const todo = process.argv.slice(2).map((a) => a.split("=")); const b = await launch(); const out = [];
await Promise.all(todo.map(async ([n, k], i) => { const a = await openApp(b, "/discover/", { look: "default" }); const g = Math.round(255 * +k), m = `var(--shades),var(--lights),var(--sheet),linear-gradient(rgb(${g} ${g} ${g}),rgb(${g} ${g} ${g})),var(--sheet)`;
  if (+k) await a.page.addStyleTag({ content: `html .tile .print{display:block!important}html .tile .printed{visibility:hidden!important}html .tile .print{background:${m}!important;background-blend-mode:screen,multiply,screen,multiply,normal!important}!important;mask:${m}!important;mask-mode:luminance,luminance,alpha!important;mask-composite:add,intersect!important}` });
  await a.page.waitForTimeout(500); out[i] = [n, await shot(a.page, `n26-${n}`)]; await a.ctx.close(); }));
await sheet(b, out, `${PICS}/n26.png`, { cols: todo.length }); await b.close();
