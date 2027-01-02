"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { ArtHead } from "@/components/art/ArtHead";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { NewFirst, NewGlow } from "@/components/library/NewMarks";
import { LiveCaptions } from "@/components/player/LiveCaptions";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Pause } from "@/components/ui/icons/Pause";
import { Play } from "@/components/ui/icons/Play";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { useTodayAtOnce } from "@/lib/calendar/useToday";
import { firstVersion } from "@/lib/chants/firstVersion";
import { languageIn } from "@/lib/chants/languageNames";
import { captionsFor, formatDuration } from "@/lib/chants/media";
import { chantTitleKey, kindKey } from "@/lib/chants/names";
import { chantCarry, chantHref } from "@/lib/chants/neighbours";
import { warmTiming } from "@/lib/chants/play";
import { FEAST_AHEAD_DAYS, chantsHome, isDue, restingChant } from "@/lib/chants/select";
import { baseLanguage, homeWall, languagesIn, sungIn } from "@/lib/chants/shelves";
import type { ChantHomeRow, ChantHomeVariant } from "@/lib/chants/types";
import { warmChantWords } from "@/lib/chants/wordFaces";
import { useWordsPrefs } from "@/lib/chants/wordsPrefs";
import { useSungLines } from "@/lib/player/clock";
import { usePersistentAudio } from "@/lib/prayers/persistentAudioStore";
import { movePage } from "@/lib/ui/inPageMove";

import { ChantIcon } from "./ChantIcon";
import { ChantLanguages } from "./ChantLanguages";
import { availabilityKey, isBlocked, useChantPlay } from "./ChantPlay";

import "./chants-home.css";

/** The chant the 2.0 tour stops on, which was new in it (lib/whatsNew/tour.ts). */
const TOUR_CHANT = "agni-parthene";

/** The language chosen, kept for the visit: a reader back from a chant finds the library as they left it. */
let chosen: string | null = null;

/**
 * Chants (2.2, N15: "I don't like the pills and it doesn't look like a good first impression design"). One chant to
 * begin with, and then every other.
 *
 * The chant it opens on stands whole: its icon, as wide as the page, with nothing written on it; its name on the page's
 * own ground; one Play; and the first of its words, which light and move right there as they are sung, before the
 * reader has gone anywhere. The rest of the library hangs under it, an icon each, every chant once. No pill anywhere:
 * the library's languages are one quiet button at the title's end, which opens a list of them by their own names, whole,
 * where the last of a row of pills was cut by the screen's edge.
 *
 * The chant is chosen on the device, for the reader's own day and calendar (lib/chants/select.ts): the feast's in its
 * season, else the one sung in the most languages. The day is known in the first frame there (useTodayAtOnce), and a
 * chant at the top is one of the library's, never said twice.
 */
export function ChantsHome({ index }: { index: ChantHomeRow[] }) {
  const { t, locale } = useTranslate();
  const today = useTodayAtOnce();
  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  const [language, setLanguage] = useState<string | null>(chosen);
  const [choosing, setChoosing] = useState(false);
  const wall = useRef<HTMLUListElement>(null);

  const bySlug = useMemo(() => new Map(index.map((r) => [r.slug, r])), [index]);
  const day = useMemo(() => {
    const row = (today ? chantsHome(index, today, style, reckoning).featured : null) ?? restingChant(index);
    return row ? (bySlug.get(row.slug) ?? null) : null;
  }, [bySlug, index, today, style, reckoning]);
  // Sung in the language chosen: the day's chant, or the first of the library that is.
  const featured = day && sungIn(day, language) ? day : (homeWall(index, { featured: null, language })[0] ?? null);
  const more = homeWall(index, { featured: featured?.slug ?? null, language });
  const languages = languagesIn(index, locale);
  const due = Boolean(today && featured && isDue(featured.when, today, style, FEAST_AHEAD_DAYS, reckoning));

  // A language chosen moves as a tab does (lib/ui/inPageMove.ts): each icon that stays goes to its new place, and the
  // rest cross-fades. Reduced motion changes at once.
  const chooseLanguage = (next: string | null) => {
    chosen = next;
    movePage(() => setLanguage(next), { glides: [...(wall.current?.children ?? [])] });
  };

  return (
    <section className="chants">
      <div className="chants-column">
        {/* This place's picture as its head, carried from its Discover door (components/art/ArtHead.tsx). */}
        <ArtHead place="chants" />
        <header className="chants-head">
          <h1 id="chants-title" className="text-title text-ink">
            {t("chants.title")}
          </h1>
          {languages.length >= 2 ? (
            <button type="button" onClick={() => setChoosing(true)} aria-haspopup="dialog" aria-expanded={choosing} className="chants-language tap-press">
              <bdi>{language ? languageIn(language, index) : t("chantsNew.allLanguages")}</bdi>
              <ChevronDown size={16} className="shrink-0 text-quiet" />
            </button>
          ) : null}
        </header>

        {featured ? <Stage key={featured.slug} row={featured} language={language} due={due} /> : null}

        {more.length ? (
          <section aria-labelledby="chants-more" className="chants-more">
            <h2 id="chants-more" className="text-title-sm text-ink">
              {t("chantsNew.more")}
            </h2>
            <ul ref={wall} className="chants-wall">
              {more.map((row, i) => (
                <li key={row.slug}>
                  <WallChant row={row} language={language} first={i < 2} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <ChantLanguages
        open={choosing}
        onClose={() => setChoosing(false)}
        index={index}
        languages={languages}
        chosen={language}
        onChoose={chooseLanguage}
      />
    </section>
  );
}

/** The version a chant plays in: the language chosen, else the reader's own first (firstVersion). */
function versionIn(row: ChantHomeRow, language: string | null, locale: string): ChantHomeVariant {
  const sung = language ? row.variants.find((v) => baseLanguage(v.language) === language) : undefined;
  return sung ?? (firstVersion(row.variants, locale) as ChantHomeVariant);
}

/**
 * The chant Chants opens on: its icon, its name and Play, and the first of its words. Everything but Play opens its page.
 * Nothing in it changes its size: what it is gives its place to why it cannot play, and the words move in a window of
 * their own.
 */
function Stage({ row, language, due }: { row: ChantHomeRow; language: string | null; due: boolean }) {
  const { t, locale } = useTranslate();
  const title = t(chantTitleKey(row.key));
  const variant = versionIn(row, language, locale);
  // It plays where it stands: the words below light as they are sung, and the small player has the rest.
  const { availability, loaded, playing, toggle } = useChantPlay({ slug: row.slug, title, variant, coverSrc: row.cover?.src, open: false });
  const href = chantHref(row.slug, language);
  const why = loaded ? null : availabilityKey(availability);
  // The timed words, asked for before the tap, so they light from the first one.
  useEffect(() => warmTiming(variant), [variant]);
  // The faces of the chants' words, before one is opened (lib/chants/wordFaces.ts; Gate 2.1-1, finding 6).
  useEffect(() => warmChantWords(), []);

  return (
    <section aria-labelledby="chants-featured" data-due={due ? "" : undefined} className="chants-stage">
      <Link href={href} className="chants-icon press-card" tabIndex={-1} aria-hidden>
        <ChantIcon
          cover={row.cover}
          size="whole"
          first
          // It goes on into its page (ChantPage.tsx). The chants door's first cover lands here, where the two are one
          // picture (build 98 note 3).
          carry={chantCarry(row.slug)}
          carryInto={row.cover?.src}
          className="h-full w-full rounded-[inherit]"
        />
      </Link>
      <div className="chants-said">
        {due ? <p className="ui-caption">{t("chants.row.feast")}</p> : null}
        <div className="chants-named">
          <div className="min-w-0 flex-1">
            <h2 id="chants-featured" className="text-title-sm text-ink">
              <Link href={href} className="chants-name hit-44">
                {title}
                <ChevronRight size={18} className="inline-block shrink-0 align-[-0.12em] text-quiet rtl:-scale-x-100" />
              </Link>
            </h2>
            <p aria-live="polite" className="ui-line mt-0.5">
              {why ? t(why) : [languageIn(variant.language, [row], locale), t(kindKey(row.kind)), formatDuration(variant.audio.durationSec)].join(" · ")}
            </p>
          </div>
          <button
            type="button"
            onClick={toggle}
            disabled={!playing && !loaded && isBlocked(availability)}
            aria-label={playing ? t("prayers.pause") : t("prayers.play")}
            className="chants-play tap-press"
          >
            {playing ? <Pause size={26} /> : <Play size={26} centered />}
          </button>
        </div>
        <Link href={href} tabIndex={-1} aria-hidden className="chants-words-door">
          <StageWords variant={variant} loaded={loaded} />
        </Link>
      </div>
    </section>
  );
}

/**
 * A window on the chant's words: its first lines as the page opens, and, once it plays, the line being sung, lit word by
 * word, in the words the player has (one set of words). By itself, since the player's clock draws it again as it plays.
 */
function StageWords({ variant, loaded }: { variant: ChantHomeVariant; loaded: boolean }) {
  const audio = usePersistentAudio();
  const prefs = useWordsPrefs();
  const opening = useMemo(() => captionsFor(variant.opening, null, prefs), [prefs, variant.opening]);
  const source = (loaded ? audio.captions : null) ?? opening;
  const { lines, timed, current } = useSungLines(source, audio.duration, loaded);
  return (
    <LiveCaptions
      look="stage"
      source={source}
      lines={lines}
      timed={timed}
      current={current}
      live={loaded}
      rtl={variant.rtl && prefs.view !== "translit"}
      lang={variant.language}
      className="chants-words"
    />
  );
}

/** A chant on the wall: its icon, its name, and the language and the length of what opens. */
function WallChant({ row, language, first }: { row: ChantHomeRow; language: string | null; first: boolean }) {
  const { t, locale } = useTranslate();
  const variant = versionIn(row, language, locale);
  const page = `/chants/${row.slug}`;
  return (
    <Link
      href={chantHref(row.slug, language)}
      data-tour={row.slug === TOUR_CHANT ? "agni-parthene" : undefined}
      className="chants-tile press-card"
    >
      {/* New in the library, until it is opened (build 102 note 5): the fine edge round the icon, the word with its facts. */}
      <span className="chants-tile-icon">
        <ChantIcon cover={row.cover} size="tile" first={first} carry={chantCarry(row.slug)} className="h-full w-full rounded-[inherit]" />
        <NewGlow href={page} />
      </span>
      <span className="chants-tile-said">
        <span className="chants-tile-name">{t(chantTitleKey(row.key))}</span>
        <span className="ui-line mt-px block">
          <NewFirst href={page} runsOn>
            {[languageIn(variant.language, [row], locale), formatDuration(variant.audio.durationSec)].join(" · ")}
          </NewFirst>
        </span>
      </span>
    </Link>
  );
}
