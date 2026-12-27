// Break one guard of a mend at a time, in a copy of the tree, and see whether its own tests notice.
//   node docs/plans/v2.1/desktop/gift/check/breaks.mjs <list> <the tree, with its node_modules> [part of a break's name ...]
// The lists stand in breaks/: f58, f60, gift, gift-small, traffic. A line that is found no more, or twice, is named and
// passed over. The copy shares its files with the tree; a broken one is written anew, never through the link. It is
// made beside the tree and taken away at the end.
import { execFileSync, spawnSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const [list, tree, ...only] = process.argv.slice(2); if (!list || !tree) { console.error("a list and a tree, please"); process.exit(2); }
const SRC = path.resolve(tree), { what, files, tests, breaks } = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "breaks", `${list}.json`), "utf8"));
const AT = fs.mkdtempSync(path.join(path.dirname(SRC), "breaks-")); process.on("exit", () => fs.rmSync(AT, { recursive: true, force: true })); for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(1));
for (const n of fs.readdirSync(SRC)) if (![".git", ".next", "out"].includes(n)) execFileSync("cp", ["-al", path.join(SRC, n), path.join(AT, n)]);
const put = (rel, text) => { const p = path.join(AT, rel); fs.writeFileSync(`${p}.tmp`, text); fs.renameSync(`${p}.tmp`, p); }, whole = Object.fromEntries(Object.entries(files).map(([k, rel]) => [k, fs.readFileSync(path.join(SRC, rel), "utf8")]));
const run = () => { const r = spawnSync("npx", ["vitest", "run", ...tests, "--reporter=dot", "--maxWorkers=3"], { cwd: AT, encoding: "utf8", maxBuffer: 1 << 28 }); const out = `${r.stdout}${r.stderr}`.replace(/\x1b\[[0-9;]*m/g, ""); return { fell: r.status !== 0, said: (out.match(/Tests\s+(.*)/)?.[1] ?? out.slice(-300)).trim() }; };
console.log(what); const first = run(); console.log(`whole: ${first.said}`); if (first.fell) { console.error("the tests fail before anything is broken"); process.exit(1); }
let seen = 0, missed = 0; for (const [name, k, a, b] of breaks) { if (only.length && !only.some((o) => name.includes(o))) continue; const n = whole[k].split(a).length - 1; if (n !== 1) { console.log(`????    ${name}: found ${n} times`); continue; } put(files[k], whole[k].replace(a, () => b)); const r = run(); put(files[k], whole[k]); if (r.fell) seen += 1; else missed += 1; console.log(`${r.fell ? "seen  " : "MISSED"}  ${name}: ${r.said}`); }
console.log(`\n${seen} seen, ${missed} not`);
