"use client";

// Learn by heart as one thing a card opens (build 93 note 11; drawn anew for note 32): "Learn by heart" on You, "Change" on
// Today, a set's door at the foot of its page. What opens is one sheet (./LearnSheet.tsx): what to learn, and the learning
// of it, each a tap from the other. The sheet and the quotes it offers come at that tap, so no page carries them.

import { useCallback, useMemo, useState, type ReactNode, type RefObject } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { openedByTap } from "@/components/ui/openedByTap";
import { localBookNames } from "@/lib/bible/books";
import { exported } from "@/lib/errors/exported";
import type { LearnItem, QuotePlace } from "@/lib/remember/items";
import { learnName } from "@/lib/remember/useLearning";
import { useVerseWords } from "@/lib/saved/verseWords";
import { glide } from "@/lib/ui/glide";
import { partsAfter, piecesBefore } from "@/lib/ui/inPageMove";

const LearnSheet = openedByTap(() => import("./LearnSheet").then((m) => exported(m, "LearnSheet")));

/**
 * What is practised: its key in the schedule, the name it goes by (a verse's
 * reference, whose words a quote is, "Added by you"), and its words. A quote
 * brings the place it stands at.
 */
export type PractiseText = { key: string; kind: LearnItem["kind"]; name: string; text: string; cite?: QuotePlace };

/** What a card asks the sheet for: to choose, with a page's own set first where one offers it, or to practise this. */
export type LearnAsked = { view: "choose"; set?: string } | { view: "practise"; item: LearnItem };

/**
 * An item's words as the practice takes them. A verse's are the ones
 * kept on the device, or read once from the website and kept; a quote's and
 * the reader's own are the item itself.
 */
export function useLearnText(item: LearnItem | null): { text: PractiseText | null; status: "ready" | "loading" | "missing" } {
  const { t } = useTranslate();
  const verse = item?.kind === "verse" ? item : null;
  const words = useVerseWords(verse?.book ?? "", verse?.chapter ?? 0, verse?.verse ?? 0, Boolean(verse));
  return useMemo(() => {
    if (!item) return { text: null, status: "loading" as const };
    const name = learnName(item, t, localBookNames(t));
    if (item.kind === "verse") {
      return words.text
        ? { text: { key: item.key, kind: item.kind, name, text: words.text }, status: "ready" as const }
        : { text: null, status: words.status === "missing" ? ("missing" as const) : ("loading" as const) };
    }
    const text: PractiseText = { key: item.key, kind: item.kind, name, text: item.text };
    if (item.kind === "quote") text.cite = item.cite;
    return { text, status: "ready" as const };
  }, [item, t, words.text, words.status]);
}

export function useLearnSheets({
  desktop = false,
  card,
}: {
  desktop?: boolean;
  /** The card it was opened from, which shows what is learned: it changes behind the sheet with what is answered there. */
  card?: RefObject<HTMLElement | null>;
} = {}): {
  /** Open the sheet on the practice of this. */
  practise: (item: LearnItem) => void;
  /** Open it on what to learn. */
  change: () => void;
  /** Open it from a page that offers its set (2.0): on the sets, that one first. */
  offer: (set: string) => void;
  /** The sheet itself: draw this once, anywhere in the card. */
  sheets: ReactNode;
} {
  // Each asking is a new one, so the sheet begins anew; what was asked last stays in it while it goes down.
  const [asked, setAsked] = useState<LearnAsked | null>(null);
  const [open, setOpen] = useState(false);
  const ask = useCallback((next: LearnAsked) => {
    setAsked(next);
    setOpen(true);
  }, []);
  const practise = useCallback((item: LearnItem) => ask({ view: "practise", item }), [ask]);
  const change = useCallback(() => ask({ view: "choose" }), [ask]);
  const offer = useCallback((set: string) => ask({ view: "choose", set }), [ask]);
  const close = useCallback(() => setOpen(false), []);
  // On a tablet and a computer the page is seen beside the sheet: its card comes to its new height, and what follows it makes room.
  const settle = (change: () => void) => glide(change, { moves: [...piecesBefore(card?.current), ...partsAfter(card?.current)], opens: () => [card?.current] });
  return { practise, change, offer, sheets: asked ? <LearnSheet open={open} asked={asked} desktop={desktop} settle={settle} onClose={close} /> : null };
}
