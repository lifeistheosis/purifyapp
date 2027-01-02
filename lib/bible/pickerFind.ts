// What the field of the books' picker finds (note 4, components/bible/picker/): a book, a chapter, a verse, and a passage known
// by its own name. It reads what is typed with the one search's own parser (lib/search/references.ts), so the two never
// disagree, and takes it as a thumb writes it: "rom8", "rom 8.28", "rom 8 28", and a bare number, which is a chapter of the book
// that is open.

import { getBook, localBookNames, namedPassageHits, type NamedPassageId } from "@/lib/bible/books";
import { bookSlugsIn, referenceItems } from "@/lib/search/references";

type Translate = (key: string, replacements?: Record<string, string | number>) => string;
type TranslatePlural = (keyBase: string, count: number, replacements?: Record<string, string | number>) => string;

export type PickerHit = {
  id: string;
  /** The book it is in, or null for several references on one page. */
  slug: string | null;
  label: string;
  line: string;
  /** Where it goes, or null for a book, which is picked. */
  href: string | null;
};

/** One verse or several, after a chapter: "28", "28-39". */
const VERSES = String.raw`\d{1,3}(?:\s*[-–]\s*\d{1,3})?`;
const ONLY_NUMBERS = new RegExp(String.raw`^\d{1,3}(?:[ :]${VERSES})?$`);

/** What was typed, as a reference is printed. `here` is the open book's English name, for a number alone. */
export function asReference(typed: string, here: string): string {
  const q = typed
    .trim()
    .replace(/\s+/g, " ")
    .replace(/(\d) ?[.:] ?(\d)/g, "$1:$2")
    .replace(/(\p{L})(\d)/gu, "$1 $2")
    .replace(/^([1-4])(\p{L})/u, "$1 $2");
  if (ONLY_NUMBERS.test(q)) return `${here} ${q.replace(" ", ":")}`;
  return q.replace(new RegExp(String.raw`(\p{L}\.? \d{1,3}) (${VERSES})$`, "u"), "$1:$2");
}

const bookOf = (href: string) => /^\/bible\/([a-z0-9-]+)\/\d/.exec(href)?.[1] ?? null;

/** The rows for what is typed, the likeliest first. `here` is the open book. */
export function pickerHits(typed: string, here: string, t: Translate, tn: TranslatePlural): PickerHit[] {
  if (!typed.trim()) return [];
  const open = getBook(here)?.name ?? "";
  const query = asReference(typed, open);
  const names = localBookNames(t);
  const alone = ONLY_NUMBERS.test(typed.trim().replace(/\s+/g, " ").replace(/(\d) ?[.:] ?(\d)/g, "$1:$2"));
  const places: PickerHit[] = referenceItems(query, t, tn)
    .map((r) => ({ id: r.id, slug: bookOf(r.href), label: r.label, line: r.sublabel ?? "", href: r.href }))
    .filter((r) => !alone || r.slug === here);
  const passages: PickerHit[] = namedPassageHits(query, {
    susanna: t("bible.passages.susanna"),
    bel: t("bible.passages.bel"),
    azariah: t("bible.passages.azariah"),
    "song-of-the-three": t("bible.passages.song-of-the-three"),
  } satisfies Record<NamedPassageId, string>).flatMap((h) => {
    if (h.kind === "book" || h.kind === "range" || !h.passage) return [];
    const verse = h.kind === "verse" ? h.verse : 0;
    return [
      {
        id: `passage-${h.passage}`,
        slug: h.book.slug,
        label: t(`bible.passages.${h.passage}`),
        line: `${names[h.book.slug] ?? h.book.name} ${h.chapter}${verse ? `:${verse}` : ""}`,
        href: `/bible/${h.book.slug}/${h.chapter}${verse ? `#v${verse}` : ""}`,
      },
    ];
  });
  const books: PickerHit[] = bookSlugsIn(query, t).map((slug) => ({
    id: `book-${slug}`,
    slug,
    label: names[slug] ?? getBook(slug)?.name ?? slug,
    line: tn("bible.chapterCount", getBook(slug)?.chapters ?? 0),
    href: null,
  }));
  return [...places, ...passages, ...books];
}
