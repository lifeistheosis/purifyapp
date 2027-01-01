"use client";

// React hook over getClientPremiumTier, for nav chrome that shows whether the
// signed-in user already holds Plus/Pro.
//
// Anti-flash: the resolved tier is persisted (module cache + localStorage).
// The initial render is always "loading" so SSR and hydration agree, but a
// useLayoutEffect adopts the cached tier BEFORE the browser paints — so after
// the first ever load, a full page refresh shows "Pro/Plus Activated" on the
// first frame instead of flashing the gold "Premium" pill. A live revalidate
// then runs; a "unknown" result (a hung read) is ignored so a slow/locked
// auth read never drops a real subscriber down to Free.

import { useEffect, useLayoutEffect, useState } from "react";
import { getClientPremiumTier, type PremiumTier } from "./client";
import { HOLDS_PLUS_ATTR } from "./plusPrepaint";
import { onEntitlementsChanged } from "./refresh";

const CACHE_KEY = "purify:premiumTier";
let remembered: PremiumTier | null = null;

// useLayoutEffect on the client, useEffect on the server (avoids the SSR
// warning); the layout variant is what runs before paint.
const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function isTier(v: unknown): v is PremiumTier {
  return v === "free" || v === "plus" || v === "pro";
}

function readCache(): PremiumTier | null {
  if (remembered) return remembered;
  try {
    const v = window.localStorage.getItem(CACHE_KEY);
    if (isTier(v)) {
      remembered = v;
      return v;
    }
  } catch {
    /* ignore */
  }
  return null;
}

/** What this device last knew, without asking anyone: for a question that only a reader with Plus is ever asked. */
export function cachedPremiumTier(): PremiumTier | null {
  return typeof window === "undefined" ? null : readCache();
}

function writeCache(t: PremiumTier) {
  remembered = t;
  try {
    window.localStorage.setItem(CACHE_KEY, t);
  } catch {
    /* ignore */
  }
  // The pre-paint mark (lib/entitlements/plusPrepaint.ts) follows each answer: a reader whose Plus has
  // ended, or who signed out, has the pill back at once.
  document.documentElement.toggleAttribute(HOLDS_PLUS_ATTR, t === "plus" || t === "pro");
}

export function usePremiumTier(): PremiumTier | "loading" {
  const [tier, setTier] = useState<PremiumTier | "loading">("loading");

  // Adopt the cached tier before the first paint, so a refresh doesn't flash.
  useIsoLayoutEffect(() => {
    const cached = readCache();
    if (cached) setTier(cached);
  }, []);

  // Revalidate against the live entitlement, and again when it changes: a gift opened, or Plus bought, on this page.
  useEffect(() => {
    let alive = true;
    // The newest question is the one that is answered: one asked before the change may come back after it.
    let asked = 0;
    const ask = () => {
      const mine = ++asked;
      const take = (t: PremiumTier) => {
        if (!alive || mine !== asked) return;
        writeCache(t);
        setTier(t);
      };
      // One that comes after the limit counts as well: thrown away, a member's slow first opening showed the Plus
      // button until the next page.
      void getClientPremiumTier(take).then((t) => t !== "unknown" && take(t));
    };
    ask();
    const stop = onEntitlementsChanged(ask);
    return () => {
      alive = false;
      stop();
    };
  }, []);

  return tier;
}
