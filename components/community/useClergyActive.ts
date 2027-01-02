"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { apiFetch } from "@/lib/api/client";
import { askStands, clergyHereOf, type ClergyHere } from "@/lib/community/clergyActive";
import { useInbox } from "@/lib/community/inbox";

const UNKNOWN: ClergyHere = { active: null, verified: null };

/** Asked once a visit: the counts change in days, not minutes. */
let asked: Promise<ClergyHere> | null = null;
/** What was answered, for a page opened again: it is known from its first frame, and nothing waits its turn. */
let told: ClergyHere | undefined;

/** Whether Ask a Priest stood when this phone was last told, so the next opening draws it, or leaves it out, from the first frame. */
const STOOD_KEY = "purify-community-ask";
function stoodLast(): boolean {
  try {
    return window.localStorage.getItem(STOOD_KEY) !== "0";
  } catch {
    return true;
  }
}
const stays = () => () => {};
/** The website's server cannot know what a phone was told, so a page it drew wakes with the row standing. */
const standsAtFirst = () => true;
function keepStood(stands: boolean): void {
  try {
    if (stands) window.localStorage.removeItem(STOOD_KEY);
    else window.localStorage.setItem(STOOD_KEY, "0");
  } catch {}
}

function ask(): Promise<ClergyHere> {
  asked ??= Promise.race([
    apiFetch("/api/community/clergy")
      .then((res) => (res.ok ? res.json() : null))
      .then(clergyHereOf)
      .catch(() => UNKNOWN),
    // A slow answer does not hold the filters: unknown keeps Ask a Priest, as before.
    new Promise<ClergyHere>((resolve) => window.setTimeout(() => resolve(UNKNOWN), 4000)),
  ]);
  return asked;
}

/**
 * Whether Ask a Priest stands, and how many verified clergy answered in the last thirty days
 * (lib/community/clergyActive.ts): undefined while it is asked. For a reader who is verified clergy it always stands:
 * the counts are kept for ten minutes, and theirs may be the name that is new.
 */
export function useClergyActive(): { active: number | null; stands: boolean } | undefined {
  const [here, setHere] = useState<ClergyHere | undefined>(() => told);
  const mine = useInbox().clergy !== null;
  useEffect(() => {
    let live = true;
    void ask().then((h) => {
      told = h;
      // What is not known says nothing of the next time.
      if (h !== UNKNOWN) keepStood(askStands(h));
      if (live) setHere(h);
    });
    return () => {
      live = false;
    };
  }, []);
  return useMemo(() => (here ? { active: here.active, stands: mine || askStands(here) } : undefined), [here, mine]);
}

/** The same, for a row that is drawn before the answer: as it was when this phone was last told, and standing the first time. */
export function useAskStands(clergy: { stands: boolean } | undefined): boolean {
  const last = useSyncExternalStore(stays, stoodLast, standsAtFirst);
  return clergy?.stands ?? last;
}
