// The Gospels in Lent, 2027: which chapters stand on which of the forty days (N76).
//
//   node docs/plans/update-notes/lent/forty-days.mjs          prints the table of forty-days.md
//   node docs/plans/update-notes/lent/forty-days.mjs --json   prints the days as JSON
//
// Each Gospel begins on its own day and keeps whole chapters. Inside a Gospel the chapters are parted so that
// every day is as near that Gospel's own average as it can be, by the length of Heart's recordings
// (data/readAloud/seconds.json). The days run from Clean Monday to the Friday before Lazarus Saturday, as the
// app's own count of the forty days does (lib/widget/dayTable.ts, lib/profile/earned.ts).
import { readFileSync } from "node:fs";

const seconds = JSON.parse(readFileSync(new URL("../../../../data/readAloud/seconds.json", import.meta.url), "utf8"));

/** Book, its chapters, and how many of the forty days it takes. */
const GOSPELS = [
  ["matthew", "Matthew", 28, 11],
  ["mark", "Mark", 16, 7],
  ["luke", "Luke", 24, 13],
  ["john", "John", 21, 9],
];
export const CLEAN_MONDAY = Date.UTC(2027, 2, 15);
const DAY = 86_400_000;

/** The parts of a row of lengths, each as near the average as whole chapters allow. */
function partsOf(lengths, parts) {
  const n = lengths.length;
  const upTo = [0];
  for (const x of lengths) upTo.push(upTo[upTo.length - 1] + x);
  const average = upTo[n] / parts;
  const best = Array.from({ length: parts + 1 }, () => Array(n + 1).fill(Infinity));
  const cut = Array.from({ length: parts + 1 }, () => Array(n + 1).fill(0));
  best[0][0] = 0;
  for (let p = 1; p <= parts; p++)
    for (let i = p; i <= n; i++)
      for (let j = p - 1; j < i; j++) {
        const cost = best[p - 1][j] + (upTo[i] - upTo[j] - average) ** 2;
        if (cost < best[p][i]) [best[p][i], cut[p][i]] = [cost, j];
      }
  const out = [];
  for (let p = parts, i = n; p > 0; i = cut[p][i], p--) out.unshift([cut[p][i] + 1, i]);
  return out;
}

export const DAYS = GOSPELS.flatMap(([book, name, chapters, days]) => {
  const lengths = Array.from({ length: chapters }, (_, i) => {
    const s = seconds[`${book}/${i + 1}`];
    if (!(s > 0)) throw new Error(`no recording for ${book} ${i + 1}`);
    return s;
  });
  return partsOf(lengths, days).map(([from, to]) => ({
    book,
    from,
    to,
    label: from === to ? `${name} ${from}` : `${name} ${from} ${to - from === 1 ? "and" : "to"} ${to}`,
    seconds: lengths.slice(from - 1, to).reduce((a, b) => a + b, 0),
  }));
}).map((d, i) => ({ day: i + 1, date: new Date(CLEAN_MONDAY + i * DAY).toISOString().slice(0, 10), ...d }));

if (DAYS.length !== 40) throw new Error(`${DAYS.length} days, not forty`);

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  if (process.argv.includes("--json")) console.log(JSON.stringify(DAYS, null, 1));
  else {
    const week = { 0: "Sunday", 1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday", 6: "Saturday" };
    console.log("| Day | Date | Read or hear | Minutes |\n|---|---|---|---|");
    for (const d of DAYS) {
      const at = new Date(`${d.date}T12:00:00Z`);
      const when = `${week[at.getUTCDay()]}, ${at.getUTCMonth() === 2 ? "March" : "April"} ${at.getUTCDate()}`;
      console.log(`| ${d.day} | ${when} | ${d.label} | ${Math.round(d.seconds / 60)} |`);
    }
    const all = DAYS.reduce((a, d) => a + d.seconds, 0);
    const by = DAYS.map((d) => d.seconds).sort((a, b) => a - b);
    console.error(
      `${DAYS.reduce((a, d) => a + d.to - d.from + 1, 0)} chapters, ${(all / 3600).toFixed(2)} hours, ` +
        `${(all / 60 / 40).toFixed(1)} minutes a day; shortest ${(by[0] / 60).toFixed(1)}, longest ${(by[39] / 60).toFixed(1)}`,
    );
  }
}
