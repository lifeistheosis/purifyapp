import Link from "next/link";
import { ArtHead } from "@/components/art/ArtHead";
import { T } from "@/components/i18n/T";
import { CouncilMap } from "@/components/councils/CouncilMap";
import { CouncilWall } from "@/components/councils/plain/CouncilWall";
import { LocalCouncils } from "@/components/councils/plain/LocalCouncils";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { GalleryBand } from "@/components/ui/GalleryBand";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { councilMap } from "@/lib/councils/map";
import { NUMERALS, councilFocus, councilLine, councilPicture, councilsInOrder, isCirca, placeOf, shortName } from "@/lib/councils/page";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { SectionInfo } from "@/components/faq/SectionInfo";

export const metadata = {
 title: "The Ecumenical Councils",
 description:
 "The seven Ecumenical Councils of the Orthodox Church, with their Definitions, Canons, and historical context.",
};

/**
 * The councils (1.8, the owner's pick of r3-03, 2026-10-30: "I like the
 * selection page for A"; the sheet is Homebase/boards/purify-master/
 * variants/r3-03-councils.png). The page names itself, then the seven as a
 * gallery of their icons, a band each, the way Theology and Discover are
 * galleries (components/ui/GalleryBand.tsx): each band its numeral and year
 * at the top, its name and History's one line on it at the foot. Under them
 * the local and regional councils, as rows by year. Then the posture the
 * pages keep, and the map of where they met, which stays where it was: its
 * door, opening the atlas of the nineteen (r3-10, the owner's pick C;
 * components/councils/CouncilMap.tsx).
 *
 * Until 1.8 the page was nineteen text cards in one column, with no
 * pictures (his build 80 note 10: "the page where you pick a council").
 *
 * In a test build (2.1, N39) it says first what a council is, each of the
 * seven is the question it answered, under its icon whole, and a local one
 * says what it was about (components/councils/plain/). The words wait for
 * his priest, so everybody else has the page above until he has read them.
 */
export default function CouncilsPage() {
 const { seven, local } = councilsInOrder();
 return (
 <>
 <MobileTopBar titleKey="councils.eyebrow" back backFallback="/discover" revealTitleOn="councils-title" trailing={<SectionInfo section="councils" />} />
 <section className="bg-page px-5 md:px-8 pt-6 pb-16 md:py-24">
 <div className="mx-auto max-w-[1200px] w-full">
 {/* Silver Night: this place's picture as its head, carried from its Discover door (2.0, components/art/ArtHead.tsx). */}
 <ArtHead place="councils" />
 {/* The page's name is its title, said once (2.1, round 12 items 14 and 15, his yes). */}
 <h1 id="councils-title" className="max-w-[560px] text-title leading-[1.13] text-balance text-ink md:text-display-sm">
 <T k="councils.eyebrow" />
 </h1>

 {TEST_BUILD ? (
 <>
 <p className="ui-text council-lead">
 <T k="clarity.councils.lead" />
 </p>
 <CouncilWall seven={seven} />
 <LocalCouncils local={local} />
 </>
 ) : (
 <>
 {/* The seven, a band each with its icon. */}
 <ul className="mt-6 grid grid-cols-1 gap-2.5 md:mt-10 md:grid-cols-2 md:gap-4">
 {seven.map((c, i) => {
 const picture = councilPicture(c.slug, IS_STATIC_EXPORT);
 if (!picture) return null;
 return (
 <li key={c.slug}>
 <GalleryBand
  href={`/councils/${c.slug}`}
  size="tall"
  picture={picture.src}
  carry={picture.src}
  avif={picture.avif}
  preview={picture.preview}
  focus={councilFocus(c.slug)}
  credit={picture.credit}
  kicker={
  <span className="flex items-baseline gap-[7px]">
  <span className="font-heading text-detail font-semibold tracking-[0.08em] text-quiet">{NUMERALS[c.ordinal ?? 0]}</span>
  <span className="font-sans text-caption font-semibold text-quiet">{c.year}</span>
  </span>
  }
  // The council's name and line are English (build 90 note 4: left to right under Arabic and Urdu).
  title={<span lang="en" dir="ltr">{c.byname}</span>}
  line={<span lang="en" dir="ltr">{councilLine(c)}</span>}
  // The first three are on a phone's first screen.
  priority={i < 3}
 />
 </li>
 );
 })}
 </ul>

 {/* The local and regional councils, by year. */}
 {local.length > 0 && (
 <section aria-labelledby="local-councils" className="mt-12">
 <div className="flex items-baseline justify-between gap-4">
 <h2 id="local-councils" className="text-title-sm leading-tight text-ink">
 <T k="study.councils.localRegional" />
 </h2>
 <span className="font-sans text-detail text-quiet tabular-nums">{local.length}</span>
 </div>
 <ul className="mt-3 md:grid md:grid-cols-2 md:gap-x-10">
 {local.map((c) => (
 <li key={c.slug} className="border-t border-line">
 <Link href={`/councils/${c.slug}`} className="ui-row">
 <span className="min-w-[52px] shrink-0 whitespace-nowrap font-sans text-detail font-semibold tabular-nums text-quiet">
 {isCirca(c) ? <T k="councils.circa" replacements={{ year: c.year }} /> : c.year}
 </span>
 <span className="min-w-0 flex-1">
 <span lang="en" dir="ltr" className="block font-sans text-body font-semibold text-ink rtl:text-right">{shortName(c.byname)}</span>
 <span lang="en" dir="ltr" className="mt-px block font-sans text-ui text-quiet rtl:text-right">{placeOf(c.location)}</span>
 </span>
 <ChevronRight size={16} className="shrink-0 text-quiet rtl:-scale-x-100" />
 </Link>
 </li>
 ))}
 </ul>
 </section>
 )}

 {/* What the pages keep to, and where they come from. */}
 <div className="mt-12 max-w-[720px] space-y-3 border-t border-line pt-6">
 <p className="font-sans text-detail leading-[1.6] text-quiet">
 <T k="study.theSevenCouncilsOfThe" />
 </p>
 <p className="font-sans text-detail leading-[1.6] text-quiet">
 <T k="study.postureWhereTheFathersSpoke" /> <Link href="/about" className="underline underline-offset-2 decoration-quiet hover:decoration-ink"><T k="study.about" /></Link> <T k="study.councils.stanceTail" />
 </p>
 </div>
 </>
 )}

 {/* The map alone: every council is listed above it already (2.1, round 4, each thing once). */}
 <CouncilMap {...councilMap()} introKey={null} />
 </div>
 </section>
 </>
 );
}
