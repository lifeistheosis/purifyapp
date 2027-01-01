// old.mjs <tag> [screens or addresses,...] [look,...] [export before] : screens as an iPhone on iOS 15 draws them (no mixed colors, no container units), beside the same screens as today's phones do. Given an older export, the same pair of it stands first.
import { spawnSync } from "node:child_process"; import fs from "node:fs"; import { launch, openApp, shot, sheet, PICS } from "./lib.mjs"; import { pick } from "./screens.mjs";
const [tag, which = "today,discover", looks = "default,parchment", before] = process.argv.slice(2); const b = await launch(); const out = [];
if (before) { spawnSync("node", [process.argv[1], `${tag}-before`, which, looks], { env: { ...process.env, APP_OUT: before }, stdio: "inherit" }); }
const J = looks.split(",").flatMap((l) => pick(which).flatMap((S) => [false, true].map((ios15) => [S, l, ios15])));
await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < J.length; i += 3) { const [S, l, ios15] = J[i]; const a = await openApp(b, S.to, { look: l, scale: 1, reduce: true, ...(S.o ?? {}), ios15 }); if (S.act) await S.act(a.page); await a.page.waitForTimeout(400); out[i] = [`${S.id}, ${l}: ${ios15 ? "iOS 15" : "a phone of today"}`, await shot(a.page, `${tag}-${i}`, { fullPage: true })]; await a.ctx.close(); } }));
if (before) out.push(...J.map(([S, l, ios15], i) => [`before: ${S.id}, ${l}: ${ios15 ? "iOS 15" : "a phone of today"}`, `${PICS}/${tag}-before-${i}.png`]).filter(([, f]) => fs.existsSync(f)));
await sheet(b, out, `${PICS}/${tag}.png`, { cols: Math.min(8, J.length), cap: 4000 }); console.log(`${PICS}/${tag}.png`); await b.close();
