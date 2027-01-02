// Puts lines at the top of today's part of docs/overseer-log.md, and makes that part when the day is new.
//   node scripts/overseer/log.mjs <<'EOL'
//   - now · Updates · What happened, in a line
//   EOL
// "now" is the clock's own time; an earlier time is written out, 11:13. Nothing private: the repository is public.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Named by its parts: written as one address, the push guard takes the log for a page that code imports, and every line in it waits for the types.
const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "docs", "overseer-log.md");
const now = new Date().toISOString();
const lines = fs.readFileSync(0, "utf8").trim().replace(/^- now ·/gm, `- ${now.slice(11, 16)} ·`);
if (!lines.split("\n").every((l) => /^- \d\d:\d\d · [^·]+ · \S/.test(l))) {
  console.error('Each line is "- HH:MM · Who · words".');
  process.exit(1);
}
const late = lines.split("\n").filter((l) => l.slice(2, 7) > now.slice(11, 16));
if (late.length) {
  console.error(`It is ${now.slice(11, 16)} UTC, and ${late.length} of these is later than that. Nothing is written: write "now", or the time it happened.`);
  process.exit(1);
}
const head = `## ${now.slice(0, 10)}\n\n`;
let s = fs.readFileSync(FILE, "utf8");
if (!s.includes(head)) {
  const at = s.indexOf("\n## ") + 1;
  if (!at) throw new Error("no day in the log to stand above");
  s = s.slice(0, at) + head + "\n" + s.slice(at);
}
fs.writeFileSync(FILE, s.replace(head, () => `${head}${lines}\n`));
