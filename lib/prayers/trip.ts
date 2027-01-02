// The day's three prayers as a triptych (2.1, N25): which icon stands where, and how the three turn. Pure.
//
// Three icons, whole, in the order of the day: the lit one in the middle, the prayer before it at its left and the one
// after it at its right, so the evening stands before the morning, as the Church's own day begins. Each keeps its panel's
// shape, and all three have one area, so none is larger than another for being narrow.

import { HOUR_RULES, type HourRuleId } from "@/lib/prayers/ruleForHour";
import { serviceArt } from "@/lib/prayers/serviceArt";

export type TripPanel = { id: HourRuleId; src: string; /** The icon's own pixels. */ width: number; height: number };

const FILE: Readonly<Record<HourRuleId, [width: number, height: number]>> = {
  morning: [542, 800],
  midday: [599, 790],
  evening: [749, 1463],
};

/** The three panels, morning first. Their icons are the prayers' own (./serviceArt.ts). */
export const TRIP: readonly TripPanel[] = HOUR_RULES.map((id) => ({ id, src: serviceArt(id).src, width: FILE[id][0], height: FILE[id][1] }));

/** What a panel measures in the middle, in the stage's own unit (--u, components/prayers/home/prayers-home.css). */
const AREA = 58_000;
export function panelSize({ width, height }: Pick<TripPanel, "width" | "height">): { w: number; h: number } {
  const ratio = width / height;
  return { w: Math.round(Math.sqrt(AREA * ratio)), h: Math.round(Math.sqrt(AREA / ratio)) };
}

/** How far a wing's middle stands from the stage's, and how much of its size a wing has. */
export const REACH = 153;
export const WING = 0.4;

/**
 * Where a panel stands while `lit` is in the middle and a finger has drawn the ring `drawn` panels onward (one whole
 * panel is 1): 0 is the middle, -1 the wing before it, 1 the wing after it.
 */
export function placeOf(panel: number, lit: number, drawn = 0): number {
  const n = TRIP.length;
  const p = (((panel - lit - drawn + n / 2) % n) + n) % n;
  return p - n / 2;
}

/** A place as the stage draws it: how far across, and how large. Past a wing the panel goes round behind the other two. */
export function standsAt(place: number): { across: number; scale: number } {
  const away = Math.abs(place);
  const side = place < 0 ? -1 : 1;
  const across = away <= 1 ? away : 3 - 2 * away;
  return { across: side * across * REACH || 0, scale: 1 - (1 - WING) * Math.min(away, 1) };
}

/** The panel a let-go ring settles on: one on, one back, or the same, by how far and how quickly it was drawn (panels, and panels a second). */
export function settlesOn(lit: number, drawn: number, speed: number): number {
  const n = TRIP.length;
  const ahead = drawn + speed * 0.12;
  const by = Math.abs(ahead) < 0.35 ? 0 : Math.sign(ahead);
  return (((lit + by) % n) + n) % n;
}
