"use client";

// "Pray now": the prayers to open this minute. It used to be two
// side-by-side rails, Continue praying and Suggested for today, and a reader
// with one recent prayer, or none, saw a column with one row or nothing
// beside a column of three: the empty space reported on 2026-09-26. Now it
// is always four: the prayer to continue first, if there is one, then what
// fits the hour, the season and the fast.
//
// Desktop lays the four out as one row of cards. A phone gets one card with
// four rows, so the section is a thumb's height and not a page of it.
//
// Resolved on the device (the desktop tree ships into the Android export,
// where a server's "what day is it" is frozen at build time), so it is
// drawn as quiet placeholders until it is.

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { CARD } from "@/components/ui/Graphite";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { useToday } from "@/lib/calendar/useToday";
import { cn } from "@/lib/cn";
import { useSpace } from "@/lib/onboarding/useSpace";
import { getRuleMeta } from "@/lib/prayers/rules";
import { isFastDay, seasonFor } from "@/lib/prayers/season";
import { useRecentPrayers } from "@/lib/prayers/storage";
import { suggestRules } from "@/lib/prayers/suggest";
import { useMounted } from "@/lib/useMounted";

type Card = { id: string; href: string; title: string; description?: string; minutes?: number; resume: boolean };

const SLOTS = 4;

export function PrayNow({
  variant,
  leaveOut = [],
  hourOnly = false,
}: {
  variant: "desktop" | "mobile";
  /** Rules that stand in their own place on the page, so this list never names them again (2.0, each thing once). */
  leaveOut?: readonly string[];
  /**
   * The one prayer the hour brings, and nothing else (2.1, round 12, 5, his yes of 2026-12-20: Prayers in four
   * parts, "Now: the hour's prayer"): no prayer to pick up again and no second suggestion. The phone's Prayers.
   */
  hourOnly?: boolean;
}) {
  const { t, tn } = useTranslate();
  const mounted = useMounted();
  const today = useToday();
  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  // No fast set on a Catholic's or a Protestant's day (lib/onboarding/road.ts, fastApplies).
  const { fastApplies } = useSpace();
  const recents = useRecentPrayers();

  if (!mounted || !today) {
    return variant === "desktop" ? (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: SLOTS }, (_, i) => (
          <div key={i} className={cn(CARD, "min-h-[168px] opacity-50")} />
        ))}
      </div>
    ) : (
      <div className={cn(CARD, "gap-4")} aria-hidden>
        {Array.from({ length: hourOnly ? 1 : SLOTS }, (_, i) => (
          <Skeleton key={i} className="h-10 w-full" weight="faint" />
        ))}
      </div>
    );
  }

  // A catalog title when the rule has one, else the registry's English: a
  // missing key must never reach the screen as the key itself.
  const text = (id: string, fallback: string, part: "title" | "description") => {
    const key = `prayers.rule.${id}.${part}`;
    const v = t(key);
    return v === key ? fallback : v;
  };

  const cards: Card[] = [];
  const last = hourOnly ? undefined : recents.find((r) => !leaveOut.includes(r.id));
  if (last) {
    const meta = getRuleMeta(last.id);
    cards.push({
      id: last.id,
      href: last.href,
      title: meta ? text(meta.id, meta.title, "title") : last.title,
      description: meta?.description ? text(meta.id, meta.description, "description") : undefined,
      minutes: meta?.estimatedMinutes,
      resume: true,
    });
  }
  for (const r of suggestRules({
    now: new Date(),
    season: seasonFor(today, reckoning),
    isFast: fastApplies && isFastDay(today, style, reckoning),
    max: hourOnly ? 1 : SLOTS - cards.length,
    exclude: new Set([...cards.map((c) => c.id), ...leaveOut]),
  })) {
    cards.push({
      id: r.id,
      href: r.href,
      title: text(r.id, r.title, "title"),
      description: r.description ? text(r.id, r.description, "description") : undefined,
      minutes: r.estimatedMinutes,
      resume: false,
    });
  }

  const chip = (
    <span className="shrink-0 rounded-pill bg-fill px-2.5 py-0.5 font-sans text-caption font-semibold text-quiet">
      {t("common.continue")}
    </span>
  );

  if (variant === "mobile") {
    return (
      <div>
        <ul className="ui-group">
          {cards.map((c) => (
            <li key={c.id}>
              <Link
                href={c.href}
                className="ui-row"
              >
                <span className="min-w-0 flex-1">
                  {/* The chip sits over the title, not beside it: beside it,
                      a title as long as Prayers before Communion was cut to
                      three words at phone width. */}
                  {c.resume ? <span className="mb-1.5 flex">{chip}</span> : null}
                  <span className="block font-heading text-body font-semibold leading-[1.3] text-paper">{c.title}</span>
                  {c.description ? (
                    <span className="mt-0.5 block font-sans text-ui text-quiet text-pretty">{c.description}</span>
                  ) : null}
                </span>
                {c.minutes ? (
                  <span className="shrink-0 font-sans text-caption tabular-nums text-paper/50">
                    {tn("prayers.approxMin", c.minutes)}
                  </span>
                ) : null}
                <ChevronRight size={14} aria-hidden className="shrink-0 text-quiet rtl:-scale-x-100" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <li key={c.id} className="flex">
          <Link href={c.href} className={cn(CARD, "min-h-[168px] w-full")}>
            <div className="flex min-h-6 items-center justify-between gap-3">
              {c.resume ? chip : <span />}
              {c.minutes ? (
                <span className="font-sans text-caption tabular-nums text-paper/55">
                  {tn("prayers.approxMin", c.minutes)}
                </span>
              ) : null}
            </div>
            <h3 className="mt-3 text-lede leading-tight text-paper md:text-title-sm">{c.title}</h3>
            {c.description ? (
              <p className="mt-2 line-clamp-2 font-sans text-detail leading-[1.5] text-paper/65">{c.description}</p>
            ) : null}
            <span
              aria-hidden
              className="mt-auto self-end pt-4 font-sans text-lede text-quiet transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:text-paper motion-reduce:transition-none"
            >
              <ChevronRight size={18} aria-hidden className="rtl:-scale-x-100" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
