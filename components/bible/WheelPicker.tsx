"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { useReducedMotion } from "@/lib/ui/motion";
import { stepOf, stepTo, wheelPixels } from "@/lib/ui/wheelSteps";

/**
 * Turn the wheel over the reader's chapter, book or translation to step through
 * them (2.0). His word, 2026-11-29: "allow a scroller effect (similar to the
 * century scroller corner hiding animation on mobile but lets make it vertical
 * scroller effect on desktop when the user scrolls on the books or translation
 * or chapter # (so yes when they scroll while hovers on "chapter #"".
 *
 * On a computer only, where a fine pointer hovers. The pointer rests on the
 * control, the wheel turns, and a short column of the choices rolls under it,
 * the one chosen in the middle and the others fading towards its top and
 * bottom, as the saints' century timeline fades at its ends on a phone. When
 * the wheel rests, the one in the middle opens; Escape lets it go unchosen.
 *
 * It never takes the page's own scroll: a wheel turned while the page is still
 * moving, or the moment the pointer arrives, passes over the control to the
 * page. The column is a mouse convenience, hidden from assistive technology;
 * every choice keeps its own way in (the pill's list, the chapters beside the
 * text, the arrow keys).
 */
export type WheelChoice = { id: string; label: string };

/** How long the pointer rests on the control before the wheel is its own, in ms. */
const SETTLE_MS = 120;
/** How long after the page last scrolled the wheel still belongs to it, in ms. */
const PAGE_SCROLL_MS = 250;
/** How long the wheel rests before the choice opens, in ms. */
const REST_MS = 520;
/** One row of the column, in px; five show. */
const ROW = 34;
const ROWS = 5;

export function WheelPicker({
  choices,
  current,
  onPick,
  children,
  className,
}: {
  choices: readonly WheelChoice[];
  /** The id of the choice the reader is on. */
  current: string;
  onPick: (id: string) => void;
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLSpanElement>(null);
  // The choice in the middle of the column while it shows, else null.
  const [at, setAt] = useState<number | null>(null);
  const [leaving, setLeaving] = useState(false);

  // Read inside the wheel handler, which is added once; kept up to date after each render.
  const live = useRef({ choices, current, onPick, at: null as number | null, reduced });
  useLayoutEffect(() => {
    live.current = { choices, current, onPick, at, reduced };
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let enteredAt = Number.POSITIVE_INFINITY;
    let pageScrolledAt = 0;
    let carried = 0;
    // Where the column is going while it is open: the draw that shows where it stands writes `at` back into `live`, so the destination is kept here.
    let target: number | null = null;
    let rest: ReturnType<typeof setTimeout> | undefined;
    let fade: ReturnType<typeof setTimeout> | undefined;

    const close = (pick: boolean) => {
      clearTimeout(rest);
      const { choices: list, current: now, onPick: open } = live.current;
      const index = target ?? live.current.at;
      target = null;
      carried = 0;
      if (index === null) return;
      if (pick && list[index] && list[index].id !== now) open(list[index].id);
      setLeaving(true);
      clearTimeout(fade);
      fade = setTimeout(() => {
        setAt(null);
        setLeaving(false);
      }, 160);
    };

    const onEnter = () => {
      enteredAt = performance.now();
    };
    const onLeave = () => {
      enteredAt = Number.POSITIVE_INFINITY;
    };
    const onPageScroll = () => {
      if (live.current.at === null) pageScrolledAt = performance.now();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && live.current.at !== null) close(false);
    };
    const onWheel = (e: WheelEvent) => {
      if (!fine.matches || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = performance.now();
      // A control that came to rest under a still pointer (the next chapter, opened by the wheel) is rested on.
      if (enteredAt === Number.POSITIVE_INFINITY && root.matches(":hover")) enteredAt = 0;
      const engaged = live.current.at !== null;
      if (!engaged && (now - enteredAt < SETTLE_MS || now - pageScrolledAt < PAGE_SCROLL_MS)) return;
      const { choices: list, current: id } = live.current;
      if (list.length < 2) return;
      e.preventDefault();
      const from = target ?? live.current.at ?? Math.max(0, list.findIndex((c) => c.id === id));
      const { step, carried: left } = stepOf(carried, wheelPixels(e.deltaY, e.deltaMode, window.innerHeight));
      carried = left;
      const to = stepTo(from, step, list.length);
      target = to;
      live.current.at = to;
      clearTimeout(fade);
      setLeaving(false);
      if (!engaged && to !== from && !live.current.reduced) {
        // The column opens on the choice the reader is on and rolls to the next, so the first
        // notch is seen to move (his note of 2026-11-29: "doing the first scroll should show it
        // visually going from acts to the next book, not just starting on the next book").
        // Two frames: the first paints it where it stands, the second sets it rolling.
        setAt(from);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (target !== null) setAt(target);
          }),
        );
      } else setAt(to);
      clearTimeout(rest);
      rest = setTimeout(() => close(true), REST_MS);
    };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onPageScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(rest);
      clearTimeout(fade);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onPageScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const showing = at !== null;
  return (
    <span ref={rootRef} data-wheel-picker="" className={"relative inline-block " + (className ?? "")}>
      {children}
      {showing ? (
        <span
          aria-hidden
          data-wheel-column=""
          className={
            "pointer-events-none absolute left-1/2 top-1/2 z-50 block w-max min-w-[8.5rem] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border border-paper/15 bg-night px-2 shadow-overlay transition-opacity duration-150 " +
            (leaving ? "opacity-0" : "opacity-100")
          }
          style={{ height: ROW * ROWS }}
        >
          {/* The window the column rolls behind: it holds still, and fades towards its top and bottom. */}
          <span
            className="absolute inset-0 block"
            style={{
              maskImage: "linear-gradient(to bottom, transparent 0, #000 34%, #000 66%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 34%, #000 66%, transparent 100%)",
            }}
          >
            {/* The one chosen, on a quiet band across the middle. */}
            <span className="absolute inset-x-1.5 rounded-md bg-paper/[0.07]" style={{ top: ROW * 2, height: ROW }} />
            {/* The choices, rolled so the chosen one stands in the middle. */}
            <span
              className="absolute inset-x-0 top-0 block"
              style={{
                transform: `translateY(${(2 - at) * ROW}px)`,
                transition: reduced ? "none" : "transform 180ms var(--ease-house, cubic-bezier(0.22, 1, 0.36, 1))",
              }}
            >
              {choices.map((c, i) => (
                <span
                  key={c.id}
                  className={
                    "flex items-center justify-center whitespace-nowrap px-3 font-sans text-ui " +
                    (i === at ? "font-semibold text-paper" : "text-paper/60")
                  }
                  style={{ height: ROW }}
                >
                  {c.label}
                </span>
              ))}
            </span>
          </span>
        </span>
      ) : null}
    </span>
  );
}
