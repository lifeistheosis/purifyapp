// kinds.mjs <census.json> : the census in counts and names.
import fs from "node:fs";
const c = JSON.parse(fs.readFileSync(process.argv[2])); const all = {};
for (const [page, kinds] of Object.entries(c)) for (const [kind, sigs] of Object.entries(kinds)) for (const [sig, o] of Object.entries(sigs)) { const a = ((all[kind] ??= {})[sig] ??= { n: 0, pages: new Set(), eg: o.eg, cls: o.cls }); a.n += o.n; a.pages.add(page); }
for (const [kind, sigs] of Object.entries(all)) { const list = Object.entries(sigs).sort((a, b) => b[1].pages.size - a[1].pages.size || b[1].n - a[1].n); console.log(`\n## ${kind}: ${list.length} kinds, ${list.reduce((t, [, o]) => t + o.n, 0)} pieces`); for (const [sig, o] of list.slice(0, +process.argv[3] || 14)) console.log(`  ${o.pages.size}p ${o.n}x  ${sig.slice(0, 210)}  e.g. ${JSON.stringify(o.eg)} .${o.cls.slice(0, 50)}`); }
// By one property at a time.
const split = (kind, f) => { const m = {}; for (const [sig, o] of Object.entries(all[kind])) { const k = f(sig.split(" | ")); m[k] = (m[k] ?? 0) + o.n; } return Object.entries(m).sort((a, b) => b[1] - a[1]); };
console.log("\ncard corners", split("card", (s) => s[0]).map(([k, n]) => `${k}:${n}`).join("  "));
console.log("button heights", split("button", (s) => s[0]).map(([k, n]) => `${k}:${n}`).join("  "));
console.log("button corners", split("button", (s) => s[1]).map(([k, n]) => `${k}:${n}`).join("  "));
console.log("pill heights", split("pill", (s) => s[0]).map(([k, n]) => `${k}:${n}`).join("  "));
console.log("icon sizes", split("icon", (s) => s[0]).map(([k, n]) => `${k}:${n}`).join("  "));
console.log("heading faces", split("heading", (s) => s[0].replace(/ [\d.]+ \d+.*$/, "")).map(([k, n]) => `${k}:${n}`).join("  "));
console.log("heading sizes", split("heading", (s) => (s[0].match(/([\d.]+) \d{3}/) ?? [])[1]).map(([k, n]) => `${k}:${n}`).join("  "));
