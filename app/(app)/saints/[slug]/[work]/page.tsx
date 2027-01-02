import { notFound } from "next/navigation";
import { SAINTS, getWork } from "@/lib/saints/saints";
import { loadWriting } from "@/lib/saints/load";
import { writingJsonLd } from "@/lib/seo/jsonld";
import { WritingReader } from "@/components/saints/WritingReader";
import { LazyWritingReader } from "@/components/saints/LazyWritingReader";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { MobileWorkProgressBar } from "@/components/saints/MobileWorkProgressBar";
import { MobileWorkActions } from "@/components/saints/MobileWorkActions";
import { ReaderPrefsProvider, ReadingModeController } from "@/components/reader/ReaderPrefs";
import { StillInEnglish } from "@/components/i18n/StillInEnglish";
import { BookFront } from "@/components/reading/BookFront";
import { RecordRead } from "@/components/reading/RecordRead";
import { KeepDay } from "@/components/streak/KeepDay";
import { bookPage, workPreviewPicture } from "@/lib/reading/cards";
import { chaptersIn, firstLines, linesOf } from "@/lib/reading/chapterLines";
import { workHref } from "@/lib/reading/workHref";
import { linkPreview } from "@/lib/seo/preview";
import { MovedPlace } from "@/components/saints/MovedPlace";
import { divisionsOf } from "@/lib/saints/divisions";
import { partsOf } from "@/lib/saints/parts";
import { movesOutOf } from "@/lib/saints/workMoves";

type Params = Promise<{ slug: string; work: string }>;

/** A citation's author: the book's, when it is by him; none for one about him or no one's. */
function authorOfBook(about: ReturnType<typeof bookPage>): string | null | undefined {
  if (!about) return undefined;
  return about.book.byline === "by" ? about.book.author : null;
}

export function generateStaticParams() {
  return SAINTS.flatMap((s) =>
    s.works.map((w) => ({ slug: s.slug, work: w.slug })),
  );
}

// Only the library's works are pages (1.9), as on a saint's page: a work that
// is not there answers a true 404 on the website, and so does an icon file
// that is not there (/saints/icons/<file>), which falls through from public/
// to this route and answered 200 with the not-found inside the page.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug, work } = await params;
  const found = getWork(slug, work);
  if (!found) return { title: "Writing" };
  const title = `${found.work.title}, ${found.saint.name}`;
  const description = found.work.blurb;
  return {
    title,
    description,
    // How the work shows where its link is pasted, as its sheets' Share hands
    // it on (build 95 note 15): its title, its page, its cover's picture. The
    // website's alone; an app's page carries its title (app/layout.tsx).
    ...(IS_STATIC_EXPORT
      ? {}
      : linkPreview({ title, description, path: workHref(found.saint.slug, found.work.slug), picture: workPreviewPicture(found.saint.slug, found.work.slug) })),
  };
}

export default async function WritingPage({ params }: { params: Params }) {
  const { slug, work } = await params;
  const found = getWork(slug, work);
  if (!found) notFound();
  // English: no work of the Fathers has another language yet (1.9; the
  // first one is read on the device, lib/i18n/__tests__/serverLocale.test.ts).
  const content = await loadWriting(slug, work);
  if (!content) notFound();

  // Structured data. The @type and the author follow the sections' `voice`:
  // a work carrying Purify's own prose is never published as a Book the
  // saint wrote. See lib/seo/jsonld.ts.
  const jsonLd = writingJsonLd(found.saint, content);

  // Its chapters by name, of which its own page lists the first (N24). The rest are named again from the text, once the
  // contents are asked for.
  const divisions = divisionsOf(`${slug}/${work}`, content);
  const { heads, contents } = partsOf(content.sections, divisions, content.title);
  const chapters = linesOf(content.sections, heads, contents, divisions);

  // The book, for its own page and for About this book, and the books like it, built here from the Library's own cards.
  const page = bookPage(found.saint, found.work.slug, IS_STATIC_EXPORT);
  const about = page ? { ...page, book: { ...page.book, total: chaptersIn(chapters, content.sections.length) } } : null;

  return (
    <ReaderPrefsProvider>
      {/* For search engines, on the website alone: nothing in the apps reads it (2.1, docs/plans/v2.1/size.md, fix 2). */}
      {!IS_STATIC_EXPORT && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <RecordRead
        kind="work"
        href={`/saints/${found.saint.slug}/${found.work.slug}`}
        label={`${found.work.title}, ${found.saint.name}`}
        saintSlug={found.saint.slug}
        topics={found.work.topics}
      />
      {/* An old link to a part that has left this work lands where it is now
          (St John Cassian's books On the Incarnation, filed in the Conferences
          until 1.8: lib/saints/workMoves.ts). */}
      {movesOutOf(found.saint.slug, found.work.slug).length ? <MovedPlace /> : null}
      {/* Reading the Fathers keeps the day for the streak. */}
      <KeepDay strand="day:study" />
      {/* The Bible's page (1.8, the owner's pick A of r3-29, "As the Bible
          reads"): no bar, only the way back and ••• on round plates over the
          page (MobileTopBar `plates`), which step away while the reader
          reads on; ••• holds the reader's settings, the bookmark, About this
          book and the search (MobileWorkActions). The reading line runs along
          the top of the screen. Back the way the reader came (1.8, F-47): a
          fixed address here sent a reader who opened the book from the
          reading room round a loop, book, saint, book. The saint's Writings
          is the floor, for a book opened from outside the app. */}
      <MobileTopBar plates back backFallback={`/saints/${found.saint.slug}#writings`} trailing={<MobileWorkActions />} />
      <MobileWorkProgressBar />
      {/* Reflects the persisted reading palette onto <html> while this
          reader is mounted (and strips it on the way out), the same
          controller the Bible chapter route mounts. */}
      <ReadingModeController />

      {/* The page starts under the plates (globals.css, .under-plates). */}
      <section className="bg-page px-5 md:px-8 under-plates md:pt-16">
        <div className="mx-auto max-w-[1100px] w-full">
          {/* The book's own page, where it is opened at its beginning: its title page, what it is, its first chapters. Opened
              at a place in it, its cover, small, over the chapter. Written here, outside the reader, so the apps have it
              before the text has come (components/reading/BookFront.tsx). First on the page, over the line that says a work
              is not yet in the reader's language, so it stands in the same place in every language. */}
          {about ? <BookFront owner={found.saint.slug} slug={content.slug} book={about.book} lines={firstLines(chapters)} /> : null}
          {/* For a reader in another language, one quiet line that the work
              is English, said on the device, in the apps too. */}
          <StillInEnglish kind="work" className="my-6" />
          {/* The website writes the work into the page, where a search engine
              reads the Fathers' own words. The apps carry it as a file in
              the bundle and read it as the page opens: handed over as a
              prop it was in every app twice (lib/saints/writingFile.ts). */}
          {/* Who wrote it, as its cover says him: a citation names the
              author, who is not always the saint whose page it is on, and
              names none for a work no one signed (the Martyrdom of
              Polycarp is the Church of Smyrna's letter about him). */}
          {IS_STATIC_EXPORT ? (
            <LazyWritingReader saint={found.saint} work={work} author={authorOfBook(about)} about={about} />
          ) : (
            <WritingReader saint={found.saint} content={content} author={authorOfBook(about)} about={about} />
          )}
        </div>
      </section>
    </ReaderPrefsProvider>
  );
}
