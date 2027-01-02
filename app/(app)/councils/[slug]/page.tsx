import Link from "next/link";
import { notFound } from "next/navigation";
import { COUNCILS, getCouncil } from "@/lib/councils/councils";
import { HERESIES } from "@/lib/heresies/heresies";
import { ViewInHistory } from "@/components/history/ViewInHistory";
import { eventsForCouncil } from "@/lib/history/events";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { T } from "@/components/i18n/T";
import { SourceList, findWords, marked, type ListedSource } from "@/components/citations/Marked";
import { shownCite } from "@/lib/citations/shown";
import { ACCOUNT_QUOTES } from "@/lib/councils/accountQuotes";
import { named } from "@/components/saints/SaintNames";
import { explained } from "@/components/clarity/explained";
import { PlainWords } from "@/components/clarity/PlainWords";
import { CouncilPlain } from "@/components/councils/plain/CouncilPlain";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { ShareButton } from "@/components/ui/ShareButton";
import { isPictureLow } from "@/lib/ui/pictureLow";
import { CouncilHero } from "@/components/councils/CouncilHero";
import { CouncilFathers } from "@/components/councils/CouncilFathers";
import { CouncilWords } from "@/components/councils/CouncilWords";
import { DocumentsDoor } from "@/components/councils/DocumentsDoor";
import { CouncilContents, type CouncilPart } from "@/components/councils/CouncilContents";
import { CreedRow } from "@/components/theology/TheologyLibrary";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { markerFor, plainLineFor } from "@/lib/clarity/notes";
import { councilBooks, shelfSize } from "@/lib/councils/books";
import { fatherFaces } from "@/lib/councils/fathers";
import { councilQuote, lineOfCouncil } from "@/lib/councils/lines";
import { councilFocus, councilPicture, ordinalKey, placeOf } from "@/lib/councils/page";
import { PLACE_NOW } from "@/lib/councils/plain";
import { cn } from "@/lib/cn";
import { DayEnd } from "@/components/onboarding/DayFrame";
import { EarnedMoment } from "@/components/reader/EarnedMoment";
import { ReadToEndMark } from "@/components/reading/ReadToEndMark";

/** Where a mark in a council's account leads: its source, under the history. */
const ACCOUNT_SOURCE = "account-source-";

/** What the page calls those the council answered. */
const OPPOSED = TEST_BUILD ? "clarity.stoodAgainst" : "study.councils.opposingParties";

/** A fact short enough to stand beside another in the glance's two columns. */
const SHORT_FACT = 40;

export function generateStaticParams() {
 return COUNCILS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
 params,
}: {
 params: Promise<{ slug: string }>;
}) {
 const { slug } = await params;
 const c = getCouncil(slug);
 if (!c) return { title: "Council not found" };
 return {
 title: `${c.byname} (${c.year})`,
 description: c.shortBio,
 };
}

/**
 * A council's page (1.8, the owner's pick of r3-03, 2026-10-30: "I like the
 * Nicaea at a glance for C"; the sheet is Homebase/boards/purify-master/
 * variants/r3-03-councils.png). It leads with the council at a glance: its
 * icon across the head of the screen with its name, year and place over the
 * icon's foot; its facts (who presided or convened it, the bishops who came);
 * the Holy Fathers principally associated, one at a time with their faces to
 * tap (components/councils/CouncilFathers.tsx); and one door, "Read the
 * Council's documents", into its shelf in the reading room (his build 80
 * notes 10 to 12). The account follows as it was: how the Church received it,
 * what it defined and condemned, its history with its sources, the parties
 * opposed, the heresies, and the council in History.
 *
 * The top bar is the saint page's own: clear over the icon with the way back
 * and Share on round plates, solid with the council's name once the name has
 * gone up under it. A local council has no picture, and its page opens on the
 * solid bar with its name.
 */
export default async function CouncilProfilePage({
 params,
}: {
 params: Promise<{ slug: string }>;
}) {
 const { slug } = await params;
 const c = getCouncil(slug);
 if (!c) notFound();

 const condemnedHeresies = HERESIES.filter((h) =>
  h.condemnedBy.includes(c.slug),
 );

 // The quotations in the account, numbered in the order the page gives
 // them (what it defined, what it condemned, its history), each with its
 // line, listed under the history (1.8, lib/councils/accountQuotes.ts).
 const account = [...c.defined, ...c.condemned, ...c.life].join("\n");
 // The council's own picture (1.8, the owner: "Anytime we're talking about
 // history, I want there to be photos"): the icon its history page already
 // carries, opened, checked and credited there (docs/licensing/
 // HISTORY_MEDIA.md). The council's own event, not one it merely touches.
 const picture = councilPicture(c.slug, IS_STATIC_EXPORT);
 const sources: ListedSource[] = (ACCOUNT_QUOTES[c.slug] ?? [])
  .map((q) => ({ q, at: findWords(account, q.words) }))
  .filter(({ at }) => at >= 0)
  .sort((a, b) => a.at - b.at)
  .map(({ q }, i) => ({ words: q.words, n: i + 1, shown: shownCite(q.cite) }));

 // The account's words, with their source numbers and their saints. In a test build each hard word opens a note at its first
 // place (2.1, N39), so the three parts are read here, in the order the page gives them.
 const mark = TEST_BUILD ? markerFor(c.slug) : null;
 const words = (text: string) => {
  const line = named(marked(text, sources, ACCOUNT_SOURCE));
  return mark ? explained(line, mark) : line;
 };
 const defined = c.defined.map(words);
 const condemned = c.condemned.map(words);
 const life = c.life.map(words);

 // The glance: its facts, its Fathers, and its shelf in the reading room.
 const facts = [
  c.presidingEmperor ? { key: TEST_BUILD ? "clarity.calledBy" : "study.councils.presidingEmperor", value: c.presidingEmperor } : null,
  c.convenedBy ? { key: TEST_BUILD ? "clarity.calledBy" : "study.councils.convenedBy", value: c.convenedBy } : null,
  c.bishopsAttending ? { key: "study.councils.bishopsAttending", value: c.bishopsAttending } : null,
 ].filter((f): f is { key: string; value: string } => f !== null);
 const sideBySide = facts.length === 2 && facts.every((f) => f.value.length <= SHORT_FACT);
 const books = councilBooks(c, IS_STATIC_EXPORT);
 const historyEvents = eventsForCouncil(c.slug);
 // The page's parts, in its own order, for its contents (2.1, round 4, item 3).
 const parts: CouncilPart[] = [
 ...(books.length > 0 ? [{ id: "council-documents", k: "study.councils.readDocuments" }] : []),
 ...(c.defined.length > 0 ? [{ id: "council-defined", k: "study.councils.defined" }] : []),
 ...(c.condemned.length > 0 ? [{ id: "council-condemned", k: "study.councils.condemned" }] : []),
 ...(c.life.length > 0 ? [{ id: "council-context", k: "study.councils.historicalContext" }] : []),
 ...(c.principalOpposed?.length ? [{ id: "council-parties", k: OPPOSED }] : []),
 ...(condemnedHeresies.length > 0 ? [{ id: "council-heresies", k: "study.councils.heresiesCondemned" }] : []),
 ...(historyEvents.length > 0 ? [{ id: "council-history", k: "study.councils.inHistory" }] : []),
 ];
 const shelf = shelfSize(books);

 // The council in its own words, one line of its document, to share as a
 // picture (1.8, round 3 r3-11; lib/councils/lines.ts). Its picture is the
 // head's, asked of the website in the apps.
 const line = lineOfCouncil(c.slug);
 const lineShown = line ? shownCite(line.cite) : null;
 const lineSubject =
  line && lineShown?.kind === "father"
   ? councilQuote(c, { line, documentTitle: lineShown.work, pageHead: "", picture: picture?.src ?? null })
   : null;

 return (
 <>
 <MobileTopBar
  title={c.byname}
  back
  backFallback="/councils"
  revealTitleOn="council-name"
  solidFrom="council-ordinal"
  overlay={Boolean(picture)}
  trailing={<ShareButton title={c.byname} round className="border-0 bg-transparent text-ink hover:text-ink" />}
 />
 <section className="bg-page px-5 pb-16 md:px-8 md:pb-24 md:pt-14">
 <article className="mx-auto max-w-[820px] w-full">
 {/* The way back on a computer, where the bar is not drawn. */}
 <p className="mb-6 hidden font-sans text-caption text-quiet md:block native-md-hidden">
 <Link href="/councils" className="hover:text-ink transition-colors">
 <T k="study.councils.theCouncils" />
 </Link>
 </p>

 {/* The head: the icon, and the name over its foot. */}
 {picture ? <CouncilHero picture={picture} focus={councilFocus(c.slug)} low={isPictureLow(`/councils/${c.slug}`)} /> : null}
 <header className={cn("saint-head-in", picture ? "relative -mt-24 md:mt-6" : "pt-8 md:pt-0")}>
 {/* Over the icon's foot the kicker wears the house's soft edge of the
     page's ground, in the full ink, and the line under the name takes 80 on
     the light looks: at 80 the kicker read 2.46 to 3.57:1 over the seven
     icons, and at 70 the line 4.43 to 4.49 on two light looks (the gate's
     confirm run, 2026-11-12). A council with no picture keeps its ink. */}
 <p id="council-ordinal" className={cn("font-sans text-caption font-semibold", picture ? "words-halo text-ink" : "text-ink")}>
 <T k={ordinalKey(c)} />
 </p>
 {/* The council's name, facts and accounts are English; its labels the reader's (build 90 note 4). */}
 <h1 id="council-name" lang="en" dir="ltr" className="mt-1.5 text-title leading-[1.1] text-balance text-ink md:text-display-sm">
 {c.byname}
 </h1>
 <p lang="en" dir="ltr" className="mt-1.5 font-sans text-detail text-quiet">
 {c.year} &middot; {TEST_BUILD ? PLACE_NOW[c.slug] : placeOf(c.location)}
 </p>
 </header>

 {/* How much is explained: for one of the seven a short answer, and on every council notes on the hard words (2.1, N39). */}
 {TEST_BUILD ? <PlainWords>{c.ordinal ? <CouncilPlain n={c.ordinal} /> : null}</PlainWords> : null}

 {/* Its facts, at a glance. Side by side, the line between the two is a
     true divider, allowed by name (CLAUDE.md, no side stripes;
     lib/ui/__tests__/noSideStripes.test.ts, DIVIDERS). Tailwind 4 draws it
     on the logical side, so it mirrors by itself in Arabic; reversed there,
     it stood on the card's outer edge and the two facts had no line. */}
 {facts.length > 0 && (
 <dl
  data-council-facts=""
  data-mock-allow="stripe"
  data-mock-why="the line between a council's facts, side by side"
  className={cn(
  "ui-card p-0 mt-5 grid font-sans",
  sideBySide ? "grid-cols-2 divide-x divide-line" : "grid-cols-1 divide-y divide-line",
  )}
 >
 {facts.map((f) => (
 <div key={f.key} className="min-w-0 px-3.5 py-2.5">
 {/* One long word stays in its own half: Russian's ran over the fact beside it. */}
 <dt className="break-words hyphens-auto text-detail font-semibold text-quiet">
 <T k={f.key} />
 </dt>
 <dd lang="en" dir="ltr" className="mt-0.5 text-detail font-semibold leading-snug text-ink">{f.value}</dd>
 </div>
 ))}
 </dl>
 )}

 {/* How the Church received it. Placed ABOVE what the council defined,
     because a reader who skims the defined list and stops has to have
     already been told that this one was not adopted whole. Absent on the
     seven, which are received without qualification. */}
 {c.reception && (
 <aside
 className="ui-card mt-6"
 >
 <p className="font-sans text-caption font-semibold text-quiet">
 {c.reception.status === "not-received" ? (
 <T k="study.councils.notReceived" />
 ) : (
 <T k="study.councils.receivedInPart" />
 )}
 </p>
 <p lang="en" dir="ltr" className="mt-2 font-serif text-ui text-ink leading-[1.6]">
 {c.reception.note}
 </p>
 </aside>
 )}

 {/* What the page holds, a tap from each part (2.1, round 4). */}
 <CouncilContents parts={parts} />

 {/* The Holy Fathers principally associated, one at a time. */}
 <CouncilFathers
 fathers={fatherFaces(c, IS_STATIC_EXPORT).map((f) => (TEST_BUILD && f.href ? { ...f, plain: plainLineFor(f.href) } : f))}
 titleKey={TEST_BUILD ? "clarity.stoodFor" : undefined}
 />

 {/* One door to its books: its shelf in the reading room. */}
 {books.length > 0 ? (
 <div id="council-documents" className="scroll-mt-24">
 <DocumentsDoor
  href={`/reading/councils/${c.slug}`}
  books={shelf.books}
  minutes={shelf.minutes}
  fan={books.slice(0, 3).map((b) => ({ src: b.cover?.src, focusY: b.cover?.focusY, crop: b.cover?.crop }))}
 />
 </div>
 ) : null}

 {/* The two councils that gave the Creed: it line by line, marked by council (1.9, s6-07). */}
 {c.slug === "first-nicaea" || c.slug === "first-constantinople" ? (
 <div className="mt-4">
  <CreedRow added={c.slug === "first-constantinople"} />
 </div>
 ) : null}

 {/* A council's documents still to come are kept in lib/councils/councils.ts
     (pendingDocuments) for the editors, and shown to no reader: no dashed
     placeholder box and no words for what is not there (the fresh-eyes walk
     of build 93; lib/councils/__tests__/noPendingBox.test.ts). */}

 {/* The council in its own words, to share as a picture or read where it stands. */}
 {line && lineShown && lineSubject ? (
 <CouncilWords
  text={line.words}
  shown={lineShown}
  subject={lineSubject}
  pageHeadKey={c.kind === "local" ? "study.councils.localCouncil" : "study.theology.ecumenicalCouncils"}
  name={c.name}
 />
 ) : null}

 {/* Defined / Condemned */}
 <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
 <div id="council-defined" className="scroll-mt-24">
 <h2 className="text-caption text-quiet mb-4">
 <T k="study.councils.defined" />
 </h2>
 <ul lang="en" dir="ltr" className="space-y-3 font-serif text-body text-ink leading-[1.65] list-disc pl-5 marker:text-quiet">
 {defined.map((d, i) => (
 <li key={i}>{d}</li>
 ))}
 </ul>
 </div>
 <div id="council-condemned" className="scroll-mt-24">
 <h2 className="text-caption text-quiet mb-4">
 <T k="study.councils.condemned" />
 </h2>
 <ul lang="en" dir="ltr" className="space-y-3 font-serif text-body text-ink leading-[1.65] list-disc pl-5 marker:text-quiet">
 {condemned.map((x, i) => (
 <li key={i}>{x}</li>
 ))}
 </ul>
 </div>
 </div>

 {/* Historical narrative */}
 <div id="council-context" className="mt-14 scroll-mt-24">
 <h2 className="text-caption text-quiet mb-5">
 <T k="study.councils.historicalContext" />
 </h2>
 {/* A reader never sees that a text awaits review (content.md); gone for everyone with the plain words. */}
 {c.review && !TEST_BUILD && (
 <p className="-mt-2 mb-5 font-sans text-caption text-quiet">
 <T k="study.heresies.oursAwaitingReview" />
 </p>
 )}
 <div lang="en" dir="ltr" className="space-y-5 font-serif text-read md:text-read text-ink leading-[1.7]">
 {life.map((para, i) => (
 <p key={i}>{para}</p>
 ))}
 </div>
 <SourceList id="account-sources" idPrefix={ACCOUNT_SOURCE} sources={sources} lang="en" heading="h3" className="mt-8 border-t border-line pt-6" />
 </div>

 {/* Principal opposed */}
 {c.principalOpposed && c.principalOpposed.length > 0 && (
 <div id="council-parties" className="mt-12 scroll-mt-24">
 <h2 className="text-caption text-quiet mb-5">
 <T k={OPPOSED} />
 </h2>
 <ul className="space-y-5">
 {c.principalOpposed.map((o, i) => (
 <li key={i} className="ui-card">
 <p lang="en" dir="ltr" className="font-sans text-ui font-semibold text-ink">
 {o.slug ? (
 <Link
 href={`/heresies/${o.slug}`}
 className="hover:text-ink transition-colors underline underline-offset-4 decoration-quiet hover:decoration-ink"
 >
 {o.name}
 </Link>
 ) : (
 o.name
 )}
 </p>
 <p lang="en" dir="ltr" className="mt-2 font-serif text-ui text-quiet leading-[1.6]">
 {o.teaching}
 </p>
 </li>
 ))}
 </ul>
 </div>
 )}

 {/* Heresies condemned */}
 {condemnedHeresies.length > 0 && (
 <div id="council-heresies" className="mt-14 scroll-mt-24">
 <h2 className="text-caption text-quiet mb-5">
 <T k="study.councils.heresiesCondemned" />
 </h2>
 <ul className="space-y-3">
 {condemnedHeresies.map((h) => (
 <li key={h.slug}>
 <Link
 href={`/heresies/${h.slug}`}
 className="ui-card group block transition-colors"
 >
 <p lang="en" dir="ltr" className="font-heading font-semibold text-lede text-ink group-hover:text-ink transition-colors">
 {h.name}
 </p>
 <p lang="en" dir="ltr" className="mt-2 font-serif text-ui text-quiet leading-[1.6]">
 {h.shortBio}
 </p>
 </Link>
 </li>
 ))}
 </ul>
 </div>
 )}

 <div id="council-history" className="scroll-mt-24">
 <ViewInHistory
  events={historyEvents}
  title={<T k="study.councils.inHistory" />}
 />
 </div>

 {/* The head's picture, credited where every picture of History is. */}
 {picture ? (
 <p data-council-credit="" lang="en" dir="ltr" className="mt-10 font-sans text-detail leading-snug text-quiet">
 {picture.credit}
 </p>
 ) : null}
 {/* The page's foot: read to its end once it comes into view, towards
     the Councils palette (1.9, rec 79, lib/reader/earned.ts). */}
 <ReadToEndMark kind="council" id={c.slug} />
 {/* The moment the Councils palette is earned, here on the last page read (build 95 note 27). */}
 <EarnedMoment palette="councils" />
 </article>
 {/* When this council is today's step of a reader's first week (2.0, off for readers): "Done for
     today" here at its end, in the article's own column, and nothing for anyone else
     (components/onboarding/DayFrame.tsx). After the article, whose own foot is the mark and the
     moment above (lib/reader/__tests__/earned.test.ts). */}
 <DayEnd className="mx-auto mt-12 w-full max-w-[820px]" />
 </section>
 </>
 );
}
