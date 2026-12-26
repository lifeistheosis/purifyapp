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
import { endTurn, mayTakeTurn, passTurn, takeTurn, waitForTurn } from "@/lib/ui/windowTurns";
import { launchCoverUp } from "@/lib/whatsNew/tourDom";
import { getTourState } from "@/lib/whatsNew/tourStore";

/**
 * Opens "Your free Plus ends on January 1" (./KeepPlus.tsx) once, in the last two days of Plus that was given, on a page
 * a reader rests on (lib/entitlements/keepPlus.ts). For everyone else it renders nothing, asks for nothing and loads
 * nothing: a reader the device does not already know to hold Plus is never looked up.
 *
 * It waits for the page to settle and never stands over something: a sheet, the tour, the app's opening, a menu a reader
 * has open in the top bar. When that is put away the page settles again before it comes. Nor does it follow another
 * window that opened by itself within the minute: then it waits for the next such page (lib/ui/windowTurns.ts). Closing
 * it in any way is an answer, and it is not asked again.
 */
const loadWindow = () => import("./KeepPlus").then((m) => exported(m, "KeepPlus"));
const KeepPlus = dynamic(loadWindow, { ssr: false });

/** After the page comes up: its own entrance first. */
const SETTLE_MS = 1600;
/** How often to look again while something else is on the screen: the app's own opening, on the first page of the day. */
const RETRY_MS = 600;
/** How long after they arrive it may still open on that page. */
const PATIENCE_MS = 15_000;

/** A menu of the top bar that is open: its button says so. */
const OPEN_MENU = 'header [aria-expanded="true"]';

const busy = () =>
  !mayTakeTurn("keep") ||
  document.visibilityState === "hidden" ||
  isOverlayOpen() ||
  isRouteExiting() ||
  launchCoverUp() ||
  getTourState().phase !== "idle" ||
  document.querySelector(`${OVER_THE_PAGE}, ${OPEN_MENU}`) !== null;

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
    let timer = 0;
    let stood = false;
    const since = Date.now();
    // A gift's box waits until it is known whether this one is due.
    const stopWaiting = waitForTurn("keep");
    const attempt = async (day: string) => {
      if (busy()) {
        stood = true;
        if (Date.now() - since < PATIENCE_MS) timer = window.setTimeout(() => void attempt(day), RETRY_MS);
        else stopWaiting();
        return;
      }
      if (stood) {
        stood = false;
        timer = window.setTimeout(() => void attempt(day), SETTLE_MS);
        return;
      }
      if (!takeTurn("keep")) return;
      let shown = false;
      try {
        // Its script before it is kept as asked (lib/errors/partIsHere.ts).
        if (!(await partIsHere(loadWindow)) || !alive || busy()) return;
        window.localStorage.setItem(keepPlusAskedKey(day), "1");
        setEnds(day);
        setOpen(true);
        shown = true;
      } catch {
        // Nowhere to keep an answer: never asked, as above.
      } finally {
        if (!shown) passTurn("keep");
      }
    };
    timer = window.setTimeout(async () => {
      const plan = await getClientPlan();
      const day = plan === "unknown" ? null : keepPlusAsk(plan);
      if (!alive) return;
      if (day && !asked(day)) void attempt(day);
      else stopWaiting();
    }, SETTLE_MS);
    return () => {
      alive = false;
      window.clearTimeout(timer);
      stopWaiting();
    };
  }, [pathname]);

  const close = useCallback(() => {
    setOpen(false);
    endTurn("keep");
  }, []);
  if (!ends) return null;
  return (
    <ClientErrorBoundary fallback={null} onError={() => (passTurn("keep"), setEnds(null))}>
      <KeepPlus
        open={open}
        ends={ends}
        onClose={close}
        onKeep={(e) => {
          // The sheet goes with the page it stands on.
          e.preventDefault();
          close();
          router.push("/pricing");
        }}
      />
    </ClientErrorBoundary>
  );
}
