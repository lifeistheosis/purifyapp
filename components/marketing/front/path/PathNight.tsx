"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { useReducedMotion } from "@/lib/ui/motion";
import { SHARED_PLACE, type Comes } from "./look";

/**
 * How far up from the window's foot a part has come before it shows (an observer's margin): words at once, a picture with
 * more of it in sight. What ends a piece that fills the window ("foot") shows as soon as it is in it: the round arrow brings
 * the first piece so, and the line would else be missing there. Over the window the line runs on without an end, so that what
 * the visitor leaps past is seen too, and stands there when they turn back.
 */
const AT_ONCE = "100000px 0px -8% 0px";
const LATER: Partial<Record<Comes, string>> = { icon: "100000px 0px -14% 0px", dark: "100000px 0px -20% 0px", foot: "100000px 0px 0px 0px" };
/** Parts that come in the same moment follow one another by this much, and all of them within so much. */
const APART_MS = 80;
const ALL_WITHIN_MS = 480;
/** A picture still on its way is waited for, this long at most. */
const PICTURE_MS = 1200;
/** How long a part takes to come, with room to spare: then nothing of it is left on the page. */
const COMES_MS = 2600;
/** The first sign of a hand. Nothing is put by before it: a search engine gives none, and reads the page as it lies. */
const HAND = ["pointermove", "pointerdown", "wheel", "keydown", "scroll"] as const;

const rest = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** The pictures seen in a part, or the part itself where it is one. */
const picturesOf = (part: HTMLElement) =>
  (part instanceof HTMLImageElement ? [part] : Array.from(part.querySelectorAll("img"))).filter((img) => getComputedStyle(img).visibility !== "hidden");

/** On a computer the words of every piece share one place, or soon will, and are changed there (PathStage.tsx). */
const staged = (part: Element) => !!part.closest("[data-path-words]") && window.matchMedia(SHARED_PLACE).matches;

/**
 * The night under the opening, whose parts come in as the visitor reaches them (his word of 2026-12-26: "i want clean
 * reveal animations for each part"). This only says when. How each comes is the stylesheet's (path.css, "What comes").
 *
 * Nothing is hidden but by this script, once a hand moves, and only what stands under the window: whoever has no scripts,
 * asks for less motion, comes back half way down, or reads the page as a search engine does, has all of it at once. A part
 * comes once, and is then as if it had always been there. One that a keyboard reaches is there before its ring is.
 */
export function PathNight({ className, children }: { className: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const less = useReducedMotion();

  useEffect(() => {
    const night = box.current;
    if (!night || less) return;
    let here = true;
    let parts: HTMLElement[] = [];
    const ends = new Set<number>();
    const waits = (part: HTMLElement) => part.hasAttribute("data-wait");

    const come = (part: HTMLElement, after: number) => {
      if (!here || !waits(part)) return;
      part.style.setProperty("--after", `${Math.round(after)}ms`);
      part.setAttribute("data-coming", "");
      part.removeAttribute("data-wait");
      const end = window.setTimeout(() => {
        ends.delete(end);
        part.removeAttribute("data-coming");
      }, after + COMES_MS);
      ends.add(end);
    };

    const seen: IntersectionObserverCallback = (entries, watcher) => {
      const now: IntersectionObserverEntry[] = [];
      for (const entry of entries) {
        const part = entry.target as HTMLElement;
        const { top, bottom, left, right } = entry.boundingClientRect;
        if (waits(part)) {
          if (!entry.isIntersecting) continue;
          if (bottom > 0) now.push(entry);
          else part.removeAttribute("data-wait");
        } else if (!entry.isIntersecting && top >= window.innerHeight && left < window.innerWidth && right > 0) {
          // The first look: what stands under the window is put by. What is seen already stays, and so does what a row
          // holds past the window's side, for the hand that swipes to it.
          part.setAttribute("data-wait", "");
          continue;
        }
        watcher.unobserve(part);
      }
      const back = getComputedStyle(night).direction === "rtl" ? -1 : 1;
      now.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || back * (a.boundingClientRect.left - b.boundingClientRect.left));
      const apart = Math.min(APART_MS, ALL_WITHIN_MS / now.length);
      now.forEach((entry, i) => {
        const part = entry.target as HTMLElement;
        const pictures = picturesOf(part);
        if (!pictures.length) return come(part, i * apart);
        // A picture comes in whole: not before it can be drawn.
        const asked = performance.now();
        void Promise.race([Promise.all(pictures.map((img) => img.decode().catch(() => {}))), rest(PICTURE_MS)]).then(() =>
          come(part, Math.max(0, i * apart - (performance.now() - asked))),
        );
      });
    };

    const lines = new Map<string, IntersectionObserver>();
    const rests = () => HAND.forEach((sign) => window.removeEventListener(sign, begin));
    const begin = () => {
      rests();
      parts = Array.from(night.querySelectorAll<HTMLElement>("[data-comes]")).filter((part) => !staged(part));
      for (const part of parts) {
        const line = LATER[part.dataset.comes as Comes] ?? AT_ONCE;
        let watcher = lines.get(line);
        if (!watcher) lines.set(line, (watcher = new IntersectionObserver(seen, { rootMargin: line })));
        watcher.observe(part);
      }
    };
    HAND.forEach((sign) => window.addEventListener(sign, begin, { passive: true }));

    // What a keyboard reaches stands there at once: a ring round something still coming in would come in with it.
    const reached = ({ target }: FocusEvent) => {
      if (!(target instanceof Element)) return;
      const part = target.closest<HTMLElement>("[data-wait], [data-coming]");
      if (!part) return;
      if (!target.matches(":focus-visible")) return come(part, 0);
      part.removeAttribute("data-wait");
      part.removeAttribute("data-coming");
    };
    night.addEventListener("focusin", reached);

    return () => {
      here = false;
      rests();
      night.removeEventListener("focusin", reached);
      for (const watcher of lines.values()) watcher.disconnect();
      for (const end of ends) window.clearTimeout(end);
      for (const part of parts) {
        part.removeAttribute("data-wait");
        part.removeAttribute("data-coming");
      }
    };
  }, [less]);

  return (
    <div ref={box} data-sans-headings="" className={className}>
      {children}
    </div>
  );
}
