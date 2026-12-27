// words.mjs <checkout> : what the app's 21 catalogs already say of the Apostles, their cities and today's bishop, for whoever
//   writes the words of "Where did the Church of the Apostles go?" in the 20 other languages. Nothing here is translated: every
//   word is the app's own, with the key it stands under. Writes words.md beside this file.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(process.argv[2] ?? "."), here = path.dirname(fileURLToPath(import.meta.url));
const L = ["ar", "bg", "de", "el", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];
const NAME = { ar: "Arabic", bg: "Bulgarian", de: "German", el: "Greek", es: "Spanish", fil: "Filipino", fr: "French", hu: "Hungarian", id: "Indonesian", it: "Italian", ka: "Georgian", ne: "Nepali", pl: "Polish", pt: "Portuguese", ro: "Romanian", ru: "Russian", sr: "Serbian", tr: "Turkish", uk: "Ukrainian", ur: "Urdu" };
const M = Object.fromEntries(["en", ...L].map((l) => [l, JSON.parse(fs.readFileSync(path.join(root, `lib/i18n/messages/${l}.json`), "utf8"))]));
const PARTS = [
  ["The four Apostles", [["readAloud.cover.james", "St. James"], ["readAloud.cover.peter", "St. Peter"], ["readAloud.cover.mark", "St. Mark"], ["study.history.succession.door", "St. Andrew, in a sentence"]]],
  ["The four cities", [["onboard.church.jerusalem", "Jerusalem, in its Church's name"], ["reading.tradition.antioch", "Antioch, whole"], ["onboard.church.alexandria", "Alexandria, in its Church's name"], ["creed.constantinople", "Constantinople, with a year"]]],
  ["Today", [["study.history.succession.title", "Bartholomew, in a sentence"], ["onboard.week.ignatius", "how it says \"St.\""], ["saints.group.apostles", "Apostles"], ["study.history.succession.today", "Today, whole"]]],
  ["The lands of the small line", [["onboard.church.cyprus", "Cyprus"], ["onboard.church.greece", "Greece"], ["onboard.church.georgia", "Georgia"], ["onboard.church.bulgaria", "Bulgaria"], ["church.russia", "Russia"], ["onboard.church.serbia", "Serbia"], ["onboard.church.romania", "Romania"]]],
];
const cell = (s) => (s ?? "(none)").replaceAll("|", "\\|");
let out = `# What the 21 languages say already

For "Where did the Church of the Apostles go?" (Four Apostles). Every word below stands in the app's own catalogs (\`lib/i18n/messages/\`), under the key at the head of its column. Nothing here was translated for this page. Read by \`words.mjs\` (\`node words.mjs <checkout>\`) on ${new Date().toISOString().slice(0, 10)}.

A word in another case or inside a sentence shows how the app spells the name, and not the form to set alone.

**History's new page changes two of these keys** (\`study.history.succession.door\` and \`.title\`, note 72). This is how they stood before it.
`;
for (const [title, keys] of PARTS) {
  out += `\n## ${title}\n\n| | ${keys.map(([k, says]) => `${says}<br>\`${k}\``).join(" | ")} |\n|---|${keys.map(() => "---|").join("")}\n`;
  for (const l of ["en", ...L]) out += `| ${l === "en" ? "English" : NAME[l]} | ${keys.map(([k]) => cell(M[l][k])).join(" | ")} |\n`;
}
fs.writeFileSync(path.join(here, "words.md"), out);
const missing = PARTS.flatMap(([, k]) => k).flatMap(([k]) => L.filter((l) => !M[l][k]).map((l) => `${l}:${k}`));
console.log("languages", L.length, "missing", missing.length ? missing.join(", ") : "none");
