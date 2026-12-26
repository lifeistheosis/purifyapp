// The day each page of the website last changed, for the sitemap (2026-12-24; lib/seo/pageWords.server.ts says why).
//
//   node scripts/page-dates.mjs            before a website round, in the tree that is about to be pushed: every page whose
//                                          words are new since the last round takes today's day. Commit the file.
//   node scripts/page-dates.mjs --check    names the pages that are waiting for a day, and fails if there is one.
//   node scripts/page-dates.mjs --day 2026-12-25    another day than today's.
//
// The push guard runs --check on a push to main (scripts/push-guard.mjs).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import "./lib/register-alias.mjs";

process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
const FILE = "data/seo/page-dates.json";
const args = process.argv.slice(2);
const today = args.includes("--day") ? args[args.indexOf("--day") + 1] : new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(today ?? "")) {
  console.error("A day is written 2026-12-25.");
  process.exit(2);
}

const { pagesWithWords, printOf } = await import("@/lib/seo/pageWords.server");
const kept = JSON.parse(fs.readFileSync(FILE, "utf8"));
const pages = pagesWithWords()
  .map(({ path: at, words }) => ({ at, print: printOf(words), was: kept.pages[at] }))
  .sort((a, b) => (a.at < b.at ? -1 : 1));
const changed = pages.filter((p) => p.was?.[0] !== p.print);
const gone = Object.keys(kept.pages).filter((at) => !pages.some((p) => p.at === at));

if (args.includes("--check")) {
  if (!changed.length && !gone.length) {
    console.log(`page dates: all ${pages.length} are true.`);
  } else {
    const left = gone.length ? `, ${gone.length} are gone` : "";
    console.log(`page dates: ${changed.length} pages have new words and no day yet${left}. Run node scripts/page-dates.mjs and commit ${FILE}.`);
    for (const at of [...changed.map((c) => c.at), ...gone].slice(0, 12)) console.log(`  ${at}`);
    process.exitCode = 1;
  }
} else {
  const rows = pages.map((p) => `    ${JSON.stringify(p.at)}: ["${p.print}", "${p.was?.[0] === p.print ? p.was[1] : today}"]`);
  fs.writeFileSync(FILE, `{\n  "_comment": ${JSON.stringify(kept._comment)},\n  "pages": {\n${rows.join(",\n")}\n  }\n}\n`);
  console.log(`page dates: ${changed.length} of ${pages.length} pages take ${today}${gone.length ? `, ${gone.length} gone` : ""}.`);
}
