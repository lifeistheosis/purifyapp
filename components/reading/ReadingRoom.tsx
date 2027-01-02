"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync, preload } from "react-dom";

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
import { arrivals } from "@/lib/reading/arrivals";
import { ERA_IDS, LENGTH_IDS, THEME_IDS, TRADITION_IDS } from "@/lib/reading/catalog";
import { besideTheTable } from "@/lib/reading/deck";
import { useReadToItsEnd } from "@/lib/reading/finished";
import { useReadingHistory } from "@/lib/reading/history";
import type { LibraryFront } from "@/lib/reading/library";
import { withPackedCovers } from "@/lib/reading/packedCovers";
import { useReadingProgress } from "@/lib/reading/progress";
import { isList, plain, rewrite, stepHere, stepInto } from "@/lib/reading/roomAddress";
import { readingSeason } from "@/lib/reading/seasons";
import { apart, beginRow, cardHref, featuredFor, pictureOf, seasonRow, type Card, type Filters, type Room } from "@/lib/reading/select";
import { asItStood } from "@/lib/reading/visit";
import { movePageUntil } from "@/lib/ui/inPageMove";
import { answersReturn, arrived, returnBy } from "@/lib/ui/routeMotion";
import { useMounted } from "@/lib/useMounted";

import { CoverRow, CoverTile, OpenList, cardMeta } from "./CoverRow";
import { Fathers } from "./Fathers";
import { Feelings } from "./Feelings";
import { OpenBook } from "./OpenBook";
import { Places, type LibraryBook, type LibraryPlace } from "./Places";
import { ReadingSearch } from "./ReadingSearch";
import { picturesInSight } from "./picturesInSight";
import { SeasonCard } from "./SeasonCard";
import { TimeShelf } from "./TimeShelf";
import { useDesk } from "./useDesk";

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

/** What the list's address asks for. An open search with nothing in it yet keeps an empty q, so it is still the search. */
function asked(query: string, filters: Filters): string {
  const p = new URLSearchParams();
  if (query || Object.keys(filters).length === 0) p.set("q", query);
  for (const [k, v] of Object.entries(filters)) if (v) p.set(k, v);
  return p.toString();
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
 * Tapping the field turns the page into its list, in place (ReadingSearch.tsx), and so does a See all, where the books on
 * both screens go from the one to the other. The list begins at its top; one Back, or Cancel, and the front page stands
 * again where it stood.
 *
 * Every word is the reader's language (no server string, the apps' export would freeze it in English). What depends on the
 * reader (the day, the history, the progress, the answer about how new they are) is worked out on the device.
 */
export function ReadingRoom({ room: built, front, places }: { room: Room; front: LibraryFront; places: (LibraryPlace | LibraryBook)[] }) {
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

  // The list: its words, its filters, and whether it is open.
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>({});
  const [open, setOpen] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  /** What the room shows, as its address asks for it: "" is the front page. */
  const shown = useRef("");
  /** How far down the front page stood as its list was opened over it. */
  const stood = useRef(0);
  /** A step the room took, until the router says it back: by then there may be words in the field. */
  const taken = useRef<string | null>(null);
  /** Where the page is to be seen from, once what it shows now is drawn. */
  const from = useRef<number | null>(null);
  const met = useRef(false);

  const draw = useCallback((search: string, top: number | null) => {
    const params = new URLSearchParams(search);
    shown.current = search;
    from.current = top;
    setQuery(params.get("q") ?? "");
    setFilters(filtersOf(params));
    setOpen(isList(search));
  }, []);
  useLayoutEffect(() => {
    if (from.current === null) return;
    window.scrollTo({ top: from.current, left: 0, behavior: "instant" });
    from.current = null;
    // A step back the app took is held as a picture of the list until the front page stands: it does now.
    arrived();
  }, [filters]);
  useEffect(() => (open ? answersReturn() : undefined), [open]);

  /** What the router says the address asks for: as the page opens, and at every step through history that stays on it. */
  const onAddress = useCallback(
    (search: string) => {
      const said = taken.current;
      const arriving = !met.current;
      taken.current = null;
      met.current = true;
      // An address the room has answered already: nothing to read back.
      if (search === shown.current || search === said) return;
      if (isList(search)) {
        stood.current = stepHere()?.top ?? 0;
        // A page that opens has its place given back to it by the router's own (components/nav/ScrollResetBridge.tsx).
        draw(search, arriving ? null : 0);
        return;
      }
      // Left holding the caret, the field would not open the list at the next tap.
      input.current?.blur();
      draw(search, stood.current);
    },
    [draw],
  );

  /** The list opens over the front page, at its own top. */
  const into = useCallback(
    (search: string) => {
      if (shown.current === search) return;
      stood.current = window.scrollY;
      taken.current = search;
      stepInto(search, stood.current);
      // In the page before anything is painted: never waiting for the router.
      flushSync(() => draw(search, 0));
    },
    [draw],
  );
  const openSearch = () => {
    if (!open) into(asked(query, filters));
  };
  /** From a shelf's See all: the books that stand on both screens travel from the one to the other. */
  const openList = useCallback(
    (href: string) => {
      const books = picturesInSight(page.current);
      movePageUntil(() => into(plain(href)), Promise.resolve(), {
        glides: [...books.values()],
        lands: () => {
          const now = picturesInSight(page.current);
          return [...books.keys()].map((to) => now.get(to));
        },
      });
    },
    [into],
  );

  // Typing writes the address a moment after the last key, not on every one.
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      // Never over the front page's own address, where a step back has come first.
      if (!isList(window.location.search)) return;
      shown.current = asked(query, filters);
      rewrite(shown.current);
    }, 250);
    return () => clearTimeout(timer);
  }, [open, query, filters]);

  const onFilter = (which: keyof Filters, value: string | undefined) => {
    setFilters((cur) => {
      const next = { ...cur, [which]: value } as Filters;
      if (value === undefined) delete next[which];
      return next;
    });
  };

  const close = () => {
    input.current?.blur();
    // The front page is behind it: Cancel is the same one step back.
    if (stepHere()) {
      returnBy(() => window.history.back());
      return;
    }
    // Opened by its address (a theme on a book's page): the front page takes its place.
    movePageUntil(() => {
      window.history.replaceState(null, "", window.location.pathname);
      flushSync(() => draw("", 0));
    }, Promise.resolve());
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

  const { leaves, first, touch } = useDesk({ room, openings: front.openings, inHand, progress, featured, season: season?.current ?? null, finished, today });

  const begin = useMemo(() => beginRow(room), [room]);
  // The works new since the update that this reader has not opened (lib/library/newMarks.ts).
  const marks = useNewMarks();
  const fresh = useMemo(() => {
    const now = marks.on ? [...cards.values()].filter((c) => marks.isNew(cardHref(c))).map((c) => c.key) : [];
    return arrivals(now).flatMap((key) => cards.get(key) ?? []);
  }, [cards, marks]);
  const seasonId = season ? (season.current ?? season.next) : null;
  // What lies on the table above comes last in it, and where each stands is kept for the visit: the book a reader has just
  // come back from is where they left it (lib/reading/visit.ts).
  const seasonal = useMemo(() => {
    if (!seasonId || !today) return [];
    const onTable = new Set(leaves.map((l) => l.card.key));
    return asItStood(`season ${seasonId}`, today, besideTheTable(seasonRow(room, seasonId), onTable), (p) => `${p.key} ${p.href}`);
  }, [room, seasonId, today, leaves]);

  if (!open) warm(leaves[first]?.card.cover);

  const firstReads = (
    <CoverRow id="begin" title={t("reading.row.begin")} eager={beginner}>
      {begin.map((c) => (
        <CoverTile key={c.key} card={c} meta={cardMeta(c, t)} />
      ))}
    </CoverRow>
  );

  return (
    <div ref={page} className="bg-page">
      {/* The room's one bar is the page's own (app/(app)/reading/page.tsx):
          Back and its name, as every page under Discover has. It wore a tab's
          bar here, under the apps' back bar, two bars (fresh eyes M3). */}
      <section className="px-5 pb-16 pt-4 md:px-8 md:pt-12">
        <div className="mx-auto w-full max-w-[1100px]">
          {/* Silver Night: this place's picture as its head, carried from its Discover door (2.0, components/art/ArtHead.tsx). */}
          <ArtHead place="reading" />
          <h1 className="hidden text-heading leading-tight text-ink md:block native-md-hidden">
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
            <OpenList.Provider value={openList}>
              <div data-reading-home="">
                <OpenBook books={leaves} first={first} onTouch={touch} />

                {/* What is new since the update, first, so the Library's number leads to it (build 105 note 2); each keeps its
                    own edge and word until it has been seen, and its place until the app is closed (lib/reading/arrivals.ts). */}
                {fresh.length ? (
                  <CoverRow id="new" title={t("library.newIn", { version: NEW_RELEASE })} eager>
                    {fresh.map((c) => (
                      <CoverTile key={c.key} card={c} meta={cardMeta(c, t)} underNew />
                    ))}
                  </CoverRow>
                ) : null}

                {beginner ? firstReads : null}
                <TimeShelf room={room} eager />
                {seasonId && seasonal.length >= 3 ? <SeasonCard season={seasonId} picks={seasonal} cards={cards} /> : null}
                <Feelings voices={front.voices} day={today ? Math.floor(today.getTime() / 86_400_000) : 0} />
                <Fathers fathers={front.fathers} />
                {beginner ? null : firstReads}
                <Places places={places} />
              </div>
            </OpenList.Provider>
          )}
        </div>
      </section>
    </div>
  );
}
