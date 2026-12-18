"use client";

import { ArtHead } from "@/components/art/ArtHead";
import Link from "next/link";
import { NewSectionLine } from "@/components/library/NewMarks";
import { useEffect, useMemo, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Pause } from "@/components/ui/icons/Pause";
import { Play } from "@/components/ui/icons/Play";
import { ChipScroller } from "@/components/ui/ChipScroller";
import { Chip } from "@/components/chants/Chip";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { useTodayAtOnce } from "@/lib/calendar/useToday";
import { firstVersion } from "@/lib/chants/firstVersion";
import { chantLineKey, chantTitleKey } from "@/lib/chants/names";
import { chantHref } from "@/lib/chants/neighbours";
import { warmTiming } from "@/lib/chants/play";
import { warmChantWords } from "@/lib/chants/wordFaces";
import { chantsHome, restingChant } from "@/lib/chants/select";
import { SHELVES, baseLanguage, homeShelves, languagesIn, shelfKey, sungIn } from "@/lib/chants/shelves";
import type { ChantIndexRow, ChantIndexVariant } from "@/lib/chants/types";
import { LOCALES } from "@/lib/i18n/locales";
import { movePage } from "@/lib/ui/inPageMove";

import { ChantCover } from "./ChantCover";
import { AvailabilityLine, PlayPill, useChantPlay } from "./ChantPlay";
import { ChantRow, metaOf } from "./ChantRow";
import { ChantVersions } from "./ChantVersions";

/**
 * Chants (1.7), where the Kitchen was. The owner, 2026-10-16: "Remove the
 * kitchen and switch it out for chants ... make it its own UI for that",
 * with a home of rows (this week's tone, the feast, by tradition, short
 * chants, and the Psalms as a section of their own).
 *
 * Phone first, one tree for every width (a centred column on a tablet and a
 * computer). The chant to open on is chosen on the device, for the reader's
 * own day and calendar (lib/chants/select.ts); before the day is known the
 * newest chant with a cover stands there, and no row is drawn.
 *
 * The day is known in the first frame on the device (useTodayAtOnce, 1.8):
 * only the website's first page, drawn on the server, starts without it. So
 * the home comes back from a chant whole, its rows already in place, and the
 * reader's place among them is found at once (the owner's note 58: the rows
 * used to arrive a frame late, and everything under them jumped).
 *
 * Built to read as finished with one chant, which is the library on the day
 * it opens: the chant, its versions to play, and one quiet line that more are
 * coming. A row, a chip or a list appears only once there are chants to put
 * in it.
 */
export function ChantsHome({ index }: { index: ChantIndexRow[] }) {
  const { t, locale } = useTranslate();
  const today = useTodayAtOnce();
  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  // The language the library is heard in (2.1): null is every language, each chant in its first.
  const [language, setLanguage] = useState<string | null>(null);

  const home = useMemo(() => (today ? chantsHome(index, today, style, reckoning) : null), [index, today, style, reckoning]);
  // Before the day is known, the chant the home rests on: the newest with a cover.
  const day = home?.featured ?? restingChant(index);
  // The chant at the top is sung in the language chosen: the day's, or the first on the shelves that is.
  const bySlug = useMemo(() => new Map(index.map((r) => [r.slug, r])), [index]);
  const shelved = useMemo(
    () => SHELVES.flatMap((s) => s.chants.map((c) => bySlug.get(c))).filter((r): r is ChantIndexRow => Boolean(r)),
    [bySlug],
  );
  const featured = day && sungIn(day, language) ? day : (shelved.find((r) => sungIn(r, language)) ?? null);
  const shelves = homeShelves(index, { featured: featured?.slug ?? null, language });
  const languages = languagesIn(index, locale);
  const one = index.length === 1;
  // A language chosen moves as a tab does (lib/ui/inPageMove.ts), as the saints' filters do: the
  // shelves as they stood cross-fade into the shelves it leaves. Reduced motion changes at once.
  const chooseLanguage = (next: string | null) => movePage(() => setLanguage(next));

  return (
    // In the app's sans, headings too (2.1: [data-sans-headings], as the player and the Calendar were redrawn).
    <section data-sans-headings className="bg-night px-5 pb-16 pt-6 md:px-8 md:pt-12">
      <div className="mx-auto w-full max-w-[720px]">
        {/* Silver Night: this place's picture as its head, carried from its Discover door (2.0, components/art/ArtHead.tsx). */}
        <ArtHead place="chants" />
        <header>
          <h1 className="text-title font-bold leading-tight tracking-[-0.01em] text-paper md:text-heading">{t("chants.title")}</h1>
          <p className="mt-2 max-w-[52ch] font-sans text-ui leading-[1.55] text-paper/60">{t("chants.lead")}</p>
          {/* What is new here since the update, and the way to clear it (build 102 note 5). */}
          <NewSectionLine section="chants" className="mt-2" />
        </header>

        {/* The library's languages, one choice for all of it (2.1): a small choice that filters what is
            on the screen, where a pill belongs (CLAUDE.md, "Floating pills only where they belong"). */}
        {languages.length >= 2 ? (
          <ChipScroller label={t("chants.byLanguage")} className="mt-5">
            <Chip active={language == null} onClick={() => chooseLanguage(null)}>
              {t("common.all")}
            </Chip>
            {languages.map((lang) => (
              <Chip key={lang} active={language === lang} onClick={() => chooseLanguage(language === lang ? null : lang)} dir="auto">
                {languageName(lang, index)}
              </Chip>
            ))}
          </ChipScroller>
        ) : null}

        {featured ? <Featured key={featured.slug} row={featured} language={language} withVersions={one} /> : null}

        {/* The shelves (2.1, his yes of 2026-12-12): each chant once, the chant at the top on none of them. */}
        {shelves.map((s) => (
          <ChantRow
            key={s.id}
            id={s.id}
            heading={t(shelfKey(s.id))}
            rows={s.rows}
            action={s.rows.length >= 2 ? <PlayAll row={s.rows[0]} language={language} /> : null}
            language={language}
          />
        ))}

        {one ? <p className="mt-10 text-center font-sans text-detail text-paper/45">{t("chants.moreComing")}</p> : null}
      </div>
    </section>
  );
}

/** A language's own name, as the language list says it (lib/i18n/locales.ts), else as a version calls itself. */
function languageName(lang: string, index: ChantIndexRow[]): string {
  const known = LOCALES.find((l) => l.code === lang);
  if (known) return known.nativeLabel;
  for (const row of index) for (const v of row.variants) if (baseLanguage(v.language) === lang) return v.label;
  return lang;
}

/** The version a chant plays in: the language chosen, else the reader's own first (firstVersion). */
function versionIn(row: ChantIndexRow, language: string | null, locale: string): ChantIndexVariant {
  return (language ? row.variants.find((v) => baseLanguage(v.language) === language) : null) ?? firstVersion(row.variants, locale);
}

/**
 * A shelf's Play all, at its heading's end (2.1): the shelf from its first chant, in the language
 * chosen. A quiet word with its mark, so the white Play of the chant at the top stays the one call.
 */
function PlayAll({ row, language }: { row: ChantIndexRow; language: string | null }) {
  const { t, locale } = useTranslate();
  const variant = versionIn(row, language, locale);
  const { availability, playing, toggle } = useChantPlay({
    slug: row.slug,
    title: t(chantTitleKey(row.key)),
    variant,
    coverSrc: row.cover?.src,
  });
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!playing && availability !== "playable"}
      aria-busy={availability === "checking" || undefined}
      className="tap-press -me-2 inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pill px-2 font-sans text-detail font-semibold text-paper/80 motion-safe:transition-colors hover:text-paper disabled:opacity-40"
    >
      {playing ? <Pause size={14} /> : <Play size={14} centered />}
      {playing ? t("prayers.pause") : t("chants.playAll")}
    </button>
  );
}

/**
 * The chant at the top, compact (2.1): its cover beside its name, its one line and what it is,
 * then Play and its page; in the language chosen. With the library at one chant, its versions
 * follow as rows to play.
 */
function Featured({ row, language, withVersions }: { row: ChantIndexRow; language: string | null; withVersions: boolean }) {
  const { t, locale } = useTranslate();
  const title = t(chantTitleKey(row.key));
  const variant = versionIn(row, language, locale);
  const { availability, playing, toggle } = useChantPlay({ slug: row.slug, title, variant, coverSrc: row.cover?.src });
  const href = chantHref(row.slug, language);
  // The timed words, asked for before the tap, so Now Playing opens on them.
  useEffect(() => warmTiming(variant), [variant]);
  // The faces of the chants' words, before one is opened (lib/chants/wordFaces.ts; Gate 2.1-1, finding 6).
  useEffect(() => warmChantWords(), []);

  return (
    <section aria-labelledby="chants-featured" className="mt-6">
      {/* Its cover beside its words; Play and its page under them on a phone, beside the cover at its
          foot on a computer, as an album's head stands (app/globals.css, .chants-top). */}
      <div className="chants-top">
        <Link href={href} className="chants-top-cover press-card block" tabIndex={-1} aria-hidden>
          <ChantCover
            cover={row.cover}
            size="hero"
            // The chants door's first cover lands here, where the two are one picture (build 98 note 3).
            carryInto={row.cover?.src}
            className="w-full rounded-[12px] shadow-[0_18px_44px_-18px_rgba(0,0,0,0.7)]"
          />
        </Link>
        <div className="chants-top-text min-w-0 md:pt-1">
          <h2 id="chants-featured" className="text-title-sm font-bold leading-tight text-paper">
            <Link href={href} className="hover:underline hover:underline-offset-4">
              {title}
            </Link>
          </h2>
          {row.originalTitle ? (
            <p dir="auto" className="mt-0.5 font-serif text-ui text-paper/60">
              {row.originalTitle}
            </p>
          ) : null}
          <p className="mt-1.5 line-clamp-3 font-sans text-detail leading-[1.5] text-paper/65">{t(chantLineKey(row.key))}</p>
          <p className="mt-1 font-sans text-caption text-paper/45">{metaOf(row, t).join(" · ")}</p>
        </div>
        <div className="chants-top-actions flex flex-wrap items-center gap-2.5">
          <PlayPill playing={playing} availability={availability} onToggle={toggle} />
          <Link
            href={href}
            className="tap-press inline-flex h-12 items-center gap-1 rounded-pill border border-paper/15 px-5 font-sans text-ui font-medium text-paper/85 motion-safe:transition-colors hover:border-paper/35 hover:text-paper"
          >
            {t("chants.openPage")}
            <ChevronRight size={15} className="text-paper/50 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
      <AvailabilityLine availability={availability} reserve className="mt-2" />

      {withVersions ? (
        <div className="mt-9">
          <p role="heading" aria-level={3} className="font-sans text-ui font-semibold text-paper">
            {t("chants.tab.versions")}
          </p>
          <div className="mt-1">
            <ChantVersions slug={row.slug} title={title} variants={row.variants} coverSrc={row.cover?.src} />
          </div>
        </div>
      ) : null}
    </section>
  );
}
