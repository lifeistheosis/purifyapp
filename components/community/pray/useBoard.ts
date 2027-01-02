"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { keptBoard, readBoard, readerHere, takeBoard, type Board, type BoardAnswer } from "@/lib/campaigns/answers";
import { boardList, type Person } from "@/lib/campaigns/boardList";
import { carriedNow } from "@/lib/campaigns/carried";
import type { NineCount } from "@/lib/campaigns/nine";
import { useCarried } from "@/lib/campaigns/useCarried";
import { todayKey } from "@/lib/rhythm/dayKey";
import { movePage } from "@/lib/ui/inPageMove";

export type BoardView = {
  /** Who is asked for, in the order a reader looks for them; null while nothing has been heard of them. */
  people: Person[] | null;
  /** It could not be read, and nothing was kept of it. */
  failed: boolean;
  /** How many prayed at nine. Null until the server says it, which it does not yet (docs/plans/update-notes/community/pray/). */
  nine: NineCount | null;
  /** How often Try again was pressed. */
  tries: number;
  again: () => void;
};

/** Back to the app after this long, the board is read again. */
const STALE_MS = 60_000;

const standing = ({ board, circles, started }: Board): string => [...started, ...circles, ...board].map((c) => `${c.id}:${c.status}`).join();

/** The rows on the screen: each goes to its new place when somebody is asked for above it. */
function rowsInSight(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>("[data-people] > *")].filter((row) => {
    const { top, bottom } = row.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
  });
}

/**
 * Who is asked for, as the board draws them (lib/campaigns/boardList.ts). A board that was open a moment ago is drawn from what
 * it last said, in its first frame, and the new answer lands behind it: where it changes who stands there, the list changes
 * in one movement. What could not be read takes nothing away.
 */
export function useBoard(): BoardView {
  const who = readerHere();
  const today = todayKey();
  const carried = useCarried();
  const [tries, setTries] = useState(0);
  const [turn, setTurn] = useState(0);
  const readAt = useRef(0);
  const [heard, setHeard] = useState<{ who: string | null; answer: BoardAnswer | null }>(() => ({ who, answer: keptBoard(who) }));
  // Another reader on the same phone is shown nothing of the last one's, not for a frame.
  const answer = heard.who === who ? heard.answer : keptBoard(who);

  useEffect(() => {
    let live = true;
    let shown = keptBoard(who);
    readAt.current = Date.now();
    const land = (next: BoardAnswer) => {
      if (!live) return;
      if (next.state === "error") {
        if (!shown) setHeard({ who, answer: next });
        return;
      }
      const moves = shown !== null && standing(shown) !== standing(next);
      shown = next;
      if (moves) movePage(() => setHeard({ who, answer: next }), { glides: rowsInSight() });
      else setHeard({ who, answer: next });
    };
    const read = turn === 0 ? takeBoard(who) : readBoard(who);
    void read.first.then(land);
    void read.whole.then(land);
    return () => {
      live = false;
    };
  }, [who, turn]);

  useEffect(() => {
    const again = () => setTurn((n) => n + 1);
    const back = () => {
      if (document.visibilityState === "visible" && Date.now() - readAt.current > STALE_MS) again();
    };
    document.addEventListener("visibilitychange", back);
    window.addEventListener("online", again);
    return () => {
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("online", again);
    };
  }, []);

  const people = useMemo(() => (answer?.state === "ok" ? boardList({ ...answer, carried: carriedNow(carried, today) }) : null), [answer, carried, today]);
  return {
    people,
    failed: answer?.state === "error",
    nine: answer?.state === "ok" ? (answer.nine ?? null) : null,
    tries,
    again: () => {
      setTries((n) => n + 1);
      setTurn((n) => n + 1);
    },
  };
}
