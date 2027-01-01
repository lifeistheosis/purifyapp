"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { DOOR, DOOR_COLS, DOOR_OFF, DOOR_ON } from "@/components/ui/doors";
import { cn } from "@/lib/cn";
import { doorRoom } from "@/lib/profile/doorRoom";
import type { ProfileDoor } from "@/lib/profile/doors";
import { tabForKey } from "@/lib/ui/sectionTabs";

/**
 * A profile's doors (r3-28 A, "fade and doors"), drawn as a saint's page
 * draws its own (components/saints/SaintDoors.tsx, the same squares): About,
 * Badges, Posts, and Campaigns when prayer campaigns ship (lib/profile/
 * doors.ts). The open one is filled. A tablist: the arrows move between the
 * doors in the reading direction, Home and End go to the ends, and only the
 * open door is in the tab order.
 *
 * Every panel sits in the same grid cell and the closed ones keep their room,
 * so the card is as tall as its tallest door whichever is open: a panel that
 * unmounted on a switch changed the card's height, and the card, pinned to
 * the foot of a phone and centred on a computer, jumped with it (the owner,
 * 2026-10-02). With one door there is no row, only its panel.
 *
 * But the room they keep is never more than fills what the card shows (2.1;
 * his word, 2026-12-11: "you are allowed to scroll down and theres nothing
 * bug"). A reader with many posts made About as tall as their posts, and the
 * card, already at its full height, scrolled on into nothing. The closed
 * panels are now held to the space left between the doors and the foot of
 * what the card can show (`room`, measured against the box that scrolls, as
 * tall as the card may make it: lib/profile/doorRoom.ts): a card at its full
 * height keeps it, so nothing moves, and the short door scrolls no further
 * than its own words.
 *
 * With motion on, a door hands its panel over as the house's pieces do (the
 * mini player's card and pill, app/globals.css): the old panel fades, the new
 * one follows it in the same cell, so nothing moves and nothing cuts (build 95
 * note 13, "make the profile system even smoother": the panels used to swap
 * in one frame). With motion off they change at once.
 */

/** The nearest box that scrolls the doors: the profile card's body, or the page itself. */
function scrollingBox(from: HTMLElement): HTMLElement {
  for (let el = from.parentElement; el; el = el.parentElement) {
    const y = getComputedStyle(el).overflowY;
    if (y === "auto" || y === "scroll") return el;
  }
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}

const LABEL: Record<ProfileDoor, string> = {
  about: "profile.tabAbout",
  badges: "profile.tabBadges",
  posts: "profile.tabPosts",
  campaigns: "profile.tabCampaigns",
};

export function ProfileDoors({
  doors,
  panels,
  label,
  initial,
}: {
  /** The doors the profile has, in order (lib/profile/doors.ts, profileDoors). */
  doors: readonly ProfileDoor[];
  panels: Partial<Record<ProfileDoor, ReactNode>>;
  /** What the doors open onto, for assistive technology. */
  label: string;
  /** The door open first: About, or the first the profile has. */
  initial?: ProfileDoor;
}) {
  const { t } = useTranslate();
  const [picked, setPicked] = useState<ProfileDoor | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  // The most room a closed panel keeps: what is left of the card's view under
  // the doors. Unmeasured (null), as on the server, they keep all of theirs.
  const [room, setRoom] = useState<number | null>(null);
  const shown = doors.filter((d) => panels[d] !== undefined);
  const open = picked && shown.includes(picked) ? picked : initial && shown.includes(initial) ? initial : shown[0];
  const many = shown.length >= 2;

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!many || !grid || typeof ResizeObserver === "undefined") return;
    const box = scrollingBox(grid);
    const page = box === document.scrollingElement || box === document.documentElement;
    const card = page ? null : box.closest<HTMLElement>("[data-profile-card]");
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const view = page ? window.innerHeight : box.clientHeight;
        // The most the card may stand (its max-height, in px once computed), not what it stands at while it eases up.
        const most = card ? parseFloat(getComputedStyle(card).maxHeight) : NaN;
        // Where the panels begin in the box's own content, whatever it is scrolled to,
        // and what stands under them there (the card's padding, the page's foot).
        const top = grid.getBoundingClientRect().top - (page ? 0 : box.getBoundingClientRect().top) + box.scrollTop;
        const below = box.scrollHeight - top - grid.offsetHeight;
        const next = doorRoom({ view, card: card?.offsetHeight ?? null, limit: Number.isFinite(most) ? most : null, top, below });
        // A pixel either way is the measure's own rounding, never a reason to lay out again.
        setRoom((was) => (was !== null && Math.abs(was - next) <= 1 ? was : next));
      });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(grid);
    if (!page) watch.observe(box);
    for (const part of Array.from(box.children)) watch.observe(part);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [many, open]);

  if (!open) return null;
  if (shown.length < 2) return <div className="mt-6">{panels[open]}</div>;

  // On each door, not on the row: the row itself never takes focus.
  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
    const next = tabForKey(e.key, Math.max(0, shown.indexOf(open)), shown.length, rtl);
    if (next === null) return;
    e.preventDefault();
    const door = shown[next];
    setPicked(door);
    rowRef.current?.querySelector<HTMLButtonElement>(`#profile-tab-${door}`)?.focus();
  }

  return (
    <div className="mt-5">
      <div ref={rowRef} role="tablist" aria-label={label} data-profile-doors className={cn("mx-auto max-w-[420px]", DOOR_COLS[shown.length])}>
        {shown.map((door) => (
          <button
            key={door}
            type="button"
            role="tab"
            id={`profile-tab-${door}`}
            aria-selected={door === open}
            aria-controls={`profile-panel-${door}`}
            tabIndex={door === open ? 0 : -1}
            onClick={() => setPicked(door)}
            onKeyDown={onKeyDown}
            className={cn(DOOR, door === open ? DOOR_ON : DOOR_OFF)}
          >
            <span className="line-clamp-2 max-w-full text-center leading-[1.15] [overflow-wrap:anywhere]">{t(LABEL[door])}</span>
          </button>
        ))}
      </div>
      <div ref={gridRef} className="mt-4 grid">
        {shown.map((door) => (
          <div
            key={door}
            role="tabpanel"
            id={`profile-panel-${door}`}
            aria-labelledby={`profile-tab-${door}`}
            aria-hidden={door !== open}
            inert={door !== open}
            className={cn(
              "col-start-1 row-start-1 min-w-0",
              door === open
                ? "visible opacity-100 motion-safe:[transition:opacity_var(--duration-fast)_var(--ease-house)_120ms,visibility_0s]"
                : "invisible overflow-hidden opacity-0 motion-safe:[transition:opacity_var(--duration-fast)_var(--ease-house),visibility_0s_linear_var(--duration-fast)]",
            )}
            style={door !== open && room !== null ? { maxHeight: room } : undefined}
          >
            {panels[door]}
          </div>
        ))}
      </div>
    </div>
  );
}
