"use client";

import Link from "next/link";
import { AKATHISTS_HREF } from "@/lib/prayers/akathists";
import { currentHourSlug } from "@/lib/prayers/hourNow";
import { tallTileCrop, tileCrop } from "@/lib/prayers/iconCrops";
import { ruleIdForHour } from "@/lib/prayers/ruleForHour";
import { serviceArt } from "@/lib/prayers/serviceArt";
import { useMounted } from "@/lib/useMounted";
import { MobileShell } from "./MobileShell";
import { MobileHeader } from "./MobileHeader";
import { PrayersHero } from "./PrayersHero";
import { PictureTile, SoftTileGrid } from "./SoftTiles";
import { ChantsDoor } from "@/components/chants/ChantsDoor";
import type { ShelfCover } from "@/lib/chants/shelf";
import { PrayNow } from "@/components/prayers/PrayNow";
import { PrayerBookContents } from "@/components/prayers/PrayerBookContents";
import { RuleToday } from "@/components/prayers/RuleToday";
import { CARD, CARD_BG, PILL } from "@/components/ui/Graphite";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { T } from "@/components/i18n/T";
import { NamesYouCarry } from "@/components/prayers/NamesYouCarry";

/** A section's name, as the design sets "All prayers": Lora, no label over it. */
const H2 = "text-lede leading-tight tracking-[-0.005em] text-paper";

/** The icons Practices wear, the ones the app pairs with each (lib/prayers/serviceArt.ts). */
const AKATHISTS = serviceArt("akathist-theotokos");
const LEARNING = serviceArt("learning");

/** What stands above the book, so the book leaves it out: as on the computer (PrayersDesktop.tsx). */
const ABOVE_THE_BOOK = ["hours", "akathists", "jesus-prayer"] as const;

/**
 * Prayers on a phone. Redrawn for 1.8 as the owner's merged pick of round 4
 * (2026-10-27, locked): "the Pantocrator and the verse fading in at the top,
 * then your rule as a checklist" (Homebase/boards/purify-master/variants/
 * m04-prayers.png, Merged; round 4 B's picture over C's system).
 *
 *   the head      Christ Pantocrator of Sinai from the top of the screen,
 *                 under the bar, with "Pray without ceasing." on it, both
 *                 fading in (PrayersHero)
 *   your rule     the reader's own rule for today as a checklist, what is
 *                 done and what is next, or the way to make one (RuleToday),
 *                 and under it the names the reader carries
 *   Pray now      the prayer to continue, then what fits the hour, the
 *                 season and the fast (the Jesus Prayer stands in the heart)
 *   the heart     the Jesus Prayer, then the chants door, its covers on a shelf
 *   Practices     three tiles in their icons, the Hours two rows tall, lit
 *   the book      one prayer book, its chapters opening one at a time,
 *                 without what stands above it
 *
 * Practices and the book are the owner's pick of r3-26 for this part (note
 * 72, 2026-10-31): "A, the icon tiles. C, one prayer book." (Homebase/
 * boards/purify-master/variants/r3-26-prayers-practices). What that took
 * away: Today's tile (its door is a row of the daily rule now), the prayer
 * book's own search field (the bar's magnifier opens on Prayers, the one
 * search; the computer's /prayers keeps its field), and the names strip
 * under Practices (Your rule's tile names them: "Your own prayers, and the
 * names you carry"). Personal is Your rule, as on the You tab.
 *
 * Every other door the 1.7 page had is still here, below the rule. What the
 * round 4 design took away: the plate the icon stood on (and its credit
 * line), the date over it, the small label over the verse, the hour's line
 * under it, and the small labels that were the sections' names (each is a
 * Lora heading now).
 *
 * 2.0, each thing once (his rule of 2026-11-22; his yes to the drawing,
 * 2026-12-05, docs/plans/v2.0/prayers-phone/): the computer's cut on the
 * phone. The All prayers row left (its five stand on the tiles and in the
 * book), Your rule's tile left (the rule stands at the head, and its names
 * line under it), Pray now leaves the Jesus Prayer to the heart, and the
 * book leaves out the Hours, the Akathists and the Jesus Prayer.
 */
export function PrayersMobile({ chantCovers }: { /** The covers on the chants door, read by the page on the server (lib/chants/shelf.ts). */ chantCovers: readonly ShelfCover[] }) {
  // The reader's own hour, resolved on the device: a server render bakes the
  // build's hour into the apps' static export. Until the page wakes, no Hour
  // is lit and the Hours wear no icon yet.
  const mounted = useMounted();
  const hour = mounted ? new Date().getHours() : null;
  const hourPart = hour === null ? "morning" : ruleIdForHour(hour);
  const hourNow = hour === null ? null : currentHourSlug(hour);
  const hourArt = hourNow ? serviceArt(hourNow) : null;

  return (
    <MobileShell
      header={<MobileHeader titleKey="nav.prayers" info="prayers" quietPlus />}
      hero={
        <PrayersHero>
          <RuleToday hourPart={hourPart} />
          {/* The names the reader carries, under the rule, as on the computer (2.0): Your rule's tile said them. */}
          <Link
            href="/prayers/personal"
            className="mx-5 mt-3 inline-flex min-h-11 items-center gap-1.5 font-sans text-detail text-paper/70 transition-colors hover:text-paper"
          >
            <NamesYouCarry none={<T k="prayers.mine.youHint" />} />
            <ChevronRight size={15} className="shrink-0 rtl:-scale-x-100" />
          </Link>
        </PrayersHero>
      }
    >
      {/* Pray now, the first under the head: the one list of what to pray this minute. */}
      <section>
        <h2 className={H2}>
          <T k="today.prayNow.eyebrow" />
        </h2>
        <div className="mt-3">
          <PrayNow variant="mobile" leaveOut={["jesus-prayer"]} />
        </div>
      </section>

      {/* The prayer of the heart */}
      <section className="mt-10">
        <h2 className={H2}>
          <T k="prayers.heart.eyebrow" />
        </h2>
        <div className={cn(CARD, "mt-3 p-5 hover:translate-y-0 md:p-5")} style={CARD_BG}>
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
            <Link href="/prayers/prayer-rope" data-rope-door="" className={cn(PILL, "px-4 text-detail")}>
              <T k="prayers.rope.title" />
            </Link>
          </div>
        </div>
        {/* Chants (1.7): the door to the whole library, the Prayer Rope
            Anthem first among them. The owner, 2026-10-16: chants needed an
            easier way in. From build 98 note 3 it shows what is inside, the
            chants' own covers on a shelf, in place of the play band whose
            disc promised playing (components/chants/ChantsDoor.tsx). */}
        <div className="mt-3">
          <ChantsDoor covers={chantCovers} />
        </div>
      </section>

      {/* Practices: the three with a screen of their own, each in the icon
          the app pairs with it (lib/prayers/serviceArt.ts), two across as
          Discover's tiles were (r3-26 A). The Hours wear the icon of the
          Hour the clock is in, lit and named once the page knows the hour,
          and stand two rows tall (2.0): the one tile that changes with the
          clock leads, and an icon painted taller than wide shows nearly
          whole, in a cut of its own that stays sharp (lib/prayers/iconCrops.ts,
          tallTileCrop). On a tablet in the apps, three across the column,
          each one row tall; at a tablet's two pixels to the point no icon is
          drawn past its own pixels by more than the phones allow. */}
      <section data-practices="" aria-labelledby="prayers-practices" className="mt-10">
        <h2 id="prayers-practices" className={H2}>
          <T k="ui.practices" />
        </h2>
        <SoftTileGrid className="mt-3 md:grid-cols-3">
          <PictureTile
            href="/prayers/hours"
            heading="h3"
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
            crop={hourArt ? tallTileCrop(hourArt.slug) : undefined}
            lit={hourNow !== null}
            className="row-span-2 md:row-span-1"
          />
          <PictureTile
            href={AKATHISTS_HREF}
            heading="h3"
            label={<T k="prayers.akathists" />}
            sub={<T k="ui.hymnsOfPraise" />}
            picture={AKATHISTS.src}
            crop={tileCrop(AKATHISTS.slug)}
          />
          <PictureTile
            href="/prayers/learning"
            heading="h3"
            label={<T k="ui.learnToPray" />}
            sub={<T k="ui.aBeginnersPath" />}
            picture={LEARNING.src}
            crop={tileCrop(LEARNING.slug)}
          />
        </SoftTileGrid>
      </section>

      {/* The prayer book: one book, its chapters I to IV opening one at a
          time (r3-26 C), without what stands above it (2.0). No field of its
          own: the bar's magnifier opens the one search on Prayers. */}
      <section aria-labelledby="prayers-book" className="mt-10">
        <h2 id="prayers-book" className={H2}>
          <T k="prayers.bookTitle" />
        </h2>
        <div className="mt-3">
          <PrayerBookContents hourNow={hourNow} leaveOut={ABOVE_THE_BOOK} />
        </div>
      </section>
    </MobileShell>
  );
}
