"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";

import { BookPicture } from "@/components/covers/BookPicture";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import type { Card } from "@/lib/reading/select";
import { haptic, prefersReducedMotion } from "@/lib/ui/motion";

import css from "./library.module.css";

/** One book as it lies open: its picture on one page, its words on the other. */
export type Leaf = {
  card: Card;
  /** Over the words, quietly: why this book lies here. */
  head: string;
  /** Null while they are read from the book's file. */
  words: string | null;
  /** At the foot of the words, as a page has its number: the chapter they stand in. */
  place?: string;
  author: string;
  /** How long it is, or how much is left of it. */
  facts: string;
  /** How far the reader is, 0 to 1. */
  share?: number;
  href: string;
  action: string;
};

/** How far the eye is from the page, for the depth of a turning leaf. */
const EYE = 1600;
/** A page on its way from flat to flat. */
const TURN_MS = 520;
const TURN_EASE = "cubic-bezier(0.42, 0.08, 0.24, 1)";
/** A finger moves this far sideways before the page is in it. */
const LIFT_PX = 7;
/** Let go past here, or faster than this, and the page goes over by itself. */
const OVER_DEG = 62;
const FLICK = 0.35;

/** Between two books on the table (library.module.css, --gap). */
const GAP_PX = 8;

/** How dark the page is that a lifted one hangs over, and the lifted one itself as it stands on edge. */
const UNDER = 0.5;
const EDGE = 0.28;

type Turn = { lo: number; hi: number; deg: number };

/** The four pages of a turn: the two that lie still, and the two sides of the sheet between them. */
const SHADES = [
  ["picture", "lo"],
  ["words", "lo"],
  ["picture", "hi"],
  ["words", "hi"],
] as const;
/** How dark each is, `deg` of the way over: a page lying still by how low the sheet hangs over it, the sheet by how near it stands to its edge. */
function dark(kind: "picture" | "words", leaf: "lo" | "hi", deg: number): number {
  const still = (kind === "picture") === (leaf === "lo");
  if (!still) return EDGE * Math.sin((deg * Math.PI) / 180);
  return leaf === "lo" ? (UNDER * Math.max(0, deg - 90)) / 90 : (UNDER * Math.max(0, 180 - Math.max(20, deg))) / 160;
}

/**
 * The open book at the head of the Library (N24): "better reading room system. cleaner UI. new implementations." Two facing
 * pages, as wide as the page allows: the saint's icon on one, and on the other the book's own words, where the reader left
 * it or where it says what it is.
 *
 * It turns. A finger drawn across it takes the page with it; a book chosen in the row under it turns it there. The leaf that
 * turns is one sheet: the words being left on its face, the next book's picture on its back. Two flat pictures, each turned
 * about the fold, each seen for its own half of the way: no 3D scene, so it is the same on an iPhone and on an old Android.
 * Only transform and opacity move, off the page's own thread once the finger lets go. The name, the line under it and the
 * mark on the row go over with it, as one piece. With motion off the book is simply open at the other page.
 *
 * Every leaf is drawn from the start, unseen, so nothing has to be made while a page is in the hand, and the book is as tall
 * as its longest page: it never moves what stands under it.
 */
export function OpenBook({ books: leaves, first = 0, onTouch, onArrive }: { books: Leaf[]; /** The one it opens at. */ first?: number; onTouch?: () => void; onArrive?: () => void }) {
  const { t } = useTranslate();
  /** The leaf the reader has turned to. */
  const [at, setAt] = useState<number | null>(null);
  const open = Math.min(at ?? first, Math.max(0, leaves.length - 1));
  const root = useRef<HTMLElement>(null);
  const turn = useRef<Turn | null>(null);
  const moving = useRef<{ parts: Animation[]; to: number } | null>(null);
  const hand = useRef<{ id: number; x: number; y: number; lifted: 0 | 1 | -1; from: number; last: number; when: number; speed: number } | null>(null);
  const dragged = useRef(false);

  const fade = useRef(false);

  const part = (kind: string, leaf: number) => root.current?.querySelector<HTMLElement>(`[data-part="${kind}"][data-leaf="${leaf}"]`) ?? null;
  const way = () => (root.current && getComputedStyle(root.current).direction === "rtl" ? -1 : 1);

  /** Everything the turn wrote, taken back: what stands is what React drew. */
  const clear = useCallback(() => {
    moving.current?.parts.forEach((a) => a.cancel());
    moving.current = null;
    turn.current = null;
    root.current?.querySelectorAll<HTMLElement>("[data-moved]").forEach((el) => {
      el.removeAttribute("data-moved");
      for (const name of ["visibility", "z-index", "transform", "opacity"]) el.style.removeProperty(name);
    });
  }, []);
  // The page that was turned to is drawn open in the same frame the turning sheet is taken away.
  useLayoutEffect(() => {
    clear();
    if (!fade.current) return;
    fade.current = false;
    for (const kind of ["picture", "words", "name"]) part(kind, open)?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
  }, [open, clear]);
  useEffect(() => () => moving.current?.parts.forEach((a) => a.cancel()), []);

  /** No sheet to turn: motion is off, or the letters are so large that the words stand under the picture. */
  const flat = () => {
    if (prefersReducedMotion() || typeof Element.prototype.animate !== "function") return true;
    const [one, two] = root.current?.querySelectorAll<HTMLElement>("[data-half]") ?? [];
    return Boolean(one && two && two.offsetTop > one.offsetTop + 1);
  };
  /** The other book in the same place, in one short step. */
  const change = (to: number) => {
    fade.current = !prefersReducedMotion() && typeof Element.prototype.animate === "function";
    setAt(to);
  };

  const write = (el: HTMLElement | null, style: Partial<CSSStyleDeclaration>) => {
    if (!el) return;
    el.setAttribute("data-moved", "");
    Object.assign(el.style, style);
  };
  const rotate = (deg: number) => `perspective(${EYE}px) rotateY(${(deg * way()).toFixed(2)}deg)`;

  /** The sheet between leaf `lo` and leaf `hi`, `deg` of the way over: 0 is lo open, 180 is hi open. */
  const pose = (lo: number, hi: number, deg: number) => {
    turn.current = { lo, hi, deg };
    const before = deg < 90;
    write(part("picture", lo), { visibility: "visible", zIndex: "0" });
    write(part("words", hi), { visibility: "visible", zIndex: "0" });
    write(part("words", lo), { visibility: "visible", zIndex: "2", transform: rotate(-deg), opacity: before ? "1" : "0" });
    write(part("picture", hi), { visibility: "visible", zIndex: "2", transform: rotate(180 - deg), opacity: before ? "0" : "1" });
    for (const [kind, leaf] of SHADES) write(shade(kind, leaf === "lo" ? lo : hi), { opacity: dark(kind, leaf, deg).toFixed(3) });
    write(part("name", lo), { visibility: "visible", opacity: String(Math.max(0, 1 - deg / 80)) });
    write(part("name", hi), { visibility: "visible", opacity: String(Math.max(0, (deg - 100) / 80)) });
    write(mark(), { transform: markAt(lo + ((hi - lo) * deg) / 180) });
  };
  const shade = (kind: string, leaf: number) => part(kind, leaf)?.querySelector<HTMLElement>("[data-shade]") ?? null;
  const mark = () => root.current?.querySelector<HTMLElement>("[data-mark]") ?? null;
  /** The mark's place on the row, `n` books along. */
  const markAt = (n: number) => `translateX(${(n * way() * ((mark()?.offsetWidth ?? 0) + GAP_PX)).toFixed(2)}px)`;

  /** The sheet goes the rest of the way by itself. */
  const settle = (to: number) => {
    const now = turn.current;
    if (!now) return;
    const { lo, hi, deg } = now;
    const end = to === hi ? 180 : 0;
    const edge = (90 - deg) / (end - deg || 1);
    const crosses = edge > 0 && edge < 1;
    const timing: KeyframeAnimationOptions = { duration: Math.max(190, (TURN_MS * Math.abs(end - deg)) / 180), easing: TURN_EASE, fill: "both" };
    const before = deg < 90;
    const parts: Animation[] = [];
    const run = (el: HTMLElement | null, frames: Keyframe[]) => {
      if (el) parts.push(el.animate(frames, timing));
    };
    // The face of the sheet is seen until it stands on edge, its back from there on.
    const side = (from: number, until: number, seenFirst: boolean): Keyframe[] =>
      crosses
        ? [
            { transform: rotate(from), opacity: seenFirst ? 1 : 0 },
            { transform: rotate(from + (until - from) * edge), opacity: seenFirst ? 1 : 0, offset: edge },
            { transform: rotate(from + (until - from) * edge), opacity: seenFirst ? 0 : 1, offset: edge },
            { transform: rotate(until), opacity: seenFirst ? 0 : 1 },
          ]
        : [{ transform: rotate(from) }, { transform: rotate(until) }];
    run(part("words", lo), side(-deg, -end, before));
    run(part("picture", hi), side(180 - deg, 180 - end, !before));
    for (const [kind, leaf] of SHADES) {
      const frames: Keyframe[] = [{ opacity: dark(kind, leaf, deg) }];
      if (crosses) frames.push({ opacity: dark(kind, leaf, 90), offset: Math.min(0.98, Math.max(0.02, edge)) });
      frames.push({ opacity: dark(kind, leaf, end) });
      run(shade(kind, leaf === "lo" ? lo : hi), frames);
    }
    const seen = (leaf: number, degrees: number) => (leaf === lo ? Math.max(0, 1 - degrees / 80) : Math.max(0, (degrees - 100) / 80));
    for (const leaf of [lo, hi]) {
      const frames: Keyframe[] = [{ opacity: seen(leaf, deg) }];
      if (crosses) frames.push({ opacity: 0, offset: Math.min(0.98, Math.max(0.02, edge)) });
      frames.push({ opacity: seen(leaf, end) });
      run(part("name", leaf), frames);
    }
    run(mark(), [{ transform: markAt(lo + ((hi - lo) * deg) / 180) }, { transform: markAt(to) }]);
    moving.current = { parts, to };
    const last = parts[0];
    const done = () => {
      if (moving.current?.parts !== parts) return;
      if (to === open) clear();
      else setAt(to);
    };
    if (last) last.onfinish = done;
    else done();
  };

  const go = (to: number) => {
    if (to < 0 || to >= leaves.length) return;
    // One still going over lands where it was going before the next is taken up.
    if (moving.current) {
      const landed = moving.current.to;
      clear();
      if (landed !== open) {
        setAt(to);
        return;
      }
    }
    if (to === open) return;
    onTouch?.();
    haptic("light");
    if (flat()) {
      change(to);
      return;
    }
    const lo = Math.min(to, open);
    const hi = Math.max(to, open);
    pose(lo, hi, to > open ? 0 : 180);
    settle(to);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    onTouch?.();
    if (e.button > 0 || leaves.length < 2 || moving.current) return;
    hand.current = { id: e.pointerId, x: e.clientX, y: e.clientY, lifted: 0, from: 0, last: e.clientX, when: e.timeStamp, speed: 0 };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const h = hand.current;
    if (!h || h.id !== e.pointerId) return;
    const dx = (e.clientX - h.x) * way();
    if (!h.lifted) {
      if (Math.abs(dx) < LIFT_PX || Math.abs(dx) < Math.abs(e.clientY - h.y) * 1.1) return;
      const to = open + (dx < 0 ? 1 : -1);
      dragged.current = true;
      if (to < 0 || to >= leaves.length || flat()) {
        hand.current = null;
        if (to >= 0 && to < leaves.length) change(to);
        return;
      }
      h.lifted = dx < 0 ? 1 : -1;
      h.from = e.clientX;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const wide = e.currentTarget.clientWidth / 2;
    // The sheet's outer edge keeps under the finger: across two pages it goes from flat to flat.
    const across = Math.min(2, Math.max(0, ((h.from - e.clientX) * way() * h.lifted) / wide));
    const over = (Math.acos(1 - across) * 180) / Math.PI;
    const ms = Math.max(1, e.timeStamp - h.when);
    h.speed = h.speed * 0.4 + (((h.last - e.clientX) * way() * h.lifted) / ms) * 0.6;
    h.last = e.clientX;
    h.when = e.timeStamp;
    if (h.lifted === 1) pose(open, open + 1, over);
    else pose(open - 1, open, 180 - over);
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const h = hand.current;
    if (!h || h.id !== e.pointerId) return;
    hand.current = null;
    if (!h.lifted || !turn.current) return;
    const over = h.lifted === 1 ? turn.current.deg : 180 - turn.current.deg;
    const goes = e.type !== "pointercancel" && (over > OVER_DEG ? h.speed > -FLICK : h.speed > FLICK);
    if (goes) haptic("light");
    settle(goes ? open + h.lifted : open);
  };
  // A page drawn across is not a tap on the book.
  const onClickCapture = (e: MouseEvent) => {
    if (!dragged.current) return;
    e.preventDefault();
    e.stopPropagation();
    dragged.current = false;
  };

  const now = leaves[open];
  return (
    <section ref={root} className={css.desk} data-open-book={now?.card.key} aria-labelledby="open-book">
      <div
        className={css.book}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={onClickCapture}
      >
        <div className={css.half} data-half="picture">
          {leaves.map((leaf, i) => (
            <div key={leaf.card.key} data-part="picture" data-leaf={i} data-open={i === open ? "" : undefined} className={css.page}>
              <BookPicture
                title={leaf.card.title}
                cover={leaf.card.cover}
                priority={i === first}
                eager
                sync
                carry={i === open}
                onArrive={i === first ? onArrive : undefined}
                className="absolute inset-0 aspect-auto h-full w-full"
              />
              <i aria-hidden data-shade="" data-mock-allow="palette" className={css.shade} />
            </div>
          ))}
        </div>
        <div className={css.half} data-half="words">
          {leaves.map((leaf, i) => (
            <div key={leaf.card.key} data-part="words" data-leaf={i} data-open={i === open ? "" : undefined} className={cn(css.page, css.words)}>
              <p className="ui-caption">{leaf.head}</p>
              <blockquote lang="en" dir="ltr" data-in={leaf.words ? "" : undefined} className={css.said}>
                {leaf.words?.split("\n").map((words, n) => <p key={n}>{words}</p>)}
              </blockquote>
              {leaf.place ? <p className={cn("ui-caption", css.place)}>{leaf.place}</p> : null}
              <i aria-hidden data-shade="" data-mock-allow="palette" className={css.shade} />
            </div>
          ))}
        </div>
        {/* The whole book opens it, as the button under it does: one door for a keyboard and a screen reader, the button. */}
        {now ? <Link href={now.href} prefetch={false} tabIndex={-1} aria-hidden draggable={false} className={css.door} /> : null}
      </div>

      <div className={css.names} data-waiting={now ? undefined : ""} aria-live="polite">
        {leaves.map((leaf, i) => (
          <div key={leaf.card.key} data-part="name" data-leaf={i} data-open={i === open ? "" : undefined} className={css.name}>
            <h2 id={i === open ? "open-book" : undefined} lang="en" dir="ltr" className="ui-heading text-balance rtl:text-right">
              {leaf.card.title}
            </h2>
            <p className="ui-line mt-1">
              {leaf.card.author ? <span lang="en" dir="ltr">{leaf.author}</span> : leaf.author}
              {leaf.facts ? ` · ${leaf.facts}` : ""}
            </p>
            {leaf.share !== undefined ? (
              <span aria-hidden className={css.track}>
                <i style={{ transform: `scaleX(${Math.max(0.02, leaf.share)})` }} />
              </span>
            ) : null}
          </div>
        ))}
      </div>

      {now ? (
        // Words alone in it, and the book beside it: the picture that travels into the book's page is found there (lib/ui/routeMotion.ts, pictureOf).
        <Link href={now.href} prefetch={false} className={cn("ui-full", css.read)}>
          {now.action}
        </Link>
      ) : (
        <span aria-hidden className={cn("ui-full invisible", css.read)} />
      )}

      {/* The books depend on the day and on the reader, which a page written ahead does not know: their place is kept until they come. */}
      {now ? null : (
        <div aria-hidden className={css.table}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} className="block aspect-[4/5] rounded-[7px] bg-fill" />
          ))}
        </div>
      )}
      {leaves.length > 1 ? (
        <ul className={css.table} aria-label={t("nav.reading")}>
          {leaves.map((leaf, i) => (
            <li key={leaf.card.key}>
              <button
                type="button"
                aria-label={leaf.card.title}
                aria-current={i === open ? "true" : undefined}
                onPointerDown={onTouch}
                onClick={() => go(i)}
                className="press-card block w-full"
              >
                <BookPicture title={leaf.card.title} cover={leaf.card.cover} eager carry={false} className="w-full rounded-[7px]" />
              </button>
            </li>
          ))}
          <li aria-hidden data-mark="" className={css.mark} style={{ "--at": open } as CSSProperties} />
        </ul>
      ) : null}
    </section>
  );
}
