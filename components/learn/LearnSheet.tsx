"use client";

// Learn by heart: one sheet with two views (update notes, N32: "the verse remember design system could look way better and so
// does the widget"). What to learn is the first (./Choose.tsx), and the card tapped there opens into the second, its picture
// with it: the practice (./Practise.tsx). "Change" folds it back into its card, and so does the phone's Back. One thing stands
// in the whole of it: a picture, its name, and its words large.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Sheet } from "@/components/ui/Sheet";
import { UndoBar } from "@/components/ui/UndoBar";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { faceName } from "@/lib/remember/faces";
import type { LearnItem } from "@/lib/remember/items";
import { choose, dropItem, keepItem, putItemBack, type TakenOff } from "@/lib/remember/schedule";
import { useEscape } from "@/lib/ui/escape";
import { afterMoves, canMoveInPage, isMovingInPage, movePage } from "@/lib/ui/inPageMove";
import { useUndo } from "@/lib/ui/useUndo";

import { Choose } from "./Choose";
import type { LearnAsked } from "./LearnSheets";
import { PracticeActs, PracticeBand, PracticeWords, usePractice } from "./Practise";

import "./learn.css";

type View = { kind: "choose" } | { kind: "practise"; item: LearnItem; fromList: boolean };
/** What to learn, drawn: the set of the page it was opened from stands first in it. */
type Listed = { set?: string } | null;

const asView = (asked: LearnAsked): View => (asked.view === "choose" ? { kind: "choose" } : { kind: "practise", item: asked.item, fromList: false });
const asList = (asked: LearnAsked): Listed => (asked.view === "choose" ? { set: asked.set } : null);

/** The name the picture wears while it goes from its card into the practice and back (./learn.css). */
const TRAVELS = "learn-face";
/** And the close button, which goes from the sheet's head onto the picture's corner: with a name of its own it is drawn over the picture that passes, and not only once it has landed. */
const SHUTS = "learn-shut";

const faceIn = (root: Element | null | undefined, name: string): HTMLElement | null =>
  [...(root?.querySelectorAll<HTMLElement>("[data-learn-face]") ?? [])].find((el) => el.dataset.learnFace === name && el.getClientRects().length > 0) ?? null;

/** The button that closes the sheet: at its head, or on the picture that stands there. */
const shutIn = (sheet: Element | null | undefined): HTMLElement | null => sheet?.firstElementChild?.querySelector<HTMLElement>(".ui-icon") ?? null;

/** A name worn until the change being moved now has ended. */
function wearWhileMoving(el: HTMLElement, name: string): void {
  el.style.viewTransitionName = name;
  void afterMoves().then(() => {
    el.style.viewTransitionName = "";
  });
}

/** Whether any of it is to be seen in the part of the sheet that scrolls. */
function inSight(el: HTMLElement, scroller: Element): boolean {
  const a = el.getBoundingClientRect();
  const b = scroller.getBoundingClientRect();
  return a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right;
}

/** A card in the sideways row is brought into it, so the picture has where to land; the sheet itself stays where the reader left it. */
function bringIntoRow(el: HTMLElement): void {
  const row = el.closest<HTMLElement>("[data-sweep]");
  const card = el.closest<HTMLElement>("li");
  if (!row || !card) return;
  const r = row.getBoundingClientRect();
  const c = card.getBoundingClientRect();
  if (c.left < r.left) row.scrollLeft -= r.left - c.left + 20;
  else if (c.right > r.right) row.scrollLeft += c.right - r.right + 20;
}

export function LearnSheet({
  open,
  onClose,
  asked,
  desktop,
  settle,
}: {
  open: boolean;
  onClose: () => void;
  asked: LearnAsked;
  desktop?: boolean;
  /** Make a change that the card on the page behind shows as well, that page making room for it. */
  settle: (change: () => void) => void;
}) {
  const { t } = useTranslate();
  const [view, setView] = useState<View>(() => asView(asked));
  // What to learn stays behind the practice once it was seen, so Change finds it as it was left.
  const [listed, setListed] = useState<Listed>(() => asList(asked));
  const [was, setWas] = useState(asked);
  if (asked !== was) {
    setWas(asked);
    setView(asView(asked));
    setListed(asList(asked));
  }
  const practising = view.kind === "practise" ? view.item : null;
  const practice = usePractice(practising, view, settle);
  const undo = useUndo();

  const body = useRef<HTMLDivElement>(null);
  const place = useRef(0);
  const travelling = useRef<string | null>(null);

  /** From one view to the other, moved as the page moves: the picture of `face` goes with it, the close button over it, and the rest cross-fades. */
  const turn = (next: View, face: string, from: Element | null | undefined, update: () => void) => {
    if (view.kind === "choose") place.current = body.current?.parentElement?.scrollTop ?? 0;
    const moves = canMoveInPage();
    const picture = moves ? faceIn(from, face) : null;
    const shut = moves ? shutIn(body.current?.closest(".ui-sheet")) : null;
    travelling.current = picture ? face : null;
    if (picture) picture.style.viewTransitionName = TRAVELS;
    if (shut) shut.style.viewTransitionName = SHUTS;
    movePage(() => {
      // Taken off the ones they leave before the others put them on: a name stands on one thing at a time.
      if (picture) picture.style.viewTransitionName = "";
      if (shut) shut.style.viewTransitionName = "";
      update();
      setView(next);
    });
  };

  const seen = useRef<LearnAsked | null>(null);
  useLayoutEffect(() => {
    if (seen.current !== asked) {
      // A sheet just opened stands at its head.
      seen.current = asked;
      place.current = 0;
      return;
    }
    const scroller = body.current?.parentElement;
    if (!scroller) return;
    scroller.scrollTop = view.kind === "choose" ? place.current : 0;
    const face = travelling.current;
    travelling.current = null;
    if (!isMovingInPage()) return;
    const shut = shutIn(scroller.parentElement);
    if (shut) wearWhileMoving(shut, SHUTS);
    const lands = face ? faceIn(view.kind === "choose" ? body.current : scroller.parentElement, face) : null;
    if (!lands) return;
    if (view.kind === "choose") {
      bringIntoRow(lands);
      if (!inSight(lands, scroller)) return;
    }
    wearWhileMoving(lands, TRAVELS);
  }, [view, asked]);

  // A screen reader goes on from the new view's head, and on the way back from the card it came from.
  const heard = useRef<{ view: View; asked: LearnAsked }>({ view, asked });
  useEffect(() => {
    const before = heard.current;
    heard.current = { view, asked };
    if (before.view === view || before.asked !== asked) return;
    const at = body.current?.querySelector<HTMLElement>(view.kind === "practise" ? "[data-practise-name]" : '[data-learn-row][aria-pressed="true"]');
    at?.focus({ preventScroll: true });
  }, [view, asked]);

  const toList = () => {
    if (view.kind !== "practise") return;
    turn({ kind: "choose" }, faceName(view.item), body.current?.closest(".ui-sheet"), () => setListed((l) => l ?? {}));
  };

  /** Undo: the card stands where it stood, in sight, and those after it make room. */
  const putBack = (taken: TakenOff) => {
    const cards = () => [...(body.current?.querySelectorAll<HTMLElement>(".learn-card-of") ?? [])];
    const others = cards();
    movePage(
      () => {
        // Drawn now, so the row is brought to it in the same move: a row keeps its eye on the card it stood at.
        flushSync(() => putItemBack(taken));
        const back = cards().find((card) => !others.includes(card));
        if (back) bringIntoRow(back);
      },
      { glides: others },
    );
  };

  // The phone's Back and Escape undo one step: a practice opened from the list goes back to it.
  const back = open && view.kind === "practise" && view.fromList;
  useEscape(back, toList);
  useAndroidBack(back, toList);

  const close = () => {
    undo.dismiss();
    onClose();
  };

  return (
    <>
      <Sheet
        open={open}
        onClose={close}
        title={t(practising ? "you.verse.learn" : "learn.title")}
        fill
        desktop={desktop}
        panelClassName="md:h-[min(760px,calc(100%-3rem))] md:max-h-none md:max-w-[560px]"
        header={practice.picture ? <PracticeBand practice={practice} onClose={close} /> : undefined}
        foot={practising ? <PracticeActs practice={practice} onDone={close} /> : undefined}
      >
        <div ref={body} className="learn-body" data-alone={practising && !practice.picture ? "" : undefined}>
          {listed ? (
            <div hidden={view.kind !== "choose"}>
              <Choose
                first={listed.set}
                onTake={(item, how, from, typed) => {
                  undo.dismiss();
                  turn({ kind: "practise", item, fromList: true }, faceName(item), from, () => {
                    if (how === "choose") choose(item.key);
                    else keepItem(item);
                    typed?.();
                  });
                  // What was typed stands as the first card now, under an empty field: Change comes back to both.
                  if (typed) place.current = 0;
                }}
                onRemove={(item) => {
                  const taken = dropItem(item.key);
                  if (taken) undo.offer({ label: t("saved.removed"), restore: () => putBack(taken) });
                }}
                onDaily={() => settle(() => choose(null))}
              />
            </div>
          ) : null}
          {practising ? <PracticeWords practice={practice} onChange={toList} /> : null}
        </div>
      </Sheet>
      <UndoBar entry={undo.entry} onUndo={undo.undo} overSheet />
    </>
  );
}
