"use client";

// Everything the users' Vault is drawn from (N86), gathered in one place for its page and for its door on You: the days, the
// badges and the finished plans of lib/usersVault/store.ts, and off this phone the books read to their end, a walk walked to its end, the
// looks kept for good and those earned by reading. Nothing on the server and in the first draw.

import { useEffect, useMemo, useSyncExternalStore } from "react";

import { planDoneKey, usePlans } from "@/lib/plans/progress";
import { READING_PLANS } from "@/lib/plans/plans";
import { readPrayedDates } from "@/lib/prayers/storage";
import { useKeptCard } from "@/lib/profile/myCard";
import { chosenName } from "@/lib/profile/readerName";
import { useEarnedPalettes } from "@/components/reader/useEarnedPalettes";
import { KEEPSAKES, keptLooks, readKept } from "@/lib/reader/keepsakes";
import { KEPT_EVENT } from "@/lib/reader/marble";
import { useReadToItsEnd } from "@/lib/reading/finished";
import { useReadingHistory } from "@/lib/reading/history";
import { useReadingProgress } from "@/lib/reading/progress";
import { useReadToEnd } from "@/lib/reading/readToEnd";
import { todayKey } from "@/lib/rhythm/dayKey";
import { useStreak } from "@/lib/streak/useStreak";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { firstNameOf } from "@/lib/today/firstName";
import { useAfterOpening } from "@/lib/ui/useRowsNow";
import { useMounted } from "@/lib/useMounted";
import { useWalkProgress } from "@/lib/walkthroughs/useWalkProgress";

import { bookKeys, type BookKeys } from "@/lib/usersVault/books";
import { daysIn, isIn } from "@/lib/usersVault/days";
import { useBookRows } from "@/lib/usersVault/rows";
import { refreshVault, useVaultStore } from "@/lib/usersVault/store";
import { things, type Thing } from "@/lib/usersVault/things";
import { WALKS } from "@/lib/usersVault/walks";

export type UsersVault = {
  /** The page has woken on the phone and knows what it holds. */
  ready: boolean;
  /** Who is signed in, and their first name where they chose one. */
  of: string | null;
  first: string;
  /** The account has not said its days yet, and this phone never heard them. */
  waiting: boolean;
  days: number;
  /** Today's stone is among them. */
  today: boolean;
  best: number;
  all: readonly Thing[];
  books: BookKeys;
  rows: ReturnType<typeof useBookRows>["rows"];
};

const dayOf = (at: number | null): string | null => (at ? todayKey(new Date(at)) : null);

/** The looks kept here and their days, as one word: it changes only when they do. */
const keptSaid = (): string =>
  (keptLooks() ?? "")
    .split(" ")
    .filter(Boolean)
    .map((look) => `${look} ${readKept(KEEPSAKES.find((k) => k.look === look)!) ?? ""}`)
    .join("|");
const onKept = (cb: () => void) => {
  window.addEventListener(KEPT_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(KEPT_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

/** `page`: the Vault itself, which looks at its books' rows anew; its door does not. */
export function useUsersVault(page = false): UsersVault {
  const mounted = useMounted();
  const store = useVaultStore();
  const card = useKeptCard();
  const { best } = useStreak();
  const history = useReadingHistory();
  const progress = useReadingProgress();
  const ended = useReadToEnd();
  const finished = useReadToItsEnd();
  const plansNow = usePlans();
  const job = useWalkProgress(WALKS[0].walk);
  const earned = useEarnedPalettes();
  const kept = useSyncExternalStore(onKept, keptSaid, () => "");

  // The account is asked once the page has opened, never in its way.
  const opened = useAfterOpening();
  useEffect(() => {
    if (opened) refreshVault();
  }, [opened]);

  const books = useMemo(() => bookKeys({ history, progress, ended: ended.works, finished }), [history, progress, ended, finished]);
  const wanted = useMemo(() => [...new Set([...books.finished.map((b) => b.book), ...books.begun.slice(0, 1).map((b) => b.book)])].sort(), [books]);
  const { rows, ready } = useBookRows(wanted, page && opened);

  const all = useMemo(() => {
    if (!mounted) return [];
    // A plan's end is a mark of its own, here and in the account; a phone keeps both, and the earliest is its day.
    const plans = READING_PLANS.flatMap(({ id, days }) => {
      const marks = [...readPrayedDates(planDoneKey(id)), ...store.plans.filter((p) => p.plan === id).map((p) => p.day)].sort();
      const read = plansNow[id]?.done;
      if (!marks.length && !(read && days.every((_, i) => read[String(i)]))) return [];
      return [{ plan: id, day: marks[0] ?? Object.values(read!).sort().at(-1) ?? null }];
    });
    const walked = Object.values(job.done);
    return things({
      badges: store.badges ?? card?.badges ?? [],
      best,
      books: books.finished.filter((b) => rows[b.book]).map(({ book, at }) => ({ book, day: dayOf(at) })),
      plans,
      walks: walked.length >= WALKS[0].chapters ? [{ walk: WALKS[0].walk, day: dayOf(Math.max(...walked)) }] : [],
      kept: kept ? kept.split("|").map((k) => ({ look: k.split(" ")[0], day: k.split(" ")[1] || null })) : [],
      earned,
    });
  }, [mounted, store, card, best, books, rows, plansNow, job, kept, earned]);

  return {
    ready: mounted && ready,
    of: store.of,
    first: useMemo(() => (mounted && store.of ? firstNameOf(chosenName(readLocalSessionUser())) : ""), [mounted, store.of]),
    waiting: store.waiting,
    days: daysIn(store.days),
    today: isIn(store.days, todayKey()),
    best,
    all,
    books,
    rows,
  };
}
