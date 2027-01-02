"use client";

import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

import { cn } from "@/lib/cn";
import { fitSwitch } from "@/lib/ui/barSwitchFit";
import { onPhoneLetters, phoneLetters } from "@/lib/ui/phoneLetters";
import { tabForKey } from "@/lib/ui/sectionTabs";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The top bar's switch (1.8): one thing seen two ways, the ways side by side
 * in a small pill in the bar and the chosen one filled white with a soft
 * white glow. Drawn for the saint web's Web and Timeline (the owner's mix of
 * 2026-10-27, Homebase/boards/purify-master/variants/m01-saint-web) and first
 * worn by Now Playing's cover and words (round 8: "two separate views,
 * switched like the saint web").
 *
 * A tablist, as the page's SegmentedSwitch is: the arrows move in the reading
 * direction, Home and End go to the ends, and only the chosen part is in the
 * tab order (lib/ui/sectionTabs.ts, tabForKey). Each part's tab is
 * `${idBase}-tab-${id}` and controls `${idBase}-panel-${id}`. 36px tall as it
 * was drawn, every part with a 44px touch box.
 *
 * No word of it is ever cut. Each part is as wide as its own word: two equal
 * halves cut the longer one ("Wor..." beside "Cover", build 124). In a bar too
 * narrow for the words the pictures go first, and then the letters come down
 * (lib/ui/barSwitchFit.ts), before it is painted.
 */
export function BarSwitch<T extends string>({
  label,
  items,
  selected,
  onSelect,
  idBase,
  className,
}: {
  /** What the switch chooses between, for assistive technology. */
  label: string;
  items: readonly { id: T; label: string; icon?: ReactNode }[];
  selected: T;
  onSelect: (id: T) => void;
  idBase: string;
  className?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const words = items.map((item) => item.label).join("\n");

  useIsoLayoutEffect(() => {
    const list = listRef.current;
    const bar = list?.parentElement;
    if (!list || !bar) return;
    const measure = () => fitSwitch(list, phoneLetters);
    measure();
    // The bar grows and narrows with the screen; the switch's own width follows from this and is never asked.
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    watch?.observe(bar);
    const fonts = document.fonts as FontFaceSet | undefined;
    fonts?.addEventListener?.("loadingdone", measure);
    const off = onPhoneLetters(measure);
    return () => {
      watch?.disconnect();
      fonts?.removeEventListener?.("loadingdone", measure);
      off();
    };
  }, [words]);

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const current = items.findIndex((item) => item.id === selected);
    const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
    const next = tabForKey(e.key, Math.max(0, current), items.length, rtl);
    if (next === null) return;
    e.preventDefault();
    const id = items[next].id;
    onSelect(id);
    listRef.current?.querySelector<HTMLButtonElement>(`#${idBase}-tab-${id}`)?.focus();
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      className={cn("ui-choice data-[fit=words]:[&_svg]:hidden", className)}
    >
      {items.map((item) => {
        const on = item.id === selected;
        return (
          <button
            key={item.id}
            id={`${idBase}-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls={`${idBase}-panel-${item.id}`}
            tabIndex={on ? 0 : -1}
            onClick={() => onSelect(item.id)}
            onKeyDown={onKeyDown}
            className="min-w-0 flex-auto gap-1.5 px-2.5"
          >
            {item.icon}
            <span data-word className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
