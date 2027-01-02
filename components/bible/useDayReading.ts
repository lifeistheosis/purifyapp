"use client";

import { useMemo, useSyncExternalStore } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { localBookNames, referenceIn } from "@/lib/bible/books";
import { placeHere, useReadingsFlow, type FlowItem } from "@/lib/readings/flow";
import { isListening, listenParts, startListening, subscribeListening, type ListenPart } from "@/lib/readings/listen";
import type { BibleText } from "@/lib/voices/voices";

/** What a reading is called: the Epistle, the Gospel, or the Old Testament's. */
export function readingKindKey(item: Pick<FlowItem, "kind">): string {
  return item.kind === "epistle" ? "bible.kindEpistle" : item.kind === "ot" ? "bible.kindOt" : "bible.kindGospel";
}

/**
 * The day's reading a chapter was opened for, for its Listen (his note,
 * 2026-12-23: "if you press play, it kind of reads the whole verse instead of
 * like whatever was highlighted for that day"). In a chapter opened from
 * Today's walk only the day's verses are lit (./ReadingsFlowBar.tsx), and
 * Listen there reads those, then the rest of that reading where it runs on.
 *
 * `asks` is whether a tap on Listen starts them: not while they are being
 * heard, when the same button pauses and goes on. Null on any other chapter,
 * whose Listen reads all of it. `text` is the Bible the page shows, whose words
 * are read.
 */
export function useDayReading(book: string, chapter: number, text: BibleText | null): { asks: boolean; start: () => Promise<unknown> } | null {
  const { t } = useTranslate();
  const flow = useReadingsFlow();
  const listening = useSyncExternalStore(subscribeListening, isListening, () => false);
  const at = placeHere(flow, book, chapter);
  const item = at >= 0 ? (flow?.items[flow.at] ?? null) : null;
  const parts = useMemo<ListenPart[]>(() => {
    if (!item || !text) return [];
    const from = { ...item, places: item.places.slice(at) };
    return listenParts([from], (it) => ({ title: referenceIn(it.label, item.places[0].book, localBookNames(t)), artist: t(readingKindKey(it)) }), text);
  }, [item, at, t, text]);
  if (!parts.length || parts[0].book !== book || parts[0].chapter !== chapter) return null;
  return { asks: !listening, start: () => startListening(parts) };
}
