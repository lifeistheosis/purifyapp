// Every Church's line, in one shape (note 76). Constantinople's list is read in succession.ts, which sets its rows in order and
// makes one man of his several terms. Every other Church's list is gathered with that done: one row for each man, newest
// first, and in order (docs/plans/theology/lines/README.md, "The shape"). Those lists are the record: the files here are written
// from them (docs/plans/v2.1/desktop/history/lists.mjs), and nothing in them is corrected here.

import alexandria from "@/data/history/succession/alexandria.json";
import antioch from "@/data/history/succession/antioch.json";
import bulgaria from "@/data/history/succession/bulgaria.json";
import cyprus from "@/data/history/succession/cyprus.json";
import georgia from "@/data/history/succession/georgia.json";
import greece from "@/data/history/succession/greece.json";
import jerusalem from "@/data/history/succession/jerusalem.json";
import romania from "@/data/history/succession/romania.json";
import rome from "@/data/history/succession/rome.json";
import russia from "@/data/history/succession/russia.json";
import serbia from "@/data/history/succession/serbia.json";

import { CHURCHES, type Church, type ChurchId, type PhotoCredit } from "./churches";
import { eraForYear, HISTORY_ERAS } from "./events";
import { feastOf, idOf, servedInEnglish, succession, SUCCESSION_SOURCE, SUCCESSION_SOURCE_LABEL, yearsOf, type Bishop, type SuccessionRow } from "./succession";

type Source = { label: string; url: string };
/** The page a saint has in the app stands on his row, and so does a stretch of years the list gives for several men together. */
export type LineRow = SuccessionRow & { page?: string; within?: string };

const the = (year: string) => (year.endsWith("s") ? `the ${year}` : year);
/** A term as the gathered lists write it, in plain words: "?-c. 107", "c. 142-?" and "460s-?" too, where one end is not known. */
const termOf = (served: string) =>
  servedInEnglish(served.replace(/^\?-(.+)$/, (_, end) => `until ${the(end)}`).replace(/^(.+)-\?$/, (_, from) => `from ${the(from)}`).replace(/(\ds?)-(?=\w)/g, "$1–"));

/** A line whose rows stand in order, one for each man. */
export function lineFrom(see: ChurchId, rows: readonly LineRow[]): Bishop[] {
  const church = CHURCHES.find((c) => c.id === see);
  let year = 0;
  // Two men of one name, to whom the list gives no number, each keep a page of their own: his first year stands in its address.
  const twice = new Set(rows.map((r) => idOf(r.name)).filter((id, i, all) => all.indexOf(id) !== i));
  const oldest = [...rows].reverse();
  // The saint on his Church's door, whose picture and place are the first; nobody where the Church began with one who was no
  // bishop. He is the first of his line in every Church but Greece, whose calendar has St. Hierotheus before St. Dionysius.
  const founder = church && !church.begins ? oldest.findIndex((r) => r.saint && `St. ${r.name}`.startsWith(church.saint)) : -1;
  const line = oldest.map((r, i): Bishop => {
    const today = /^\d+-$/.test(r.served.trim());
    // A man without years keeps the year of the one before him, for his age of the Church alone: no year is shown for him.
    year = yearsOf(r.served || (r.within ?? ""))?.[0] ?? year;
    return {
      see,
      id: twice.has(idOf(r.name)) ? `${idOf(r.name)}-${year}` : idOf(r.name),
      name: r.name,
      saint: r.saint,
      ...(today ? {} : feastOf(r.feast) ? { feast: feastOf(r.feast) } : {}),
      served: r.served ? r.served.split(", ").map(termOf) : [],
      ...(r.within ? { within: servedInEnglish(r.within) } : {}),
      start: year,
      era: eraForYear(Math.max(year, HISTORY_ERAS[0].from)).id,
      ...(r.page ? { page: r.page } : {}),
      traditional: false,
      today,
      first: i === founder,
    };
  });
  return line.reverse();
}

type Published = { publisher: string; title: string; url: string };
type ListFile = { source: Published; then?: readonly Published[]; rows: readonly LineRow[] };

/** A gathered list's own line, and the list or lists it follows, each once. */
const gathered = (see: ChurchId, file: ListFile, pictures?: PhotoCredit) => ({
  pictures,
  line: () => lineFrom(see, file.rows),
  sources: [...new Map([file.source, ...(file.then ?? [])].map((s) => [s.url, { label: `${s.publisher}, ${s.title}`, url: s.url }])).values()],
});

/** Every line, the list each one follows, and whose photographs its icons are where their use asks for a name (CC BY). */
const LINES: Record<ChurchId, { line: () => Bishop[]; sources: readonly Source[]; pictures?: PhotoCredit }> = {
  // His icon alone on this line asks for a name (lib/saints/iconRights.ts, "juvenal-of-jerusalem.v2.jpg").
  jerusalem: gathered("jerusalem", jerusalem, {
    says: "St. Juvenal: a fresco of Dečani, photographed for the BLAGO Fund.",
    licence: "CC BY 4.0",
    deed: "https://creativecommons.org/licenses/by/4.0/",
    source: "https://www.blagofund.org/Archives/Decani/Church/Pictures/Frescoes/Prothesis/Vault/CX4K3164.html",
  }),
  antioch: gathered("antioch", antioch),
  alexandria: gathered("alexandria", alexandria),
  rome: gathered("rome", rome),
  constantinople: {
    line: () => succession(),
    sources: [{ label: SUCCESSION_SOURCE_LABEL, url: SUCCESSION_SOURCE.url }],
    // Gračanica, Staro Nagoričane and St. Nikita by Branko Jovanović; who took Dečani's and St. Methodius's is not named there.
    pictures: {
      says: "Frescoes: photographs by Branko Jovanović and the BLAGO Fund, shown in part.",
      licence: "CC BY 4.0",
      deed: "https://creativecommons.org/licenses/by/4.0/",
      source: "https://www.blagofund.org/Archives/",
    },
  },
  cyprus: gathered("cyprus", cyprus),
  greece: gathered("greece", greece),
  georgia: gathered("georgia", georgia),
  bulgaria: gathered("bulgaria", bulgaria),
  russia: gathered("russia", russia),
  serbia: gathered("serbia", serbia),
  romania: gathered("romania", romania),
};

/** Years when a Church had no head of its own: they stand in the line in the place of the empty years, with one quiet line. */
export interface Gap {
  /** As the line writes years. */
  years: string;
  /** The last man before them, by the name his row shows. */
  after: string;
  /** The words: study.history.succession.gap.<this>, in every language. */
  say: string;
}
/**
 * The years without a head, and the only place that says where they stand (docs/plans/theology/lines/README.md, "The years
 * without a head"). They wait for a priest (for-a-priest.md, question 7): a "no" for a Church takes its entry out here.
 */
export const GAPS: Partial<Record<ChurchId, readonly Gap[]>> = {
  antioch: [{ years: "702–742", after: "Alexander II", say: "antioch" }],
  cyprus: [{ years: "1260–1571", after: "Germanos I Pesimandros", say: "cyprus" }],
  georgia: [{ years: "1811–1917", after: "Anton II", say: "georgia" }],
  bulgaria: [
    { years: "1018–1186", after: "David", say: "ohrid" },
    { years: "1394–1872", after: "Euthymius", say: "tarnovo" },
    { years: "1915–1945", after: "Joseph I", say: "synod" },
    { years: "1948–1953", after: "Stefan I", say: "synod" },
  ],
  russia: [
    { years: "1700–1917", after: "Adrian", say: "peter" },
    { years: "1925–1943", after: "Tikhon", say: "tikhon" },
  ],
  serbia: [{ years: "1766–1920", after: "Kalinik II", say: "serbia" }],
};
/** The years without a head that come right after a man. */
export const gapAfter = (b: Bishop): Gap | undefined => GAPS[b.see]?.find((g) => g.after === b.name);

/** How far back a Church's list is sure, one sentence at its line's foot. Constantinople's is the one its page has always had. */
export const sureKey = (see: ChurchId) => `study.history.succession.${see === "constantinople" ? "tradition" : `sure.${see}`}`;

/** The Churches whose list is in. One whose list is not has its place among the twelve, and no door (note 72, "For the build", 5). */
export const GATHERED: readonly ChurchId[] = CHURCHES.map((c) => c.id).filter((id) => LINES[id].sources.length > 0);
const read = new Map<ChurchId, Bishop[]>();
/** One Church's bishops, newest first. A list is read once: a saint's page and a man's ask for all of them. */
export function lineOf(see: ChurchId): Bishop[] {
  const known = read.get(see);
  if (known) return known;
  const line = LINES[see].line();
  read.set(see, line);
  return line;
}
export const sourcesOf = (see: ChurchId): readonly Source[] => LINES[see].sources;
/** Whose photographs stand on a Church's line: its saints', and its founder's place where that is one. */
export const picturesOf = (see: ChurchId): PhotoCredit[] => [LINES[see].pictures, CHURCHES.find((c) => c.id === see)?.credit].filter((c) => c !== undefined);

/** The bishop a Church's line begins with, as its lead names him. */
export function firstOf(c: Church): string {
  const first = lineOf(c.id).at(-1);
  return !first || first.first ? c.saint : `${first.saint ? "St. " : ""}${first.name}`;
}

/** The one before a man in his line and the one after him. */
export function nearHim(b: Bishop): { before?: Bishop; after?: Bishop } {
  const line = lineOf(b.see);
  const i = line.findIndex((m) => m.id === b.id);
  return i < 0 ? {} : { before: line[i + 1], after: line[i - 1] };
}

/** The pages of the app that tell of several saints at once: none of them is one man's own, so no neighbors stand on it. */
const OF_SEVERAL: ReadonlySet<string> = new Set(["patriarchs-alexander-john-paul", "patriarchs-john-and-george", "patrobas-hermas-linus-gaius-and-philologus"]);

/** The saint whose own page this is, in every line he stands in: St. Peter in Antioch's and in Rome's, St. Niphon in two as well. */
export const saintOf = (page: string): Bishop[] => (OF_SEVERAL.has(page) ? [] : GATHERED.flatMap((see) => lineOf(see).filter((b) => b.page === page)));

/** Every man of a Church's line the app has no page for among the saints. A saint's page stays where it is. */
export const menOf = (see: ChurchId) => lineOf(see).filter((b) => !b.page);
