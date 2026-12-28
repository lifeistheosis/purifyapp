"use client";

import { createContext, useContext, useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";

import { cn } from "@/lib/cn";
import { scrollBehavior, useReducedMotion } from "@/lib/ui/motion";
import { SHARED_PLACE } from "./look";

const Stage = createContext(0);

/**
 * The page's pieces on a computer: their words stand still at the left, all in one place, and the things go by at the
 * right with the visitor's own hand. The words shown are those of the thing at the middle of the window (path.css,
 * .path-words). Nothing snaps and nothing takes the scroll. On a phone each piece simply follows the one before.
 *
 * Each piece keeps its own words beside it until this script knows which of them to show. So whoever's script fails, or is
 * long on its way, or never runs, has all of them.
 */
export function PathStage({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  /** Whether the words share their place yet: not until this script is here; then at once, "still"; then as they change. */
  const [shares, setShares] = useState<"still" | "moves">();
  /** Whether the place the words share has come into the window. Until then the first of them stand by, as the next do. */
  const [here, setHere] = useState(true);
  const less = useReducedMotion();

  useEffect(() => {
    const things = Array.from(box.current?.querySelectorAll("[data-path-thing]") ?? []);
    const middle = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setOn(things.indexOf(entry.target));
        // Its first word says where the visitor is, and only now can the words be left to it.
        setShares((now) => now ?? "still");
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const thing of things) middle.observe(thing);
    return () => middle.disconnect();
  }, []);

  // The words of the other pieces are gone at once, not seen to go: they stood in one place with none of them.
  useEffect(() => {
    if (shares !== "still") return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setShares("moves"));
    });
    return () => cancelAnimationFrame(frame);
  }, [shares]);

  useEffect(() => {
    const place = box.current?.querySelector("[data-path-words]");
    if (!shares || !place || !window.matchMedia(SHARED_PLACE).matches) return;
    const comes = new IntersectionObserver(
      ([entry]) => {
        const under = !entry.isIntersecting && entry.boundingClientRect.top >= window.innerHeight;
        setHere(!under);
        if (!under) comes.disconnect();
      },
      { rootMargin: "0px 0px -24% 0px" },
    );
    comes.observe(place);
    return () => comes.disconnect();
  }, [shares]);

  // A piece reached by the keyboard while another's words are shown: its thing is brought to the window, and its words
  // with it.
  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    const words = e.target.closest<HTMLElement>("[data-path-words]");
    if (!words || words.dataset.at === "on" || !box.current?.dataset.shares || !window.matchMedia(SHARED_PLACE).matches) return;
    words.parentElement?.querySelector("[data-path-thing]")?.scrollIntoView({ block: "start", behavior: scrollBehavior() });
  };

  return (
    <div ref={box} data-shares={shares} onFocus={onFocus} className="path-grid">
      <Stage value={here || less ? on : on - 1}>{children}</Stage>
    </div>
  );
}

/** A piece's words, in the place all of them share on a computer. */
export function PathWords({ index, children }: { index: number; children: ReactNode }) {
  const on = useContext(Stage);
  return (
    <div data-path-words="" data-at={index === on ? "on" : index < on ? "gone" : "next"} className="path-words">
      {children}
    </div>
  );
}

/** A piece's thing. `wide` lets it run to the window's edge on a computer. */
export function PathThing({ wide = false, className, children }: { wide?: boolean; className?: string; children: ReactNode }) {
  return (
    <div data-path-thing="" className={cn("path-thing", wide && "path-thing-wide", className)}>
      {children}
    </div>
  );
}
