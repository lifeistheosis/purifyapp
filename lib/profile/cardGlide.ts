"use client";

// The editor's card changes its form with the part that is open (components/community/profile/ProfileEditor.tsx): whole over
// what is chosen, low over what is written. Each piece of it goes from where it stood to where it stands, and what is under
// the card goes with it, in one movement: by place and size alone, so that each is drawn once however slow the phone.

import { prefersReducedMotion } from "@/lib/ui/motion";

/** The face and the name change their size as well; everything else its place alone. */
const SIZED = [".pf-disc", ".pf-name"];
const MOVED = [...SIZED, ".pf-band", ".pf-handle", ".pf-status", ".pe-under", ".pe-work"];
const MS = 280;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

type Place = { x: number; y: number; size: number };
export type Stood = Map<string, Place>;

/** Where each piece is now. `x` is the edge its words begin at. */
export function whereItStands(root: HTMLElement): Stood {
  const rtl = getComputedStyle(root).direction === "rtl";
  const stood: Stood = new Map();
  for (const name of MOVED) {
    const el = root.querySelector<HTMLElement>(name);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const size = name === ".pf-disc" ? r.width : parseFloat(getComputedStyle(el).fontSize);
    // The ground under the card is measured at its foot: that is the edge that goes.
    stood.set(name, { x: rtl ? r.right : r.left, y: name === ".pe-under" ? r.bottom : r.top, size });
  }
  return stood;
}

/** Brings each piece from where it stood. */
export function glideFrom(root: HTMLElement, stood: Stood): void {
  if (prefersReducedMotion() || !root.animate) return;
  const now = whereItStands(root);
  const transformOrigin = getComputedStyle(root).direction === "rtl" ? "100% 0" : "0 0";
  const card = root.querySelector<HTMLElement>(".pe-card");
  let last: Animation | null = null;
  for (const [name, to] of now) {
    const from = stood.get(name);
    if (!from) continue;
    const x = from.x - to.x;
    const y = from.y - to.y;
    const s = SIZED.includes(name) && to.size ? from.size / to.size : 1;
    if (Math.abs(x) < 1 && Math.abs(y) < 1 && Math.abs(s - 1) < 0.01) continue;
    last = root.querySelector<HTMLElement>(name)!.animate(
      [
        { transformOrigin, transform: `translate3d(${x}px, ${y}px, 0) scale(${s})` },
        { transformOrigin, transform: "none" },
      ],
      { duration: MS, easing: EASE },
    );
  }
  if (!last || !card) return;
  // What is on its way is seen whole: the card cuts what stands out of it only at rest.
  card.style.overflow = "visible";
  const rest = () => card.style.removeProperty("overflow");
  last.finished.then(rest, rest);
}
