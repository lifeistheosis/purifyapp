"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { preload } from "react-dom";

import { ArtHead } from "@/components/art/ArtHead";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SearchField } from "@/components/search/SearchField";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { useToday } from "@/lib/calendar/useToday";
import { NEW_RELEASE, useNewMarks } from "@/lib/library/newMarks";
import { avifFor } from "@/lib/media/streamed";
import { useSpace } from "@/lib/onboarding/useSpace";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { ERA_IDS, LENGTH_IDS, THEME_IDS, TRADITION_IDS } from "@/lib/reading/catalog";
import { useReadToItsEnd } from "@/lib/reading/finished";
import { useReadingHistory } from "@/lib/reading/history";
import type { LibraryFront } from "@/lib/reading/library";
import { withPackedCovers } from "@/lib/reading/packedCovers";
import { useReadingProgress } from "@/lib/reading/progress";
import { readingSeason } from "@/lib/reading/seasons";
import { apart, beginRow, cardHref, featuredFor, pictureOf, seasonRow, type Card, type Filters, type Room } from "@/lib/reading/select";
import { useMounted } from "@/lib/useMounted";

import { CoverRow, CoverTile, cardMeta } from "./CoverRow";
import { Fathers } from "./Fathers";
import { Feelings } from "./Feelings";
import { OpenBook } from "./OpenBook";
import { Places, type LibraryPlace } from "./Places";
import { ReadingSearch } from "./ReadingSearch";
import { SeasonCard } from "./SeasonCard";
import { TimeShelf } from "./TimeShelf";
import { useDesk } from "./useDesk";

const KEYS = ["q", "theme", "author", "era", "length", "tradition"] as const;

/** The filters a URL names, the unknown ones left out. */
function filtersOf(params: URLSearchParams): Filters {
  const pick = <T extends string>(name: string, allowed: readonly T[]) => {
    const v = params.get(name);
    return v && (allowed as readonly string[]).includes(v) ? (v as T) : undefined;
  };
  const f: Filters = {
    theme: pick("theme", THEME_IDS),
    tradition: pick("tradition", TRADITION_IDS),
    era: pick("era", ERA_IDS),
    length: pick("length", LENGTH_IDS),
    author: params.get("author") || undefined,
  };
  return Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined)) as Filters;
}

/** The search's address. An open search with nothing in it yet keeps an empty q, so it is still the search. */
function urlOf(query: string, filters: Filters): string {
  const p = new URLSearchParams();
  if (query || Object.keys(filters).length === 0) p.set("q", query);
  for (const [k, v] of Object.entries(filters)) if (v) p.set(k, v);
  const s = p.toString();
  return `${window.location.pathname}${s ? `?${s}` : ""}`;
}

/**
 * The address and the room, kept together. It reads the address inside a
 * Suspense of its own (an exported page cannot read it while it is written),
 * so the room itself is written into the page and the search follows the
 * moment the page wakes, before it is painted.
 */
function AddressSync({ onAddress }: { onAddress: (search: string) => void }) {
  const params = useSearchParams();
  const search = params.toString();
  useLayoutEffect(() => onAddress(search), [search, onAddress]);
  return null;
}

/**
 * The open book's picture, asked for while the page is still being drawn, the way the book will ask for it (its AVIF where
 * it has one), so it is on its way as the Library opens (1.8, the owner's note 13 of build 80). React puts it in the page's
 * head once.
 */
function warm(cover: Card["cover"]) {
  if (!cover) return;
  const avif = avifFor(cover.src);
  preload(avif ?? cover.src, { as: "image", fetchPriority: "high", ...(avif ? { type: "image/avif" } : {}) });
}

/**
 * The Library (N87: "instead of just reading in like the reading room ... call it the library"; N24: "better reading room
 * system ... cleaner UI. new implementations"). One screen at every width.
 *
 * It opens on a book, and the book is open: at the words the reader left it at, or at the day's own, its pages turned by a
 * finger (OpenBook). Under it, in this order: what is new; for a beginner, where to begin; "How long do you have?", the
 * short reads he asked to see first, as one shelf and one question (TimeShelf); the season with its feast's icon
 * (SeasonCard); a Father's answer to how the reader feels (Feelings); the Fathers' faces (Fathers); where to begin, for
 * everyone else; and the rest of the Library as one list, the themes and the traditions in it with a page each (Places).
 * Fifteen shelves of covers stood here.
 *
 * Tapping the field turns the page into its search, in place (ReadingSearch.tsx).
 *
 * Every word is the reader's language (no server string, the apps' export would freeze it in English). What depends on the
 * reader (the day, the history, the progress, the answer about how new they are) is worked out on the device.
 */
export function ReadingRoom({ room: built, front, places }: { room: Room; front: LibraryFront; places: LibraryPlace[] }) {
  // 1.9, build 89 note 3: in the apps, the website's covers and doors' icons
  // once its covers pack is in place (lib/reading/packedCovers.ts).
  const placed = useCoversVersion();
  const room = useMemo(() => withPackedCovers(built, placed), [built, placed]);
  const { t } = useTranslate();
  const mounted = useMounted();
  const today = useToday();
  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  const history = useReadingHistory();
  const progress = useReadingProgress();
  const finished = useReadToItsEnd();
  // New to Orthodoxy leads for a beginner: "Completely new" or "Learning".
  const { level } = useSpace();
  const beginner = level === "inquirer" || level === "learning";

  // The search: its words, its filters, and whether it is open.
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>({});
  const [open, setOpen] = useState(false);
  const pushed = useRef(false);
  const written = useRef<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const onAddress = useCallback((search: string) => {
    // The address this room wrote itself: nothing to read back.
    if (written.current !== null && search === written.current) return;
    const params = new URLSearchParams(search);
    const any = KEYS.some((k) => params.has(k));
    setQuery(params.get("q") ?? "");
    setFilters(filtersOf(params));
    setOpen(any);
    if (!any) pushed.current = false;
  }, []);

  const write = useCallback((nextQuery: string, nextFilters: Filters, how: "push" | "replace") => {
    const url = urlOf(nextQuery, nextFilters);
    written.current = new URL(url, window.location.origin).searchParams.toString();
    if (how === "push") window.history.pushState(window.history.state, "", url);
    else window.history.replaceState(window.history.state, "", url);
  }, []);

  const openSearch = () => {
    if (open) return;
    setOpen(true);
    pushed.current = true;
    write(query, filters, "push");
  };

  // Typing writes the address a moment after the last key, not on every one.
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => write(query, filters, "replace"), 250);
    return () => clearTimeout(timer);
  }, [open, query, filters, write]);

  const onFilter = (which: keyof Filters, value: string | undefined) => {
    setFilters((cur) => {
      const next = { ...cur, [which]: value } as Filters;
      if (value === undefined) delete next[which];
      return next;
    });
  };

  const close = () => {
    setQuery("");
    setFilters({});
    setOpen(false);
    input.current?.blur();
    if (pushed.current) {
      pushed.current = false;
      written.current = null;
      window.history.back();
    } else {
      written.current = "";
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
  };

  // The day's book, for the reader's own day and calendar.
  const featured = useMemo(() => (today ? featuredFor(room, today, style, reckoning) : null), [room, today, style, reckoning]);
  const season = useMemo(() => (today ? readingSeason(today, style, reckoning) : null), [today, style, reckoning]);

  const cards = useMemo(() => new Map(room.cards.map((c) => [c.key, c])), [room.cards]);

  // What the reader is in the middle of: works opened, not read to their end, newest first, and two of one picture never
  // side by side where another can stand between them (lib/reading/select.ts, apart).
  const inHand = useMemo(() => {
    if (!mounted) return [];
    const out: Card[] = [];
    for (const e of history) {
      if (e.kind !== "work") continue;
      const key = e.href.replace(/^\/saints\//, "").replace(/\/$/, "");
      // A work registered twice was read under either address.
      const card = cards.get(key) ?? (key === "anthony-the-great/life-of-antony" ? cards.get("athanasius-the-great/life-of-antony") : undefined);
      if (!card || finished(key) || out.some((o) => o.key === card.key)) continue;
      out.push(card);
      if (out.length >= 10) break;
    }
    return apart(out, pictureOf);
  }, [mounted, history, finished, cards]);

  const { leaves, touch } = useDesk({ room, openings: front.openings, inHand, progress, featured, season: season?.current ?? null, finished, today });

  const begin = useMemo(() => beginRow(room), [room]);
  // The works new since the update that this reader has not opened (lib/library/newMarks.ts).
  const marks = useNewMarks();
  const fresh = useMemo(() => (marks.on ? [...cards.values()].filter((c) => marks.isNew(cardHref(c))) : []), [cards, marks]);
  const seasonId = season ? (season.current ?? season.next) : null;
  const seasonal = useMemo(() => (seasonId ? seasonRow(room, seasonId) : []), [room, seasonId]);

  const onTable = useMemo(() => new Set(leaves.map((l) => l.card.key)), [leaves]);

  if (!open) warm(leaves[0]?.card.cover);

  const firstReads = (
    <CoverRow id="begin" title={t("reading.row.begin")} eager={beginner}>
      {begin.map((c) => (
        <CoverTile key={c.key} card={c} meta={cardMeta(c, t)} />
      ))}
    </CoverRow>
  );

  return (
    <div className="bg-night">
      {/* The room's one bar is the page's own (app/(app)/reading/page.tsx):
          Back and its name, as every page under Discover has. It wore a tab's
          bar here, under the apps' back bar, two bars (fresh eyes M3). */}
      <section className="px-5 pb-16 pt-4 md:px-8 md:pt-12">
        <div className="mx-auto w-full max-w-[1100px]">
          {/* Silver Night: this place's picture as its head, carried from its Discover door (2.0, components/art/ArtHead.tsx). */}
          <ArtHead place="reading" />
          <h1 className="hidden text-heading leading-tight text-paper md:block native-md-hidden">
            {t("nav.reading")}
          </h1>

          {/* The room filters itself in place, in the app's one field (1.8,
              r3-12): its search key, its clear button, its light. Cancel
              beside it leaves the search. */}
          <div className="relative z-10 flex items-center gap-2 md:mt-5 md:max-w-[560px]">
            <SearchField
              inputRef={input}
              value={query}
              onFocus={openSearch}
              onChange={setQuery}
              placeholder={t("search.open")}
              className="flex-1"
            />
            {open ? (
              <button type="button" onClick={close} className="tap-press hit-44 shrink-0 px-1 font-sans text-ui font-semibold text-quiet hover:text-ink">
                {t("common.cancel")}
              </button>
            ) : null}
          </div>

          <Suspense fallback={null}>
            <AddressSync onAddress={onAddress} />
          </Suspense>

          {open ? (
            <ReadingSearch room={room} query={query} filters={filters} onFilter={onFilter} />
          ) : (
            <div data-reading-home="">
              <OpenBook books={leaves} onTouch={touch} />

              {/* What is new since the update and not yet opened, first, so the Library's number leads to it
                  (build 105 note 2); each keeps its own edge and word, and the shelf goes once all are opened. */}
              {fresh.length ? (
                <CoverRow id="new" title={t("library.newIn", { version: NEW_RELEASE })} eager>
                  {fresh.map((c) => (
                    <CoverTile key={c.key} card={c} meta={cardMeta(c, t)} underNew />
                  ))}
                </CoverRow>
              ) : null}

              {beginner ? firstReads : null}
              <TimeShelf room={room} eager />
              {seasonId && seasonal.length >= 3 ? <SeasonCard season={seasonId} picks={seasonal} cards={cards} onTable={onTable} /> : null}
              <Feelings voices={front.voices} day={today ? Math.floor(today.getTime() / 86_400_000) : 0} />
              <Fathers fathers={front.fathers} />
              {beginner ? null : firstReads}
              <Places places={places} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
