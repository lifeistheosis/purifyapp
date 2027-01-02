// widths.mjs <out.json> <family:variant,...> <w from> <w to> <step> <h,h> [key=value ...]: one face at every width, to find where a word or a number goes
import { writeFileSync, readFileSync } from "node:fs";
import { handed } from "./handed.mjs";
const F = JSON.parse(readFileSync(new URL("./providers.json", import.meta.url)));
const [out, faces, a, z, st, hs, ...kv] = process.argv.slice(2);
const o = Object.fromEntries(kv.map((x) => { const i = x.indexOf("="); const v = x.slice(i + 1); return [x.slice(0, i), /^[\[{\d]|^true$|^false$|^null$/.test(v) && !/^\d{4}-/.test(v) ? JSON.parse(v) : v]; }));
const { letters = 1, ...rest } = o; const h = handed(rest); const shots = [];
for (const f of faces.split(",")) { const [n, v] = f.split(":"); for (const H of hs.split(",")) for (let w = +a; w <= +z; w += +st) shots.push({ name: `${n}-${v}-h${H}-w${String(w).padStart(3, "0")}`, provider: F[n], variant: v, w, h: +H, letters, handed: h }); }
writeFileSync(out, JSON.stringify({ shots })); console.log(shots.length);
