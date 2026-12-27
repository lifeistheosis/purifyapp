// Checks the lines of bishops in this folder, and writes README.md's tables from them.
//
//   node docs/plans/theology/lines/check.mjs            every line; one that fails ends it with 1
//   node docs/plans/theology/lines/check.mjs antioch    one line
//   node docs/plans/theology/lines/check.mjs --write    the same, then README.md's tables anew
//   ... --at <folder>                                   the lines of another folder, before they are saved here
//
// What a file holds, and what is asked of it, is in README.md, "The shape".

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../../../..");
const NOW = 2026;
/** How far an "about" may be from the year beside it before the years between count as empty, and how far two men of one decade may cross. */
const ABOUT = 3;
const DECADE = 9;
const MONTHS = { January: 31, February: 29, March: 31, April: 30, May: 31, June: 30, July: 31, August: 31, September: 30, October: 31, November: 30, December: 31 };
/** Witnesses of whom one alone makes nobody a saint here (README.md, "How a line is made", 4), by whom they copy: two of one number are one witness. */
const LESSER = { encyclopedia: 1, "greek-books": 1, makarios: 1, greek: 2, english: 3, azbyka: 4 };
/** A saint's own Church: its list, its calendar, an act of its Synod. A saint without one of these waits for question 2 of for-a-priest.md. */
const OWN = {
  jerusalem: ["jerusalem"],
  antioch: ["antioch"],
  alexandria: ["alexandria"],
  rome: ["rome", "martyrology"],
  cyprus: ["cyprus"],
  greece: ["greece", "diakonia", "chalkida"],
  georgia: ["georgia"],
  bulgaria: ["bulgaria"],
  russia: ["synod", "list", "russian"],
  serbia: ["book", "hierarchs", "calendar", "prologue", "assembly"],
  romania: ["patriarchate", "calendar", "list"],
};
/** The two who were once condemned, and later glorified: question 9. */
const CONDEMNED = { alexandria: "Kyrillos III Loukaris", romania: "Gavriil Bănulescu-Bodoni" };
/** Of the saints who have no page in the app yet, those whom most readers know, the best known first. Our own judgment, for whoever writes the lives. */
const KNOWN = [
  ["cyprus", "Barnabas the Apostle"], ["russia", "Tikhon"], ["russia", "Alexis"], ["russia", "Hermogenes"], ["russia", "Job"], ["russia", "Jonah"],
  ["jerusalem", "Symeon"], ["antioch", "Babylas"], ["alexandria", "Dionysios"], ["jerusalem", "Makarios I"], ["greece", "Hierotheus"], ["russia", "Macarius"],
  ["romania", "Antim the Iberian"], ["bulgaria", "Euthymius"], ["russia", "Michael"], ["serbia", "Arsenije I"], ["jerusalem", "Narcissos I"], ["jerusalem", "Alexander"],
  ["antioch", "Euodius"], ["georgia", "Ambrosi"], ["rome", "Damasus I"], ["rome", "Callistus I"], ["rome", "Cornelius"], ["rome", "Julius I"], ["rome", "Stephen I"],
  ["rome", "Innocent I"], ["rome", "Agapetus I"], ["antioch", "Flavian"], ["antioch", "Philogonius"], ["antioch", "Ephraim"], ["alexandria", "Eulogius"],
  ["alexandria", "Proterius"], ["jerusalem", "Elijah I"], ["jerusalem", "Zacharias"], ["russia", "Hilarion"], ["russia", "Cyprian"], ["russia", "Photius"],
  ["georgia", "Kirion II (Sadzaglishvili)"], ["cyprus", "Herakleidios"], ["serbia", "Danilo II"], ["serbia", "Jevstatije I"], ["romania", "Iachint"], ["greece", "Michael Choniates"],
];
/**
 * Constantinople's line, as the design's own chat counted it (note 72). Two of its saints have a picture on their page that is not
 * theirs: the one is St. Alexander's, the other the Council of 381. For seven the design has found an icon, not live yet.
 */
const COUNTED = "docs/plans/v2.1/suggestions/notes/72-orthodox-history/line-counted.json";
const NOT_HIS = ["John IV the Fasting", "Nectarius"];
const FOUND = ["Nectarius", "Arsacius", "Atticus", "Maximian", "Flavian", "Gennadios I", "John IV the Fasting"];
/** By age, never by rank. Only files of these names are read. */
const ORDER = ["jerusalem", "antioch", "alexandria", "rome", "constantinople", "cyprus", "greece", "georgia", "bulgaria", "russia", "serbia", "romania"];

/**
 * Every term in a string of years: { from, to, fromAbout, toAbout }. An end the source does not know ("748-?") is
 * null, and so is the end of a man who serves today ("2004-"), who is `today`. Null for what is not years.
 * A decade counts from its first year to its last: "420s", "late 420s", "320s-360s".
 */
export function terms(text) {
  const out = [];
  for (const part of String(text).split(/[,;]\s*/)) {
    const t = part.replace(/[–—]/g, "-").replace(/\([^)]*\)/g, "").trim();
    if (!t || t === "?") continue;
    const end = "(\\?|(?:(?:c\\.|before|after) ?)?\\d{1,4}\\??|(?:(?:early|late) )?\\d{1,3}0s)";
    const decade = (s, last) => (/^early/.test(s) ? [0, 4] : /^late/.test(s) ? [5, 9] : [0, 9])[last ? 1 : 0];
    const year = (s, last) => (!s || s === "?" ? null : Number(s.replace(/\D/g, "")) + (/0s$/.test(s) ? decade(s, last) : 0));
    const about = (s) => !!s && /c\.|\?|before|after|0s$/.test(s);
    let m;
    if ((m = new RegExp(`^${end}\\s*-\\s*${end}$`).exec(t))) out.push({ from: year(m[1]), to: year(m[2], true), fromAbout: about(m[1]), toAbout: about(m[2]) });
    else if ((m = new RegExp(`^${end}\\s*-$`).exec(t))) out.push({ from: year(m[1]), to: null, fromAbout: about(m[1]), toAbout: false, today: true });
    else if ((m = new RegExp(`^${end}$`).exec(t))) out.push({ from: year(m[1]), to: year(m[1], true), fromAbout: about(m[1]), toAbout: about(m[1]) });
    else if ((m = /^(?:after|from) (\d{1,4})$/.exec(t))) out.push({ from: +m[1], to: null, fromAbout: true, toAbout: true });
    else if ((m = /^(?:before|until|to) (\d{1,4})$/.exec(t))) out.push({ from: null, to: +m[1], fromAbout: true, toAbout: true });
    else if ((m = /^(\d{1,2})(?:st|nd|rd|th) century$/.exec(t))) out.push({ from: (+m[1] - 1) * 100 + 1, to: +m[1] * 100, fromAbout: true, toAbout: true });
    else return null;
  }
  return out;
}

const digits = (s) =>
  String(s)
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));

/** Every year in a list's words, each as the set of years it may be ("324/25"), with days, months and lengths of time left out. */
function yearsIn(s) {
  const t = digits(s)
    .replace(/\b\d{1,2}\.\d{1,2}\.(?=\s*\d)/g, " ")
    .replace(/\b\d{1,2}(?:st|nd|rd|th)?\.? (?=(?:Jan|Feb|Mar|Apr|May|June?|July?|Aug|Sept?|Oct|Nov|Dec)[a-z]*\b)/g, " ")
    .replace(/\b((?:Jan|Feb|Mar|Apr|May|June?|July?|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?) \d{1,2}(?:,|(?= *[-–]))/g, "$1 ")
    .replace(/\b\d+ (?:months?|days?|years?)\b/g, " ")
    .replace(/\b\d{1,2}(?:st|nd|rd|th)\b/g, " ");
  return (t.match(/\d{1,4}(?:\/\d{1,4})?/g) ?? []).map((y) => {
    const [a, b] = y.split("/");
    return b ? [Number(a), Number(a.slice(0, Math.max(0, a.length - b.length)) + b)] : [Number(a)];
  });
}

/** The years a list gives by the century and its tens, as "V ს-ის 20-30-იანი" and "20-30-е гг. V в." for the 420s to the 430s. */
function decadesIn(s) {
  const one = { I: 1, V: 5, X: 10 };
  const roman = (r) => [...r].reduce((n, c, i) => n + (one[c] < (one[r[i + 1]] ?? 0) ? -one[c] : one[c]), 0);
  const centuries = [...s.matchAll(/\b([IVX]+)(?= ?(?:ს-ის|в\.|- ))/g)].map((m) => (roman(m[1]) - 1) * 100);
  const hundreds = centuries.length ? centuries : yearsIn(s).flat().filter((y) => y > 99).map((y) => y - (y % 100));
  const tens = [...s.matchAll(/(?<!\d)([1-9]0)(?=-\d0|-იან|-е|-х)/g)].map((m) => Number(m[1]));
  return hundreds.flatMap((h) => [h, ...tens.map((d) => h + d)]);
}

export function check(line) {
  const bad = [];
  const say = (m) => bad.push(m);
  const { rows = [], marks = {}, gaps = [], overlaps = [], left = [], notMarked = [], outOfOrder = [], sure = [], sameName = [] } = line;
  const source = (s, where) => {
    for (const k of ["publisher", "title", "url", "read"]) if (!s?.[k]) say(`${where} has no ${k}`);
    if (/wiki/i.test(`${s?.publisher} ${s?.url}`)) say(`${where} is a wiki, which never stands as a source`);
    if (s?.read && !/^2026-12-\d\d$/.test(s.read)) say(`${where}: the day it was read is not a day of this job`);
  };
  for (const k of ["_note", "see", "church", "backTo"]) if (!line[k]) say(`no ${k}`);
  source(line.source, "source");
  if (!line.second?.length) say("no second list");
  for (const k of ["then", "second", "also"]) for (const [i, s] of (line[k] ?? []).entries()) source(s, `${k} ${i + 1}`);
  for (const s of line.then ?? []) if (!s.rows) say(`"${s.title}" is followed for some rows, and it is not said which`);
  for (const [k, s] of Object.entries(marks)) source(s, `mark "${k}"`);

  const seen = new Set();
  let last = Infinity;
  const spans = [];
  for (const [i, r] of rows.entries()) {
    const who = `${r.name || "row " + (i + 1)}`;
    if (typeof r.saint !== "boolean" || typeof r.name !== "string" || !r.name.trim() || typeof r.served !== "string" || typeof r.feast !== "string") say(`${who}: saint, name, served and feast are not all there`);
    if (/^(St\.?|Saint)\s/.test(r.name)) say(`${who}: "St." belongs to the mark, not to the name`);
    if (seen.has(r.name) && !sameName.some((s) => s.name === r.name && s.why)) say(`${who} stands twice`);
    seen.add(r.name);
    if (typeof r.own !== "string") say(`${who}: his words in the first list are missing`);
    else if (!r.own.trim() && !r.why) say(`${who}: the first list does not have him, and no reason is given`);
    if (typeof r.second !== "string") say(`${who}: what the second list says is missing ("" where it does not have him)`);
    if (r.saint && !r.mark?.length) say(`${who}: a saint, and nobody's mark`);
    if (r.mark?.length && r.mark.every((k) => LESSER[k]) && new Set(r.mark.map((k) => LESSER[k])).size < 2) say(`${who}: a saint by one lesser witness alone (${r.mark.join(", ")})`);
    if (!r.saint && (r.mark?.length || r.feast || r.elsewhere || r.page)) say(`${who}: a mark, a feast or a page, and not a saint`);
    for (const k of r.mark ?? []) if (!marks[k]) say(`${who}: mark "${k}" names no source`);
    if (r.feast) {
      const m = /^([A-Z][a-z]+) (\d{1,2})$/.exec(r.feast);
      if (!m || !(+m[2] >= 1 && +m[2] <= (MONTHS[m[1]] ?? 0))) say(`${who}: "${r.feast}" is not a day`);
    }
    if (r.page && !pages().has(r.page)) say(`${who}: the app has no saint's page "${r.page}"`);
    if (r.within) {
      const w = terms(r.within)?.[0];
      if (r.served) say(`${who}: years of his own, and years with others`);
      if (!w || w.from === null || w.to === null) say(`${who}: "${r.within}" is not a stretch of years`);
      else {
        if (rows.filter((o) => o.within === r.within).length < 2) say(`${who}: the years ${r.within} are said to be given for several, and he stands alone`);
        if (w.from > last && !outOfOrder.some((o) => o.name === r.name)) say(`${who} (within ${r.within}) stands below a man who began in ${last}`);
        last = Math.min(last, w.from);
        if (rows[i + 1]?.within !== r.within) spans.push({ name: `those of ${r.within}`, from: w.from, to: w.to, fromAbout: false, toAbout: false, i });
      }
    }
    const t = terms(r.served);
    if (!t) say(`${who}: "${r.served}" is not years`);
    else if (t.length) {
      for (const { from: a, to: b, today, fromAbout, toAbout } of t) {
        if (a !== null && b !== null && b < a) say(`${who}: ${a}-${b} runs backwards`);
        spans.push({ name: r.name, from: a ?? b, to: b ?? (today ? NOW : a), fromAbout: fromAbout || a === null, toAbout: toAbout || (b === null && !today), decade: /0s\b/.test(r.served), i });
      }
      const from = Math.min(...t.map(({ from: a, to: b }) => a ?? b));
      if (from > last && !outOfOrder.some((o) => o.name === r.name)) say(`${who} (${r.served}) stands below a man who began in ${last}`);
      last = Math.min(last, from);
      const had = new Set([...yearsIn(r.own ?? "").flat(), ...decadesIn(r.own ?? "")]);
      const missing = yearsIn(r.served.replace(/\b(\d{1,2})(st|nd|rd|th) century/g, "")).flat().filter((y) => !had.has(y));
      if (missing.length && !r.why) say(`${who}: ${missing.join(", ")} is not in the first list's words ("${r.own}"), and no reason is given`);
      if (t.some((x) => x.today) && i > 0) say(`${who} is given as serving today, and is not the first row`);
    }
  }
  if (rows.length && !line.ends && !/-$/.test(rows[0].served)) say("the first row does not serve today, and the line does not say where it ends");
  for (const s of sameName) {
    const two = rows.filter((r) => r.name === s.name);
    if (!s.why || two.length < 2 || new Set(two.map((r) => r.served)).size < two.length) say(`${s.name} is said to be the name of two men: the reason is missing, or there are not two`);
  }
  for (const o of outOfOrder) if (!o.why || !seen.has(o.name)) say(`${o.name} is said to stand out of order: his reason or his row is missing`);
  for (const s of sure) if (!terms(s.years)?.length || !s.say) say(`what is said of ${s.years || "a stretch"}: its years or its words are missing`);

  // No empty stretch that is not explained: the years nobody covers.
  const covered = [...spans].sort((a, b) => a.from - b.from);
  let [reach, reachAbout] = [covered[0]?.to ?? 0, covered[0]?.toAbout];
  const lineEnd = line.ends?.year ?? NOW;
  const explained = gaps.map((g) => ({ ...g, t: terms(g.years)?.[0] }));
  const empty = [];
  for (const s of [...covered.slice(1), { from: lineEnd, to: lineEnd, name: "the end" }]) {
    if (s.from - reach > (reachAbout || s.fromAbout ? ABOUT : 1)) empty.push([reach, s.from]);
    if (s.to >= reach) [reach, reachAbout] = [s.to, s.toAbout];
  }
  for (const [a, b] of empty) if (!explained.some((g) => g.why && g.t && g.t.from <= a && g.t.to >= b)) say(`nobody from ${a} to ${b}, and no reason is given`);
  for (const g of explained) {
    if (!g.why) say(`the gap ${g.years} has no reason`);
    if (!g.t || !empty.some(([a, b]) => g.t.from <= a && g.t.to >= b)) say(`a gap is explained at ${g.years}, and there is none`);
  }

  // No two men at once, unless it is said why.
  const both = new Map();
  for (let x = 0; x < covered.length; x++)
    for (let y = x + 1; y < covered.length; y++) {
      const [a, b] = [covered[x], covered[y]];
      const slack = a.decade || b.decade ? DECADE : a.fromAbout || a.toAbout || b.fromAbout || b.toAbout ? ABOUT : 1;
      if (a.name !== b.name && Math.min(a.to, b.to) - Math.max(a.from, b.from) > slack) both.set([a.name, b.name].sort().join("|"), [a, b]);
    }
  const said = (a, b) => overlaps.some((o) => o.why && o.of.includes(a) && o.of.includes(b));
  for (const [a, b] of both.values()) if (!said(a.name, b.name)) say(`${a.name} (${a.from}-${a.to}) and ${b.name} (${b.from}-${b.to}) serve at once, and no reason is given`);
  for (const o of overlaps) {
    for (const n of o.of) if (!seen.has(n)) say(`an overlap names ${n}, who is not in the line`);
    if (![...both.values()].some((p) => p.every((x) => o.of.includes(x.name)))) say(`${o.of.join(", ")} are said to serve at once, and their years do not cross`);
  }
  for (const l of left) {
    if (!l.name || !l.from || !l.why) say(`${l.name || "a man left out"}: his list or the reason is missing`);
    if (seen.has(l.name)) say(`${l.name} is said to be left out, and he stands in the line`);
  }
  for (const n of notMarked) {
    if (!n.by || !n.why) say(`${n.name}: whose mark was not taken, or the reason, is missing`);
    if (!rows.some((r) => r.name === n.name && !r.saint)) say(`${n.name}: a mark is said not to be taken, and he is a saint in the line, or not in it`);
  }

  const ours = JSON.stringify(line, (k, v) => (k === "own" || k === "second" || k === "title" ? undefined : v));
  if (/—/.test(ours)) say("an em dash");
  return bad;
}

/** Whether two strings of years say the same: "same", "years", or "none" where only one of them has any. */
export function compare(served, second) {
  const [a, b] = [yearsIn(served), yearsIn(second.replace(/^[^,]*,/, (name) => name.replace(/\d+/g, "")))];
  if (!b.length || !a.length) return b.length === a.length ? "same" : "none";
  return a.length === b.length && a.every((y, i) => y.some((n) => b[i].includes(n))) ? "same" : "years";
}

/** The app's pages of saints: address, whether it has an icon, whether several saints share it, and its days. Read from the text, since the file is the app's own TypeScript. */
let known;
function pages() {
  if (known) return known;
  known = new Map();
  const text = readFileSync(join(REPO, "lib/saints/saints.ts"), "utf8");
  for (const part of text.split(/\n {1,4}slug: "/).slice(1)) {
    const slug = part.slice(0, part.indexOf('"'));
    const head = part.slice(0, 2500);
    if (!/\n\s+feastDays: \[/.test(head)) continue;
    known.set(slug, { icon: /\n\s+iconUrl: "/.test(head.slice(0, head.search(/\n\s+feastDays: \[/))), shared: /\n\s+name: "(?:Sts\.|Saints) /.test(head), days: [...(/feastDays: \[([^\]]*)\]/.exec(head)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]) });
  }
  return known;
}

const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
const link = (s) => {
  const more = [s.alsoAt ?? []].flat();
  return `[${s.publisher}, "${s.title}"](${s.url})${more.length ? ` (${more.map((u, i) => `[${i + 2}](${u})`).join(", ")})` : ""}, read ${s.read}${s.rows ? `. For: ${s.rows}` : ""}${s.of ? `. ${s.of}` : ""}`;
};
const named = (r) => `${r.name}${r.served ? `, ${r.served}` : r.within ? `, within ${r.within}` : ""}`;

function section(line) {
  const saints = line.rows.filter((r) => r.saint);
  const out = [];
  out.push(`**${line.rows.length} bishops, ${saints.length} saints.** From ${named(line.rows.at(-1))}, to ${named(line.rows[0])}.`, "");
  out.push(`- **The line follows:** ${link(line.source)}`);
  for (const s of line.then ?? []) out.push(`- **And then:** ${link(s)}`);
  for (const s of line.second) out.push(`- **Checked against:** ${link(s)}`);
  for (const s of line.also ?? []) out.push(`- **Also read:** ${link(s)}`);
  for (const [k, s] of Object.entries(line.marks)) out.push(`- **Whose mark, "${k}"** (${saints.filter((r) => r.mark.includes(k)).length}): ${link(s)}`);
  for (const s of line.sure ?? []) out.push(`- **Of the years ${s.years}:** ${s.say}`);
  if (saints.length) out.push("", `**The saints:** ${[...saints].reverse().map((r) => `${r.name}${r.feast || r.elsewhere ? ` (${[r.feast, r.elsewhere].filter(Boolean).join("; ")})` : ""} [${r.mark.join(", ")}]`).join("; ")}.`);
  const noDay = saints.filter((r) => !r.feast);
  if (noDay.length) out.push("", `**Saints with no day in a source we read:** ${noDay.map((r) => r.name).join(", ")}.`);
  const table = (title, head, rows) => rows.length && out.push("", `**${title}**`, "", `| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.map(cell).join(" | ")} |`));
  table("Marks not taken", ["Who", "Whose mark", "Why he is not a saint in the line"], (line.notMarked ?? []).map((n) => [n.name, n.by, n.why]));
  table("Years with nobody", ["Years", "Why"], (line.gaps ?? []).map((g) => [g.years, g.why]));
  table("Two at once", ["Who", "Why"], (line.overlaps ?? []).map((o) => [o.of.join(", "), o.why]));
  table("Out of the order of their years", ["Who", "Why"], (line.outOfOrder ?? []).map((o) => [o.name, o.why]));
  table("Two men of one name", ["Name", "Who they are"], (line.sameName ?? []).map((s) => [s.name, s.why]));
  table("Named in a list, and not in the line", ["Who", "Years", "In", "Why he is not in the line"], (line.left ?? []).map((l) => [l.name, l.served, l.from, l.why]));
  table("Where the line does not keep the first list's own words", ["In the line", "The list prints", "Why"], line.rows.filter((r) => r.why).map((r) => [named(r), r.own || "nothing", r.why]));
  table("Where the second list differs", ["The line", "The second list"], line.rows.filter((r) => r.second && (compare(r.served, r.second) !== "same" || r.differs)).map((r) => [`${r.name}, ${r.served || (r.within ? `within ${r.within}` : "no years")}`, r.second]));
  const only = line.rows.filter((r) => !r.second);
  if (only.length) out.push("", `**Not in the second list:** ${only.map(named).join("; ")}.`);
  return out.join("\n");
}

const constantinople = () => JSON.parse(readFileSync(join(REPO, COUNTED), "utf8")).filter((b) => b.saint);
/** Whether a saint has an icon of his own: not one on a page that he shares with others. */
const iconOf = (r) => !!pages().get(r.page)?.icon && !pages().get(r.page).shared;

/** The twelve in one table: their bishops, their saints, and how many of those have a page and an icon of their own in the app. */
function twelve(lines) {
  const out = ["| The Church | Its line goes back to | Bishops | Saints | With a page | With an icon |", "|---|---|---|---|---|---|"];
  const sum = [0, 0, 0, 0];
  const add = (name, backTo, ...n) => { n.forEach((x, i) => (sum[i] += x)); out.push(`| ${[name, backTo, ...n].join(" | ")} |`); };
  for (const see of ORDER) {
    if (see === "constantinople") {
      const saints = constantinople();
      add("Constantinople", "St. Andrew", JSON.parse(readFileSync(join(REPO, COUNTED), "utf8")).length, saints.length, saints.filter((b) => b.page).length, saints.filter((b) => b.icon && !NOT_HIS.includes(b.name)).length);
      continue;
    }
    const line = lines[see];
    if (!line) continue;
    const saints = line.rows.filter((r) => r.saint);
    add(line.church, line.backTo, line.rows.length, saints.length, saints.filter((r) => r.page).length, saints.filter(iconOf).length);
  }
  add("**All twelve**", "", ...sum);
  return out.join("\n");
}

/** The question of for-a-priest.md that a saint waits for, or "". */
const waits = (see, r) => (CONDEMNED[see] === r.name ? "9" : see === "rome" && r.mark.every((k) => OWN.rome.includes(k)) ? "4" : r.mark.some((k) => OWN[see].includes(k)) ? "" : "2");

/** The saints who have no page in the app yet: the best known first, then the rest by Church, the oldest first; and Constantinople's, who have a page and no icon of their own. */
function missing(lines) {
  const place = (see) => see[0].toUpperCase() + see.slice(1);
  const years = (r) => r.served || (r.within ? `within ${r.within}` : "no years");
  const without = ORDER.filter((see) => lines[see]).flatMap((see) => [...lines[see].rows].reverse().filter((r) => r.saint && !r.page).map((r) => ({ see, r })));
  const known = KNOWN.map(([see, name]) => without.find((w) => w.see === see && w.r.name === name));
  const gone = KNOWN.filter((_, i) => !known[i]);
  if (gone.length) throw new Error(`KNOWN has a man who is no saint of his line, or has his page by now: ${gone.map((k) => k.join(", ")).join("; ")}`);
  const rest = without.filter((w) => !known.includes(w));
  const out = [`**${without.length} saints of eleven Churches have no page and no icon.** ${without.filter((w) => waits(w.see, w.r)).length} of them wait for a priest's answer first.`, ""];
  out.push(`**The best known, ${known.length} of them:**`, "", "| Who | Church | Years | Day | Waits for question |", "|---|---|---|---|---|");
  for (const { see, r } of known) out.push(`| ${r.name} | ${place(see)} | ${years(r)} | ${r.feast || "none in a source we read"} | ${waits(see, r)} |`);
  out.push("", "**The rest, by Church, the oldest first.** A number in brackets is the question he waits for.", "");
  for (const see of ORDER) {
    const of = rest.filter((w) => w.see === see);
    if (of.length) out.push(`- **${place(see)}** (${of.length}): ${of.map(({ r }) => `${r.name}, ${years(r)}, ${r.feast || "no day"}${waits(see, r) ? ` [${waits(see, r)}]` : ""}`).join("; ")}.`);
  }
  const bare = constantinople().filter((b) => !b.icon || NOT_HIS.includes(b.name)).reverse();
  out.push("", `**Constantinople:** each of its saints has a page. ${bare.length} have no icon of their own in the app: ${bare.map((b) => `${b.name}${FOUND.includes(b.name) ? "*" : ""}`).join(", ")}. A star: the new design has found one for him (\`../../v2.1/suggestions/notes/72-orthodox-history/README.md\`, "The saints' icons").`);
  return out.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const at = args.indexOf("--at");
  const from = at < 0 ? HERE : resolve(args.splice(at, 2)[1]);
  const wanted = args.filter((a) => !a.startsWith("--"));
  const files = readdirSync(from).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).filter((f) => ORDER.includes(f) && (!wanted.length || wanted.includes(f))).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  let failed = 0;
  const lines = {};
  for (const f of files) {
    const line = (lines[f] = JSON.parse(readFileSync(join(from, `${f}.json`), "utf8")));
    const bad = check(line);
    if (line.see !== f) bad.push(`its see is "${line.see}"`);
    const saints = line.rows.filter((r) => r.saint);
    const diff = line.rows.filter((r) => r.second && compare(r.served, r.second) !== "same").length;
    console.log(`${bad.length ? "FAILS " : "passes"} ${f.padEnd(15)} ${String(line.rows.length).padStart(3)} bishops ${String(saints.length).padStart(3)} saints ${String(saints.filter((r) => r.feast).length).padStart(3)} with a feast; ${line.rows.filter((r) => r.second).length} in the second list too, ${diff} with other years; ${line.gaps?.length ?? 0} gaps explained`);
    for (const b of bad) console.log(`       ${b}`);
    for (const r of saints.filter((r) => r.page && r.feast)) if (!pages().get(r.page)?.days.includes(r.feast)) console.log(`       to know: ${r.name} is kept on ${r.feast} here, and the app's page has ${pages().get(r.page)?.days.join(", ") || "no day"}`);
    failed += bad.length ? 1 : 0;
  }
  if (args.includes("--write")) {
    const path = join(HERE, "README.md");
    let text = readFileSync(path, "utf8");
    const fill = (name, words) => {
      const [a, b] = [`<!-- ${name}: written by check.mjs -->`, `<!-- ${name}: end -->`];
      if (!text.includes(a) || !text.includes(b)) { console.log(`README.md has no place for ${name}`); failed++; return; }
      text = text.slice(0, text.indexOf(a) + a.length) + "\n" + words + "\n" + text.slice(text.indexOf(b));
    };
    for (const [f, line] of Object.entries(lines)) fill(f, section(line));
    if (!wanted.length) {
      fill("the twelve", twelve(lines));
      fill("who is missing", missing(lines));
    }
    writeFileSync(path, text);
    console.log("README.md's tables are written");
  }
  process.exitCode = failed ? 1 : 0;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
