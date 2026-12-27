// Puts rows at the top of "Latest" on his page, and keeps the newest thirty.
//   db_get "board/log" of his page with as_file: true, then
//   node scripts/overseer/board-log.mjs <the file it saved> <<'EOL'
//   2026-12-26T10:51:03Z | suggestions | What happened, in a line
//   EOL
// It prints the version and the file for db_write_files (op merge, ifVersion that version).
import fs from "node:fs";

const OUT = new URL("../../node_modules/.cache/overseer/board-log.json", import.meta.url);
const doc = fs.readFileSync(process.argv[2], "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l))[0];
const rows = fs.readFileSync(0, "utf8").trim().split("\n").map((l) => {
  const [at, section, ...say] = l.split("|").map((x) => x.trim());
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(at) || !section || !say.length) throw new Error(`not a row: ${l}`);
  return { at, say: say.join("|"), section };
});
const all = [...rows, ...doc.data.rows].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 30);
fs.mkdirSync(new URL(".", OUT), { recursive: true });
// A new file each time: a copy of node_modules made with links shares the old one, and the page refuses a shared file.
fs.rmSync(OUT, { force: true });
fs.writeFileSync(OUT, JSON.stringify({ rows: all }));
console.log(`version ${doc.version}, ${all.length} rows: ${OUT.pathname}`);
