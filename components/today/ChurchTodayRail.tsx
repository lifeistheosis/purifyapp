"use client";

import Link from "next/link";
import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { useChurchDay } from "@/lib/calendar/useChurchDay";
import { FAST_META } from "@/components/calendar/fastMeta";
import { fastNotAllowedKey, fastRuleKey } from "@/lib/calendar/fastFoods";
import type { FastKind, ReadingRef } from "@/lib/calendar/orthodox";
import { localBookNames, referenceIn } from "@/lib/bible/books";
import { dayWalk, hrefOf, leadsOn, startReadingsFlow } from "@/lib/readings/flow";
import { listenParts, startListening } from "@/lib/readings/listen";
import { NATIVITY_PATH } from "@/lib/reading/nativity";
import { useNativityRow } from "@/lib/reading/useNativityRow";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { todaysHistoryEvent } from "@/lib/history/onThisDay";
import { sectionMedia } from "@/lib/media/sections";
import { fastView } from "@/lib/onboarding/space";
import { useSpace } from "@/lib/onboarding/useSpace";
import { isNativeClient } from "@/lib/platform/native";
import type { SaintBrief } from "@/lib/saints/brief";
import { feastDaysIn } from "@/lib/saints/feastDay";
import { quoteFace, saintPicture, type SaintPicture } from "@/lib/today/saintFaces";
import { bandCite, quoted, saintByline, saintPictureInput, saintQuote, saintWordsFor, type SaintWords } from "@/lib/today/saintWords";
import { FIRST_READINGS } from "@/lib/today/firstScreen";
import { sayingForDay } from "@/lib/today/saying";
import { cn } from "@/lib/cn";
import { Reference } from "@/components/bible/Reference";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Headphones } from "@/components/ui/icons/Headphones";
import { Play } from "@/components/ui/icons/Play";
import { Skeleton } from "@/components/ui/Skeleton";
import { HistoryDayBand } from "./HistoryDayBand";
import { SaintFace } from "./SaintFace";
import { SpeakerBand } from "./SpeakerBand";
import { TodaySayingCard } from "./TodaySayingCard";
import { textDir } from "@/lib/i18n/textDir";
import { movePage } from "@/lib/ui/inPageMove";
import { openedByTap } from "@/components/ui/openedByTap";
import { exported } from "@/lib/errors/exported";

// Loaded on the tap, as the verse's is: Today carries no canvas for a reader who never shares.
const PictureSheet = openedByTap(() => import("@/components/share/PictureSheet").then((m) => exported(m, "PictureSheet")));

/**
 * "The Church today": the day's saint, the fast and the readings as three
 * bands (1.8, the owner's pick B of round 12, "Bands", with St John
 * Chrysostom himself), and since round 3 each band does more (r3-21, his
 * pick A, "The face beside the words": "Let's do A, the face beside the
 * word.", 2026-10-31; BUILD-80-NOTES 63 and 64, Homebase/boards/purify-master/
 * variants/r3-21-today-church.png). Seven things to read on a saint's day
 * came down to three: the readings card's own readings, its one line for the
 * saints, and its two buttons.
 *
 *   The saint     on a day whose saint has words of his own
 *                 (lib/today/saintWords.ts), his words whole beside his cover
 *                 portrait, on the side he looks from (components/today/
 *                 SpeakerBand.tsx), with the source line that opens them
 *                 where they stand and the share mark that makes the
 *                 picture; a tap anywhere else opens his page. The window
 *                 that held them whole before is not opened from here any
 *                 more: its two actions are on the band. A saint with no
 *                 words keeps the band of round 12, his face and his name,
 *                 opening his page; one the registry has not profiled opens
 *                 the calendar day, with the commemoration's own note.
 *   The fast      its name, its rule and what it keeps from, in words, as a
 *                 row in one tray with the chevron (1.9, the fifteen screens;
 *                 it was marks for wine, oil, fish and meat, lit or struck
 *                 through). The simpler rule reads every fast day the same
 *                 plain way and leaves oil, wine and fish to the reader's
 *                 priest.
 *                 The Nativity Fast's path stands at its foot while it is
 *                 offered, the fast it belongs to.
 *   The readings  one card over a page of the Codex Sinaiticus (the Bible
 *                 tab's picture): the day's own readings, each opening its
 *                 chapter; on a great feast the day's own pair under "For the
 *                 day" (the owner's rulings of 2026-10-10 and 2026-10-12);
 *                 the readings for the day's saints folded into one line,
 *                 "For today's saints · 3 more", that opens in place; and two
 *                 buttons, Read all, which walks every one of them as Read
 *                 them in one go did, and Listen, which reads them aloud.
 *
 * Pascha's count went up to the date line at the top of Today
 * (FirstScreen.tsx). The Desert Fathers' saying, on a day whose saint has
 * no page, stands under the bands as a band of the same kind, each Father
 * beside his words: St Antony's cover, St Moses's fresco for Abba Moses, the
 * Fathers of Sinai for Abba Isaac and any Father with no picture of his own
 * (sheet r3-22), and the cross where no checked picture stands.
 *
 * This is a client component ON PURPOSE, and it is the same component
 * /prayers/today renders, so the two cannot drift. It used to be computed in
 * the TodayMobileV3 server component, which meant the Android static export
 * baked the build day into the APK and every row was wrong until the next
 * release. See lib/calendar/useToday.ts for the full account. The
 * calendar-style preference is read from localStorage rather than from the
 * cookie, because the native shell has no server to read a cookie at request
 * time. The derivation itself, including why the Old Calendar shift applies
 * to the commemoration and the fast but not to the readings or the count to
 * Pascha, lives in lib/calendar/useChurchDay.ts.
 */
/**
 * `row`: the website's Today on a computer (2.1, designs-2, his yes of 2026-12-18) sets the day's bands side by
 * side, one row at equal weight, as many columns as the day has bands (three most days; four on a day with its
 * history). Below a computer's width, and on the apps' Today tab, they stand one under another as before.
 */
/*
 * `said`: under Today's first screen (components/today/FirstScreen.tsx), which has named the saint, the fast and the
 * readings already. Each band then stands only for what it adds: the saint's own words, the fast's reason and what it
 * keeps from, and for the readings the way to have them all, to hear them, and the ones the first screen did not name.
 */
export function ChurchTodayRail({ row = false, said = false }: { row?: boolean; said?: boolean } = {}) {
  const day = useChurchDay();
  const { fasting, fastApplies } = useSpace();
  const { t, tn } = useTranslate();
  const [calendarStyle] = useCalendarStyleDefault();
  // The Nativity Fast path (1.8): the day a reader on it is on, or the
  // invitation in the week before the fast and through it. While the
  // Nativity card stands on Today the line gives way to it.
  const nativity = useNativityRow(day?.today ?? null, calendarStyle);
  const [saintsOpen, setSaintsOpen] = useState(false);
  // Each Listen that found nothing to play (no connection, and the books not
  // saved), counted so the line under the buttons comes again at each tap.
  const [unheard, setUnheard] = useState(0);
  // Where that line stands: it comes and goes as a change inside the page moves, so what stands under the
  // card glides to make room (gate 2.1-4: Today's saying jumped 31px in one frame when the line came).
  const unheardRoom = useRef<HTMLDivElement>(null);

  // One frame before hydration: the bands' own shape, so the front door does
  // not jump when the real day lands. On a computer's row (designs-2) the
  // shape is the row's: side by side at the height most days' row stands at
  // (235px at every computer width, measured over seven days of the year on
  // 2026-12-18; the stack's shape here made the row rise 129px as the day
  // landed, and the verse under it with it).
  if (!day) {
    const bone = row && "lg:min-h-[235px]";
    return (
      <div aria-hidden data-church-bones="" className={cn("flex flex-col gap-2", row && "lg:grid lg:auto-cols-fr lg:grid-flow-col lg:gap-4")}>
        <div className={cn("min-h-[124px] rounded-[18px] bg-night-deep px-4 py-3.5", bone)}>
          <Skeleton className="h-3 w-20" weight="faint" />
          <Skeleton className="mt-2.5 h-5 w-1/2" />
          <Skeleton className="mt-2.5 h-3 w-2/5" weight="faint" />
        </div>
        <div className={cn("min-h-[112px] rounded-[18px] border border-paper/8 bg-night-deep px-4 py-3.5", bone)}>
          <Skeleton className="h-3 w-16" weight="faint" />
          <Skeleton className="mt-2.5 h-5 w-2/5" />
          <Skeleton className="mt-3 h-7 w-4/5" rounded="rounded-pill" weight="faint" />
        </div>
        <div className={cn("min-h-[104px] rounded-[18px] bg-night-deep px-4 py-3.5", bone)}>
          <Skeleton className="h-3 w-24" weight="faint" />
          <Skeleton className="mt-2.5 h-4 w-3/5" />
          <Skeleton className="mt-2 h-4 w-2/5" />
        </div>
      </div>
    );
  }

  const { today, headline, headlineSaint, fast, readings, ordinaryReadings, commemorationReadings } = day;
  const books = localBookNames(t);
  const kindOf = (r: Pick<ReadingRef, "kind">) =>
    r.kind === "epistle" ? t("bible.kindEpistle") : r.kind === "ot" ? t("bible.kindOt") : t("bible.kindGospel");
  // Every reading's reference, in one place: the book in the reader's
  // language, the chapter and verses as written, each range kept whole.
  const reference = (r: ReadingRef) => <Reference>{referenceIn(r.label, r.book, books)}</Reference>;
  const chapterOf = (r: ReadingRef) => `/bible/${r.book}/${r.chapter}#v${r.from}`;

  // ---- The saint
  // With words of his own, they stand whole beside him. Without, the band of
  // round 12: a profiled saint opens his page, one the registry has not
  // profiled opens the calendar day.
  const words = headlineSaint ? saintWordsFor(headlineSaint.slug) : null;
  const saint: BandSaint = headlineSaint
    ? {
        name: headlineSaint.name,
        line: { plain: saintByline(headlineSaint.epithet, undefined) },
        picture: saintPicture(headlineSaint, isNativeClient()),
        href: `/saints/${headlineSaint.slug}`,
        carry: headlineSaint.iconUrl,
      }
    : headline
      ? { name: headline.name, line: headline.note ? { plain: headline.note } : null, picture: null, href: "/calendar", feast: headline.kind === "feast" }
      : { name: t("today.noSaint"), line: null, picture: null, quiet: true };

  // ---- The fast, unless the reader chose to hide fasting.
  const view = fasting === "hidden" ? null : fastView(fast.kind, fasting);
  const plain = view?.mode === "plain";
  const notKey = plain ? null : fastNotAllowedKey(fast.kind);
  // The line under the title says only what the title does not; none where it says all (lib/calendar/fastFoods.ts).
  const ruleKey = plain ? null : fastRuleKey(fast.ruleId);
  const fastBody = view ? (
    <>
      <span className="block font-sans text-caption font-semibold text-paper/55">{t("today.fastEyebrow")}</span>
      {/* The day's name with the calendar's own mark in its tone, as the Fast's
          screen draws it (1.9): never the tone alone, always beside the name.
          The simpler rule reads every fast day the same way, so it has none.
          Under the first screen, whose line has named it, only what it adds. */}
      {said ? null : (
        <span className="mt-0.5 flex items-center gap-2 font-heading text-lede font-semibold leading-[25px] text-paper">
          {!plain && FAST_META[fast.kind].Icon ? <FastGlyph kind={fast.kind} /> : null}
          <span className="min-w-0">{plain ? t("today.fastPlain.label") : t(`calendar.fast.${fast.ruleId}.label`)}</span>
        </span>
      )}
      {/* The fast in words, never in pills (1.9, the fifteen screens): the day's rule, and what it keeps from. */}
      {plain || ruleKey ? (
        <span className="mt-1 block font-sans text-ui leading-5 text-paper/70">{plain ? t("today.fastPlain.rule") : ruleKey ? t(ruleKey) : null}</span>
      ) : null}
      {notKey ? <span className="mt-0.5 block font-sans text-ui leading-5 text-paper/70">{t(notKey)}</span> : null}
    </>
  ) : null;
  // The Nativity Fast's path, at the foot of the fast it belongs to (r3-21 A).
  // Not on a Catholic's or a Protestant's Today: the band names the fast and
  // counts its days. The path stays theirs to read in the reading room
  // (lib/onboarding/road.ts, fastApplies).
  const path = nativity && fastApplies
    ? nativity.kind === "day"
      ? { href: `/reading/paths/${NATIVITY_PATH}#day-${nativity.n}`, value: t("today.nativity.day", { n: nativity.n, total: nativity.of }) }
      : { href: `/reading/paths/${NATIVITY_PATH}`, value: t("today.nativity.invite") }
    : null;

  // The first screen's line has named this very fast.
  const fastNamed = said && view !== null && !plain && fast.ruleId.startsWith("nativity");

  // ---- The readings: one card.
  // All of them, one after another (1.7): the first opens, a bar at its foot
  // leads on to the next, and "Done" keeps the day.
  const walk = dayWalk(day);
  // And to hear them (1.8): the same passages read aloud through the app's
  // player, only the verses read today, wherever their chapters have a
  // recording (lib/readings/listen.ts).
  const parts = listenParts(walk, (item) => ({
    title: referenceIn(item.label, item.places[0].book, books),
    artist: kindOf(item),
  }));
  const refs = (list: ReadingRef[]) => (
    <ul className="mt-1">
      {list.map((r, i) => (
        <li key={i}>
          {/* The kind is said, not drawn: the band shows the references alone. */}
          <span className="sr-only">{kindOf(r)}</span>
          <Link href={chapterOf(r)} className="tap-press inline-block font-heading text-[16px] font-semibold leading-snug text-paper">
            {reference(r)}
          </Link>
        </li>
      ))}
    </ul>
  );

  // Only when the saint of the day has no profile to open. On a day that does
  // resolve, the reader already has somewhere to go and the list stays short.
  const saying = headlineSaint ? null : sayingForDay(today);
  // The day's event in Church history, on the reader's own calendar.
  const history = todaysHistoryEvent(today, calendarStyle);
  const bible = sectionMedia("bible");
  const ownWords = headlineSaint && words ? <SaintWordsBand saint={headlineSaint} words={words} /> : null;
  const saintBand = ownWords ?? (said ? null : <SaintBand saint={saint} row={row} />);
  const showFast = view !== null && (!said || plain || ruleKey !== null || notKey !== null);
  const named = said && readings.length > 0 && readings.length <= FIRST_READINGS;

  return (
    <div data-church-today="">
      <div data-church-bands="" className={cn("flex flex-col gap-2", row && "lg:grid lg:auto-cols-fr lg:grid-flow-col lg:items-stretch lg:gap-4 lg:[&>*]:h-full")}>
        {saintBand}

        {/* This day in Church history (1.9, U9): under the day's saints, on
            the days an event with its picture falls on exactly. */}
        {history ? <HistoryDayBand event={history} /> : null}

        {showFast && !path ? (
          <Link href="/fasting" data-today-band="fast" className="theology-tray tap-press flex items-center gap-3 rounded-[20px] px-4 py-3.5">
            <span className="min-w-0 flex-1">{fastBody}</span>
            <ChevronRight size={18} className="shrink-0 text-paper/55 rtl:-scale-x-100" />
          </Link>
        ) : path ? (
          // Two ways on from one band, each its own link: the fast, and the
          // path at its foot under a hairline.
          <div data-today-band="fast" className="theology-tray overflow-hidden rounded-[20px]">
            {showFast ? (
              <Link href="/fasting" className="flex items-center gap-3 px-4 pb-3 pt-3.5 transition-colors active:bg-paper/[0.04] motion-reduce:transition-none">
                <span className="min-w-0 flex-1">{fastBody}</span>
                <ChevronRight size={18} className="shrink-0 text-paper/55 rtl:-scale-x-100" />
              </Link>
            ) : null}
            <Link href={path.href} data-nativity-path="" className="block px-4 transition-colors active:bg-paper/[0.04] motion-reduce:transition-none">
              <span className={cn("flex items-center gap-2.5 pb-3.5", showFast ? "border-t border-paper/8 pt-[11px]" : "pt-3.5")}>
                <span className="min-w-0 flex-1">
                  {fastNamed ? null : <span className="mb-0.5 block font-sans text-caption leading-[1.3] text-paper/50">{t("today.nativity.label")}</span>}
                  <span className="block font-heading text-ui font-semibold leading-[1.3] text-paper">{path.value}</span>
                </span>
                <ChevronRight size={16} className="shrink-0 text-paper/35 rtl:-scale-x-100" />
              </span>
            </Link>
          </div>
        ) : null}

        <section data-today-band="readings" aria-labelledby="today-readings" className="relative overflow-hidden rounded-[18px] bg-night-deep">
          {/* The shade along the start is the band's own ground: the page is
              faded into it by a mask (.today-readings-picture in globals.css),
              not darkened by a layer laid over it. The band clips each layer
              to its round corners on its own, so a layer over the page let a
              hairline of it show round the two start corners, where the shade
              is darkest (the line the owner's build 80 note 1 found on
              Discover's bands). Under the card's foot, where the saints'
              readings open and the buttons stand, the page calms the same way
              (.today-readings-calm), by a mask and not a shade. */}
          {bible ? (
            <span aria-hidden className="today-readings-calm pointer-events-none absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element -- the Bible tab's own picture (lib/media/sections.ts), as the band's ground */}
              <img src={bible.src} alt="" aria-hidden decoding="async" className="today-readings-picture pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55" />
            </span>
          ) : null}
          <div className="relative px-4 pb-4 pt-3.5">
            <p id="today-readings" className="font-sans text-caption font-semibold text-paper/60">
              {t("today.readingsEyebrow")}
            </p>
            {named ? null : readings.length ? refs(readings) : <p className="mt-1 font-sans text-ui italic text-paper/55">{t("today.readingsEmpty")}</p>}
            {ordinaryReadings.length ? (
              <>
                <p className="mt-2.5 font-sans text-caption text-paper/55">{t("bible.readForDay")}</p>
                {refs(ordinaryReadings)}
              </>
            ) : null}
            {commemorationReadings.length ? (
              <SaintsFold open={saintsOpen} onToggle={() => setSaintsOpen((was) => !was)} count={commemorationReadings.length}>
                {commemorationReadings.map((r, i) => (
                  <li key={i} className="border-b border-paper/[0.06]">
                    <Link href={chapterOf(r)} className="flex min-h-11 items-center gap-2.5 py-1.5">
                      <span className="w-[54px] shrink-0 font-sans text-caption leading-[1.3] text-paper/50">{kindOf(r)}</span>
                      <span className="min-w-0 flex-1 font-heading text-[15px] font-semibold leading-[1.35] text-paper">{reference(r)}</span>
                      <ChevronRight size={15} className="shrink-0 text-paper/35 rtl:-scale-x-100" />
                    </Link>
                  </li>
                ))}
              </SaintsFold>
            ) : null}
            {walk.length || parts.length ? (
              <div className="mt-3.5 flex flex-wrap gap-2">
                {walk.length ? (
                  <Link
                    href={hrefOf(walk[0])}
                    onClick={leadsOn(walk) ? () => startReadingsFlow(walk) : undefined}
                    data-read-all=""
                    className="tap-press inline-flex min-h-11 items-center gap-2 rounded-pill border border-paper/22 bg-paper/[0.03] px-[18px] font-sans text-ui font-semibold text-paper"
                  >
                    <Play size={13} className="shrink-0 rtl:-scale-x-100" />
                    {walk.length > 1 ? tn("today.readings.readAll", walk.length) : t("reading.featured.read")}
                  </Link>
                ) : null}
                {parts.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      void startListening(parts).then((came) => {
                        const next = (n: number) => (came === "unheard" ? n + 1 : came === "playing" ? 0 : n);
                        const shown = Boolean(unheardRoom.current?.firstElementChild);
                        const shows = came === "unheard" || (came !== "playing" && shown);
                        if (shows !== shown) movePage(() => setUnheard(next), { grows: [unheardRoom.current] });
                        else setUnheard(next);
                      });
                    }}
                    data-listen=""
                    className="tap-press inline-flex min-h-11 items-center gap-2 rounded-pill border border-paper/22 bg-paper/[0.03] px-[18px] font-sans text-ui font-semibold text-paper"
                  >
                    <Headphones size={17} className="shrink-0" />
                    {t("readAloud.listen")}
                  </button>
                ) : null}
              </div>
            ) : null}
            {/* Listen with no connection, and the books not saved: nothing can
                play, and the card says so under its buttons, so nothing above
                moves (1.9, the gate's offline walk). Inked at 80: at 70 it read
                4.50:1 on Stone at 800 by the pixels under it. */}
            <div ref={unheardRoom}>
              {unheard ? (
                <p key={unheard} role="status" data-listen-unheard="" className="rise-in pt-2.5 font-sans text-caption text-paper/80">
                  {t("chants.needsConnection")}
                </p>
              ) : null}
            </div>
          </div>
        </section>
      </div>

      {saying ? (
        <div className="mt-3">
          <TodaySayingCard saying={saying} />
        </div>
      ) : null}
    </div>
  );
}

/**
 * The readings for the day's saints, folded into one line on the readings
 * card (r3-21 A): "For today's saints · 3 more", opening in place. It opens
 * in about 240 ms on the house curve, its rows rising a few pixels into
 * place; with the app's motion off it simply opens. Shut, its rows are inert:
 * not read out, not reached by Tab.
 */
export function SaintsFold({ open, onToggle, count, children }: { open: boolean; onToggle: () => void; count: number; children: ReactNode }) {
  const { t, tn } = useTranslate();
  const id = useId();
  // Where motion is on, the rows are let down as a change inside the page
  // (lib/ui/inPageMove.ts) and what follows glides: the fold's own height
  // transition moved "Read all" 27px in one frame at the curve's steep start
  // (Gate 2.0). The transition stays for a change made at once, and stands
  // down while the move pictures it.
  const region = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="mt-3 border-t border-paper/10 pt-1">
        <button
          type="button"
          onClick={() => movePage(onToggle, { grows: [region.current] })}
          aria-expanded={open}
          aria-controls={id}
          data-saints-fold=""
          className="flex min-h-11 w-full items-center justify-between gap-3 text-start"
        >
          <span className="min-w-0 font-sans text-[13.5px] leading-[1.3]">
            <span className="font-semibold text-paper/85">{t("bible.readForCommemoration")}</span>
            <span className="text-paper/80"> · {tn("today.readings.more", count)}</span>
          </span>
          <span aria-hidden className="grid size-[30px] shrink-0 place-items-center rounded-full bg-paper/[0.07] text-paper/80">
            <ChevronDown size={16} className={cn("transition-transform duration-[240ms] ease-house motion-reduce:transition-none", open && "rotate-180")} />
          </span>
        </button>
      </div>
      <div
        ref={region}
        id={id}
        inert={!open}
        className={cn("grid transition-[grid-template-rows] duration-[240ms] ease-house motion-reduce:transition-none [:root[data-in-page]_&]:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
      >
        <ul
          className={cn(
            "min-h-0 overflow-hidden transition-[opacity,translate] duration-[240ms] ease-house motion-reduce:transition-none [:root[data-in-page]_&]:transition-none",
            open ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
          )}
        >
          {children}
        </ul>
      </div>
    </>
  );
}

type BandSaint = {
  name: string;
  /** Under the name: a plain line (his title, the commemoration's note). */
  line: { plain: string } | null;
  picture: SaintPicture | null;
  href?: string;
  /**
   * The address of his icon: the key his page takes a carried picture by
   * (components/saints/SaintHeroPicture.tsx, `data-carry-into`), as the
   * Saints tab's cards give it. The band's picture travels into his page.
   */
  carry?: string;
  /** A feast and no saint: the small line says so (January 1 and Theophany read "Today's Saint"). */
  feast?: boolean;
  /** No saint on the calendar today. */
  quiet?: boolean;
};

/**
 * The saint's words whole beside his face (r3-21 A). His face is the one his
 * words' picture shares (lib/today/saintFaces.ts, quoteFace; one held in
 * Greece or Italy stays here, lib/share/cardFace.ts): his cover
 * portrait, else an icon the app carries whose rights are recorded, else the
 * cross, never a stand-in (BUILD-80-NOTES 64). The share mark opens the
 * picture sheet with his own looks, the Portrait, the Page and the Seal, as
 * his window did (round 3, r3-11).
 */
function SaintWordsBand({ saint, words }: { saint: SaintBrief; words: SaintWords }) {
  const { t, locale } = useTranslate();
  const [making, setMaking] = useState(false);
  const face = useMemo(() => quoteFace(saint, isNativeClient()), [saint]);
  const work = words.shown.kind === "father" || words.shown.kind === "text" ? words.shown.work : null;
  // The same objects while the words are the same: the sheet draws its preview again when they change.
  const pictureWords = useMemo(() => ({ ...saintPictureInput(words, saint.name), ...(work ? { note: work } : {}) }), [words, saint.name, work]);
  const quote = useMemo(
    () =>
      making
        ? saintQuote({
            saint,
            words,
            face,
            pageHead: t("saints.inHisOwnWords"),
            feast: saint.feastDays?.[0] ? feastDaysIn([saint.feastDays[0]], locale, "long", t) : undefined,
            lang: locale,
          })
        : undefined,
    [making, saint, words, face, t, locale],
  );
  return (
    <>
      <SpeakerBand
        data-today-band="saint"
        data-tour="quote-picture"
        eyebrow={t("today.saintEyebrow")}
        name={{ text: saint.name, href: `/saints/${saint.slug}` }}
        words={quoted(words.text)}
        cite={bandCite(words.shown)}
        face={face}
        onShare={() => setMaking(true)}
        shareMark="data-saint-share"
      />
      {making ? (
        <PictureSheet
          open={making}
          onClose={() => setMaking(false)}
          words={pictureWords}
          title={saint.name}
          name={saint.name}
          caption={work ? `${saint.name}\n${work}` : saint.name}
          referenceLabel={saint.name}
          quote={quote}
        />
      ) : null}
    </>
  );
}

/** The saint's band of round 12, for a saint with no words of his own: his face at its side, his name, his title. */
/**
 * `row`: in Today's row on a computer (ChurchTodayRail's row form) each band stands as tall as the tallest, and a
 * taller band crops the saint's picture wider, so its edge reached under his words: St Sebastian's light engraving
 * left "Martyrs of Rome under Diocletian" at 2.9 to 3.6:1 there (checkMock, 2026-12-18). There the words keep to the
 * solid shade and the picture starts where it ends, so any icon, light or dark, leaves them readable.
 */
function SaintBand({ saint, row = false }: { saint: BandSaint; row?: boolean }) {
  const { t } = useTranslate();
  const body = (
    <>
      {saint.picture ? (
        <>
          {/* His picture travels into his page, to the icon it shows (lib/ui/routeMotion.ts,
              "A picture that leads to its own page"); the shade and the words stand on it,
              so while it travels they are pictured over it (data-carry-over), as on a tile. */}
          <span
            aria-hidden
            data-carry={saint.carry || undefined}
            className={cn("pointer-events-none absolute inset-y-0 end-0 w-[54%] overflow-hidden", row && "lg:w-[48%]")}
          >
            <SaintFace key={saint.picture.src} picture={saint.picture} />
          </span>
          <span
            aria-hidden
            data-carry-over=""
            className={cn(
              "pointer-events-none absolute inset-0 bg-gradient-to-r from-night-deep from-[54%] to-transparent to-[78%] rtl:bg-gradient-to-l",
              row && "lg:from-[52%] lg:to-[80%]",
            )}
          />
        </>
      ) : null}
      <span data-carry-over="" className={cn("relative block px-4 py-3.5", saint.picture && "max-w-[58%]", saint.picture && row && "lg:max-w-[52%]")}>
        <span className="block font-sans text-caption font-semibold text-paper/55">{t(saint.feast ? "community.feastDay" : "today.saintEyebrow")}</span>
        {/* The saint's name is English; the quiet line in its place ("No commemoration") is the reader's.
            Its run is left to right, so in Arabic its end is the reader's start (rtl:text-end),
            off his picture; Today sets no words left or right (todayMirror.test.ts). */}
        <span
          lang={saint.quiet ? undefined : "en"}
          dir={textDir(saint.quiet ? undefined : "en")}
          className={
            saint.quiet
              ? "mt-1 block font-sans text-ui italic text-paper/55"
              : "mt-0.5 block font-heading text-lede font-semibold leading-tight text-paper rtl:text-end"
          }
        >
          {saint.name}
        </span>
        {saint.line ? (
          <span lang="en" dir="ltr" className="mt-1 block font-sans text-caption leading-snug text-paper/55 rtl:text-end">
            {saint.line.plain}
          </span>
        ) : null}
      </span>
    </>
  );
  const look = "relative block min-h-[124px] w-full overflow-hidden rounded-[18px] bg-night-deep text-start";
  if (saint.href) {
    return (
      <Link href={saint.href} data-today-band="saint" className={cn("press-card", look)}>
        {body}
      </Link>
    );
  }
  return (
    <div data-today-band="saint" className={look}>
      {body}
    </div>
  );
}

/** The calendar's mark for the day's kind of fast, in its own tone (components/calendar/fastMeta.tsx). */
function FastGlyph({ kind }: { kind: FastKind }) {
  const { Icon, rgb } = FAST_META[kind];
  if (!Icon) return null;
  return <Icon aria-hidden size={18} className="shrink-0" style={{ color: `rgb(${rgb})` }} />;
}
