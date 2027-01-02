"use client";

// The great arch of the users' Vault (N86; lib/usersVault/arch.ts): a roof built of the reader's own days, one stone for each,
// and in its opening one thing of theirs. The whole arch stands there faintly from the first day. The stones laid since the
// reader was last here go in before their eyes: the first time all of them, rising from the ground; after that the new ones
// alone. What moves is a layer, never a stone, so an older phone has nothing to draw while it moves.

import { useEffect, useMemo, useRef, type ReactNode } from "react";

import { cn } from "@/lib/cn";
import { ARCH, archPaths, OPENING, openingPath, stonesLaid, wholeArch } from "@/lib/usersVault/arch";
import { useReducedMotion } from "@/lib/ui/motion";
import { untilSettled } from "@/lib/ui/routeMotion";

const BOX = `0 0 ${ARCH.w} ${ARCH.h}`;
/** How much of the ink a stone has, by how light it is. */
const TONES = [0.5, 0.68, 0.88] as const;
/** The arch's own shape, for what holds its place. */
export const ARCH_SHAPE = `${ARCH.w} / ${ARCH.h}`;

/** The first time the whole of it rises; a new stone is laid in a third of a second. */
const RISE_MS = 1100;
const LAY_MS = 420;
const EASE = "cubic-bezier(0.22, 0.61, 0.36, 1)";

const share = (part: number, of: number): string => `${Math.round((part / of) * 1e5) / 1e3}%`;
const ROOM = { left: share(OPENING.x, ARCH.w), top: share(OPENING.y, ARCH.h), width: share(OPENING.w, ARCH.w), height: share(OPENING.h, ARCH.h) };

function Stones({ tones, newest }: { tones: readonly string[]; newest?: string | null }) {
  return (
    <svg viewBox={BOX} aria-hidden className="absolute inset-0 size-full">
      {tones.map((d, i) => (d ? <path key={i} d={d} fill="var(--ink)" fillOpacity={TONES[i]} /> : null))}
      {newest ? <path d={newest} fill="var(--accent)" /> : null}
    </svg>
  );
}

export function Arch({
  days,
  seen,
  onLaid,
  on = "page",
  carry,
  carryInto,
  className,
  children,
}: {
  /** The days of this reader. */
  days: number;
  /** How many of their stones were there when they were last here. */
  seen: number;
  /** The new ones are in. */
  onLaid?: () => void;
  /** What it stands on: its opening is lighter than a page, and in a card it is a way through. */
  on?: "page" | "card";
  carry?: string;
  carryInto?: string;
  className?: string;
  /** What stands in the opening. */
  children?: ReactNode;
}) {
  const still = useReducedMotion();
  const from = still ? days : seen;
  const { laid, fresh, newest } = useMemo(() => archPaths(days, from), [days, from]);
  const goesIn = from < stonesLaid(days);
  const layer = useRef<HTMLSpanElement>(null);
  const told = useRef(onLaid);
  useEffect(() => {
    told.current = onLaid;
  }, [onLaid]);

  useEffect(() => {
    if (!goesIn) {
      told.current?.();
      return;
    }
    const wait = setTimeout(() => {
      const window_ = layer.current, stones = window_?.firstElementChild;
      if (!window_ || !stones) return;
      window_.style.removeProperty("visibility");
      if (from === 0) {
        // A window slides up over stones that stand still: two layers, moved against each other.
        const how = { duration: RISE_MS, easing: EASE, fill: "backwards" } as const;
        window_.animate([{ transform: "translateY(100%)" }, { transform: "none" }], how);
        stones.animate([{ transform: "translateY(-100%)" }, { transform: "none" }], how);
      } else {
        stones.animate([{ transform: "translateY(-3%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: LAY_MS, easing: EASE, fill: "backwards" });
      }
      told.current?.();
    }, untilSettled() + 160);
    return () => clearTimeout(wait);
  }, [goesIn, from, days]);

  return (
    <span data-vault-arch={stonesLaid(days)} data-carry={carry} data-carry-into={carryInto} className={cn("relative block", className)} style={{ aspectRatio: ARCH_SHAPE }}>
      <svg viewBox={BOX} aria-hidden className="absolute inset-0 size-full">
        <path d={openingPath()} fill={on === "card" ? "var(--page)" : "var(--card)"} />
        <path d={wholeArch()} fill="var(--fill)" />
      </svg>
      <Stones tones={laid} newest={goesIn ? null : newest} />
      {goesIn ? (
        <span ref={layer} className="absolute inset-0 block overflow-hidden" style={{ visibility: "hidden" }}>
          <span className="absolute inset-0 block">
            <Stones tones={fresh} newest={newest} />
          </span>
        </span>
      ) : null}
      <span data-vault-room="" className="absolute grid place-items-center" style={ROOM}>
        {children}
      </span>
    </span>
  );
}
