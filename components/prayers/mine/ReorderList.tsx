"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Grip } from "@/components/ui/icons/Grip";
import { edgeSpeed } from "@/lib/discover/holdToMove";
import { textDir } from "@/lib/i18n/textDir";
import { slotOf, steps, wouldStand } from "@/lib/prayers/reorder";
import { clicksOn } from "@/lib/ui/clicksSetting";
import { prefersReducedMotion } from "@/lib/ui/motion";
import { handTicks } from "@/lib/ui/scrollTicks";

export type ReorderRow = { key: string; title: string; meta?: string; lang?: string };

type Hold = {
  pointer: number;
  from: number;
  to: number;
  rows: HTMLElement[];
  /** Where each row stands on the page as the hold begins, and how tall it is. */
  tops: number[];
  heights: number[];
  /** Where the finger took hold of the page, and where it is on the screen. */
  grabbed: number;
  y: number;
  moved: boolean;
  frame: number;
  ticks: { tick: () => void; end: () => void } | null;
};

/** How long a row takes to go down into its place (./my-rule.css, [data-lands]). */
const LANDS_MS = 180;

/**
 * The prayers of a reader's rule in their order, to be put in another (1.7; drawn anew in 2.1, N25, as rows of one group).
 *
 * A row is held by its handle: it follows the finger, the rows it passes step aside with a click of the phone each time, and
 * near the top or the foot of the screen the page comes along, so a long rule is turned round in one hold. Let go, it goes
 * down into its place. Nothing is laid out while it moves: the rows are measured once, as the hold begins, and only
 * transforms change. Where a row would stand is arithmetic, and tested (lib/prayers/reorder.ts).
 *
 * Without a drag: the handle moves its row with the arrow keys, and every row opens a sheet with Move up and Move down. With
 * motion reduced the row is under the finger, which is the reader's own hand, and nothing else travels.
 */
export function ReorderList({ rows, onMove, onOpen }: { rows: ReorderRow[]; onMove: (from: number, to: number) => void; onOpen: (index: number) => void }) {
  const { t } = useTranslate();
  const list = useRef<HTMLOListElement>(null);
  const hold = useRef<Hold | null>(null);
  /** A row on its way down, and what is left to do once it is there. */
  const landing = useRef<{ timer: number; land: () => void } | null>(null);

  const landNow = () => {
    const it = landing.current;
    if (!it) return;
    window.clearTimeout(it.timer);
    landing.current = null;
    it.land();
  };
  useEffect(
    () => () => {
      if (hold.current) window.cancelAnimationFrame(hold.current.frame);
      if (landing.current) window.clearTimeout(landing.current.timer);
    },
    [],
  );

  function put(h: Hold) {
    const by = wouldStand(h, h.y + window.scrollY - h.grabbed);
    h.rows[h.from].style.transform = `translateY(${by}px)`;
    const to = slotOf(h, by);
    if (to === h.to) return;
    h.to = to;
    h.ticks?.tick();
    steps(h).forEach((step, i) => {
      if (i !== h.from) h.rows[i].style.transform = step ? `translateY(${step}px)` : "";
    });
  }

  function begin(e: PointerEvent<HTMLButtonElement>, index: number) {
    if (hold.current || (e.pointerType === "mouse" && e.button !== 0) || !list.current) return;
    landNow();
    const items = [...list.current.children] as HTMLElement[];
    const boxes = items.map((row) => row.getBoundingClientRect());
    const h: Hold = {
      pointer: e.pointerId,
      from: index,
      to: index,
      rows: items,
      tops: boxes.map((b) => b.top + window.scrollY),
      heights: boxes.map((b) => b.height),
      grabbed: e.clientY + window.scrollY,
      y: e.clientY,
      moved: false,
      frame: 0,
      ticks: clicksOn() ? handTicks() : null,
    };
    hold.current = h;
    e.currentTarget.setPointerCapture(e.pointerId);
    items[index].dataset.held = "";
    e.preventDefault();
    // Near an edge of the screen the page comes along with the finger.
    const top = document.querySelector("[data-mobile-topbar]")?.getBoundingClientRect().bottom ?? 0;
    const foot = document.querySelector("[data-tab-bar]")?.getBoundingClientRect().top || window.innerHeight;
    const along = () => {
      if (hold.current !== h) return;
      const by = h.moved ? edgeSpeed(h.y, Math.max(0, top), Math.min(foot, window.innerHeight)) : 0;
      if (by) {
        window.scrollBy(0, by);
        put(h);
      }
      h.frame = window.requestAnimationFrame(along);
    };
    h.frame = window.requestAnimationFrame(along);
  }

  function move(e: PointerEvent<HTMLButtonElement>) {
    const h = hold.current;
    if (!h || e.pointerId !== h.pointer) return;
    h.y = e.clientY;
    if (Math.abs(h.y + window.scrollY - h.grabbed) > 4) h.moved = true;
    put(h);
  }

  function end(e: PointerEvent<HTMLButtonElement>, keep: boolean) {
    const h = hold.current;
    if (!h || e.pointerId !== h.pointer) return;
    hold.current = null;
    window.cancelAnimationFrame(h.frame);
    h.ticks?.end();
    const to = keep ? h.to : h.from;
    const held = h.rows[h.from];
    // The rows go back to where the page has them and the new order is written in the same frame, so nothing slides twice.
    const land = () => {
      for (const row of h.rows) {
        row.style.transition = "none";
        row.style.transform = "";
        delete row.dataset.held;
        delete row.dataset.lands;
      }
      window.requestAnimationFrame(() => h.rows.forEach((row) => (row.style.transition = "")));
      if (to !== h.from) onMove(h.from, to);
    };
    if (prefersReducedMotion() || !h.moved) {
      land();
      return;
    }
    held.dataset.lands = "";
    if (!keep) h.rows.forEach((row) => (row.style.transform = ""));
    held.style.transform = `translateY(${to > h.from ? h.tops[to] + h.heights[to] - h.heights[h.from] - h.tops[h.from] : h.tops[to] - h.tops[h.from]}px)`;
    landing.current = {
      land,
      timer: window.setTimeout(() => {
        landing.current = null;
        land();
      }, LANDS_MS),
    };
  }

  function keys(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const to = e.key === "ArrowUp" ? index - 1 : e.key === "ArrowDown" ? index + 1 : index;
    if (to === index || to < 0 || to >= rows.length) return;
    e.preventDefault();
    onMove(index, to);
  }

  return (
    <ol ref={list}>
      {rows.map((row, i) => (
        <li key={row.key} className="rule-step">
          <button type="button" data-step-open="" onClick={() => onOpen(i)} aria-haspopup="dialog" className="ui-row">
            <span aria-hidden className="rule-number">
              {i + 1}
            </span>
            <span className="ui-words">
              <span data-step-title="">
                <bdi lang={row.lang} dir={textDir(row.lang)}>
                  {row.title}
                </bdi>
              </span>
              {row.meta ? <small className="line-clamp-2">{row.meta}</small> : null}
            </span>
          </button>
          <button
            type="button"
            data-step-handle=""
            aria-label={t("prayers.mine.moveRow", { title: row.title })}
            onPointerDown={(e) => begin(e, i)}
            onPointerMove={move}
            onPointerUp={(e) => end(e, true)}
            onPointerCancel={(e) => end(e, false)}
            onKeyDown={(e) => keys(e, i)}
            className="rule-grip"
          >
            <Grip size={20} />
          </button>
        </li>
      ))}
    </ol>
  );
}
