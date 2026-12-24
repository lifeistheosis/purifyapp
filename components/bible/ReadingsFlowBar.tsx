"use client";

// Today's readings in one go (1.7): on the chapter of the reading under
// way, the verses read today stand out and the rest of the chapter goes
// quiet, and a bar at the foot says where the reader is ("1 of 2 · Epistle")
// and offers the next reading, or "Done" after the last. A reading that runs on
// into another chapter (Hebrews 12:25-26, 13:22-25) is gone through there first
// (lib/readings/places.ts). lib/readings/flow.ts keeps the walk.

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { FlowBarShell as Shell } from "@/components/flow/FlowBarShell";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { localBookNames, referenceIn } from "@/lib/bible/books";
import { keepDayOf } from "@/lib/onboarding/keepDay";
import { readingOfSrc } from "@/lib/readAloud/chapters";
import { finishReadingsFlow, goToReading, hrefOf, leaveReadingsFlow, placeHere, useReadingsFlow, type FlowItem } from "@/lib/readings/flow";
import { listeningPlace, subscribeListening } from "@/lib/readings/listen";
import { hrefOfPlace, inRanges } from "@/lib/readings/places";
import { softTick } from "@/lib/ui/softTick";

import { readingKindKey } from "./useDayReading";

const QUIET = "0.38";

export function ReadingsFlowBar({ book, chapter }: { book: string; chapter: number }) {
  const { t } = useTranslate();
  const router = useRouter();
  const flow = useReadingsFlow();
  const [finished, setFinished] = useState(false);
  const item = flow?.items[flow.at];
  const part = placeHere(flow, book, chapter);
  const here = part >= 0;
  const place = here ? item?.places[part] : undefined;

  // The day's verses stand out; the rest of the chapter goes quiet.
  useEffect(() => {
    if (!place) return;
    const rows = Array.from(document.querySelectorAll<HTMLElement>("[id^='v']")).filter((el) => /^v\d+$/.test(el.id));
    for (const el of rows) {
      el.style.transition = "opacity 400ms ease";
      el.style.opacity = inRanges(Number(el.id.slice(1)), place.ranges) ? "" : QUIET;
    }
    return () => {
      for (const el of rows) el.style.opacity = "";
    };
  }, [place]);

  // Heard on into the reading's next chapter: the page goes with it, as a chapter read aloud goes on into the next.
  const heard = useSyncExternalStore(subscribeListening, listeningPlace, () => null);
  const heardHere = useRef(false);
  useEffect(() => {
    const now = readingOfSrc(heard?.src ?? null);
    const was = heardHere.current;
    heardHere.current = now?.book === book && now.chapter === chapter;
    const on = item?.places[part + 1];
    if (!was || !now || !flow || !here || !on || on.book !== now.book || on.chapter !== now.chapter) return;
    goToReading(flow.at, part + 1);
    router.push(hrefOfPlace(on));
  }, [heard, book, chapter, item, part, here, flow, router]);

  useEffect(() => {
    if (!finished) return;
    const id = window.setTimeout(() => setFinished(false), 2600);
    return () => window.clearTimeout(id);
  }, [finished]);

  const kindName = (it: FlowItem) => t(readingKindKey(it));

  if (finished) {
    return (
      <Shell>
        <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paper text-night">
          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.4 4.4L19 7.2" />
          </svg>
        </span>
        <p role="status" className="min-w-0 flex-1 font-sans text-ui font-semibold text-paper">
          {t("readingsFlow.finished")}
        </p>
      </Shell>
    );
  }
  if (!flow || !item || !here) return null;

  const books = localBookNames(t);
  // The rest of this reading first, in the chapter it runs on into; then the day's next reading.
  const on = item.places[part + 1] ?? null;
  const next = on ? null : (flow.items[flow.at + 1] ?? null);

  return (
    <Shell>
      <div className="min-w-0 flex-1">
        <p className="font-sans text-caption text-paper/55">
          {t("readingsFlow.of", { n: flow.at + 1, total: flow.items.length })} · {kindName(item)}
        </p>
        <p className="truncate font-sans text-ui font-semibold text-paper">{referenceIn(item.label, item.places[0].book, books)}</p>
      </div>
      <button
        type="button"
        onClick={leaveReadingsFlow}
        aria-label={t("readingsFlow.leave")}
        className="tap-press grid h-11 w-11 shrink-0 place-items-center rounded-full text-paper/50"
      >
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      {on ? (
        <button
          type="button"
          onClick={() => {
            goToReading(flow.at, part + 1);
            router.push(hrefOfPlace(on));
          }}
          data-reading-on=""
          className="tap-press h-11 shrink-0 rounded-pill bg-paper px-4 font-sans text-caption font-semibold text-night"
        >
          {t("readingsFlow.next", { what: `${books[on.book] ?? ""} ${on.chapter}`.trim() })}
        </button>
      ) : next ? (
        <button
          type="button"
          onClick={() => {
            goToReading(flow.at + 1);
            router.push(hrefOf(next));
          }}
          className="tap-press h-11 shrink-0 rounded-pill bg-paper px-4 font-sans text-caption font-semibold text-night"
        >
          {t("readingsFlow.next", { what: kindName(next) })}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            finishReadingsFlow();
            // On the day of a reader's first week that is today's readings, this Done is the
            // day's own end (lib/onboarding/dayStep.ts; the owner's "do all" of 2026-11-23).
            // Nothing of the week is drawn here: Today says the day is kept.
            keepDayOf("readings");
            softTick();
            setFinished(true);
          }}
          className="tap-press h-11 shrink-0 rounded-pill bg-paper px-5 font-sans text-caption font-semibold text-night"
        >
          {t("readingsFlow.done")}
        </button>
      )}
    </Shell>
  );
}

// The bar itself, at the foot over the tab bar and the mini player, is
// components/flow/FlowBarShell.tsx, shared with a reading plan's bar (1.7).
