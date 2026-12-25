"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { ClientErrorBoundary } from "@/components/ui/ClientErrorBoundary";
import { getClientPlan } from "@/lib/entitlements/client";
import { keepPlusAsk, keepPlusAskedKey, keepPlusMayOpenOn } from "@/lib/entitlements/keepPlus";
import { cachedPremiumTier } from "@/lib/entitlements/usePremiumTier";
import { exported } from "@/lib/errors/exported";
import { partIsHere } from "@/lib/errors/partIsHere";
import { OVER_THE_PAGE } from "@/lib/ui/inPageMove";
import { isOverlayOpen } from "@/lib/ui/overlay";
import { isRouteExiting } from "@/lib/ui/routeTransition";
import { launchCoverUp } from "@/lib/whatsNew/tourDom";
import { getTourState } from "@/lib/whatsNew/tourStore";

/**
 * Opens "Your free Plus ends on January 1" (./KeepPlus.tsx) once, in the last two days of Plus that was given, on a page
 * a reader rests on (lib/entitlements/keepPlus.ts). For everyone else it renders nothing, asks for nothing and loads
 * nothing: a reader the device does not already know to hold Plus is never looked up.
 *
 * It waits for the page to settle and never stands over something: a sheet, the tour, the app's opening. Closing it in
 * any way is an answer, and it is not asked again.
 */
const loadWindow = () => import("./KeepPlus").then((m) => exported(m, "KeepPlus"));
const KeepPlus = dynamic(loadWindow, { ssr: false });

/** After the page comes up: its own entrance first. */
const SETTLE_MS = 1600;

const busy = () =>
  document.visibilityState === "hidden" || isOverlayOpen() || isRouteExiting() || launchCoverUp() || getTourState().phase !== "idle" || document.querySelector(OVER_THE_PAGE) !== null;

const asked = (ends: string): boolean => {
  try {
    return window.localStorage.getItem(keepPlusAskedKey(ends)) === "1";
  } catch {
    return true; // Nowhere to remember an answer: never ask, rather than ask on every page.
  }
};

export function KeepPlusHost() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [ends, setEnds] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!keepPlusMayOpenOn(pathname) || cachedPremiumTier() !== "plus") return;
    let alive = true;
    const timer = window.setTimeout(async () => {
      const plan = await getClientPlan();
      const day = plan === "unknown" ? null : keepPlusAsk(plan);
      if (!alive || !day || asked(day) || busy()) return;
      // Its script before it is kept as asked (lib/errors/partIsHere.ts).
      if (!(await partIsHere(loadWindow)) || !alive || busy()) return;
      try {
        window.localStorage.setItem(keepPlusAskedKey(day), "1");
      } catch {
        return;
      }
      setEnds(day);
      setOpen(true);
    }, SETTLE_MS);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [pathname]);

  const close = useCallback(() => setOpen(false), []);
  if (!ends) return null;
  return (
    <ClientErrorBoundary fallback={null} onError={() => setEnds(null)}>
      <KeepPlus
        open={open}
        ends={ends}
        onClose={close}
        onKeep={(e) => {
          // The sheet goes with the page it stands on.
          e.preventDefault();
          setOpen(false);
          router.push("/pricing");
        }}
      />
    </ClientErrorBoundary>
  );
}
