// make.mjs <out> : the private page's folder, with only the pictures it uses, and their sizes written into the page.
//   Beside it: p/ and sizes.json (cut64.mjs, cut64b.mjs, cut64four.mjs), and dm-sans.woff2
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2];
const all = JSON.parse(fs.readFileSync(`${here}/sizes.json`, "utf8")), use = {};
for (const k of ["p", "d"]) for (const n of ["top", "a5", "a1", "a2", "a3", "learn5", "learn1", "rest", "b1", "b2", "b3", "said", ...(k === "d" ? ["said2"] : []), "door1", "door2", "foot"]) { if (!all[`${k}-${n}`]) throw new Error(`no size for ${k}-${n}`); use[`${k}-${n}`] = all[`${k}-${n}`]; }
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(`${out}/p`, { recursive: true });
fs.writeFileSync(`${out}/index.html`, fs.readFileSync(`${here}/index.html`, "utf8").replace("/*SIZES*/{}", JSON.stringify(use)));
fs.copyFileSync(`${here}/dm-sans.woff2`, `${out}/dm-sans.woff2`);
let sum = 0; for (const n of Object.keys(use)) { fs.copyFileSync(`${here}/p/${n}.webp`, `${out}/p/${n}.webp`); sum += fs.statSync(`${out}/p/${n}.webp`).size; }
console.log(Object.keys(use).length, "pictures,", Math.round(sum / 1024), "KB");
