"use client";

import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { useToday } from "@/lib/calendar/useToday";
import { useSpace } from "@/lib/onboarding/useSpace";
import { nativityFastDay } from "./nativity";

/**
 * The Nativity Fast's day for this reader, or null: outside the fast, or on a
 * road that does not keep it (lib/onboarding/road.ts, fastApplies). Today's
 * star card counts it (components/today/NativityStarCard.tsx), and the day's
 * lead leaves the fast to the card while it stands, so the fast is said once
 * (2.1, the fifty, 11, his yes of 2026-12-14).
 */
export function useNativityFastDay(): number | null {
  const today = useToday();
  const [style] = useCalendarStyleDefault();
  const { fastApplies } = useSpace();
  if (!today || !fastApplies) return null;
  // nativity.ts reads a wall-clock day; useToday carries the reader's day at
  // UTC noon (lib/rhythm/dayKey.ts), so it is handed over as that day at noon.
  return nativityFastDay(new Date(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 12), style);
}
