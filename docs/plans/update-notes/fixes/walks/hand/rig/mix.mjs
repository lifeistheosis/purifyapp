import { writeFileSync, readFileSync } from "node:fs";
import { handed, words } from "./handed.mjs";
const F = JSON.parse(readFileSync(new URL("./providers.json", import.meta.url)));
const out = process.argv[2], today = process.argv[3]; const shots = [];
const add = (tag, f, v, sizes, o = {}) => { for (const z of sizes.split(",")) { const [w, h] = z.split("x").map(Number); shots.push({ name: `${tag}-${z}`, provider: F[f], variant: v, w, h, letters: o.letters ?? 1, handed: handed({ today, ...o }) }); } };
if (process.argv[4] === "patrons") for (const p of ["nicephorus-of-constantinople", "memnon-of-ephesus", "maccabean-martyrs", "martyrs-of-nicomedia", "apostle-onesimus", "nicholas-the-wonderworker"]) add(p.slice(0, 9), "mysaint", "default", "130x250,160x160,250x110,200x330", { patron: p });
if (process.argv[4] === "old") { add("corner", "mosaic", "season", "160x160,250x160,130x250", { style: "old" }); add("day", "today", "day", "160x160,250x110", { style: "old" }); add("corner-ru", "mosaic", "season", "160x160", { style: "old", locale: "ru" }); }
if (process.argv[4] === "narrow") { for (const [l, k] of [["ar", "default"], ["en", "parchment"]]) { const o = { locale: l, look: k }; add(l + "-saint", "mysaint", "default", "130x250", o); add(l + "-day", "today", "day", "130x250,160x200", o); add(l + "-feast", "countdown", "feast", "130x250,160x200", o); add(l + "-fast", "countdown", "fast", "160x160", o); add(l + "-ring", "streak", "ring", "300x230", o); add(l + "-week", "today", "week", "300x300", o); } }
writeFileSync(out, JSON.stringify({ screen: "w411dp-h891dp-xhdpi", shots })); console.log(shots.length);
