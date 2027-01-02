import "server-only";

import fs from "node:fs";
import path from "node:path";

import { getBook } from "@/lib/bible/books";
import { ENTRIES, SUBJECTS, bylineOf, type WorkKey } from "@/lib/reading/entries";
import { workHref } from "@/lib/reading/workHref";
import { divisionsOf, placeAt, placeWords } from "@/lib/saints/divisions";
import type { Section, WritingContent } from "@/lib/saints/load";
import { SAINTS } from "@/lib/saints/saints";
import { getCouncil } from "@/lib/councils/councils";

import { markBeyond, markOf, placeOf, scriptureHref, scriptureReference, type Cite, type ShownCite, type WorkCite } from "./cite";

export { markOf, placeOf };

/**
 * A quotation's line, resolved on the server (1.8): from where the data says
 * the words stand (lib/citations/cite.ts) to what the line under them shows
 * and where it opens. The author, the work's title, its numbering and its
 * edition are read from the registry, the work's own file and its divisions
 * (lib/saints/divisions.ts), never typed beside the quotation.
 *
 * The same pieces the reading room's collections show under a passage, and
 * the collections are resolved here too (lib/reading/collectionView.ts).
 */

const DATA = path.join(process.cwd(), "data", "saints");
const files = new Map<string, WritingContent | null>();

/** A work's file, read once. */
export function workFile(saint: string, work: string): WritingContent | null {
  const key = `${saint}/${work}`;
  if (!files.has(key)) {
    try {
      files.set(key, JSON.parse(fs.readFileSync(path.join(DATA, saint, `${work}.json`), "utf8")) as WritingContent);
    } catch {
      files.set(key, null);
    }
  }
  return files.get(key) ?? null;
}

/**
 * The edition, as a citation names it, read from a work's source line where
 * its divisions do not name it: "NPNF II 4", "ANF 1".
 */
export function editionFromSource(source: string | undefined): string | undefined {
  if (!source) return undefined;
  const npnf = /Nicene and Post-Nicene Fathers,? Series (\d|I{1,2}),? Vol(?:ume|\.)? ?(\d+)/i.exec(source) ?? /NPNF,? Series (I{1,2}|\d),? Vol(?:ume|\.)? ?(\d+)/i.exec(source);
  if (npnf) return `NPNF ${npnf[1] === "1" ? "I" : npnf[1] === "2" ? "II" : npnf[1].toUpperCase()} ${npnf[2]}`;
  const anf = /Ante-Nicene Fathers,? Vol(?:ume|\.)? ?(\d+)/i.exec(source);
  if (anf) return `ANF ${anf[1]}`;
  return undefined;
}

/**
 * The author, as the cover says him: the work's author; nobody for a work no
 * one signed or one about its saint (the Martyrdom of Polycarp is the Church
 * of Smyrna's letter); the saint whose page it is on for a work the room has
 * no word on.
 */
function authorOf(saint: string, work: string): string {
  const entry = ENTRIES[`${saint}/${work}` as WorkKey];
  if (!entry) return SAINTS.find((s) => s.slug === saint)?.name ?? "";
  const line = bylineOf(entry);
  if (line.kind !== "by" || !line.slug) return "";
  return SAINTS.find((s) => s.slug === line.slug)?.name ?? SUBJECTS[line.slug]?.name ?? "";
}

/** A paragraph of a work in the library, as its line shows it, or null when it is not there. */
export function shownWork(c: Omit<WorkCite, "kind">): Extract<ShownCite, { kind: "father" }> | null {
  const content = workFile(c.saint, c.work);
  if (!content) return null;
  const section = content.sections.find((s: Section) => s.n === c.section);
  const paragraph = section?.paragraphs[c.paragraph];
  if (!section || paragraph === undefined) return null;
  const key = `${c.saint}/${c.work}`;
  const d = divisionsOf(key, content);
  const place = d ? placeAt(d, content, c.section, c.paragraph) : null;
  const title = SAINTS.find((s) => s.slug === c.saint)?.works.find((w) => w.slug === c.work)?.title ?? content.title;
  const edition = d?.edition ?? editionFromSource(content.source);
  const href = `${workHref(c.saint, c.work)}#p-${c.section}-${c.paragraph}`;
  if (d && place) {
    const words = placeWords(d, place.path, section.title, placeOf);
    return { kind: "father", href, author: authorOf(c.saint, c.work), work: title, ...words, ...(edition ? { edition } : {}) };
  }
  // A selection's section often names its source's own place ("Procatechesis
  // 1, 5-6 (NPNF II.7)"), which says more than its title; a citation with no
  // number in it only restates the work, and the title is kept. A work with
  // divisions names its own edition, so a paragraph outside them (Photius's
  // letter before the first codex) keeps its title and that edition.
  // One that begins with the author and the title, which the line has said
  // already, gives the rest of it: "pp. 54-57, tr. W. K. Lowther Clarke".
  const author = authorOf(c.saint, c.work);
  const whole = !d && section.citation && /\d/.test(section.citation) ? section.citation : null;
  const given = whole && [author, title].reduce((said, name) => (name && said.startsWith(`${name}, `) ? said.slice(name.length + 2) : said), whole);
  // St. Gregory the Theologian's say the title over in brackets, and him before
  // it ("Gregory, Oration XLIII (Funeral Oration on ...), 20"): what is left is
  // the number the book is cited by, "Oration XLIII, 20".
  const cited = given?.includes(` (${title}`) ? given.replace(/ \([^()]*\)(?=, )/, "").replace(/^\p{Lu}\p{L}+, /u, "") : given;
  const at = cited ?? placeOf(section.title);
  const mark = markBeyond(at, markOf(paragraph));
  return {
    kind: "father",
    href,
    author,
    work: title,
    place: at,
    ...(mark ? { mark } : {}),
    ...(edition && !cited ? { edition } : {}),
  };
}

type CouncilDocument = { title: string; source: string; sections: { n: number; title: string; paragraphs: string[] }[] };
const councilFiles = new Map<string, CouncilDocument | null>();

/** A council's document, read once. */
export function councilFile(council: string, document: string): CouncilDocument | null {
  const key = `${council}/${document}`;
  if (!councilFiles.has(key)) {
    try {
      councilFiles.set(key, JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "councils", council, `${document}.json`), "utf8")) as CouncilDocument);
    } catch {
      councilFiles.set(key, null);
    }
  }
  return councilFiles.get(key) ?? null;
}

/** A section of a council's document, as its line shows it: "First Council of Constantinople, The Seven Canons, Canon III, NPNF II 14". */
export function shownCouncil(c: { council: string; document: string; section: number }): Extract<ShownCite, { kind: "father" }> | null {
  const doc = councilFile(c.council, c.document);
  const council = getCouncil(c.council);
  const section = doc?.sections.find((s) => s.n === c.section);
  if (!doc || !council || !section) return null;
  const edition = editionFromSource(doc.source);
  return {
    kind: "father",
    href: `/councils/${c.council}/${c.document}#s${c.section}`,
    author: council.byname ?? council.name,
    work: doc.title,
    place: section.title,
    ...(edition ? { edition } : {}),
  };
}

/** Any quotation's line, or null when the place it names is not in the app. */
export function shownCite(c: Cite): ShownCite | null {
  switch (c.kind) {
    case "scripture": {
      const book = getBook(c.book);
      if (!book) return null;
      return {
        kind: "scripture",
        href: scriptureHref(c),
        book: c.book,
        reference: scriptureReference(c),
        translation: book.source === "kjv-pd" ? "kjv" : "brenton",
      };
    }
    case "work":
      return shownWork(c);
    case "council":
      return shownCouncil(c);
    case "text":
      return { kind: "text", author: c.author, work: c.work, place: c.place, edition: c.edition };
    case "inexact": {
      const of = shownCite(c.of);
      return of && (of.kind === "scripture" || of.kind === "father") ? { kind: "inexact", of } : null;
    }
    case "untraced":
      return { kind: "untraced" };
  }
}
