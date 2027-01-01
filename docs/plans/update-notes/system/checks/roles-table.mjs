// roles-table.mjs : the table of the 22 looks for system.md, straight from roles.json, so the paper and the values are one.
import fs from "node:fs"; const R = JSON.parse(fs.readFileSync(new URL("../../../../../lib/looks/roles.json", import.meta.url))); const K = ["page", "card", "fill", "line", "ink", "quiet", "accent", "on", "red", "green"];
const t = (fam) => Object.values(R).filter((r) => r.family === fam).map((r) => `| ${r.name} | ${K.map((k) => `\`${r[k]}\``).join(" | ")} |`).join("\n");
console.log(`| Look | ${K.join(" | ")} |\n|---|${K.map(() => "---|").join("")}\n${t("dark")}\n${t("light")}`);
