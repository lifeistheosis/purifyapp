// odd.mjs <out.json> <today> <WxH,WxH> <family:variant,...> [key=value]: named faces at any sizes, for ../draw.sh
import { writeFileSync, readFileSync } from "node:fs";
import { handed } from "../handed.mjs";
const F = JSON.parse(readFileSync(new URL("../providers.json", import.meta.url)));
const [out, today, sizes, faces, ...kv] = process.argv.slice(2);
const o = Object.fromEntries(kv.map((x) => { const i = x.indexOf("="); const v = x.slice(i + 1); return [x.slice(0, i), /^[\[{\d]|^true$|^false$|^null$/.test(v) ? JSON.parse(v) : v]; }));
const { letters = 1, ...rest } = o; const h = handed({ today, ...rest }); const shots = [];
for (const f of faces.split(",")) { const [n, v] = f.split(":"); for (const z of sizes.split(",")) { const [w, hh] = z.split("x").map(Number); shots.push({ name: `${n}-${v}-${z}`, provider: F[n], variant: v, w, h: hh, letters, handed: h }); } }
writeFileSync(out, JSON.stringify({ screen: "w411dp-h891dp-xhdpi", shots }));
