import fs from "node:fs"; const r = JSON.parse(fs.readFileSync("wordw.json"));
const NARROW = /[iljtfrI1'’.,;:()ıíìîïіїıłțţ]/; const WIDE = /[mwMWÆŒœæОМЖШЩЮЫФЪжшщюыфмъДΩωΜΦфЊЉњљЂ]/;
const w1 = (word) => { let s = 0; for (const c of word) { if (/\p{M}/u.test(c)) { s += /[\u093e\u0940\u0903\u094b\u094c\u0949]/.test(c) ? 0.3 : 0; continue; }
  s += /[\u10a0-\u10ff]/.test(c) ? 0.72 : /[\u0600-\u06ff]/.test(c) ? 0.75 : /[\u0900-\u097f]/.test(c) ? 0.74 : WIDE.test(c) ? 0.9 : NARROW.test(c) ? 0.36 : /[\u0400-\u04ff]/.test(c) ? 0.64 : /[\u0370-\u03ff]/.test(c) ? 0.62 : /\p{Lu}/u.test(c) ? 0.7 : 0.6; } return s; };
const old = (t) => Math.max(...t.split(/[\s-]+/).map((w) => w.length)) * (/[\u10a0-\u10ff]/.test(t) ? 0.72 : /[\u0400-\u04ff]/.test(t) ? 0.64 : 0.58);
const bad = [], loose = []; let smaller = [];
for (const [l, t, ws] of r) { const real = Math.max(...ws.map((x) => x[1])), est = Math.max(...t.split(/[\s-]+/).map(w1)); bad.push([real / est, l, t, real, est.toFixed(2), old(t).toFixed(2)]); if (est > old(t) && old(t) > 6.2) smaller.push([(est / old(t)).toFixed(3), l, t, real, est.toFixed(2), old(t).toFixed(2)]); }
bad.sort((a, b) => b[0] - a[0]); for (const x of bad.slice(0, 14)) console.log(x.join(" | ")); console.log("loosest", bad.at(-1).join(" | ")); console.log("would be smaller at normal letters", smaller.length, smaller.slice(0, 20).map((x) => x.join(" | ")).join("\n"));
