"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";

import { ClientErrorBoundary } from "@/components/ui/ClientErrorBoundary";
import { clergyMarkOf, clergyServes, welcomeMayOpenOn, type ClergyNews } from "@/lib/community/clergyNews";
import { onClergyWelcomeAsked } from "@/lib/community/clergyWelcomeOpen";
import { ASK_HASH } from "@/lib/community/halves";
import { getInbox, inboxReadFor, markClergyWelcomed, useInbox } from "@/lib/community/inbox";
import { isDesktopApp } from "@/lib/desktop/bridge";
import { DESKTOP_HOME } from "@/lib/desktop/homeRedirect";
import { exported } from "@/lib/errors/exported";
import { partForTap, partIsHere } from "@/lib/errors/partIsHere";
import { isOnboarded, readResumeStage } from "@/lib/onboarding/state";
import { fetchMyProfile } from "@/lib/profile/client";
import type { ClergyMark } from "@/lib/profile/clergy";
import { ownName } from "@/lib/profile/myPicture";
import { onlyTheHashChanges } from "@/lib/push/open";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { OPEN_MENU, OVER_THE_PAGE } from "@/lib/ui/inPageMove";
import { isOverlayOpen } from "@/lib/ui/overlay";
import { isRouteExiting } from "@/lib/ui/routeTransition";
import { endTurn, mayTakeTurn, passTurn, takeTurn, waitForTurn } from "@/lib/ui/windowTurns";
import { launchCoverUp } from "@/lib/whatsNew/tourDom";
import { claimUpdateScreen } from "@/lib/whatsNew/tourState";
import { getTourState } from "@/lib/whatsNew/tourStore";

/**
 * Opens a priest's welcome (./ClergyWelcome.tsx) once, the next time they open Purify after the team accepts them, and
 * again when they tap the bell's line about it. For everyone else it renders nothing, asks for nothing and loads
 * nothing: the news comes with the inbox (lib/community/clergyNews.ts), and the window's own script only for them.
 *
 * It opens as they arrive on a page, a moment after the page has settled, and never over something: not the welcome
 * questions, a sheet, the tour or the app's opening; not on the team's own pages, a sign-in, a payment or a prayer.
 * A release's tour, the store's "new version" and the others that open by themselves wait the same moment, so they take
 * turns, a minute apart (lib/ui/windowTurns.ts): after the tour, the welcome comes with the next page.
 * News that comes while they are in the middle of a page waits for the next one. Closing it, in any way, is having
 * read it; left open and the app closed, it is there again the next time.
 */
const loadWindow = () => import("./ClergyWelcome").then((m) => exported(m, "ClergyWelcome"));
const ClergyWelcome = dynamic(loadWindow, { ssr: false });

/** After the page comes up: its own entrance first. */
const SETTLE_MS = 1200;
/** How often to look again while something else is on the screen. */
const RETRY_MS = 600;
/** How long after they arrive it may still open on that page. */
const PATIENCE_MS = 15_000;
/** How long to wait for their name and picture before the device's own will do. */
const PROFILE_MS = 3000;

/** The welcome questions are asked at home, and come first however long they take (components/onboarding/FirstRunGate.tsx). */
function questionsFirst(pathname: string): boolean {
  const home = pathname === "/" || (pathname === DESKTOP_HOME && isDesktopApp());
  return home && (!isOnboarded() || readResumeStage() !== null);
}

/** A release's tour is up, on whichever page it has taken them to (components/whats-new/tour/TourHost.tsx). */
function tourUp(): boolean {
  return getTourState().phase !== "idle";
}

/** Something else is on the screen, or was a moment ago, or the screen is still arriving. */
function busy(): boolean {
  return (
    !mayTakeTurn("clergy") ||
    document.visibilityState === "hidden" ||
    isOverlayOpen() ||
    isRouteExiting() ||
    launchCoverUp() ||
    tourUp() ||
    document.querySelector(`${OVER_THE_PAGE}, ${OPEN_MENU}`) !== null
  );
}

type Card = { name: string; photo: string | null; mark: ClergyMark; serves: string[] };

/** Themselves as readers see them: their profile as it stands, or what the device knows when it cannot be read in time. */
async function readCard(news: ClergyNews): Promise<Card> {
  const mark = clergyMarkOf(news);
  const serves = clergyServes(news);
  const late = new Promise<null>((resolve) => window.setTimeout(() => resolve(null), PROFILE_MS));
  const res = await Promise.race([fetchMyProfile(), late]);
  if (res?.ok) return { name: res.profile.name, photo: res.profile.avatar, mark, serves };
  const user = readLocalSessionUser();
  const picture = (user?.user_metadata as { avatar_url?: unknown } | undefined)?.avatar_url;
  return { name: user ? ownName(user) : "", photo: typeof picture === "string" ? picture : null, mark, serves };
}

export function ClergyWelcomeHost() {
  const pathname = usePathname() ?? "/";
  const inbox = useInbox();
  const [open, setOpen] = useState(false);
  const [card, setCard] = useState<Card | null>(null);
  // Each time they come to a page, or back to the app.
  const [returns, setReturns] = useState(0);
  const arrivedAt = useRef(0);
  const opening = useRef(false);

  useEffect(() => {
    const back = () => {
      if (document.visibilityState === "visible") setReturns((n) => n + 1);
    };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, []);

  useEffect(() => {
    arrivedAt.current = Date.now();
  }, [pathname, returns]);

  /**
   * Opens it for the reader now signed in; `still` is asked again once their profile has been read. Opening by itself
   * it has its script first (lib/errors/partIsHere.ts); asked for, it has it too, and one that does not come is said.
   */
  const show = useCallback(async (still: () => boolean, byItself: boolean) => {
    const now = getInbox();
    const reader = readLocalSessionUser()?.id ?? null;
    if (opening.current || !now.clergy || !reader || !inboxReadFor(now, reader)) return;
    if (byItself && !takeTurn("clergy")) return;
    opening.current = true;
    let shown = false;
    try {
      const [next, here] = await Promise.all([readCard(now.clergy), byItself ? partIsHere(loadWindow) : partForTap(loadWindow, still)]);
      if (!here || !still() || readLocalSessionUser()?.id !== reader) return;
      setCard(next);
      setOpen(true);
      shown = true;
    } finally {
      opening.current = false;
      if (byItself && !shown) passTurn("clergy");
    }
  }, []);

  const due = inbox.clergy !== null && !inbox.clergy.welcomed && welcomeMayOpenOn(pathname);
  useEffect(() => {
    if (!due || open || Date.now() - arrivedAt.current > PATIENCE_MS) return;
    let gone = false;
    let timer = 0;
    // Those after it wait for it, for as long as it looks for its moment here.
    const stopWaiting = waitForTurn("clergy");
    const attempt = () => {
      // These two come first however long they take: the time they are given is not counted against the welcome.
      if (questionsFirst(pathname) || tourUp()) {
        arrivedAt.current = Date.now();
        timer = window.setTimeout(attempt, RETRY_MS);
        return;
      }
      if (busy()) {
        if (Date.now() - arrivedAt.current < PATIENCE_MS) timer = window.setTimeout(attempt, RETRY_MS);
        else stopWaiting();
        return;
      }
      // Taken here, before their profile is read: neither of the other two comes up meanwhile. When one of them had
      // this open first and is done, the welcome still comes: it is the only word they are given of what they now are.
      claimUpdateScreen("clergy");
      stopWaiting();
      void show(() => !gone && !busy(), true);
    };
    timer = window.setTimeout(attempt, SETTLE_MS);
    return () => {
      gone = true;
      window.clearTimeout(timer);
      stopWaiting();
    };
  }, [due, open, pathname, returns, show]);

  // Asked for by the bell's line: at once, whatever page it is on, as the bell's own sheet goes down.
  useEffect(() => onClergyWelcomeAsked(() => void show(() => true, false)), [show]);

  function done() {
    setOpen(false);
    endTurn("clergy");
    markClergyWelcomed();
  }

  if (!card) return null;
  return (
    <ClientErrorBoundary fallback={null} onError={() => (passTurn("clergy"), setCard(null))}>
      <ClergyWelcome
        open={open}
        name={card.name}
        photo={card.photo}
        mark={card.mark}
        serves={card.serves}
        onClose={done}
        onOpenQuestions={(e: MouseEvent<HTMLAnchorElement>) => {
          done();
          // From another page the link goes there itself. On Community the router would only change the address, which
          // fires no `hashchange`, so the page is told (lib/push/open.ts, onlyTheHashChanges).
          if (!onlyTheHashChanges(window.location, { pathname: "/community", hash: ASK_HASH })) return;
          e.preventDefault();
          window.history.replaceState(null, "", window.location.pathname + window.location.search + ASK_HASH);
          window.dispatchEvent(new HashChangeEvent("hashchange"));
        }}
      />
    </ClientErrorBoundary>
  );
}
