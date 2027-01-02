// days.mjs <out.json> <from index> <to index> <faces> <sizes> [key=value ...]: the days of the table and the faces to draw on each
import { writeFileSync, readFileSync } from "node:fs";
import { handed } from "../handed.mjs";
const F = JSON.parse(readFileSync(new URL("../providers.json", import.meta.url)));
const [out, a, z, faces, sizes, ...kv] = process.argv.slice(2); const o = Object.fromEntries(kv.map((x) => x.split("=")));
const t = JSON.parse(readFileSync(process.cwd() + "/public/widget-day-table.json", "utf8")); const days = Object.keys(t.days).slice(+a, +z);
const h = handed({ today: days[0], kept: false, locale: o.locale ?? "en", style: o.style ?? "new" }); const shots = [];
for (const f of faces.split(",")) { const [n, v] = f.split(":"); for (const s of sizes.split(",")) { const [w, hh] = s.split("x").map(Number); shots.push({ name: `${n}-${v}-${s}`, provider: F[n], variant: v, w, h: hh, handed: h }); } }
writeFileSync(out, JSON.stringify({ days, shots, letters: +(o.letters ?? 1), hour: o.hour })); console.log(days[0], days.at(-1), days.length, "days", shots.length, "faces");
