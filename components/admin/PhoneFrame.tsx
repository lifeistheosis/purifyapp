"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { Close } from "@/components/ui/icons/Close";
import { Search } from "@/components/ui/icons/Search";

import { ActivityFeed } from "./ActivityFeed";
import { AdminStreamerToggle } from "./AdminStreamerToggle";
import { bare, ink, ink2, ink3 } from "./parts";
import { TabSearch, type SearchableTab } from "./TabSearch";

const onScroll = (f: () => void) => {
  window.addEventListener("scroll", f, { passive: true });
  return () => window.removeEventListener("scroll", f);
};
/** Something of the page has slid under the bar. */
const useUnder = () => useSyncExternalStore(onScroll, () => window.scrollY > 4, () => false);

/**
 * The admin's bar on a phone (docs/plans/v2.1/traffic-phone/README.md). It is the app's own (components/mobile/
 * MobileHeader.tsx): the page's name in the same letter, search and the bell at the same size in the same last two
 * places, the same height. The eye, which only the admin has, stands where the app keeps Plus. Like the app's bar over
 * a picture it is clear at rest, and takes its ground once the page slides under it.
 */
export function PhoneBar({ title, tabs, onSelect }: { title: string; tabs: SearchableTab[]; onSelect: (id: string) => void }) {
  const [searching, setSearching] = useState(false);
  const under = useUnder();
  const solid = under || searching;
  return (
    <div
      className="adm-topbar sticky top-0 z-40 border-b transition-colors duration-150 motion-reduce:transition-none lg:hidden"
      style={{ background: solid ? "var(--adm-bg)" : "transparent", borderColor: solid ? "var(--adm-line)" : "transparent" }}
    >
      {/* The row lines up with the page below it. The end is short by the bell's own margin, as in the app. */}
      <div className="flex h-15 items-center gap-2 pe-[5px] ps-4 md:pe-[18px] md:ps-7">
        {searching ? (
          <div className="flex min-w-0 flex-1 items-center gap-1">
            <TabSearch
              tabs={tabs}
              bar
              onClose={() => setSearching(false)}
              onSelect={(id) => {
                setSearching(false);
                onSelect(id);
              }}
            />
            <BarButton label="Close the search" onClick={() => setSearching(false)}>
              <Close size={20} />
            </BarButton>
          </div>
        ) : (
          <>
            {/* The admin's own rule for a heading beats a class, so the app bar's weight and spacing are set here. */}
            <h1 className="min-w-0 flex-1 truncate text-[19px] leading-tight" style={{ ...ink, fontWeight: 600, letterSpacing: "-0.01em" }}>
              {title}
            </h1>
            <span className="[&_svg]:size-[24px]">
              <AdminStreamerToggle compact />
            </span>
            <BarButton label="Search the admin" onClick={() => setSearching(true)}>
              <Search size={24} />
            </BarButton>
            <ActivityFeed strip={false} bar />
          </>
        )}
      </div>
    </div>
  );
}

function BarButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="adm-control grid size-11 shrink-0 place-items-center rounded-[var(--adm-radius-sm)]" style={{ ...bare, ...ink2 }}>
      {children}
    </button>
  );
}

/**
 * A page's views: words in a row, the open one in the ink with a short line under it. A page with more names than the
 * screen holds slides, and fades at its end while there is more of it.
 */
export function PhoneViews({ label, options, value, onChange }: { label: string; options: readonly (readonly [string, string])[]; value: string; onChange: (id: string) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const read = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    el.addEventListener("scroll", read, { passive: true });
    const size = new ResizeObserver(read);
    size.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      size.disconnect();
    };
  }, [options.length]);
  // The open one is on the screen, however it was opened.
  useEffect(() => {
    const at = row.current?.querySelector<HTMLElement>("[aria-current]");
    if (row.current && at) row.current.scrollLeft = at.offsetLeft - (row.current.clientWidth - at.offsetWidth) / 2;
  }, [value]);
  return (
    <div className="border-b lg:hidden" data-phone-views style={{ borderColor: "var(--adm-line)" }}>
      <div ref={row} role="group" aria-label={label} className="relative flex gap-1.5 overflow-x-auto px-2 md:px-5" style={{ scrollbarWidth: "none", maskImage: more ? "linear-gradient(90deg, black 86%, transparent)" : undefined }}>
        {options.map(([id, name]) => {
          const on = id === value;
          return (
            <button
              key={id}
              type="button"
              aria-current={on ? "page" : undefined}
              onClick={() => onChange(id)}
              className="adm-control relative min-h-11 min-w-11 shrink-0 px-2 font-sans text-[14px]"
              style={{ ...bare, ...(on ? { ...ink, fontWeight: 600 } : ink3) }}
            >
              {name}
              {on ? <span aria-hidden className="absolute inset-x-2 bottom-0 h-0.5 rounded-full" style={{ background: "var(--adm-ink)" }} /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
