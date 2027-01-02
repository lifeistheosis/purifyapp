// strip.mjs <job.json> <mode>: takes what was handed over away again (none | nolabels | nolook)
import { readFileSync, writeFileSync } from "node:fs";
const [f, mode] = process.argv.slice(2); const j = JSON.parse(readFileSync(f, "utf8"));
for (const s of j.shots) { if (mode === "none") s.handed = {}; if (mode === "nolabels") delete s.handed.labels; if (mode === "nolook") delete s.handed.look; }
console.log(mode, Object.keys(j.shots[0].handed)); writeFileSync(f, JSON.stringify(j));
