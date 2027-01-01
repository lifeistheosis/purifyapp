// The day's own Epistle and Gospel by the official list, with their words, for choosing a verse of the day.
//   node --experimental-strip-types --no-warnings --import ./scripts/lib/register-alias.mjs docs/plans/update-notes/reader/verses/readings.mjs 2027-02-01 2027-02-28 [--short, the references alone]
import fs from "node:fs";
import { END_OF_CHAPTER, officialDay } from "@/lib/calendar/officialReadings";
import { leadingOfficialPair } from "@/lib/calendar/orthodox";

const [from, to, how] = process.argv.slice(2), used = new Map(), short = how === "--short";
for (const [d, p] of Object.entries(JSON.parse(fs.readFileSync("data/today/verse-picks.json", "utf8")).picks)) used.set(`${p.book} ${p.chapter}:${p.verse}`, d);
const chapter = (b, c) => JSON.parse(fs.readFileSync(`data/bible/${b}/${c}.json`, "utf8")).verses;
const show = (what, r) => {
  if (!r) return;
  console.log(`  ${what}: ${r.raw}${r.label ? ` (${r.label})` : ""}`);
  if (short) return;
  for (const s of r.segments) for (const v of chapter(s.book, s.chapter)) if (v.n >= s.from && (s.to === END_OF_CHAPTER || v.n <= s.to)) console.log(`    ${s.chapter}:${v.n}${used.has(`${s.book} ${s.chapter}:${v.n}`) ? " [USED]" : ""} ${v.text.replace(/\s+/g, " ").trim()}`);
};
for (let t = Date.parse(`${from}T12:00:00Z`); t <= Date.parse(`${to}T12:00:00Z`); t += 86400000) {
  const date = new Date(t), key = date.toISOString().slice(0, 10), day = officialDay(key), lead = leadingOfficialPair(date);
  console.log(`\n## ${key} ${date.toUTCString().slice(0, 3)}${day ? "" : " (not in the list)"}`);
  if (!day) continue;
  show("Epistle", day.epistle); show("Gospel", day.gospel);
  if (lead?.gospel && lead.gospel !== day.gospel) { console.log("  the feast leads:"); show("Epistle", lead.epistle); show("Gospel", lead.gospel); }
}
