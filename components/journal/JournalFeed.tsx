"use client";

// The journal's list (1.7, the owner's note 23: "entries by day in one calm
// list (the words first, the date small)"; drawn new for N13 of the update
// notes): every day something was written on, as a leaf of its own
// (components/journal/DayLeaf.tsx), the newest first. Today's own line and its
// picture stand at the page's head (components/journal/TodayPage.tsx), so here
// today is the word alone.
//
// Over the leaves one row and no more, and only when there is something to
// choose between: the search, folded into a round button until it is asked
// for, the kinds, and the notebooks. What was written before begins right
// under it.

import Link from "next/link";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { PlusMark } from "@/components/billing/PlusMark";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { DayLeaf, type LeafPage } from "@/components/journal/DayLeaf";
import { useVerseCardLabel } from "@/components/journal/PageBlocks";
import { SearchField } from "@/components/search/SearchField";
import { ChipScroller } from "@/components/ui/ChipScroller";
import { FilterChip } from "@/components/ui/FilterChip";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { ClosedBook } from "@/components/ui/icons/ClosedBook";
import { Flower } from "@/components/ui/icons/Flower";
import { Search } from "@/components/ui/icons/Search";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { gatheringHref } from "@/lib/florilegium/href";
import { withCapital } from "@/lib/i18n/capital";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { coverById } from "@/lib/journal/covers";
import { pastDay } from "@/lib/journal/dayFace";
import type { JournalSource } from "@/lib/journal/entries";
import { byDay, filterKind, journalChips, localDayKey, type JournalFilter, type JournalItem } from "@/lib/journal/feed";
import { gatheringOf } from "@/lib/journal/gatherings";
import { pageText, parsePage } from "@/lib/journal/page";
import { useSpace } from "@/lib/onboarding/useSpace";
import { useIsNative } from "@/lib/platform/native";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { matchesQuery } from "@/lib/saved/feed";
import { useRowsNow } from "@/lib/ui/useRowsNow";

/** Each chip's name, a closed map of literal keys. */
const FILTER_KEY: Record<JournalFilter, string> = {
  all: "common.all",
  reflection: "journal.filter.reflections",
  prayer: "journal.filter.prayers",
  question: "journal.filter.questions",
};

/** The search shows once there are more entries than this. */
const SEARCH_ABOVE = 5;
/** How many days are drawn as the page opens: what the first screen shows, and one more. */
const FIRST_DAYS = 4;

/** One of the reader's gatherings, as the journal knows it: where it opens, its name, and how many lines it keeps. */
export type JournalGathering = { id: string; name: string; lines: number };

export function JournalFeed({
  items,
  hrefOf,
  onOpen,
  onRemove,
  sourceLabel,
  onSearchLocked,
  notebooks = [],
  gatherings = [],
  notebook: chosenBook,
  onNotebook,
  railShown = false,
  kept = null,
  between,
}: {
  items: JournalItem[];
  /** Where a page opens, and what is done as it does. Without them the pages are only to look at. */
  hrefOf?: (item: JournalItem) => string;
  onOpen?: (item: JournalItem) => void;
  onRemove: (item: JournalItem) => void;
  sourceLabel: (source: JournalSource) => string;
  /**
   * Searching the journal is Plus's (1.9, docs/1.9-build/JOURNAL.md). Given,
   * the search wears the Plus mark and this opens the upgrade sheet named for
   * the journal: shown, never hidden.
   */
  onSearchLocked?: () => void;
  /** Plus: the notebooks the pages name, each a chip that shows its pages. */
  notebooks?: readonly string[];
  /**
   * The reader's gatherings (1.9, build 93 note 19). A notebook that bears a
   * gathering's name is that gathering's (lib/journal/gatherings.ts): its
   * chip wears the Florilegium's flower, and while its pages are shown one
   * line over them says how many lines the gathering keeps and opens it.
   */
  gatherings?: readonly JournalGathering[];
  /** The notebook shown, when the journal holds it (a computer's side column chooses it too). */
  notebook?: string | null;
  onNotebook?: (notebook: string | null) => void;
  /** Where there is room for them the notebooks are at the side: the chips leave them to it. */
  railShown?: boolean;
  /** The page just kept, by its key in the list: its check is drawn. */
  kept?: string | null;
  /** What the journal itself brings, after the first day and only while nothing is chosen or searched for. */
  between?: ReactNode;
}) {
  const { t, tn, locale } = useTranslate();
  // No fast set on a Catholic's or a Protestant's day (lib/onboarding/road.ts, fastApplies).
  const { fastApplies } = useSpace();
  const native = useIsNative();
  const [chosen, setChosen] = useState<JournalFilter>("all");
  const [ownBook, setOwnBook] = useState<string | null>(null);
  const book = onNotebook ? (chosenBook ?? null) : ownBook;
  const setBook = onNotebook ?? setOwnBook;
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const chips = useMemo(() => journalChips(items), [items]);
  const filter = chips.includes(chosen) ? chosen : "all";

  // Each entry as a page (lib/journal/page.ts): its title, and its words with
  // its verse cards named, for the list and its search. A verse's note is its
  // words alone.
  const verseLabel = useVerseCardLabel();
  const pages = useMemo(() => {
    const out = new Map<string, LeafPage>();
    for (const i of items) {
      if (!i.record) {
        out.set(i.key, { title: "", text: i.body, cards: [], all: i.body });
        continue;
      }
      const page = parsePage(i.body);
      const words = pageText({ ...page, blocks: page.blocks.filter((b) => b.type !== "verse") }, verseLabel);
      const cards = page.blocks.flatMap((b) => (b.type === "verse" ? [verseLabel(b)] : []));
      const all = [pageText(page, verseLabel), page.notebook, ...(page.tags ?? [])].filter(Boolean).join("\n");
      const cover = coverById(page.cover);
      out.set(i.key, { title: page.title, text: words, cards, all, notebook: page.notebook, sans: page.style?.font === "sans", cover: cover ? { id: cover.id, src: cover.src } : undefined });
    }
    return out;
    // verseLabel is remade each render; the book names behind it follow t.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, t]);

  const notebook = book && notebooks.includes(book) ? book : null;
  const gathering = gatheringOf(notebook, gatherings);
  const shown = useMemo(() => {
    // A search reads the whole journal, whatever was chosen before it.
    if (searching && query.trim()) {
      return items.filter((i) => {
        const p = pages.get(i.key);
        return matchesQuery([p?.title, p?.all ?? i.body, i.prompt?.text, i.source ? sourceLabel(i.source) : null].filter(Boolean).join(" "), query);
      });
    }
    return filterKind(items, filter).filter((i) => !notebook || pages.get(i.key)?.notebook === notebook);
  }, [items, filter, searching, query, sourceLabel, pages, notebook]);

  const groups = useMemo(() => byDay(shown), [shown]);
  const drawn = useRowsNow(groups.length, FIRST_DAYS);
  // Today and yesterday by the reader's own calendar, read once: noon of the
  // day before, so a day with a clock change still has a yesterday.
  const [now] = useState(() => new Date());
  const today = localDayKey(now.toISOString());
  const yesterday = localDayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12).toISOString());

  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  // Each past day: its date, then whom the Church keeps on it, as Today names them.
  const days = useMemo(() => new Map(groups.slice(0, drawn).map((g) => [g.day, g.day === today ? null : pastDay(g.day, style, reckoning, native)])), [groups, drawn, today, style, reckoning, native]);

  const say = (date: Date, o: Intl.DateTimeFormatOptions) => {
    try {
      const thisYear = date.getUTCFullYear() === now.getFullYear();
      return new Intl.DateTimeFormat(dateLocale(locale), { ...o, ...(thisYear || !o.month ? {} : { year: "numeric" }), timeZone: "UTC" }).format(date);
    } catch {
      return "";
    }
  };
  const nameOf = (day: string, date: Date | undefined) => {
    if (day === today || day === yesterday) {
      try {
        const word = new Intl.RelativeTimeFormat(dateLocale(locale), { numeric: "auto" }).format(day === today ? 0 : -1, "day");
        return withCapital(word, locale);
      } catch {
        /* its weekday, below */
      }
    }
    return date ? say(date, { weekday: "long" }) : t("journal.undated");
  };
  const timeOf = (iso: string | null) => {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleTimeString(dateLocale(locale), { hour: "numeric", minute: "2-digit" });
    } catch {
      return "";
    }
  };
  const lineOf = (item: JournalItem, page: LeafPage | undefined) =>
    [page?.notebook ?? "", item.source ? sourceLabel(item.source) : "", ...(page?.cards.slice(0, 2) ?? []), timeOf(item.at)].filter(Boolean);

  const openSearch = () => {
    // The field and its cursor in the tap itself: an iPhone brings its keyboard for nothing later.
    flushSync(() => setSearching(true));
    field.current?.focus({ preventScroll: true });
  };
  const endSearch = () => {
    setSearching(false);
    setQuery("");
  };
  // The phone's Back closes the search, as Cancel does; it left the journal.
  useAndroidBack(searching, endSearch);
  const canSearch = items.length > SEARCH_ABOVE;
  const tools = canSearch || chips.length > 2 || notebooks.length > 0;

  return (
    // data-print-part: what Print or save as PDF prints (1.9, lib/ui/printPart.ts).
    <div data-print-part="">
      <p className="hidden font-sans text-title font-semibold print:block">{t("journal.title")}</p>
      {tools ? (
        <div data-print-hide="" data-journal-tools="" className="mb-3 flex min-h-[52px] items-center">
          {searching ? (
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <SearchField inputRef={field} value={query} onChange={setQuery} placeholder={t("journal.search")} className="flex-1" />
              <button
                type="button"
                data-journal-search-end=""
                onClick={endSearch}
                className="tap-press inline-flex min-h-11 shrink-0 items-center font-sans text-ui font-semibold text-ink"
              >
                {t("common.cancel")}
              </button>
            </div>
          ) : (
            <ChipScroller label={t("journal.filtersLabel")} className="min-w-0 flex-1" gap="gap-2" bleed="phone">
              {canSearch ? (
                <button type="button" aria-label={t("journal.search")} data-journal-search={onSearchLocked ? "locked" : ""} onClick={onSearchLocked ?? openSearch} className="ui-chip px-2.5">
                  <Search size={18} />
                  {onSearchLocked ? <PlusMark className="px-0" /> : null}
                </button>
              ) : null}
              {chips.length > 2 || notebooks.length > 0
                ? chips.map((c) => (
                    <FilterChip
                      key={c}
                      active={filter === c && (c !== "all" || !notebook)}
                      onClick={() => {
                        setChosen(c);
                        if (c === "all") setBook(null);
                      }}
                    >
                      {t(FILTER_KEY[c])}
                    </FilterChip>
                  ))
                : null}
              {/* Plus: a notebook is a chip that shows its pages; where there is
                  room they are at the side instead (JournalClient's NotebookRail).
                  Its name stands on one line. These chips are not the row's own
                  children (the wrapper below is there only to step aside for
                  the side column), so the row's rule that no chip is squeezed
                  did not reach them: with enough chips to scroll, a notebook of
                  three words stood on three lines in its pill. Found drawing a
                  gathering's chip, 2026-11-11. */}
              <span className={railShown ? "contents [@media(min-width:768px)_and_(min-height:700px)]:hidden" : "contents"}>
                {notebooks.map((n) => (
                  <FilterChip key={`nb-${n}`} active={notebook === n} onClick={() => setBook(notebook === n ? null : n)}>
                    <span data-journal-notebook={gatheringOf(n, gatherings) ? "gathering" : "notebook"} className="inline-flex max-w-[15rem] items-center gap-1.5 whitespace-nowrap">
                      {gatheringOf(n, gatherings) ? <Flower size={14} className="shrink-0" /> : <ClosedBook size={14} className="shrink-0" />}
                      {/* The reader's own name for it: one line, and cut only when it is longer than a chip should be. */}
                      <span dir="auto" data-mock-allow="cut" data-mock-why="a reader's own name for a notebook or a gathering, cut to one line in a chip" className="min-w-0 truncate">
                        {n}
                      </span>
                    </span>
                  </FilterChip>
                ))}
              </span>
            </ChipScroller>
          )}
        </div>
      ) : null}

      {/* The notebook shown is a gathering's: the way to its lines, over its
          pages, named as the gathering is, with how many lines it keeps. */}
      {gathering && !searching ? (
        <Link href={gatheringHref(gathering.id)} data-print-hide="" data-journal-gathering="" className="ui-card ui-row mb-3">
          <Flower size={22} />
          <span className="ui-words">
            <bdi>{gathering.name}</bdi>
            <small>{tn("study.florilegium.lineCount", gathering.lines)}</small>
          </span>
          <ChevronRight size={16} className="rtl:-scale-x-100" />
        </Link>
      ) : null}

      <div className="space-y-3">
        {groups.slice(0, drawn).map((g, i) => {
          const day = days.get(g.day) ?? null;
          const isToday = g.day === today;
          return [
            <DayLeaf
              key={g.day}
              id={g.day}
              name={nameOf(g.day, day?.date)}
              inFull={isToday ? say(new Date(`${today}T12:00:00Z`), { weekday: "long", month: "long", day: "numeric" }) : undefined}
              when={day ? say(day.date, { month: "long", day: "numeric" }) : null}
              day={day}
              fast={day?.fast && fastApplies ? t(`calendar.fast.${day.fast.ruleId}.label`) : null}
              lazy={i > 1}
              items={g.items}
              pages={pages}
              kept={kept}
              hrefOf={hrefOf}
              onOpen={onOpen}
              onRemove={onRemove}
              lineOf={lineOf}
            />,
            i === 0 && between && filter === "all" && !notebook && !searching ? (
              <div key="between" data-print-hide="" data-journal-between="" className="space-y-3">
                {between}
              </div>
            ) : null,
          ];
        })}
      </div>

      {shown.length === 0 && items.length > 0 ? <p className="ui-line mt-5">{t("journal.noMatch")}</p> : null}
    </div>
  );
}
