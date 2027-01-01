"use client";

import Link from "next/link";

import { AKATHISTS_HREF } from "@/lib/prayers/akathists";
import { currentHourSlug } from "@/lib/prayers/hourNow";
import { tileCrop } from "@/lib/prayers/iconCrops";
import { halfOf, ruleIdForHour } from "@/lib/prayers/ruleForHour";
import { serviceArt } from "@/lib/prayers/serviceArt";
import { useMounted } from "@/lib/useMounted";
import type { ShelfCover } from "@/lib/chants/shelf";
import { PrayersHero } from "@/components/mobile/PrayersHero";
import { PictureTile, SoftTileGrid } from "@/components/mobile/SoftTiles";
import { ChantsDoor } from "@/components/chants/ChantsDoor";
import { NewFirst, NewGlow } from "@/components/library/NewMarks";
import { PrayNow } from "@/components/prayers/PrayNow";
import { PrayerBookContents } from "@/components/prayers/PrayerBookContents";
import { RuleToday } from "@/components/prayers/RuleToday";
import { NamesYouCarry } from "@/components/prayers/NamesYouCarry";
import { PrayerNote } from "@/components/prayers/PrayerBook";
import { SearchDoor } from "@/components/search/SearchField";
import { CARD, CARD_BG, PILL } from "@/components/ui/Graphite";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { T } from "@/components/i18n/T";
import { cn } from "@/lib/cn";

/**
 * Prayers on a computer (2.0). His word, 2026-11-29: "https://purifyapp.net/prayers
 * update this page on desktop to match mobiles design but also have a optimized
 * wed/windows design", and his pick the same day: "Each thing once".
 *
 * The phone's own parts (components/mobile/PrayersMobile.tsx), laid out for a
 * wide screen, and each thing in one place (his rule of 2026-11-22):
 *
 *   the head and your rule   side by side: the Pantocrator with the verse, the
 *                            rule beside it, and under the rule the names the
 *                            reader carries (Your rule's tile leaves: the rule
 *                            stands here)
 *   Pray now and the heart   the one list of what to pray this minute, beside
 *                            the Jesus Prayer and the chants (Pray now leaves
 *                            the Jesus Prayer to the heart)
 *   Practices                the Hours, the Akathists, Learn to pray (the
 *                            phone's All prayers row leaves: its five stand in
 *                            the book and here)
 *   the prayer book          its chapters as on the phone, its search beside
 *                            it (a computer's bar has no magnifier), without
 *                            the Hours, the Akathists and the Jesus Prayer,
 *                            which stand above
 *
 * Pray now still names prayers the book holds: it is the one "right now" list,
 * which his pick kept.
 */

const H2 = "text-lede leading-tight tracking-[-0.005em] text-paper";
const AKATHISTS = serviceArt("akathist-theotokos");
const LEARNING = serviceArt("learning");
/** Three across a computer's width the phone's tile is a strip; taller, the icon is framed as on a phone and the words stand on its shaded foot. */
const WIDE_TILE = "min-h-[13.5rem]";
/** The prayers that stand in their own place above the book. */
const ABOVE_THE_BOOK = ["hours", "akathists", "jesus-prayer"] as const;

export function PrayersDesktop({ chantCovers }: { chantCovers: readonly ShelfCover[] }) {
  // The reader's own hour, resolved on the device, as on the phone.
  const mounted = useMounted();
  const hour = mounted ? new Date().getHours() : null;
  const hourPart = hour === null ? "morning" : halfOf(ruleIdForHour(hour));
  const hourNow = hour === null ? null : currentHourSlug(hour);
  const hourArt = hourNow ? serviceArt(hourNow) : null;

  return (
    <article data-prayers-desktop="" className="relative mx-auto w-full max-w-[1240px] px-8 pb-16 pt-4">
      {/* The head and your rule. */}
      <div className="grid items-end gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        {/* The picture stands below the hero's own box (it is the tablet's, 26.375rem under a 1.5rem margin);
            held at its height here, so the row under it starts below it. */}
        <div className="min-h-[27.875rem] min-w-0">
          <PrayersHero />
        </div>
        <div className="min-w-0 pb-2">
          <RuleToday hourPart={hourPart} />
          {/* The names the reader carries, where Your rule stands (2.0, his word of 2026-11-29). */}
          <Link
            href="/prayers/personal"
            className="mx-5 mt-3 inline-flex min-h-11 items-center gap-1.5 font-sans text-detail text-paper/70 transition-colors hover:text-paper"
          >
            <NamesYouCarry none={<T k="prayers.mine.youHint" />} />
            <ChevronRight size={15} className="shrink-0 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>

      {/* Pray now, beside the prayer of the heart: three cards of one height, the heart's two under its one name. */}
      <div className="mt-16 grid items-start gap-x-6 gap-y-12 lg:grid-cols-3">
        <section aria-labelledby="prayers-now" className="min-w-0">
          <h2 id="prayers-now" className={H2}>
            <T k="today.prayNow.eyebrow" />
          </h2>
          <div className="mt-3">
            <PrayNow variant="mobile" leaveOut={["jesus-prayer"]} />
          </div>
        </section>
        <section aria-labelledby="prayers-heart" className="min-w-0 lg:col-span-2">
          <h2 id="prayers-heart" className={H2}>
            <T k="prayers.heart.eyebrow" />
          </h2>
          <div className="mt-3 grid items-stretch gap-6 md:grid-cols-2">
            <div className={cn(CARD, "h-full p-5 hover:translate-y-0 md:p-6")} style={CARD_BG}>
              <p className="font-heading text-title-sm font-bold leading-[1.4] text-paper">
                <T k="prayers.heart.line1" />
                <br />
                <T k="prayers.heart.line2" />
                <br />
                <T k="prayers.heart.line3" />
              </p>
              <p className="mt-3 font-sans text-detail leading-[1.6] text-paper/65">
                <T k="prayers.heart.note" />
              </p>
              {/* Two ways on from here: the lesson that teaches the prayer, and the prayer rope to pray it on (his yes of
                  2026-12-19: "yes put the rope on the prayers tab"). */}
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/prayers/learning/jesus-prayer" className={cn(PILL, "px-4 text-detail")}>
                  <T k="ui.learnHowToPrayIt" />
                </Link>
                <Link href="/prayers/prayer-rope" data-rope-door="" data-tour="/prayers/prayer-rope" className={cn(PILL, "relative px-4 text-detail")}>
                  {/* New in 2.1, as its tile on a phone says it: the outline, on the button's own edge, and the word first. */}
                  <NewGlow href="/prayers/prayer-rope" className="-inset-px" />
                  <span>
                    <NewFirst href="/prayers/prayer-rope" runsOn>
                      <T k="prayers.rope.title" />
                    </NewFirst>
                  </span>
                </Link>
              </div>
            </div>
            <div className="min-w-0">
              <ChantsDoor covers={chantCovers} />
            </div>
          </div>
        </section>
      </div>

      {/* Practices: the three with a screen of their own. */}
      <section data-practices="" aria-labelledby="prayers-practices-wide" className="mt-16">
        <h2 id="prayers-practices-wide" className={H2}>
          <T k="ui.practices" />
        </h2>
        <SoftTileGrid className="mt-3 md:grid-cols-3">
          <PictureTile
            href="/prayers/hours"
            heading="h3"
            className={WIDE_TILE}
            label={<T k="ui.theHours" />}
            sub={
              hourNow ? (
                <>
                  <span aria-hidden className="tile-dot" />
                  <T k="prayers.timeline.now" /> · <T k={`prayers.rule.${hourNow}.title`} />
                </>
              ) : (
                <T k="ui.sanctifyTheDay" />
              )
            }
            picture={hourArt?.src ?? null}
            crop={hourArt ? tileCrop(hourArt.slug) : undefined}
            lit={hourNow !== null}
          />
          <PictureTile
            href={AKATHISTS_HREF}
            heading="h3"
            className={WIDE_TILE}
            label={<T k="prayers.akathists" />}
            sub={<T k="ui.hymnsOfPraise" />}
            picture={AKATHISTS.src}
            crop={tileCrop(AKATHISTS.slug)}
          />
          <PictureTile
            href="/prayers/learning"
            heading="h3"
            className={WIDE_TILE}
            label={<T k="ui.learnToPray" />}
            sub={<T k="ui.aBeginnersPath" />}
            picture={LEARNING.src}
            crop={tileCrop(LEARNING.slug)}
          />
        </SoftTileGrid>
      </section>

      {/* The prayer book, its search beside it. */}
      <section aria-labelledby="prayers-book-wide" className="mt-16">
        <h2 id="prayers-book-wide" className={H2}>
          <T k="prayers.bookTitle" />
        </h2>
        <div className="mt-3 grid items-start gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="min-w-0">
            <PrayerBookContents hourNow={hourNow} leaveOut={ABOVE_THE_BOOK} />
          </div>
          <div className="min-w-0 lg:sticky lg:top-24">
            <SearchDoor place="prayers" placeholderKey="search.open" />
            <PrayerNote>
              <T k="ui.syncLockedBody" />{" "}
              <Link href="/account" className="text-paper/55 underline decoration-paper/25 underline-offset-2 hover:text-paper">
                <T k="prayers.yourAccountLink" />
              </Link>
            </PrayerNote>
          </div>
        </div>
      </section>
    </article>
  );
}
