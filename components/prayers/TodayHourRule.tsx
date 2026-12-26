"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { getRuleMeta } from "@/lib/prayers/rules";
import { EVENING_FROM_HOUR, ruleIdForHour } from "@/lib/prayers/ruleForHour";
import { todayRuleCard } from "@/lib/prayers/myRule";
import { readPrayedDates } from "@/lib/prayers/storage";
import { useMyRule } from "@/lib/prayers/useMyRule";
import { isKept } from "@/lib/rhythm/marks";
import { useDailyRhythm } from "@/lib/rhythm/useDailyRhythm";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { RhythmRow } from "@/components/rhythm/RhythmRow";
import { Skeleton } from "@/components/ui/Skeleton";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { serviceHeadArt } from "@/lib/prayers/serviceArt";

/**
 * The one thing to pray now, as the first object under the dateline.
 *
 * This replaces the 14px underlined phrase that used to sit inside a
 * sentence in TodayGreeting ("The hour calls for the Morning Rule."), which
 * made the page's primary action smaller than its section labels. The
 * greeting, the reader's name, the already-prayed line and the fourteen-day
 * rhythm all moved in here with it; TodayGreeting is gone.
 *
 * Two things are deliberately NOT here and must not be added:
 *
 *   - a count, a streak, a percentage, or "9 of 14". See the doctrine header
 *     in components/rhythm/RhythmRow.tsx. Keeping the day makes this surface
 *     quieter, never louder.
 *   - a "mark as prayed" control. Marks sync by set union and never delete,
 *     so a mark made here could not be taken back from another device.
 *     Marking belongs where the rule is actually prayed.
 */

const NBSP = "\u00A0";

const MORNING = {
  id: "morning",
  href: "/prayers/morning",
  titleKey: "prayers.rule.morning.title",
  labelKey: "prayers.today.morningRuleLabel",
} as const;

const EVENING = {
  id: "evening",
  href: "/prayers/evening",
  titleKey: "prayers.rule.evening.title",
  labelKey: "prayers.today.eveningRuleLabel",
} as const;

/**
 * Boundaries carried over verbatim from the old TodayGreeting: morning and
 * afternoon both point at the Morning Rule, evening at the Evening Rule.
 * Deliberately NOT aligned with useDailyRhythm's hour<12 split, which is
 * answering a different question (which rule to file a mark under).
 */
function ruleForHour(h: number) {
  return ruleIdForHour(h) === "evening" ? EVENING : MORNING;
}

// The greeting turns to evening at the hour the rule above does, read from
// the same place, so the two can never drift an hour apart.
function greetingKeyForHour(h: number) {
  if (h < 12) return "today.greetingMorning";
  if (h < EVENING_FROM_HOUR) return "today.greetingAfternoon";
  return "today.greetingEvening";
}

function ymdLocal(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

/**
 * The standard rule the hour's band holds, once the clock is read: Morning before 17:00 and Evening from it,
 * or none (`null`) while the band holds a rule of the reader's own (a different prayer). `undefined` until
 * the clock is read: the server's page and its first frame cannot know the hour. Today on a computer takes
 * the held row out of the day's prayers (2.1, designs-2, the overseer's fix in his yes of 2026-12-18:
 * Morning prayers once, in the top band only), and keeps the day's prayers unseen while this is `undefined`,
 * so a part the band is about to hold never shows, not even for a moment on load (the overseer's note the
 * same night). Read in the same effect pass as TodayHourRule's own `ready`, so the band and the columns
 * change in one frame.
 */
export function useHeldRuleId(): string | null | undefined {
  const [hour, setHour] = useState<number | null>(null);
  /* eslint-disable react-hooks/set-state-in-effect -- the clock is client-only, as TodayHourRule's own gate */
  useEffect(() => {
    setHour(new Date().getHours());
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  const mine = useMyRule();
  if (hour === null) return undefined;
  return todayRuleCard(mine, ruleIdForHour(hour)) ? null : ruleIdForHour(hour);
}

/**
 * `wide`: the website's Today on a computer (2.1, designs-2, his yes of 2026-12-18) draws the hour's prayer as
 * the page's head, a band with the prayer's own icon at its right melting into its dark ground
 * (.today-hero-picture), as the prayer's page opens on it, so the click from here to there is one picture. Below
 * a computer's width, and always in the apps, the act stands as it was.
 */
export function TodayHourRule({ wide = false }: { wide?: boolean } = {}) {
  const { t } = useTranslate();
  const rhythm = useDailyRhythm();
  const [ready, setReady] = useState(false);
  const [hour, setHour] = useState(8);
  const [prayedToday, setPrayedToday] = useState(false);
  const [name, setName] = useState<string | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration
     gate (Sheet.tsx precedent): the clock and localStorage are both
     client-only, and a server render of either bakes the build day's answer
     into the Android export. */
  useEffect(() => {
    const h = new Date().getHours();
    setHour(h);
    try {
      setPrayedToday(
        readPrayedDates(ruleForHour(h).id).includes(ymdLocal(new Date())),
      );
    } catch {
      /* a broken pointer never breaks Today */
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // The name is a garnish; it arrives when it arrives, and its absence
  // changes no layout.
  useEffect(() => {
    let live = true;
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        const display = data.user?.user_metadata?.display_name;
        if (!live || typeof display !== "string" || !display.trim()) return;
        setName(display.trim().split(/\s+/)[0] ?? null);
      })
      .catch(() => {
        /* signed out or offline: greet without a name */
      });
    return () => {
      live = false;
    };
  }, []);

  const standard = ruleForHour(hour);
  // A reader with a rule of their own (1.7, Your rule) is called to it when
  // it has the part the hour calls for; everyone else sees the day's rule.
  const mine = useMyRule();
  const own = ready ? todayRuleCard(mine, ruleIdForHour(hour)) : null;
  const rule = own
    ? {
        id: own.id,
        href: own.href,
        titleKey: own.part === "evening" ? "prayers.mine.eveningTitle" : "prayers.mine.morningTitle",
        labelKey: own.part === "evening" ? "prayers.mine.eveningLabel" : "prayers.mine.morningLabel",
      }
    : standard;
  const minutes = own ? own.minutes || null : (getRuleMeta(standard.id)?.estimatedMinutes ?? null);
  const prayedNow = own ? isKept(own.id) : prayedToday;
  const greetingLine = `${t(greetingKeyForHour(hour))}${name ? `, ${name}` : ""}.`;

  // The MERGED prayer rhythm, not the rhythm of whichever rule we happen to
  // be showing. A reader who prayed the Morning Rule and opens this page at
  // six in the evening used to be shown the empty evening dots.
  const strand = rhythm?.strands.find((s) => s.id === "prayer") ?? null;
  const prayedAny = Boolean(strand?.rhythm.some((d) => d.kept));

  // Before the clock is read the band is its dark ground alone, every line of it held at its height: the
  // server's page cannot know the hour, and a guess drew the Morning's icon, minutes and Begin in the
  // evening until the hour was read (the overseer's note of 2026-12-18: nothing wrong, not even for a
  // moment on load). The picture then arrives in a fade, the house's way for a picture.
  const band = wide ? (
    <section aria-labelledby="today-act-wide" data-today-band-head="" className="relative hidden overflow-hidden rounded-[28px] bg-night-deep lg:block">
      {ready ? (
        // eslint-disable-next-line @next/next/no-img-element -- the app's own file, as the prayer's page draws it
        <img
          src={serviceHeadArt(rule.id).src}
          alt=""
          aria-hidden
          decoding="async"
          style={{ objectPosition: serviceHeadArt(rule.id).focus }}
          className="today-hero-picture absolute inset-y-0 end-0 h-full w-[56%] object-cover"
        />
      ) : null}
      <div className="relative flex min-h-[400px] max-w-[54%] flex-col justify-center px-12 py-12">
        <p className="font-sans text-ui text-paper/70">{ready ? greetingLine : NBSP}</p>
        <h2 id="today-act-wide" className="mt-2 text-display-sm leading-[1.04] tracking-[-0.015em] text-paper">
          {ready ? t(rule.titleKey) : NBSP}
        </h2>
        <p className="mt-3 font-sans text-ui text-paper/65">
          {(ready &&
            [minutes != null ? t("today.minRead", { count: minutes }) : null, prayedNow ? t("prayers.today.alreadyPrayed", { label: t(rule.labelKey) }) : null]
              .filter(Boolean)
              .join(" · ")) ||
            NBSP}
        </p>
        <div className={cn("mt-8", !ready && "invisible")}>
          <Link
            href={rule.href}
            className="tap-press inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[16px] bg-paper px-9 font-sans text-ui font-semibold text-night shadow-[0_14px_30px_-14px_rgba(0,0,0,0.7)] focus-visible:outline-2 focus-visible:outline-paper focus-visible:outline-offset-4"
          >
            <span>{t("today.prayNow.begin")}</span>
            <ChevronRight size={15} className="shrink-0 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  ) : null;

  return (
    <>
    {band}
    <section aria-labelledby="today-act" className={cn(wide && "lg:hidden")}>
      {/* No box and no tint (1.7): the act is the page's first words and its
          one filled pill, which is all the weight it needs. */}
      <div className="border-b border-paper/10 pb-7">
        <p className="font-sans text-caption font-semibold text-paper/60">
          {t("prayers.today.hourCallsFor")}
        </p>

        {/* The rule's name IS this section's heading, so the visible
            hierarchy and the accessibility tree say the same thing. It
            renders in Lora 700 from the unlayered h1..h6 rule in
            globals.css, which is the face this title wants anyway.

            NBSP before the hour resolves: the box keeps its height, so
            nothing below it moves when the real title lands. */}
        <h2
          id="today-act"
          className="mt-1.5 text-title leading-[1.1] tracking-[-0.01em] text-paper"
        >
          {ready ? t(rule.titleKey) : NBSP}
        </h2>

        {ready ? (
          <p className="mt-2 font-serif text-lede leading-snug text-paper/75">
            {greetingLine}
          </p>
        ) : (
          <Skeleton weight="faint" className="mt-2 h-[27px] w-[62%]" />
        )}

        {ready && prayedNow && (
          <p className="mt-1.5 font-sans text-detail text-paper/60">
            {t("prayers.today.alreadyPrayed", { label: t(rule.labelKey) })}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {/* The pill is the link, not the whole band: a full-bleed bar
              across a 750px column is the tell of a stretched phone card. */}
          <Link
            href={rule.href}
            className="tap-press inline-flex w-full items-center justify-center gap-2 rounded-pill bg-gold px-7 py-3 font-sans text-ui font-semibold text-night shadow-[0_6px_16px_-4px_rgba(0,0,0,0.5)] transition-colors duration-200 hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-paper focus-visible:outline-offset-4 sm:w-auto"
          >
            <span>{t("today.prayNow.begin")}</span>
            <ChevronRight size={15} className="shrink-0 rtl:-scale-x-100" />
          </Link>

          {minutes != null && (
            <span className="font-sans text-caption tabular-nums text-paper/60">
              {t("today.minRead", { count: minutes })}
            </span>
          )}
        </div>

        {/* Still hidden until there is something to show: an empty row on a
            reader's first morning would be fourteen reproaches. */}
        {prayedAny && strand && rhythm ? (
          <RhythmRow
            className="mt-5 border-t border-paper/10 pt-4"
            days={strand.rhythm}
            todayKey={rhythm.dayKey}
            label={t("prayers.today.rhythmMerged")}
          />
        ) : null}
      </div>
    </section>
    </>
  );
}
