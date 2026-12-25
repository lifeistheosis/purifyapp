"use client";

import { useEffect, useState } from "react";

import { getClientPlan } from "./client";
import { givenPlusEnds } from "./keepPlus";

/**
 * When the reader's Plus was given and has an end, that end; null when it was not; undefined while that is being
 * read, so that a page never says "You have Plus" to someone it is about to show the plans to.
 */
export function useGivenPlus(hasPlus: boolean): string | null | undefined {
  const [ends, setEnds] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    if (!hasPlus) return;
    let alive = true;
    void getClientPlan().then((plan) => {
      if (alive) setEnds(plan === "unknown" ? null : givenPlusEnds(plan));
    });
    return () => {
      alive = false;
    };
  }, [hasPlus]);
  return hasPlus ? ends : null;
}
