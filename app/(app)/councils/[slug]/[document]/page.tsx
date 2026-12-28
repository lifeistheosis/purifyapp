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
import { OpeningCover } from "@/components/reading/OpeningCover";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { LearnSetDoor } from "@/components/learn/LearnSetDoor";
import { councilGivesLine } from "@/lib/remember/sets";
import { documentMinutes } from "@/lib/councils/books";
import { editionOf } from "@/lib/councils/edition";
import { authorLine, councilPicture, cropOf, eraOfYear } from "@/lib/councils/page";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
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
 * size, with the Bible's pill and its books sheet as the contents, and its
 * place kept to the paragraph. The book's page (components/councils/
 * CouncilBookHeader.tsx: its cover, a window onto the council's icon; the
 * council and its year, to the council's page; Start reading, or Continue)
 * is About this book, a sheet from the contents and from •••. No bar: the
 * way back and ••• on round plates. The text is written into the page, each
 * section at its own address, which the quotations elsewhere in the app open.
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

 const about = {
  title: content.title,
  subtitle: content.subtitle ?? docRef.subtitle,
  blurb: docRef.blurb,
  author: authorLine(c),
  council: { href: `/councils/${c.slug}`, name: c.byname },
  cover: picture ? { src: picture.src, focusY: 30, crop: cropOf(c.slug, docRef.slug) } : undefined,
  minutes: documentMinutes(c.slug, docRef.slug),
  era: eraOfYear(c.year),
  edition: editionOf(content.source),
  positionKey,
  docSlug: docRef.slug,
  first: content.sections[0]?.n ?? 1,
  total: content.sections.length,
 };

 return (
 <ReaderPrefsProvider>
 {/* The Bible's page (1.8, the owner's pick A of r3-29): the way back and
     ••• on round plates over the page, the reading line along its top. */}
 <MobileTopBar plates back backFallback={`/reading/councils/${c.slug}`} trailing={<MobileWorkActions />} />
 <MobileWorkProgressBar />
 <ReadingModeController />
 {/* Any words of the document, selected and marked (1.9). */}
 <ReadingMarks />

 <section className="bg-night px-5 md:px-8 under-plates md:pt-16">
 <div className="mx-auto max-w-[1100px] w-full">
 {/* The book opens on its cover (1.9): over the head of the section it
     opens on, where the cover tapped on the council's shelf travels to
     (components/reading/OpeningCover.tsx). The shelf's own card: the same
     key, title, author line and window onto the council's icon
     (lib/councils/books.ts, councilBook). */}
 <OpeningCover
  owner={positionKey}
  slug={docRef.slug}
  first={about.first}
  card={{ key: `councils/${c.slug}/${docRef.slug}`, title: docRef.title, author: about.author, cover: about.cover }}
 />
 {/* The document's own page (its cover, what it is, Start reading or
     Continue) is About this book, a sheet over the section (r3-29 A). Over
     the reader, for a reader in another language, the line that says the
     text is English (components/i18n/StillInEnglish.tsx). */}
 <CouncilReaderHere docKey={`${c.slug}/${docRef.slug}`} positionKey={positionKey} docSlug={docRef.slug} page={`/councils/${c.slug}/${docRef.slug}`} title={content.title} sections={sections} about={about}>
 <CouncilSections content={content} council={{ slug: c.slug, name: c.byname }} />
 </CouncilReaderHere>

 {/* A document that gives the Seven Councils' set its line (2.0, docs/plans/v2.0/learn-sets.md): the way to learn it, at the end of the text. */}
 {councilGivesLine(c.slug, docRef.slug) ? (
  <div className="mx-auto max-w-[680px] pb-8 pt-8">
  <LearnSetDoor set="councils" />
  </div>
 ) : null}

 <footer id="source" className="mx-auto max-w-[680px] scroll-mt-24 pt-8 border-t border-paper/8">
 {/* 45, as the same line under a Father's work (components/saints/
     WritingReader.tsx): at 40 it was 2.31:1 on Light and under 4.5:1 on
     every palette (the pre-build gate's first run, gate-run-1.md). */}
 <p className="font-sans text-caption text-paper/45">
 <T k="prayers.reader.sourceLabel" /> <CouncilSourceHere docKey={`${c.slug}/${docRef.slug}`} english={content.source} />
 </p>
 {/* The way to the council's page, as the house's own button (his word, 2026-11-29:
     "optimize the formatting on the buttons here"): a whole target, and room under it
     before the site's foot, where the link stood on the foot's line. In the apps the
     page ends here, and the end keeps the reader's room for the work's pill (safe-pb-
     reader), as a Bible chapter's end does: without it the way to the council's page
     stood under the pill at the very end (31px in the export at 390, 2026-11-29), out of
     a finger's reach. On a look with a foot, only what the frame's own room leaves
     wanting (data-in-frame, app/globals.css): the next section's name is still on the
     screen here, where a pull opens it (2026-12-28). */}
 <p data-in-frame="" className="mt-6 pb-12 md:pb-16 safe-pb-reader">
 <Link
  href={`/councils/${c.slug}`}
  className="tap-press inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-paper/15 bg-paper/[0.04] ps-5 pe-4 font-sans text-ui font-semibold text-paper hover:border-paper/30 hover:bg-paper/[0.07] motion-safe:transition-colors"
 >
 <T k="councils.shelf.page" />
 <ChevronRight size={15} aria-hidden className="text-paper/60 rtl:-scale-x-100" />
 </Link>
 </p>
 </footer>
 </div>
 </section>
 </ReaderPrefsProvider>
 );
}
