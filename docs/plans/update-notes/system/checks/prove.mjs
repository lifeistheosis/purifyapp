// prove.mjs [roles.json] : every pair the system allows, in every look. Exits 1 if one falls short.
import fs from "node:fs"; import { ratio } from "./color.mjs";
const R = JSON.parse(fs.readFileSync(process.argv[2] ?? new URL("../../../../../lib/looks/roles.json", import.meta.url))); const bad = []; const least = {};
const G = ["page", "card", "fill"];
const RULE = [...G.map((g) => ["ink", g, 7]), ...G.map((g) => ["quiet", g, 4.5]), ...G.map((g) => ["accent", g, 4.5]), ...G.map((g) => ["red", g, 4.5]), ...G.map((g) => ["green", g, 4.5]), ["on", "accent", 7], ["card", "page", 1.1], ["fill", "card", 1.13], ["fill", "page", 1.1], ["line", "page", 1.2], ["line", "card", 1.25]];
console.log("look".padEnd(16) + RULE.map(([a, b]) => `${a}/${b}`.padStart(13)).join(""));
for (const [id, r] of Object.entries(R)) { console.log(r.name.padEnd(16) + RULE.map(([a, b, need]) => { const v = ratio(r[a], r[b]); const k = `${a} on ${b}`; if (!(least[k]?.v <= v)) least[k] = { v, look: r.name, need }; if (v < need) bad.push(`${r.name}: ${a} on ${b} ${v.toFixed(2)}, needs ${need}`); return `${v.toFixed(2)}${v < need ? "!" : " "}`.padStart(13); }).join("")); }
console.log("\nleast of each pair"); for (const [k, o] of Object.entries(least)) console.log(`  ${k.padEnd(16)} ${o.v.toFixed(2)} (${o.look}), needs ${o.need}`);
console.log(bad.length ? `\nNO:\n  ${bad.join("\n  ")}` : `\nEvery pair holds in all ${Object.keys(R).length} looks.`); process.exit(bad.length ? 1 : 0);
