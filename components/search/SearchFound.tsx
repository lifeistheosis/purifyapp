"use client";

import { Fragment, memo, startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState, type UIEventHandler } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Close } from "@/components/ui/icons/Close";
import type { Answer as Answers, Asked } from "@/lib/search/answer";
import { inDoor, kindIn, type SearchRow } from "@/lib/search/engine";
import { DOORS, DOOR_HINT, KIND_LABEL, chipsOf, doorOf, type DoorId, type KindId, type Turn } from "@/lib/search/places";
import { cn } from "@/lib/cn";

import type { SearchDay } from "./SearchDay";
import { Day, Recent, Wall } from "./SearchRest";
import { Answer, FirstAnswer, Head, OfflineLine, type Go } from "./SearchRows";

/*
 * What was asked, answered (N18): a row of chips to narrow it, and one list,
 * best first. The first answer stands at the same height whatever is typed,
 * and nothing in the list moves as a letter changes it. With nothing typed in
 * a part of the library, all that part holds, so that no place opens empty.
 */

/** How many rows are drawn with the letter that found them, how many a moment later, and how many more at a time as the list is scrolled. */
const AT_ONCE = 10;
const SOON = 30;
const SOON_MS = 220;
/** Words searched lately, in a part of the library: what the part holds stands close under them. */
const RECENT_HERE = 3;

function Chips({ asked, answers, online, onTurn }: { asked: Asked; answers: Answers | null; online: boolean; onTurn: (turn: Turn) => void }) {
  const { t } = useTranslate();
  const { door, kind } = asked.turn;
  const row = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (row.current) row.current.scrollLeft = 0;
  }, [door]);
  // The keys stay up where they are: a chip is pressed between two letters.
  const hold = (e: { preventDefault: () => void }) => e.preventDefault();
  if (door === "all") {
    return (
      <div ref={row} role="group" aria-label={t("search.lookIn")} data-search-chips="" className="search-chips">
        <button type="button" aria-pressed onMouseDown={hold} className="ui-chip">
          {t(doorOf("all").labelKey)}
        </button>
        {DOORS.filter((d) => d.id !== "all" && d.id !== "shop").map((d) => (
          <button key={d.id} type="button" data-door={d.id} disabled={!answers?.doors.has(d.id)} onMouseDown={hold} onClick={() => onTurn({ door: d.id, kind: null })} className="ui-chip">
            {t(d.labelKey)}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div ref={row} role="group" aria-label={t(doorOf(door).labelKey)} data-search-chips="" className="search-chips">
      <button
        type="button"
        data-on=""
        data-door={door}
        disabled={!online && door === "shop"}
        aria-label={`${t(doorOf(door).labelKey)}, ${t("common.close")}`}
        onMouseDown={hold}
        onClick={() => onTurn({ door: "all", kind: null })}
        className="ui-chip"
      >
        {t(doorOf(door).labelKey)}
        <Close size={14} strokeWidth={2.2} />
      </button>
      {chipsOf(door).map((k: KindId) => (
        <button
          key={k}
          type="button"
          data-kind={k}
          aria-pressed={k === kind}
          disabled={k !== kind && !answers?.kinds.has(k)}
          onMouseDown={hold}
          onClick={() => onTurn({ door, kind: k === kind ? null : k })}
          className="ui-chip"
        >
          {t(KIND_LABEL[k])}
        </button>
      ))}
    </div>
  );
}

/** Rows in outline, while the lists are read: only ever seen on a slow first opening. */
function Waiting() {
  return (
    <div aria-hidden data-search-waiting="" className="search-waiting">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="ui-row">
          <span className="ui-plate" />
          <span className="ui-words">
            <i />
            <i />
          </span>
        </div>
      ))}
    </div>
  );
}

export const SearchFound = memo(function SearchFound({
  asked,
  answers,
  recent,
  day,
  shown,
  online,
  away,
  chosen,
  onTurn,
  onDoor,
  onWords,
  onClear,
  onGo,
  onDrag,
}: {
  asked: Asked;
  /** Null until the lists are in. */
  answers: Answers | null;
  recent: readonly string[];
  day: typeof SearchDay | null;
  shown: boolean;
  online: boolean;
  /** The lists could not be read: the website, with no signal. */
  away: boolean;
  /** A computer's row, or -1. */
  chosen: number;
  onTurn: (turn: Turn) => void;
  onDoor: (door: DoorId) => void;
  onWords: (words: string) => void;
  onClear: () => void;
  onGo: Go;
  onDrag: UIEventHandler<HTMLElement>;
}) {
  const { t } = useTranslate();
  const scroller = useRef<HTMLDivElement | null>(null);
  const end = useRef<HTMLDivElement | null>(null);
  const { words, turn } = asked;

  // The first rows with the letter, the rest when the reader has stopped, and more as they scroll.
  const [drawn, setDrawn] = useState({ asked, rows: AT_ONCE });
  if (drawn.asked !== asked) setDrawn({ asked, rows: AT_ONCE });
  const rows = drawn.asked === asked ? drawn.rows : AT_ONCE;
  const total = answers?.rows.length ?? 0;
  useEffect(() => {
    if (!shown || rows > AT_ONCE || total <= AT_ONCE) return;
    const soon = window.setTimeout(() => startTransition(() => setDrawn((d) => (d.asked === asked && d.rows < SOON ? { asked, rows: SOON } : d))), SOON_MS);
    return () => window.clearTimeout(soon);
  }, [shown, asked, rows, total]);
  useEffect(() => {
    const foot = end.current;
    if (!shown || !foot || rows < SOON || rows >= total) return;
    const more = new IntersectionObserver((seen) => {
      if (seen.some((s) => s.isIntersecting)) startTransition(() => setDrawn((d) => (d.asked === asked ? { asked, rows: d.rows + SOON } : d)));
    }, { root: scroller.current, rootMargin: "0px 0px 900px 0px" });
    more.observe(foot);
    return () => more.disconnect();
  }, [shown, asked, rows, total]);

  // Another question is read from its top.
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
  }, [asked]);

  const typed = words !== "";
  const own = turn.door === "theology" || turn.kind !== null;
  // All a part holds stands under its kinds' names, and a kind whose rows have no picture of their own is set in words.
  const whole = !typed && turn.kind === null;
  const nameOf = (row: SearchRow) => {
    const kind = kindIn(row, turn.door);
    return kind ? KIND_LABEL[kind] : doorOf(turn.door).labelKey;
  };
  const pictured = useMemo(() => (typed ? null : new Set(answers?.rows.filter((row) => row.picture || row.id.startsWith("saint-")).map((row) => kindIn(row, turn.door)))), [typed, answers, turn.door]);
  const hint = whole ? DOOR_HINT[turn.door] : undefined;
  const nothing = answers?.how === "nothing";
  const note =
    answers?.how === "wider" || nothing ? t("search.nothingFound", { query: words }) : null;

  return (
    <div data-search-found="" className="search-layer search-found">
      <Chips asked={asked} answers={answers} online={online} onTurn={onTurn} />
      <div ref={scroller} data-search-scroll="" onTouchMove={onDrag} className="search-scroll">
        {hint ? <p className="ui-line search-note">{t(hint)}</p> : null}
        {whole ? (
          <>
            <Recent words={recent.slice(0, RECENT_HERE)} onWords={onWords} onClear={onClear} />
            <Day key={turn.door} door={turn.door} day={day} shown={shown} onGo={onGo} />
          </>
        ) : null}
        {note ? (
          <p role="status" className="ui-line search-note">
            {note}
          </p>
        ) : null}
        {answers?.how === "near" && answers.near ? (
          <p role="status" className="ui-line search-note">
            {t("search.didYouMean")}{" "}
            <button type="button" onClick={() => onWords(answers.near ?? words)} className="hit-44 search-near">
              {answers.near}
            </button>
          </p>
        ) : null}
        {answers?.how === "wider" ? <Head>{t(answers.from.door === "all" ? doorOf("all").labelKey : doorOf(answers.from.door).labelKey)}</Head> : null}
        {answers === null ? (
          away ? (
            <p role="status" className="ui-line search-note">
              {t("auth.noSignal")}
            </p>
          ) : (
            <Waiting />
          )
        ) : null}
        {answers && total ? (
          <div data-search-answers="" data-how={answers.how} className={cn(whole && "search-whole")}>
            {answers.rows.slice(0, rows).map((row, i) => {
              const Row = typed && i === 0 ? FirstAnswer : Answer;
              const under = whole ? t(nameOf(row)) : undefined;
              const first = whole && (i === 0 || nameOf(answers.rows[i - 1]) !== nameOf(row));
              return (
                <Fragment key={i}>
                  {first ? (
                    <Head page={i === 0 ? doorOf(turn.door).page : undefined} onGo={onGo}>
                      {under}
                    </Head>
                  ) : null}
                  <Row
                    row={row}
                    at={i}
                    words={answers.near ?? words}
                    own={own}
                    chosen={i === chosen}
                    under={under}
                    bare={pictured ? !pictured.has(kindIn(row, turn.door)) : undefined}
                    away={!online && inDoor(row, "shop") ? t("ambience.needsConnection") : undefined}
                    onGo={onGo}
                  />
                </Fragment>
              );
            })}
          </div>
        ) : null}
        {nothing ? <Wall onTurn={onDoor} onGo={onGo} online={online} /> : null}
        <div ref={end} aria-hidden className="h-px" />
        {online || away ? null : <OfflineLine />}
      </div>
    </div>
  );
});
