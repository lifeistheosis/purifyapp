// sheets.mjs <tag> <look,...> [WxH[:lang[:letters]]] [cols] [id,...] : what opens over a page, each opened by a true tap: the sheets, the windows and the lists.
// It says each thing that did not open. The names it taps are English: in another language give the ids whose tap is a selector.
import { launch, openApp, shot, sheet, sleep, still, PICS } from "./lib.mjs"; import { SHEETS, openTaps } from "./taps.mjs";
const [tag, looks, size = "434x964", cols = "6", ids] = process.argv.slice(2); const [wh, lang = "en", letters] = size.split(":"); const [w, h] = wh.split("x").map(Number);
const q = []; for (const s of SHEETS) if (!ids || ids.split(",").includes(s[0])) for (const look of looks.split(",")) q.push({ s, look, name: `${tag}-${s[0]}-${look}` });
const all = [...q]; const b = await launch(); const failed = [];
await Promise.all(Array.from({ length: +(process.env.AT_ONCE ?? 2) }, async () => { while (q.length) { const c = q.shift(); const [id, to, ...taps] = c.s;
  const a = await openApp(b, to, { look: c.look, w, h, scale: 1, lang, letters: letters ? +letters : undefined, top: w > 600 ? 0 : undefined, foot: w > 600 ? 0 : undefined, wait: 2200 });
  try { await openTaps(a, taps); await still(a.page); } catch (e) { failed.push(`${id}: ${e.message.slice(0, 90)}`); }
  await shot(a.page, c.name); await a.close?.(); await a.ctx?.close?.(); } }));
await sheet(b, all.map((c) => [c.name.slice(tag.length + 1), `${PICS}/${c.name}.png`]), `${PICS}/${tag}.png`, { cols: +cols }); console.log([...new Set(failed)].join("\n")); console.log(`${PICS}/${tag}.png, ${all.length} pictures`); await b.close();
