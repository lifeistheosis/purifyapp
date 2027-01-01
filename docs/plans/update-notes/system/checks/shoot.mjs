// shoot.mjs <tag> <screens,...|all> <look,...> [scale] : pictures of the screens in the looks, each opened in its look from the start. Three at a time.
import { launch, openApp, shot } from "./lib.mjs"; import { SCREENS } from "./screens.mjs";
const [tag, which, looks, scale = "1"] = process.argv.slice(2);
const b = await launch(); const q = [];
for (const s of SCREENS) if (which === "all" || which.split(",").includes(s.id)) for (const l of looks.split(",")) q.push([s, l]);
const t0 = Date.now();
await Promise.all([0, 1, 2].map(async () => { while (q.length) { const [s, l] = q.shift(); try { const a = await openApp(b, s.to, { look: l, scale: +scale, ...(s.o ?? {}) }); if (s.act) await s.act(a.page); await shot(a.page, `${tag}-${s.id}-${l}`); const bad = a.said.filter((x) => !/404|Failed to load/.test(x)); if (bad.length) console.log(`${s.id} ${l}: ${bad.slice(0, 3).join(" | ")}`); await a.ctx.close(); } catch (e) { console.log(`ERR ${s.id} ${l}: ${String(e).slice(0, 160)}`); } } }));
await b.close(); console.log(`done in ${Math.round((Date.now() - t0) / 1000)} s`);
