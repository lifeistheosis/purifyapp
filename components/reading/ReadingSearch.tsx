"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { BookPicture } from "@/components/covers/BookPicture";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChipScroller } from "@/components/ui/ChipScroller";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import {
  ERAS,
  LENGTHS,
  THEME_GROUPS,
  TRADITIONS,
  eraKey,
  eraSpanKey,
  lengthKey,
  themeKey,
  themesIn,
  traditionKey,
  type ThemeGroup,
} from "@/lib/reading/catalog";
import { hrefFor, optionCounts, searchCards, type Filters, type Room } from "@/lib/reading/select";
import { useRowsNow } from "@/lib/ui/useRowsNow";

import { cardMeta } from "./CoverRow";
import { FilterSheet, type FilterGroup } from "./FilterSheet";
import css from "./library.module.css";

type Which = keyof Filters;
const CHIPS: { which: Which; key: string }[] = [
  { which: "theme", key: "reading.filter.theme" },
  { which: "tradition", key: "reading.filter.tradition" },
  { which: "author", key: "reading.filter.author" },
  { which: "era", key: "reading.filter.era" },
  { which: "length", key: "reading.filter.length" },
];

/** The books of the first screen: drawn and asked for at once, so they arrive with the search. The rest follow as it stands. */
const FIRST_SCREEN = 12;

const GROUP_HEADING: Record<ThemeGroup, string> = {
  passions: "reading.row.passions",
  virtues: "reading.row.virtues",
  life: "reading.row.life",
  seasons: "reading.filter.seasons",
};

/**
 * The Library's search (1.7, the owner's note 18: "keywords and tags"): the
 * field, a row of filter chips (theme, tradition, author, era, length) that
 * each open one movable sheet, and the books that match. It reads the cards
 * the page was handed and asks the network for nothing. The query and the
 * filters are the page's address (the room keeps them there), so a theme on a
 * book's page opens the Library already filtered, and Back comes home to the
 * same search.
 *
 * The books stand as rows on a phone (N24): the picture, the whole title, who
 * wrote it and how long it is. They were three covers across, the title on
 * each in the letters that fit. On a wide screen they stand as on a shelf.
 */
export function ReadingSearch({ room, query, filters, onFilter }: { room: Room; query: string; filters: Filters; onFilter: (which: Which, value: string | undefined) => void }) {
  const { t, tn } = useTranslate();
  const [sheet, setSheet] = useState<Which | null>(null);

  const labels = useMemo(
    () => ({
      theme: (id: Parameters<typeof themeKey>[0]) => t(themeKey(id)),
      tradition: (id: Parameters<typeof traditionKey>[0]) => t(traditionKey(id)),
      era: (id: Parameters<typeof eraKey>[0]) => t(eraKey(id)),
    }),
    [t],
  );
  const results = useMemo(() => searchCards(room, query, filters, labels), [room, query, filters, labels]);

  const valueLabel = (which: Which): string | null => {
    const v = filters[which];
    if (!v) return null;
    if (which === "theme") return t(themeKey(v as never));
    if (which === "tradition") return t(traditionKey(v as never));
    if (which === "era") return t(eraKey(v as never));
    if (which === "length") return t(lengthKey(v as never));
    return room.authors[v]?.name ?? v;
  };

  const groupsFor = (which: Which): FilterGroup[] => {
    if (which === "theme") {
      return THEME_GROUPS.map((g) => {
        const ids = themesIn(g);
        const counts = optionCounts(room, query, filters, labels, "theme", ids);
        return { heading: t(GROUP_HEADING[g]), options: ids.map((id) => ({ value: id, label: t(themeKey(id)), count: counts.get(id) ?? 0 })) };
      });
    }
    if (which === "tradition") {
      const ids = TRADITIONS.map((x) => x.id).filter((id) => room.cards.some((c) => c.traditions.includes(id)));
      const counts = optionCounts(room, query, filters, labels, "tradition", ids);
      return [{ options: ids.map((id) => ({ value: id, label: t(traditionKey(id)), count: counts.get(id) ?? 0 })) }];
    }
    if (which === "era") {
      const ids = ERAS.map((x) => x.id);
      const counts = optionCounts(room, query, filters, labels, "era", ids);
      return [{ options: ids.map((id) => ({ value: id, label: t(eraKey(id)), sub: t(eraSpanKey(id)), count: counts.get(id) ?? 0 })) }];
    }
    if (which === "length") {
      const ids = LENGTHS.map((x) => x.id);
      const counts = optionCounts(room, query, filters, labels, "length", ids);
      return [{ options: ids.map((id) => ({ value: id, label: t(lengthKey(id)), count: counts.get(id) ?? 0 })) }];
    }
    const slugs = Object.keys(room.authors).sort((a, b) => room.authors[a].name.localeCompare(room.authors[b].name));
    const counts = optionCounts(room, query, filters, labels, "author", slugs);
    return [{ options: slugs.map((s) => ({ value: s, label: room.authors[s].name, count: counts.get(s) ?? 0 })) }];
  };

  const any = CHIPS.some(({ which }) => filters[which]);
  const rows = useRowsNow(results.length, FIRST_SCREEN);

  return (
    <div data-reading-search="">
      <ChipScroller label={t("shop.filters")} className="mt-3" gap="gap-2">
        {/* What is chosen stands first: a list opened by a See all says so without being drawn sideways. */}
        {[...CHIPS].sort((a, b) => Number(Boolean(filters[b.which])) - Number(Boolean(filters[a.which]))).map(({ which, key }) => {
          const value = valueLabel(which);
          return (
            <button
              key={which}
              type="button"
              aria-haspopup="dialog"
              aria-pressed={Boolean(value)}
              onClick={() => setSheet(which)}
              className="ui-chip"
            >
              {value ?? t(key)}
              <ChevronDown size={13} className={value ? undefined : "text-quiet"} />
            </button>
          );
        })}
        {any ? (
          <button
            type="button"
            onClick={() => CHIPS.forEach(({ which }) => filters[which] && onFilter(which, undefined))}
            className="tap-press hit-44 inline-flex min-h-9 shrink-0 items-center px-3 font-sans text-ui font-semibold text-quiet hover:text-ink"
          >
            {t("reading.filter.clear")}
          </button>
        ) : null}
      </ChipScroller>

      {/* How many works, or that nothing matches: one line, never "0 works"
          over the empty line (the arbiter's word of 2026-11-11), in one live
          region so a screen reader hears whichever stands. */}
      <div aria-live="polite">
        {results.length > 0 ? (
          <p className="ui-line mt-5">{tn("saints.workCount", results.length)}</p>
        ) : (
          <p className="ui-line mt-8 max-w-[40ch]">{t("reading.empty.search")}</p>
        )}
      </div>

      {results.length === 0 ? null : (
        <ul className={cn("ui-group mt-3", css.covered, css.results)}>
          {results.slice(0, rows).map((c, i) => (
            <li key={c.key}>
              <Link href={hrefFor(c, filters.theme)} prefetch={false} className="ui-row press-card">
                <BookPicture title={c.title} cover={c.cover} eager={i < FIRST_SCREEN} className="w-14 rounded-[7px]" />
                <span className="ui-words">
                  <span lang="en" dir="ltr" className="rtl:text-right">{c.title}</span>
                  <small>
                    {c.author ? <span lang="en" dir="ltr">{c.author}</span> : t("reading.work.anonymous")}
                    {" · "}
                    <span className="whitespace-nowrap">{cardMeta(c, t)}</span>
                  </small>
                </span>
                <ChevronRight size={16} className="rtl:-scale-x-100" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {CHIPS.map(({ which, key }) => (
        <FilterSheet
          key={which}
          open={sheet === which}
          onClose={() => setSheet(null)}
          title={t(key)}
          groups={sheet === which ? groupsFor(which) : []}
          selected={filters[which]}
          onSelect={(v) => onFilter(which, v)}
        />
      ))}
    </div>
  );
}
