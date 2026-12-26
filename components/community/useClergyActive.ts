"use client";

import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "@/lib/api/client";
import { askStands, clergyHereOf, type ClergyHere } from "@/lib/community/clergyActive";
import { useInbox } from "@/lib/community/inbox";

const UNKNOWN: ClergyHere = { active: null, verified: null };

/** Asked once a visit: the counts change in days, not minutes. */
let asked: Promise<ClergyHere> | null = null;

function ask(): Promise<ClergyHere> {
  asked ??= Promise.race([
    apiFetch("/api/community/clergy")
      .then((res) => (res.ok ? res.json() : null))
      .then(clergyHereOf)
      .catch(() => UNKNOWN),
    // A slow answer does not hold the tabs: unknown keeps Ask a Priest, as before.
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
  const [here, setHere] = useState<ClergyHere | undefined>(undefined);
  const mine = useInbox().clergy !== null;
  useEffect(() => {
    let live = true;
    void ask().then((h) => {
      if (live) setHere(h);
    });
    return () => {
      live = false;
    };
  }, []);
  return useMemo(() => (here ? { active: here.active, stands: mine || askStands(here) } : undefined), [here, mine]);
}
