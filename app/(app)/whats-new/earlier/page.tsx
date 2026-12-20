import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { T } from "@/components/i18n/T";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChangelogControls } from "@/components/whats-new/ChangelogControls";
import { ReleaseDetails } from "@/components/whats-new/ReleaseDetails";
import { WhatsNewCount, WhatsNewDisclaimer } from "@/components/whats-new/WhatsNewInReadersLanguage";
import { groupByYearMonth } from "@/lib/whatsNew/archive";
import { getPatchNotes } from "@/lib/whatsNew/notes";

export const metadata = {
  title: "Earlier updates",
  description: "Every Purify release before the newest, month by month, each with its notes.",
};

/*
 * Every release before the newest, by year and month (2.1, round 12, 8, his
 * yes of 2026-12-20). What's new keeps the newest release's notes and one row
 * to here; until 2.1 these months stood on What's new under the release, back
 * to the start. On a phone the page wears the bar every page under Settings
 * wears: the way back, and the page's name once its heading has gone up under
 * the bar.
 */
export default async function EarlierUpdatesPage() {
  // Live rows when the table answers, the committed file otherwise (lib/whatsNew/notes.ts).
  const { entries } = await getPatchNotes();
  const years = groupByYearMonth(entries.slice(1));

  return (
    <>
      <MobileTopBar titleKey="whatsnew.earlier" back backFallback="/whats-new" revealTitleOn="earlier-updates-title" />
      <section className="bg-night px-5 py-10 md:px-8 md:py-24">
        <article className="mx-auto w-full max-w-[760px]">
          <WhatsNewDisclaimer />
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
            <h1 id="earlier-updates-title" className="text-title font-bold leading-[1.12] tracking-[-0.01em] text-paper md:text-heading">
              <T k="whatsnew.earlier" />
            </h1>
            <ChangelogControls />
          </div>

          {/* One level: the year a heading, a month a row that opens (no box
              round it, a hairline above it), a release the one box. */}
          <div data-changelog="">
            {years.map((y, yi) => (
              <section key={y.key} aria-labelledby={`changelog-${y.key}`} className={yi > 0 ? "mt-10" : undefined}>
                <h2 id={`changelog-${y.key}`} className="flex items-baseline gap-3 pb-2">
                  <span lang="en" dir="ltr" className="font-sans text-ui font-semibold text-paper">
                    {y.label}
                  </span>
                  <span className="font-sans text-caption text-paper/55">
                    <WhatsNewCount n={y.count} />
                  </span>
                </h2>
                {y.months.map((mo, mi) => (
                  <details key={mo.key} open={yi === 0 && mi === 0} className="group/mo border-t border-paper/10">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-3">
                      <span className="flex min-w-0 items-baseline gap-3">
                        <span lang="en" dir="ltr" className="truncate font-sans text-detail font-semibold text-paper/90">
                          {mo.label}
                        </span>
                        <span className="font-sans text-caption text-paper/55">
                          <WhatsNewCount n={mo.entries.length} />
                        </span>
                      </span>
                      <span
                        aria-hidden
                        className="text-eyebrow text-paper/55 transition-transform duration-200 group-open/mo:rotate-180 motion-reduce:transition-none"
                      >
                        <ChevronDown size={12} className="block" />
                      </span>
                    </summary>

                    <div className="space-y-2 pb-5">
                      {mo.entries.map(({ entry, when }) => (
                        <ReleaseDetails key={entry.version} entry={entry} when={when} editable />
                      ))}
                    </div>
                  </details>
                ))}
              </section>
            ))}
          </div>
        </article>
      </section>
    </>
  );
}
