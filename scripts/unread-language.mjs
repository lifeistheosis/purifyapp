// What Purify's words in a language no native reader has read yet still lack (lib/i18n/unread/, Kurmanji the first;
// docs/plans/update-notes/admin/kurmanji/README.md). Such a language is in Ven's own build alone, so nobody who adds or
// changes a line of English needs to write it there: this finds the line afterwards.
//
//   node scripts/unread-language.mjs [kmr]    lines it has not got, lines whose English changed since, lines no longer used
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { waitingParts } from "./lib/waiting-words.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Lines that are a prayer, a hymn or Scripture themselves. They stay in English in such a language until a priest or a
 * native speaker has read them (.claude/rules/content.md, "A new language waits for its reader").
 */
export const PRAYERS_HELD = [
  "prayers.today.jesusPrayerText", "prayers.personalPage.theotokosLine", "prayers.heart.line1", "prayers.heart.line2", "prayers.heart.line3",
  "prayers.rope.lineTheotokos", "prayers.rope.lineJesusShort", "prayers.rope.lineTrisagion", "prayers.commemorate.living", "prayers.eyebrow",
  "calendar.colophon.prayers", "calendar.colophon.glory", "footer.glory", "wrappedNew.last.glory", "shop.memoryEternal", "today.paschaToday",
  "widget.season.pascha.title", "widget.season.pascha.line", "widget.season.nativity.title", "widget.season.nativity.line",
  "ui.lordJesusChristOurGod", "ui.prayWithoutCeasing", "ui.throughThePrayersOfOur", "ui.ehreSeiGottFR", "study.colophon1", "study.colophon2",
  "saints.intercessionPetition", "saints.intercessionPetitionHer", "saints.intercessionPetitionTheir", "saints.intercessionPetitionPair",
];

/** Lines only testers see, in English in every language (lib/i18n/__tests__/catalogs.test.ts). */
const TESTERS = ["testers.", "wrappedNew.try.", "plusNew.asNew"];

/** What a language owes, set against English now and English as it was when the language was last written. */
export function owed(own, english, before, waiting = []) {
  const free = (key) => PRAYERS_HELD.includes(key) || TESTERS.some((part) => key.startsWith(part)) || waiting.some((part) => key.startsWith(`${part}.`));
  return {
    missing: Object.keys(english).filter((key) => !(key in own) && !free(key)),
    changed: Object.keys(own).filter((key) => key in english && key in before && english[key] !== before[key]),
    unused: Object.keys(own).filter((key) => !(key in english)),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const code = process.argv[2] ?? "kmr";
  const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });
  const file = `lib/i18n/unread/${code}.json`;
  const read = (at) => JSON.parse(fs.readFileSync(path.join(ROOT, at), "utf8"));
  const english = read("lib/i18n/messages/en.json");
  const written = git("log", "-1", "--format=%H", "--", file).trim();
  const before = written ? JSON.parse(git("show", `${written}:lib/i18n/messages/en.json`)) : english;
  const own = read(file);
  const { missing, changed, unused } = owed(own, english, before, waitingParts(ROOT));
  console.log(`${code}: ${Object.keys(own).length} lines, last written in ${written.slice(0, 9) || "no commit yet"}`);
  for (const key of missing) console.log(`  not there   ${key} | ${english[key]}`);
  for (const key of changed) console.log(`  changed     ${key} | ${before[key]} -> ${english[key]} | ${own[key]}`);
  for (const key of unused) console.log(`  not used    ${key} | ${own[key]}`);
  console.log(missing.length + changed.length + unused.length ? "These are Admin's to write." : "It lacks nothing.");
}
