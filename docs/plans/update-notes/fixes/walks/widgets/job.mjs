// job.mjs <out.json> <families|all> <sizes s,w,...> [key=value...]: a list of shots
import { writeFileSync, readFileSync } from "node:fs";
import { handed } from "./handed.mjs";
const F = JSON.parse(readFileSync(new URL("./providers.json", import.meta.url)));
const V = { today: ["day", "week", "rotating"], verse: ["minimal", "mosaic"], pray: ["default"], streak: ["number", "ring"], countdown: ["fast", "feast", "update"], mysaint: ["default"], mosaic: ["season", "cross", "lampada"], remember: ["default"] };
const S = { xs: [110, 110], y: [140, 190], s: [160, 160], t: [184, 200], f: [250, 110], w: [336, 160], b: [376, 200], l: [340, 340] };
const [out, fam, sizes, ...kv] = process.argv.slice(2);
const o = Object.fromEntries(kv.map((x) => { const i = x.indexOf("="); const v = x.slice(i + 1); return [x.slice(0, i), /^[\[{\d]|^true$|^false$|^null$/.test(v) && !/^\d{4}-/.test(v) ? JSON.parse(v) : v]; }));
const { letters = 1, tag = "", ...rest } = o;
const h = handed(rest);
const shots = [];
for (const f of fam === "all" ? Object.keys(V) : fam.split(",")) { const [name, only] = f.split(":"); for (const v of only ? [only] : V[name]) for (const s of sizes.split(",")) shots.push({ name: `${tag}${name}-${v}-${s}`, provider: F[name], variant: v, w: S[s][0], h: S[s][1], letters, handed: h }); }
writeFileSync(out, JSON.stringify({ shots }));
