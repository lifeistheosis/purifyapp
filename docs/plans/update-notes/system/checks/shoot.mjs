// shoot.mjs <tag> <screens or addresses,...|all> <look,...|every> [scale] : pictures of the screens in the looks, each opened in its look from the start. AT_ONCE=3 at a time. REDUCE=1: nothing moves, for same.mjs.
import { launch, openApp, shot, TREE } from "./lib.mjs"; import { pick } from "./screens.mjs";
let [tag, which, looks, scale = "1"] = process.argv.slice(2);
if (looks === "every") { const { READING_THEMES } = await import(`${TREE}/lib/reader/readingModes.ts`); looks = READING_THEMES.map((t) => t.id).join(","); }
const b = await launch(); const q = [];
for (const s of pick(which)) for (const l of looks.split(",")) q.push([s, l]);
const t0 = Date.now();
await Promise.all(Array.from({ length: +(process.env.AT_ONCE ?? 3) }, async () => { while (q.length) { const [s, l] = q.shift(); try { const a = await openApp(b, s.to, { look: l, scale: +scale, reduce: Boolean(process.env.REDUCE), ...(s.o ?? {}) }); if (s.act) await s.act(a.page); await shot(a.page, `${tag}-${s.id}-${l}`); const bad = a.said.filter((x) => !/404|Failed to load/.test(x)); if (bad.length) console.log(`${s.id} ${l}: ${bad.slice(0, 3).join(" | ")}`); await a.ctx.close(); } catch (e) { console.log(`ERR ${s.id} ${l}: ${String(e).slice(0, 160)}`); } } }));
await b.close(); console.log(`done in ${Math.round((Date.now() - t0) / 1000)} s`);
