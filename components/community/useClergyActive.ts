"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api/client";
import { clergyCountOf } from "@/lib/community/clergyActive";

/** Asked once a visit: the count changes in days, not minutes. */
let asked: Promise<number | null> | null = null;

function ask(): Promise<number | null> {
  asked ??= Promise.race([
    apiFetch("/api/community/clergy")
      .then((res) => (res.ok ? res.json() : null))
      .then(clergyCountOf)
      .catch(() => null),
    // A slow answer does not hold the tabs: unknown keeps Ask a Priest, as before.
    new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 4000)),
  ]);
  return asked;
}

/**
 * The verified clergy who answered in the last thirty days (lib/community/clergyActive.ts):
 * undefined while it is asked, then the count, or null when it cannot be known.
 */
export function useClergyActive(): number | null | undefined {
  const [active, setActive] = useState<number | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    void ask().then((n) => {
      if (live) setActive(n);
    });
    return () => {
      live = false;
    };
  }, []);
  return active;
}
