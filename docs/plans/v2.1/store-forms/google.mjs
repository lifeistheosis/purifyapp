// Google Play's Data safety form, filled in from a file: Play Console, App content, Data safety, "Export to CSV" gives
// Google's own file with what stands there today. This writes our answers (google.json) into a copy of it, to be taken in
// with "Import from CSV" on the same page. Nothing is sent from here, and Edgar reads Google's preview before he submits.
//   node docs/plans/v2.1/store-forms/google.mjs <Google's file> <the filled one>
// It says what changes against today, and names every question it does not know, which keeps the answer it has.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [from, to] = process.argv.slice(2);
if (!from || !to) {
  console.error("node google.mjs <Google's file> <the filled one>");
  process.exit(2);
}
const ours = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "google.json"), "utf8"));

function read(text) {
  const rows = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const row = rows[rows.length - 1];
    if (quoted) {
      if (c !== '"') row[row.length - 1] += c;
      else if (text[i + 1] === '"') row[row.length - 1] += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  if (rows[rows.length - 1].join("") === "") rows.pop();
  return rows;
}
const cell = (v) => (/[",\r\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);

const raw = fs.readFileSync(from, "utf8");
const bom = raw.startsWith("\ufeff") ? "\ufeff" : "";
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
const rows = read(raw.slice(bom.length));
if (!/^Question ID/.test(rows[0][0]) || !/^Response value/.test(rows[0][2])) {
  console.error("This is not Google's file: its first row should begin with Question ID, Response ID, Response value.");
  process.exit(1);
}

const seen = new Set();
const unknown = new Map();
const changes = [];
const isYes = (v) => /^true$/i.test(v.trim());
for (const row of rows.slice(1)) {
  const [question, answer, before] = row;
  let after;
  const use = /^PSL_DATA_USAGE_RESPONSES:(\w+):(\w+)$/.exec(question);
  if (question in ours.top) after = ours.top[question] ? "TRUE" : "FALSE";
  else if (/^PSL_DATA_TYPES_/.test(question)) {
    after = answer in ours.kinds ? "TRUE" : "";
    if (after) seen.add(answer);
  } else if (use) {
    const kind = ours.kinds[use[1]];
    const asked = use[2].replace(/^PSL_/, "");
    if (!kind) after = "";
    else if (asked === "DATA_USAGE_COLLECTION_AND_SHARING") after = answer === "PSL_DATA_USAGE_ONLY_COLLECTED" ? "TRUE" : "";
    else if (asked === "DATA_USAGE_EPHEMERAL") after = "FALSE";
    else if (asked === "DATA_USAGE_USER_CONTROL") after = answer === `PSL_DATA_USAGE_USER_CONTROL_${kind.required ? "REQUIRED" : "OPTIONAL"}` ? "TRUE" : "";
    else if (asked === "DATA_USAGE_COLLECTION_PURPOSE") after = kind.why.includes(answer) ? "TRUE" : "";
    else if (asked === "DATA_USAGE_SHARING_PURPOSE") after = "";
  }
  if (after === undefined) {
    unknown.set(question, [...(unknown.get(question) ?? []), `${answer || "(answer)"} = ${before || "empty"}`]);
    continue;
  }
  if (isYes(before) !== isYes(after)) changes.push(`${isYes(after) ? "yes" : "no "}  ${(row[4] ?? question).replaceAll("\n", ": ")}`);
  row[2] = after;
}
const missing = Object.keys(ours.kinds).filter((k) => !seen.has(k));
fs.writeFileSync(to, bom + rows.map((r) => r.map(cell).join(",")).join(eol) + eol);

console.log(`${rows.length - 1} rows, ${changes.length} change against today:`);
for (const c of changes) console.log(`  ${c}`);
if (unknown.size) console.log(`\nLeft as they are, since our answers do not know them (${unknown.size}):`);
for (const [q, a] of unknown) console.log(`  ${q}: ${a.slice(0, 8).join("; ")}`);
if (missing.length) {
  console.log(`\nNOT IN GOOGLE'S FILE: ${missing.join(", ")}`);
  process.exit(1);
}
