#!/usr/bin/env node
// What the app still colors by hand, and the list that only gets shorter: scripts/lib/by-hand.mjs says what and why.
import { readFileSync, writeFileSync } from "node:fs";
import { byHand } from "./lib/by-hand.mjs";

const LIST = "lib/looks/by-hand.json";
const now = byHand();
const sum = (o, i) => Object.values(o).reduce((n, v) => n + v[i], 0);
if (process.argv.includes("--write")) {
  let was = null;
  try {
    was = JSON.parse(readFileSync(LIST, "utf8"));
  } catch {
    // The first time there is no list.
  }
  const grown = was ? Object.entries(now).filter(([f, v]) => v[0] > (was[f]?.[0] ?? 0) || v[1] > (was[f]?.[1] ?? 0)) : [];
  if (grown.length) {
    console.error(`Not written. More by hand than before in:\n  ${grown.map(([f, v]) => `${f} (${(was[f] ?? [0, 0]).join(", ")} before, ${v.join(", ")} now)`).join("\n  ")}`);
    process.exit(1);
  }
  writeFileSync(LIST, `{\n${Object.entries(now).map(([f, v]) => `  ${JSON.stringify(f)}: [${v.join(", ")}]`).join(",\n")}\n}\n`);
} else {
  for (const [f, v] of Object.entries(now).sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1]).slice(0, 40)) console.log(`${String(v[0]).padStart(5)} shares ${String(v[1]).padStart(5)} colors  ${f}`);
}
console.log(`${Object.keys(now).length} files: ${sum(now, 0)} shares and ${sum(now, 1)} colors by hand`);
