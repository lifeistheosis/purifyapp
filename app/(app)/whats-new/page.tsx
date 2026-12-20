import Link from "next/link";

import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { WhatsNewDisclaimer, WhatsNewWord } from "@/components/whats-new/WhatsNewInReadersLanguage";
import { T } from "@/components/i18n/T";
import { ReleaseDetails } from "@/components/whats-new/ReleaseDetails";
import { ReleaseHighlights } from "@/components/whats-new/ReleaseHighlights";
import { TakeTheTour } from "@/components/whats-new/TakeTheTour";
import { WhatsNewSeen } from "@/components/whats-new/WhatsNewSeen";
import { RELEASE_HIGHLIGHTS } from "@/lib/whatsNew/highlights";
import { getPatchNotes } from "@/lib/whatsNew/notes";
import { releaseName } from "@/lib/whatsNew/releaseName";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { ReleaseBannerPicture } from "@/components/whats-new/ReleaseBannerPicture";
import { BANNER_CARRY, RELEASE_BANNER } from "@/lib/whatsNew/banner";

// The page's own English words, and their German in data/pages/whats-new.de.json (1.9).
const SIGNATURE = "From Edgar, the Purify Team.";
const RELEASE_NOTES = "Release notes";

export const metadata = {
 title: "What's new",
 description:
 "Patch notes and a message from the Purify team about what the site offers today and what's coming next.",
};

const SECTION = "px-5 md:px-8 py-16 md:py-24";

async function WhatsNewContent() {
 // Live rows when the table answers, the committed file otherwise. See
 // lib/whatsNew/notes.ts for why the page never has to know which.
 const { entries } = await getPatchNotes();
 // The page writes the English; the words it has in German are drawn on the
 // device (components/whats-new/WhatsNewInReadersLanguage.tsx).

 return (
 <section className={`${SECTION} bg-night`}>
 <article className="mx-auto max-w-[760px] w-full">
 <WhatsNewDisclaimer />
 {/* The release's own picture as the page's head (2.0, docs/plans/v2.0/update-images.md):
     the picture the bell's pinned update carries in. */}
 {RELEASE_BANNER ? (
   <figure data-release-banner="" className="dark-island relative mb-8 w-full overflow-hidden rounded-[22px] bg-night-soft">
     <ReleaseBannerPicture banner={RELEASE_BANNER} carry={{ into: BANNER_CARRY }} label />
   </figure>
 ) : null}
 {/* One announcement (his word, 2026-12-05: "the first thing they see is like the most recent
     update ... Throw away the weekly notes"): the release by its name, what it brings, its tour,
     and who it is from. */}
 <p className="font-sans text-detail font-semibold text-paper/55">
 <span lang="en" dir="ltr">{entries[0]?.date ?? ""}</span>
 </p>
 <h1 id="whats-new-title" className="mt-2 font-sans text-display-sm md:text-display-lg font-bold leading-[1.05] tracking-[-0.025em] text-paper">
 <T k="whatsnew.isHere" replacements={{ name: "Purify " + RELEASE_HIGHLIGHTS.version }} />
 </h1>
 <ReleaseHighlights bare name={releaseName(RELEASE_HIGHLIGHTS.version, entries)} />
 <TakeTheTour look="button" />
 <p className="mt-6 font-sans text-detail text-paper/55">
 <WhatsNewWord k="signature"><span lang="en" dir="ltr">{SIGNATURE}</span></WhatsNewWord>
 </p>

 {/* The release's own notes, then one row to every release before it (2.1, round 12, 8, his yes of
     2026-12-20): the page is for what is new. The months back to the start are Earlier updates
     (./earlier/page.tsx), and the Discord, which a small post here offered, is a row of Settings'
     Purify. No date on the release: the page's head says it. */}
 <section data-release-notes="" className="mt-20 pt-10 border-t border-paper/10">
 <p className="mb-6 font-sans text-detail font-semibold text-paper/55">
 <WhatsNewWord k="releaseNotes"><span lang="en" dir="ltr">{RELEASE_NOTES}</span></WhatsNewWord>
 </p>
 {entries[0] ? <ReleaseDetails entry={entries[0]} editable /> : null}
 {entries.length > 1 ? (
   <Link
     href="/whats-new/earlier"
     data-earlier-updates=""
     className="tap-press mt-4 flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border border-paper/10 bg-paper/[0.03] px-4 font-sans text-ui font-semibold text-paper"
   >
     <T k="whatsnew.earlier" />
     <ChevronRight size={15} className="shrink-0 text-paper/55 rtl:-scale-x-100" />
   </Link>
 ) : null}
 </section>
 {/* Reaching the page by any way in is seeing the release: its New mark goes. */}
 <WhatsNewSeen />
 </article>
 </section>
 );
}

/*
 * On a phone the page wears the bar every screen under You wears (1.8): the
 * way back, and the page's name once its own heading has gone up under the
 * bar. It is a row of Settings, and wore the apps' plain back bar until then.
 */
export default async function WhatsNewPage() {
  return (
    <>
      <MobileTopBar titleKey="nav.whatsNew" back backFallback="/settings" revealTitleOn="whats-new-title" />
      <WhatsNewContent />
    </>
  );
}
