import Link from "next/link";
import { notFound } from "next/navigation";
import { COUNCILS, getCouncil } from "@/lib/councils/councils";
import { loadCouncilDocument } from "@/lib/councils/load";
import { T } from "@/components/i18n/T";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { MobileWorkProgressBar } from "@/components/saints/MobileWorkProgressBar";
import { MobileWorkActions } from "@/components/saints/MobileWorkActions";
import { ReaderPrefsProvider, ReadingModeController } from "@/components/reader/ReaderPrefs";
import { CouncilSections } from "@/components/councils/CouncilSections";
import { ReadingMarks } from "@/components/reading/SelectionToolsLazy";
import { CouncilReaderHere, CouncilSourceHere } from "@/components/councils/CouncilTextHere";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { LearnSetDoor } from "@/components/learn/LearnSetDoor";
import { councilGivesLine } from "@/lib/remember/sets";
import { booksLike, documentMinutes } from "@/lib/councils/books";
import { editionOf, onlyWhereItIsPrinted } from "@/lib/councils/edition";
import { authorLine, councilPicture, cropOf, eraOfYear } from "@/lib/councils/page";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import type { Book } from "@/lib/reading/book";
import { linesOf } from "@/lib/reading/chapterLines";
import { partsOf } from "@/lib/saints/parts";
import { linkPreview } from "@/lib/seo/preview";

export function generateStaticParams() {
 return COUNCILS.flatMap((c) =>
 c.documents
 .filter((d) => !d.href)
 .map((d) => ({ slug: c.slug, document: d.slug })),
 );
}

export async function generateMetadata({
 params,
}: {
 params: Promise<{ slug: string; document: string }>;
}) {
 const { slug, document } = await params;
 const c = getCouncil(slug);
 const doc = c?.documents.find((d) => d.slug === document && !d.href);
 if (!c || !doc) return { title: "Document not found" };
 const title = `${doc.title}, ${c.byname}`;
 const description = doc.blurb;
 // How the document shows where its link is pasted (build 95 note 15): its
 // title, its page, the council's icon whole. The website's alone.
 const picture = IS_STATIC_EXPORT ? null : councilPicture(c.slug, false);
 return {
 title,
 description,
 ...(IS_STATIC_EXPORT
  ? {}
  : linkPreview({ title, description, path: `/councils/${c.slug}/${doc.slug}`, picture: picture ? { url: picture.src, width: picture.width, height: picture.height, alt: picture.alt } : null })),
 };
}

/**
 * A council's document as a book in the reading room (1.8, the owner's
 * build 80 note 12 and his pick of r3-03: "every book opened in the room's
 * reader, with its chapters, Start reading and Continue"). Until 1.8 the
 * thirty-eight documents the app carries opened on plain pages.
 *
 * Since 1.8's round 6 it reads as the Bible reads (the owner's pick A of
 * r3-29): one section at a time as its own page, in the room's reader
 * (components/councils/CouncilReader.tsx), in the reader's own typeface and
 * size, with the Bible's pill, and its place kept to the paragraph. Since N24
 * it opens as every other book does, at a page of its own (components/reading/
 * BookFront.tsx: its picture, a window onto the council's icon; the council
 * and its year, to the council's page; what it is; its first sections by
 * name), and About this book is the one all books have. No bar: the way back
 * and ••• on round plates. The text is written into the page, each section at
 * its own address, which the quotations elsewhere in the app open.
 */
export default async function CouncilDocumentPage({
 params,
}: {
 params: Promise<{ slug: string; document: string }>;
}) {
 const { slug, document } = await params;
 const c = getCouncil(slug);
 if (!c) notFound();
 const docRef = c.documents.find((d) => d.slug === document && !d.href);
 if (!docRef) notFound();
 // The page writes the English. A reader whose language has the document in
 // its own file reads that, loaded on the device (1.9,
 // components/councils/CouncilTextHere.tsx): in the apps the server is the
 // build and knows no reader, so until 1.9 the German Symbol of the Faith,
 // chosen here, reached no reader of the apps.
 const loaded = await loadCouncilDocument(slug, document);
 if (!loaded) notFound();
 const { content } = loaded;

 const picture = councilPicture(c.slug, IS_STATIC_EXPORT);
 const sections = content.sections.map((s) => ({ n: s.n, title: s.title }));
 const positionKey = `councils/${c.slug}`;

 const book: Book = {
  key: `councils/${c.slug}/${docRef.slug}`,
  title: content.title,
  subtitle: content.subtitle ?? docRef.subtitle,
  cover: picture ? { src: picture.src, focusY: 30, crop: cropOf(c.slug, docRef.slug) } : undefined,
  byline: "council",
  author: authorLine(c),
  authorHref: `/councils/${c.slug}`,
  minutes: documentMinutes(c.slug, docRef.slug),
  era: eraOfYear(c.year),
  blurb: docRef.blurb,
  edition: editionOf(content.source),
  first: content.sections[0]?.n ?? 1,
  total: content.sections.length,
  ...(content.sections.length === 1 ? { one: true as const } : {}),
 };
 // Its sections by name, and where each is printed.
 const { heads, contents } = partsOf(sections, null, content.title);
 const lines = linesOf(content.sections, heads, contents);
 const places = Object.fromEntries(content.sections.flatMap((s) => (s.citation && onlyWhereItIsPrinted(s.citation) ? [[s.n, s.citation]] : [])));

 return (
 <ReaderPrefsProvider>
 {/* The Bible's page (1.8, the owner's pick A of r3-29): the way back and
     ••• on round plates over the page, the reading line along its top. */}
 <MobileTopBar plates back backFallback={`/reading/councils/${c.slug}`} trailing={<MobileWorkActions />} />
 <MobileWorkProgressBar />
 <ReadingModeController />
 {/* Any words of the document, selected and marked (1.9). */}
 <ReadingMarks />

 <section className="bg-page px-5 md:px-8 under-plates md:pt-16">
 <div className="mx-auto max-w-[1100px] w-full">
 {/* Its own page, where it is opened at its beginning, and the reader under it (components/councils/CouncilTextHere.tsx). */}
 <CouncilReaderHere
  docKey={`${c.slug}/${docRef.slug}`}
  council={c.byname}
  positionKey={positionKey}
  docSlug={docRef.slug}
  page={`/councils/${c.slug}/${docRef.slug}`}
  title={content.title}
  sections={sections}
  lines={lines}
  book={book}
  source={content.source}
  places={places}
  like={booksLike(c, docRef.slug, IS_STATIC_EXPORT)}
 >
 <CouncilSections content={content} council={{ slug: c.slug, name: c.byname }} />
 </CouncilReaderHere>

 {/* A document that gives the Seven Councils' set its line (2.0, docs/plans/v2.0/learn-sets.md): the way to learn it, at the end of the text. */}
 {councilGivesLine(c.slug, docRef.slug) ? (
  <div data-council-foot="" className="mx-auto max-w-[680px] pb-8 pt-8 xl:max-w-[36em]">
  <LearnSetDoor set="councils" />
  </div>
 ) : null}

 {/* Where its words are from, and the way to the council's page, a whole target with room under it before the site's foot
     (his word, 2026-11-29: "optimize the formatting on the buttons here"). In the apps the page ends here, and the end keeps
     the reader's room for the work's pill (safe-pb-reader), as a Bible chapter's end does: without it the way to the
     council's page stood under the pill at the very end, out of a finger's reach. */}
 <footer id="source" data-council-foot="" className="mx-auto max-w-[680px] scroll-mt-24 pb-12 pt-4 safe-pb-reader md:pb-16 xl:max-w-[36em]">
 <p className="ui-caption">
 <T k="prayers.reader.sourceLabel" /> <CouncilSourceHere docKey={`${c.slug}/${docRef.slug}`} english={content.source} />
 </p>
 <Link href={`/councils/${c.slug}`} className="ui-quiet mt-6">
 <T k="councils.shelf.page" />
 <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" />
 </Link>
 </footer>
 </div>
 </section>
 </ReaderPrefsProvider>
 );
}
