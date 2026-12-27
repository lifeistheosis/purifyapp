// The page's own copy of each Church's line, made from Theology's lists, which are the record and stay as they are.
//   node docs/plans/v2.1/desktop/history/lists.mjs <folder of the website's tree>           writes data/history/succession/<church>.json
//   node docs/plans/v2.1/desktop/history/lists.mjs <folder of the website's tree> --check   says whether they are still the lists, name for name
//
// The page reads six fields of each man and the list or lists the line follows (`source`, `then`). Everything else in a list
// (what its page prints, what the second list prints, each reason) is the record, and stays there. A priest's answer goes
// into the list, and this is run again. Constantinople's file is older, and is never touched here.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [tree, check] = process.argv.slice(2);
if (!tree) throw new Error("node lists.mjs <folder> [--check]");
const lists = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../../theology/lines");
const to = path.join(tree, "data/history/succession");
const FIELDS = ["saint", "name", "served", "feast", "within", "page"];
const only = (s) => ({ publisher: s.publisher, title: s.title, url: s.url, ...(s.rows ? { rows: s.rows } : {}), read: s.read });

let men = 0;
let wrong = 0;
for (const file of fs.readdirSync(lists).filter((f) => f.endsWith(".json")).sort()) {
  const list = JSON.parse(fs.readFileSync(path.join(lists, file), "utf8"));
  const rows = list.rows.map((r) => Object.fromEntries(FIELDS.filter((f) => r[f] !== undefined).map((f) => [f, r[f]])));
  const head = {
    _note: `Written by docs/plans/v2.1/desktop/history/lists.mjs from docs/plans/theology/lines/${file}, where each name and year stands beside what its sources print. Never corrected here.`,
    see: list.see,
    source: only(list.source),
    ...(list.then ? { then: list.then.map(only) } : {}),
  };
  const text = `${JSON.stringify(head, null, 1).slice(0, -2)},\n "rows": [\n${rows.map((r) => `  ${JSON.stringify(r)}`).join(",\n")}\n ]\n}\n`;
  JSON.parse(text);
  men += rows.length;
  const at = path.join(to, file);
  if (check) {
    const same = fs.existsSync(at) && fs.readFileSync(at, "utf8") === text;
    if (!same) wrong += 1;
    console.log(`${same ? "the list " : "DIFFERS  "} ${file}  ${rows.length} men`);
  } else {
    fs.writeFileSync(at, text);
    console.log(`written  ${file}  ${rows.length} men, ${(text.length / 1024).toFixed(0)} KB`);
  }
}
console.log(`${men} men in eleven lines`);
process.exit(wrong ? 1 : 0);
