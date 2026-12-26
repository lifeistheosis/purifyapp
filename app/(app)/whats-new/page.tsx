import Link from "next/link";

import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { WhatsNewDisclaimer, WhatsNewWord } from "@/components/whats-new/WhatsNewInReadersLanguage";
import { T } from "@/components/i18n/T";
import { OwnerEditDoor } from "@/components/whats-new/OwnerEdit";
import { ReleaseBoard } from "@/components/whats-new/ReleaseBoard";
import { ReleaseDetails } from "@/components/whats-new/ReleaseDetails";
import { TakeTheTour } from "@/components/whats-new/TakeTheTour";
import { WhatsNewSeen } from "@/components/whats-new/WhatsNewSeen";
import { RELEASE_HIGHLIGHTS } from "@/lib/whatsNew/highlights";
import { getPatchNotes } from "@/lib/whatsNew/notes";
import { rowPictures } from "@/lib/whatsNew/rowPictures";
import { boardOf } from "@/lib/whatsNew/updateHierarchy";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { ReleaseBannerPicture } from "@/components/whats-new/ReleaseBannerPicture";
import { BANNER_CARRY, bannerOf } from "@/lib/whatsNew/banner";
import { featureRelease } from "@/lib/whatsNew/version";

// The page's own English words, and their German in data/pages/whats-new.de.json (1.9).
const SIGNATURE = "From Edgar, the Purify Team.";

export const metadata = {
  title: "What's new",
  description: "What is new in this version of Purify, and every version before it.",
};

/*
 * The update, whole, on two screens of a phone (2.1; his word, 2026-12-25: "revamp the patch notes ... for every
 * single update ... I want it to be more simplified, more clean"): its picture, its name and one line, then what is
 * new, what joined the library, what is better and what is fixed (components/whats-new/ReleaseBoard.tsx). Everything
 * in it stands open and is said once: the paragraph that told the same things over them, and the card that had to be
 * opened to read them, are gone. The plan: docs/plans/v2.1/herald.md.
 */
async function WhatsNewContent() {
  // Live rows when the table answers, the committed file otherwise. See
  // lib/whatsNew/notes.ts for why the page never has to know which.
  const { entries } = await getPatchNotes();
  const newest = entries[0];
  const board = newest ? boardOf(newest.items) : null;
  // The release the page tells of is its newest note's: until this version's day, the one before it (lib/whatsNew/opens.ts).
  const release = featureRelease(newest?.version ?? RELEASE_HIGHLIGHTS.version);
  const banner = bannerOf(release);

  return (
    <section data-sans-headings="" className="bg-night px-5 pb-16 pt-6 md:px-8 md:py-20">
      <article className="mx-auto w-full max-w-[960px]">
        <WhatsNewDisclaimer />
        <header className="md:grid md:grid-cols-2 md:items-center md:gap-10">
          {/* The release's own picture (2.0, docs/plans/v2.0/update-images.md): the one the bell's pinned update carries in. */}
          {banner ? (
            <figure data-release-banner="" className="dark-island relative w-full overflow-hidden rounded-[22px] bg-night-soft">
              <ReleaseBannerPicture banner={banner} carry={{ into: BANNER_CARRY }} label />
            </figure>
          ) : null}
          <div className="mt-5 md:mt-0">
            <h1 id="whats-new-title" className="font-sans text-title font-semibold leading-[1.15] tracking-[-0.02em] text-paper md:text-heading">
              <T k="whatsnew.isHere" replacements={{ name: "Purify " + release }} />
            </h1>
            <p className="mt-1.5 max-w-[34ch] text-balance font-sans text-ui leading-[1.45] text-paper/65 md:text-body">
              {release === RELEASE_HIGHLIGHTS.version ? (
                <T k={RELEASE_HIGHLIGHTS.title} />
              ) : (
                <span lang="en" dir="ltr">
                  {newest?.kind}
                </span>
              )}
            </p>
            <p className="mt-1.5 font-sans text-caption text-paper/55">
              <span lang="en" dir="ltr">
                {newest?.date ?? ""}
              </span>
            </p>
            <TakeTheTour look="button" />
          </div>
        </header>

        {/* A note from before this form, when it is still the newest, stands in its old card. */}
        <div data-release-notes="" className="mt-10 md:mt-14">
          {newest && board ? <ReleaseBoard board={board} pictures={rowPictures(newest.version, newest.items)} /> : null}
          {newest && !board ? <ReleaseDetails entry={newest} editable /> : null}
          {newest && board ? <OwnerEditDoor version={newest.version} /> : null}
        </div>

        {entries.length > 1 ? (
          <Link
            href="/whats-new/earlier"
            data-earlier-updates=""
            className="tap-press mt-10 flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border border-paper/10 bg-paper/[0.03] px-4 font-sans text-ui font-semibold text-paper transition-colors hover:border-paper/25"
          >
            <T k="whatsnew.earlier" />
            <ChevronRight size={15} className="shrink-0 text-paper/55 rtl:-scale-x-100" />
          </Link>
        ) : null}
        <p className="mt-6 text-center font-sans text-caption text-paper/55">
          <WhatsNewWord k="signature">
            <span lang="en" dir="ltr">
              {SIGNATURE}
            </span>
          </WhatsNewWord>
        </p>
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
