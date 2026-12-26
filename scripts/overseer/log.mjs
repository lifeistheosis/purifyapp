// Puts lines at the top of today's part of docs/overseer-log.md, and makes that part when the day is new.
//   node scripts/overseer/log.mjs <<'EOL'
//   - 11:13 · Updates · What happened, in a line
//   EOL
// Read the clock before writing a time (date -u), and nothing private: the repository is public.
import fs from "node:fs";

const FILE = new URL("../../docs/overseer-log.md", import.meta.url);
const lines = fs.readFileSync(0, "utf8").trim();
if (!lines.split("\n").every((l) => /^- \d\d:\d\d · [^·]+ · \S/.test(l))) {
  console.error('Each line is "- HH:MM · Who · words".');
  process.exit(1);
}
const now = new Date().toISOString();
const late = lines.split("\n").filter((l) => l.slice(2, 7) > now.slice(11, 16));
if (late.length) console.error(`It is ${now.slice(11, 16)} UTC, and ${late.length} of these is later than that: read the clock.`);
const head = `## ${now.slice(0, 10)}\n\n`;
let s = fs.readFileSync(FILE, "utf8");
if (!s.includes(head)) {
  const at = s.indexOf("\n## ") + 1;
  if (!at) throw new Error("no day in the log to stand above");
  s = s.slice(0, at) + head + "\n" + s.slice(at);
}
fs.writeFileSync(FILE, s.replace(head, () => `${head}${lines}\n`));
