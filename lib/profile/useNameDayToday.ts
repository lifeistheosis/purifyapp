"use client";

import { useSyncExternalStore } from "react";

import { NAME_DAY_EVENT, TODAY_PATRON_KEY } from "@/lib/profile/patronEvent";
import { todayKey } from "@/lib/rhythm/dayKey";
import { readLocalSessionUser } from "@/lib/supabase/localSession";

function subscribe(changed: () => void): () => void {
  window.addEventListener(NAME_DAY_EVENT, changed);
  window.addEventListener("storage", changed);
  return () => {
    window.removeEventListener(NAME_DAY_EVENT, changed);
    window.removeEventListener("storage", changed);
  };
}

export function readNameDayToday(): boolean {
  try {
    const kept = JSON.parse(window.localStorage.getItem(TODAY_PATRON_KEY) ?? "null") as { day?: string; who?: string; on?: boolean } | null;
    // Theirs alone: not a guest's after they sign out, nor the next reader's.
    return kept?.on === true && kept.day === todayKey() && !!kept.who && kept.who === readLocalSessionUser()?.id;
  } catch {
    return false;
  }
}

/** Whether today is the signed-in reader's name day, as Today's own card found it (components/today/NameDayCard.tsx, which keeps the answer for the day). */
export function useNameDayToday(): boolean {
  return useSyncExternalStore(subscribe, readNameDayToday, () => false);
}
