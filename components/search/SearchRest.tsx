"use client";

import Link from "next/link";
import { memo, type UIEventHandler } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Clock } from "@/components/ui/icons/Clock";
import { Print } from "@/components/ui/Print";
import { DAY_EYEBROW, DAY_SLOTS, daySure } from "@/lib/search/day";
import { DOORS, type Door, type DoorId } from "@/lib/search/places";
import { shopEnabled } from "@/lib/shop/flags";

import type { SearchDay } from "./SearchDay";
import { DayBlock, Head, OfflineLine, type Go } from "./SearchRows";

/*
 * The search at rest (N18): the whole library on eight windows, the words
 * searched lately, and the day. It stands under the answers and is never
 * taken away, so what is typed covers it and what is cleared gives it back,
 * and neither waits for anything to be drawn.
 */

/** The library's parts: the Shop only where there is one. */
const WALL: readonly Door[] = DOORS.filter((door) => door.picture && (door.id !== "shop" || shopEnabled()));

function Window({ door }: { door: Door }) {
  const { t } = useTranslate();
  return (
    <span className="tile search-window">
      <span aria-hidden className="search-window-picture">
        <Print src={door.picture ?? ""} />
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are. */}
        <img src={door.picture} alt="" width={264} height={352} decoding="sync" className="printed" />
      </span>
      <span className="search-window-name">
        <span>{t(door.labelKey)}</span>
      </span>
    </span>
  );
}

/**
 * The wall: each window turns the search to its part. The Shop is one page,
 * so its window opens it (one page for one thing).
 */
export const Wall = memo(function Wall({ onTurn, onGo, online }: { onTurn: (door: DoorId) => void; onGo: Go; online: boolean }) {
  const { t } = useTranslate();
  return (
    <ul data-search-doors="" aria-label={t("search.lookIn")} className="search-wall">
      {WALL.map((door) => (
        <li key={door.id}>
          {door.id === "shop" ? (
            <Link href="/shop" prefetch={false} data-door="shop" data-away={online ? undefined : ""} onClick={(e) => onGo("/shop", e)} className="press-card">
              <Window door={door} />
            </Link>
          ) : (
            // The keys stay up where they are: the reader is about to type in that part.
            <button type="button" data-door={door.id} onMouseDown={(e) => e.preventDefault()} onClick={() => onTurn(door.id)} className="press-card">
              <Window door={door} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
});

/** The words searched lately: a tap asks them again. */
export function Recent({ words, onWords, onClear }: { words: readonly string[]; onWords: (words: string) => void; onClear: () => void }) {
  const { t } = useTranslate();
  if (!words.length) return null;
  return (
    <section data-search-recent="" className="search-group">
      <Head
        end={
          <button type="button" onClick={onClear} className="hit-44 search-clear">
            {t("study.clear")}
          </button>
        }
      >
        {t("search.recent")}
      </Head>
      {words.map((said) => (
        <button key={said} type="button" onClick={() => onWords(said)} className="ui-row">
          <Clock size={20} />
          <span className="ui-words truncate">{said}</span>
        </button>
      ))}
    </section>
  );
}

/** The day of a place, or the room it will take. */
export function Day({ door, day: View, shown, onGo }: { door: DoorId; day: typeof SearchDay | null; shown: boolean; onGo: Go }) {
  const { t } = useTranslate();
  const slots = DAY_SLOTS[door] ?? 0;
  const title = DAY_EYEBROW[door];
  if (!slots || !title) return null;
  if (View) return <View door={door} shown={shown} onGo={onGo} />;
  return daySure(door) ? <DayBlock title={t(title)} slots={slots} /> : null;
}

export const SearchRest = memo(function SearchRest({
  recent,
  day,
  shown,
  online,
  onTurn,
  onWords,
  onClear,
  onGo,
  onDrag,
}: {
  recent: readonly string[];
  day: typeof SearchDay | null;
  /** The search is open. */
  shown: boolean;
  online: boolean;
  onTurn: (door: DoorId) => void;
  onWords: (words: string) => void;
  onClear: () => void;
  onGo: Go;
  /** A finger moves the list: the keys step away. */
  onDrag: UIEventHandler<HTMLElement>;
}) {
  return (
    <div data-search-rest="" data-search-scroll="" onTouchMove={onDrag} className="search-layer search-rest">
      <Wall onTurn={onTurn} onGo={onGo} online={online} />
      <Recent words={recent} onWords={onWords} onClear={onClear} />
      <Day door="all" day={day} shown={shown} onGo={onGo} />
      {online ? null : <OfflineLine />}
    </div>
  );
});
