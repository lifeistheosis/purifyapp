// What the held patches change, day by day, from 2026 to 2036, on both calendars.
//
//   R="node --experimental-strip-types --no-warnings --import ./scripts/lib/register-alias.mjs"
//   $R docs/plans/v2.1/theophany-fast/days.mjs dump > before.tsv     in the repository as it is
//   $R docs/plans/v2.1/theophany-fast/days.mjs dump > after.tsv      in a copy with the patches in
//   node docs/plans/v2.1/theophany-fast/days.mjs table before.tsv after.tsv > docs/plans/v2.1/theophany-fast/days.md
//
// `table` stops when any other day has moved.
import { readFileSync } from "node:fs";

const DAY = 86_400_000;
const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH = ["January", "December"];
const SAY = { strict: "strict", "wine-oil": "wine and oil", fish: "fish", "fast-free": "free", normal: "no fast" };

const [mode, before, after] = process.argv.slice(2);

if (mode === "dump") {
  const { fastingStatus } = await import("@/lib/calendar/orthodox");
  for (const [style, pascha] of [["new", "orthodox"], ["old", "orthodox"], ["new", "western"]]) {
    for (let t = Date.UTC(2026, 0, 1, 12); t <= Date.UTC(2036, 11, 31, 12); t += DAY) {
      const day = new Date(t);
      const f = fastingStatus(day, style, pascha);
      console.log([style, pascha, day.toISOString().slice(0, 10), f.kind, f.ruleId].join("\t"));
    }
  }
} else if (mode === "table") {
  const load = (file) => new Map(readFileSync(file, "utf8").trim().split("\n").map((l) => { const [style, pascha, iso, kind, rule] = l.split("\t"); return [`${style} ${pascha} ${iso}`, { style, pascha, iso, kind, rule }]; }));
  const a = load(before);
  const b = load(after);
  if (a.size !== b.size) throw new Error("not the same days");
  /** The day on the reader's own calendar: thirteen days earlier by the Old. */
  const church = (d) => new Date(Date.parse(`${d.iso}T12:00:00Z`) - (d.style === "old" ? 13 * DAY : 0));
  const partOf = (d) => {
    const c = church(d);
    const [m, n] = [c.getUTCMonth(), c.getUTCDate()];
    return m === 0 && (n === 5 || n === 6) ? "january" : m === 11 && n >= 20 && n <= 24 ? "december" : null;
  };
  const moved = [];
  for (const [key, was] of a) {
    const is = b.get(key);
    if (was.kind === is.kind && was.rule === is.rule) continue;
    if (!partOf(was)) throw new Error(`another day moved: ${key}, ${was.kind} to ${is.kind}`);
    moved.push({ ...was, to: is.kind, part: partOf(was) });
  }
  const cell = (d) => {
    const at = new Date(`${d.iso}T12:00:00Z`);
    return `${WEEK[at.getUTCDay()]}, ${MONTH[at.getUTCMonth() === 0 ? 0 : 1]} ${at.getUTCDate()}: ${SAY[d.kind]} to **${SAY[d.to]}**`;
  };
  const rows = (part) => {
    const out = [];
    for (let year = 2026; year <= 2036; year++) {
      const of = (style) => moved.filter((d) => d.part === part && d.pascha === "orthodox" && d.style === style && d.iso.startsWith(String(year))).map(cell).join("<br>") || "nothing";
      out.push(`| ${year} | ${of("new")} | ${of("old")} |`);
    }
    return out;
  };
  const count = (part, style) => moved.filter((d) => d.part === part && d.pascha === "orthodox" && d.style === style).length;
  const finland = moved.filter((d) => d.pascha === "western");
  const same = finland.length === moved.filter((d) => d.pascha === "orthodox" && d.style === "new").length && finland.every((d) => moved.some((x) => x.pascha === "orthodox" && x.style === "new" && x.iso === d.iso && x.to === d.to));
  if (!same) throw new Error("Finland's days are not the New Calendar's");
  const days = [...a.values()].filter((d) => d.pascha === "orthodox").length;
  const head = ["| Year | New Calendar | Old Calendar |", "| --- | --- | --- |"];
  console.log(
    [
      "# What the two held patches change, day by day",
      "",
      `Made by \`days.mjs\`. Every day from January 1, 2026 to December 31, 2036 on both calendars, ${days.toLocaleString("en-US")} in all, with`,
      "and without the patches. The days below move and no other does. With Finland's Pascha the same days move as on",
      "the New Calendar. Years and dates are the phone's.",
      "",
      `## January 5 and 6 (questions 1 and 2): ${count("january", "new")} days on the New Calendar, ${count("january", "old")} on the Old`,
      "",
      "By the Old Calendar they are January 18 and 19. Theophany itself moves only on a Wednesday or a Friday.",
      "",
      ...head,
      ...rows("january"),
      "",
      `## December 20 to 24 on a Saturday or a Sunday (question 3): ${count("december", "new")} days on the New Calendar, ${count("december", "old")} on the Old`,
      "",
      "By the Old Calendar they are January 2 to 6.",
      "",
      ...head,
      ...rows("december"),
    ].join("\n"),
  );
} else {
  console.error("dump, or table <before.tsv> <after.tsv>");
  process.exit(1);
}
