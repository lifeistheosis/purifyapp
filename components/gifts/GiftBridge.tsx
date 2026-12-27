"use client";

// Asks once per app open whether a gift waits for this reader, and shows the
// box.
//
// Mounted in RootFrame. Until 2026-12-26 it stood in the (app) layout, and
// Today is app/page.tsx, outside that group: the apps open on Today, so a
// reader who opened Purify, prayed there and closed it was never asked about
// and never saw the gift that waited. It came at the first tap on another
// page, to those who made one.
//
// Deliberately quiet: a reader who is not signed in is not asked about (and is
// as soon as they are), and no gift or any failure renders nothing, so this
// can never get between someone and the app. The box opens a moment after a
// page has settled and never over something: the welcome questions, a
// release's tour, a sheet, the app's opening; nor on the team's pages, a
// sign-in, a payment or a prayer (the rules a priest's welcome keeps,
// components/community/ClergyWelcomeHost.tsx), nor on a friend's printed card,
// whose own box opens there. It waits for them, or for the
// next page, and comes last of the windows that open by themselves, never
// within a minute of another (lib/ui/windowTurns.ts). Closed unopened, it
// is there again the next time they open Purify, until they open it.
//
// Why apiFetch and not a relative fetch: inside the native shell a relative
// /api call resolves to https://localhost, where app/api is stashed out of
// the static export and nothing answers. That is exactly how native push
// registration was silently broken, and a gift that only ever appears on the
// web would be the same bug wearing a different hat.

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ClientErrorBoundary } from "@/components/ui/ClientErrorBoundary";
import { apiFetch } from "@/lib/api/client";
import { welcomeMayOpenOn } from "@/lib/community/clergyNews";
import { isDesktopApp } from "@/lib/desktop/bridge";
import { DESKTOP_HOME } from "@/lib/desktop/homeRedirect";
import { exported } from "@/lib/errors/exported";
import { partIsHere } from "@/lib/errors/partIsHere";
import { isOnboarded, readResumeStage } from "@/lib/onboarding/state";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { OPEN_MENU, OVER_THE_PAGE } from "@/lib/ui/inPageMove";
import { isOverlayOpen, setOverlayOpen } from "@/lib/ui/overlay";
import { isRouteExiting } from "@/lib/ui/routeTransition";
import { endTurn, mayTakeTurn, passTurn, takeTurn } from "@/lib/ui/windowTurns";
import { launchCoverUp } from "@/lib/whatsNew/tourDom";
import { getTourState } from "@/lib/whatsNew/tourStore";

import type { PendingGift } from "./GiftBox";

const loadBox = () => import("./GiftBox").then((m) => exported(m, "GiftBox"));
const GiftBox = dynamic(loadBox, { ssr: false });

/** After the page comes up. The tour, a priest's welcome and Keep Plus look at 1.2 and 1.6 seconds: they come first. */
const SETTLE_MS = 2000;
/** How often to look again while something else is on the screen. */
const RETRY_MS = 600;
/** How long after they arrive it may still open on that page; then it waits for the next one. */
const PATIENCE_MS = 15_000;

/** Whose gift this open has asked about: one lookup each, not one per page. */
let askedFor: string | null = null;

/** The welcome questions, asked at home, and a release's tour come first, however long they take. */
function theyComeFirst(pathname: string): boolean {
  const home = pathname === "/" || (pathname === DESKTOP_HOME && isDesktopApp());
  return (home && (!isOnboarded() || readResumeStage() !== null)) || getTourState().phase !== "idle";
}

/** Something else is on the screen, or was a moment ago, or the screen is still arriving. */
const busy = () =>
  !mayTakeTurn("gift") || document.visibilityState === "hidden" || isOverlayOpen() || isRouteExiting() || launchCoverUp() || document.querySelector(`${OVER_THE_PAGE}, ${OPEN_MENU}`) !== null;

export function GiftBridge() {
  const pathname = usePathname() ?? "/";
  const here = welcomeMayOpenOn(pathname) && !/^\/gift\/card\/?$/.test(pathname);
  const [gift, setGift] = useState<PendingGift | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const reader = readLocalSessionUser()?.id ?? null;
    if (!here || !reader || askedFor === reader) return;
    askedFor = reader;
    void (async () => {
      try {
        const res = await apiFetch("/api/gifts/pending");
        if (!res.ok) return;
        const data = (await res.json()) as { gift: PendingGift | null };
        if (data.gift && readLocalSessionUser()?.id === reader) setGift(data.gift);
      } catch {
        // Never surface a gift-lookup failure. The gift stays unclaimed and
        // will be found on the next open.
      }
    })();
  }, [here, pathname]);

  useEffect(() => {
    if (!gift || open || !here) return;
    let gone = false;
    let timer = 0;
    let since = Date.now();
    const attempt = async () => {
      if (theyComeFirst(pathname)) since = Date.now();
      else if (!busy()) {
        // Its script before it opens (lib/errors/partIsHere.ts): one that does not come leaves the gift for the next page.
        if (!takeTurn("gift")) return;
        if ((await partIsHere(loadBox)) && !gone && !busy() && !theyComeFirst(pathname)) setOpen(true);
        else passTurn("gift");
        return;
      } else if (Date.now() - since > PATIENCE_MS) return;
      timer = window.setTimeout(attempt, RETRY_MS);
    };
    timer = window.setTimeout(attempt, SETTLE_MS);
    return () => {
      gone = true;
      window.clearTimeout(timer);
    };
  }, [gift, open, here, pathname]);

  // The other windows see that the box is up, and wait for it.
  useEffect(() => {
    if (!open) return;
    setOverlayOpen(true);
    return () => setOverlayOpen(false);
  }, [open]);

  const done = () => {
    setOpen(false);
    setGift(null);
    endTurn("gift");
  };
  if (!gift || !open) return null;
  return (
    <ClientErrorBoundary fallback={null} onError={done}>
      <GiftBox gift={gift} onDone={done} />
    </ClientErrorBoundary>
  );
}
