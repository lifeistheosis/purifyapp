"use client";

// Tells a Pro member, once per app open, when this month's box needs an address to ship (2.0:
// boxes are sent, not claimed; docs/plans/v2.0/eikon-box-12.md). A box with an address needs nothing.
//
// A quiet card, not a modal: the gift reveal ceremony is for gifts, and an
// interruption is the wrong register for "your subscription benefit is
// ready". Signed-out readers, free readers, readers who already claimed,
// and any failure all render nothing.
//
// Why apiFetch and not a relative fetch: inside the native shell a relative
// /api call resolves to https://localhost, where app/api is stashed out of
// the static export and nothing answers. Same reason GiftBridge uses it.

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";
import { eikonBoxEnabled } from "@/lib/eikonBox/flags";
import { dropIsOpen } from "@/lib/eikonBox/status";
import type { EikonBoxCurrent } from "@/lib/eikonBox/types";

/** Session guard: one lookup per app open, not per client-side navigation. */
let checkedThisSession = false;

const SEEN_KEY = "purify:eikonBoxSeen";
/** The cache usePremiumTier keeps, so free readers cost one call ever. */
const TIER_KEY = "purify:premiumTier";

export function EikonBoxBridge() {
  const [drop, setDrop] = useState<EikonBoxCurrent["drop"]>(null);

  useEffect(() => {
    if (!eikonBoxEnabled()) return;
    if (checkedThisSession) return;
    checkedThisSession = true;

    // A known-free reader never has a box to claim. Honest optimisation: a
    // stale "free" self-heals the moment usePremiumTier revalidates anywhere
    // else in the app, and the worst case is one missed card on one open.
    try {
      if (window.localStorage.getItem(TIER_KEY) === "free") return;
    } catch {
      /* storage may be unavailable */
    }

    let alive = true;
    (async () => {
      try {
        const res = await apiFetch("/api/eikon-box/current");
        if (!res.ok) return;
        const data = (await res.json()) as EikonBoxCurrent;
        if (!alive) return;
        // A box with an address ships by itself; only one owed, or none yet with no address saved, asks.
        const needsAddress = data.box ? data.box.status === "owed" : !data.claim && !data.savedAddress;
        if (!data.eligible || !data.drop || !needsAddress) return;
        if (!dropIsOpen(data.drop)) return;
        try {
          if (window.localStorage.getItem(SEEN_KEY) === data.drop.id) return;
        } catch {
          /* ignore */
        }
        setDrop(data.drop);
      } catch {
        // Never surface a lookup failure. The box stays owed and will be
        // found on the next open.
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  if (!drop) return null;

  function dismiss() {
    try {
      // Per drop, so next month re-arms it.
      if (drop) window.localStorage.setItem(SEEN_KEY, drop.id);
    } catch {
      /* ignore */
    }
    setDrop(null);
  }

  return (
    // data-foot-bar: it steps away while one of the app's fields has the keyboard; on-tab-bar: it goes down to the foot
    // as the apps' tab bar goes, and up with it (app/globals.css).
    <div data-foot-bar className="on-tab-bar fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(env(safe-area-inset-bottom)+76px)] md:pb-5">
      <div className="mx-auto max-w-[420px] rounded-2xl border border-gold/35 bg-night/95 p-4 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.65)] backdrop-blur-sm">
        <div className="flex items-start justify-between gap-3">
          <p className="font-sans text-caption font-semibold text-gold/80">
            Purify Pro
          </p>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss"
            className="hit-44 -mt-1 -mr-1 h-7 w-7 shrink-0 rounded-pill text-paper/45 hover:text-paper"
          >
            ×
          </button>
        </div>
        <p className="mt-1.5 font-heading font-semibold text-lede text-paper leading-snug">
          Where should your box go?
        </p>
        <p className="mt-1 font-sans text-caption text-paper/60 leading-[1.55]">
          {drop.title} is set aside for you. Add your address once, and every box ships there.
        </p>
        <div className="mt-3 flex items-center gap-2">
          <Link
            href="/account/eikon-box"
            onClick={dismiss}
            className="inline-flex min-h-11 items-center rounded-pill bg-gold px-4 py-2 font-sans text-detail font-semibold text-night"
          >
            Add your address
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="font-sans text-detail font-medium text-paper/55"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
