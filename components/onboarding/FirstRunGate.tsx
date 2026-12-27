"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  accountAnsweredThisVersion,
  fillSpaceFromAccount,
  finishedEarlierVersion,
  isOnboarded,
  clearResumeStage,
  readResumeStage,
  readWeek,
  setResumeStage,
  shouldShowOnboarding,
  writeWeek,
} from "@/lib/onboarding/state";
import { abTick } from "@/lib/ab/device";
import { countAccountIfNew } from "@/lib/analytics/moreCount";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { roadsBuilt, roadsEnabled } from "@/lib/onboarding/flags";
import { meetsFirstSteps, type FirstStart } from "@/lib/onboarding/firstSteps";
import { readRoad } from "@/lib/onboarding/useWeek";
import { clearOpening, isOpening, markOpening, onAskToOpen } from "@/lib/onboarding/openPurify";
import { localDay, stepTaken } from "@/lib/onboarding/week";
import { countReturns } from "@/lib/onboarding/count";
import { headedSomewhere } from "@/lib/auth/nextPath";
import { isTesting } from "@/lib/onboarding/testing";
import { isDesktopApp } from "@/lib/desktop/bridge";
import { DESKTOP_HOME } from "@/lib/desktop/homeRedirect";
import { endTurn } from "@/lib/ui/windowTurns";
import { isNativeClient, useIsNative } from "@/lib/platform/native";
import { mobileStore } from "@/lib/platform/mobileWeb";
import { createClient } from "@/lib/supabase/client";
import { ClientErrorBoundary } from "@/components/ui/ClientErrorBoundary";
import { exported } from "@/lib/errors/exported";
import { partIsHere } from "@/lib/errors/partIsHere";
import { OnboardingFlow, type OnboardingStart } from "./OnboardingFlow";

// A new reader's first steps (2.1): a chunk of their own, since they know the whole calendar and this gate is on every page.
const loadFirstSteps = () => import("./first/FirstSteps").then((m) => exported(m, "FirstSteps"));
const FirstSteps = dynamic(loadFirstSteps, { ssr: false });
/** How long their code may take before the welcome comes up in their place. */
const PATIENCE_MS = 4000;

/** A signed-in account this young that has not answered is a new sign-up. */
const NEW_ACCOUNT_WINDOW_MS = 30 * 60 * 1000;

/** The website in a computer's browser, whose front page waits to be opened. */
const isComputersWebsite = () => mobileStore() === null && !isNativeClient() && !isDesktopApp();

/** Back from a sign-in, or left halfway: at the first question, or at the reminders when it was the reminders that asked
 *  for the sign-in. */
const resumedAt = (): OnboardingStart | null => {
  const stage = readResumeStage();
  return stage && (stage === "reminders" ? "reminders" : "level");
};

/**
 * Decides, on the client after hydration, whether the onboarding overlay
 * shows, and which way in the reader gets. Mounted globally in the root
 * layout but shown only on the home route ("/"): a visitor who deep links to
 * a /bible passage or a shared page lands on that page, not behind a
 * full-screen wall, and meets the onboarding the next time they reach home.
 * The Windows app never rests on "/" (it opens on DESKTOP_HOME,
 * lib/desktop/homeRedirect.ts), so there its home counts too.
 *
 * From 1.5.2 everyone who has not been through THIS version of the questions
 * is asked, a reader with an account included (the owner, 2026-10-05; the
 * record is on ONBOARDING_VERSION in lib/onboarding/state.ts). Four ways in,
 * in order:
 *
 *   1. Mid-flow across a sign-in redirect (the resume stage): straight back
 *      to the first question ("Where are you coming from?" since 1.8), or to
 *      the reminders when they were what sent the reader to sign in.
 *   2. Signed in, and the account already answered this version on another
 *      device: those answers are taken and nothing is asked.
 *   3. Signed in. A brand-new account that never saw the flow (signed up on
 *      /signup, or with Google from /signin) gets the questions only, since
 *      the specification puts them after authentication. An account from
 *      before this version gets the short way in for a reader who is back:
 *      "We updated our onboarding", then the questions, with what they
 *      answered before marked and nothing they have set reset.
 *   4. Signed out: the whole flow, from the welcome. That is a new visitor,
 *      and now also a reader who has used Purify on this device without an
 *      account, who used to be passed over.
 *
 * On a computer the website's front page is seen first (2.1): way 4 waits
 * there for a tap on "Open Purify" (lib/onboarding/openPurify.ts), and what
 * it opens is what opened by itself until then. A visitor who left halfway
 * goes on from there at the tap; one whose sign-in left the page in this tab
 * goes on by themselves. Its end is where they were going: the first step, or
 * Today when they skip. The apps and the Windows app open on their own home,
 * where nothing changes.
 *
 * The mobile website is different (the owner, 2026-09-29): on a phone or
 * tablet in a browser the front page is there to send people to the app, "and
 * then when they try to make an account THEN you start the onboarding". So
 * there way 4 never fires; instead the flow opens on /signup, at the account
 * step, for a visitor who is not signed in and has not been through it. Ways
 * 1 to 3 still apply, since each follows an account. Except a sign-up that is
 * on its way somewhere (`?next=`, lib/auth/nextPath.ts headedSomewhere): the
 * EIKON card's QR sends a new reader to sign up from /gift, and the flow would
 * have taken them to its own end, not back to their gift. They get there
 * first; the questions come at home.
 *
 * A part of new readers meets the first steps in place of the welcome (2.1;
 * lib/onboarding/flags.ts, FIRST_STEPS_SHARE; lib/onboarding/firstSteps.ts
 * says who): ways 1 and 3's new account, and way 4. Everything above holds
 * for both. Only the end differs: a skip on the website goes to Today, and
 * one step back from the first of them is the front page again.
 *
 * Testers mode's "First open" (lib/onboarding/testers.ts, 1.8) is way 4 on
 * any home, the mobile website's included: the whole flow from the welcome,
 * as a new visitor meets it, whatever account is signed in here and with
 * nothing taken from it.
 */
export function FirstRunGate({
  catechismAvailable = false,
}: {
  /** Whether the question bank holds anything; decided by the root layout
   *  on the server, so the overlay never advertises an empty page. */
  catechismAvailable?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const native = useIsNative();
  const [start, showWelcome] = useState<OnboardingStart | null>(null);
  // The first steps, for the part of new readers who meet them in place of the welcome (lib/onboarding/flags.ts).
  const [first, showFirst] = useState<FirstStart | null>(null);
  const asked = useRef(0);
  const setStart = useCallback((at: OnboardingStart | null, midway = false) => {
    const ask = ++asked.current;
    const steps = at !== null && meetsFirstSteps(at, midway);
    showWelcome(steps ? null : at);
    if (!steps) return showFirst(null);
    // Their code first (lib/errors/partIsHere.ts). When it does not come, or not in time, they meet the welcome, which is
    // here already: nobody is kept waiting, and nobody goes unasked.
    const late = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), PATIENCE_MS));
    void Promise.race([partIsHere(loadFirstSteps), late]).then((here) => {
      if (ask !== asked.current) return;
      if (here) showFirst(at);
      else showWelcome(at);
    });
  }, []);
  const [tapped, setTapped] = useState(false);

  // On every page load, wherever it lands: a reader who finished the
  // questions says once, on their day 2, 7 and 30, that they came back
  // (lib/onboarding/count.ts). The gate is mounted on every page, so this is
  // the one place that sees them all.
  useEffect(() => {
    countReturns();
    // And, for a device shown a version of a running test, the milestones
    // that are a state of the device and not a tap: it opened Purify again,
    // and whether someone is signed in on it (lib/ab/device.ts).
    const user = readLocalSessionUser();
    abTick(!!user);
    // An account made on this device in the last half hour, said once, with
    // where it was made (lib/analytics/moreCounting.ts).
    if (user) countAccountIfNew(user.created_at);
  }, []);

  useEffect(() => {
    const mobileWeb = mobileStore() !== null;
    const home = pathname === "/" || (pathname === DESKTOP_HOME && isDesktopApp());
    // Not over a sign-up that is on its way somewhere (the gift page sends
    // readers here as /signup?next=/gift): the plain form brings them back,
    // and the questions wait for home, where way 3 asks them.
    const signup = mobileWeb && pathname === "/signup" && !headedSomewhere(window.location.search);
    if (!home && !signup) return;
    let alive = true;
    void (async () => {
      if (signup) {
        if (isOnboarded()) return;
        try {
          const {
            data: { session },
          } = await createClient().auth.getSession();
          if (session) return;
        } catch {
          /* no session to read: treat as signed out */
        }
        if (alive) setStart("account");
        return;
      }
      // The front page waits to be opened, unless they are in the middle of it: in this tab, or signed in by now.
      const waits = pathname === "/" && isComputersWebsite() && !isOpening();
      // Their code, on its way before it is wanted: at once where they come up by themselves, and where a tap waits, once
      // the page has settled.
      if (shouldShowOnboarding() && meetsFirstSteps("welcome", readResumeStage() !== null)) setTimeout(() => void loadFirstSteps().catch(() => {}), waits ? 2500 : 0);
      const resume = resumedAt();
      if (resume && (!waits || readLocalSessionUser())) {
        if (alive) setStart(resume, true);
        return;
      }
      if (isOnboarded()) return;
      if (isTesting()) {
        if (alive) setStart("welcome");
        return;
      }
      try {
        const {
          data: { session },
        } = await createClient().auth.getSession();
        if (session) {
          const space = session.user.user_metadata?.purify_space;
          // What the account keeps of the answers (what they are looking
          // for) is taken where this device has none.
          // The answers about their faith are not in an account (his "yes
          // privacy", lib/onboarding/accountSync.ts), so this device asks.
          fillSpaceFromAccount(space);
          // A brand-new account, or one that answered this version on
          // another device: the first question, with no screen that says the
          // questions are new, which would not be true for either.
          const created = session.user.created_at ? Date.parse(session.user.created_at) : NaN;
          if (Date.now() - created < NEW_ACCOUNT_WINDOW_MS || accountAnsweredThisVersion(space)) {
            setResumeStage("assessment");
            if (alive) setStart("level", accountAnsweredThisVersion(space));
            return;
          }
          // An account from before this version of the questions. What it
          // answered then on this device, and its picks from another, are
          // what gets marked.
          if (alive) setStart("returning");
          return;
        }
      } catch {
        /* no session to read: fall through to the signed-out check */
      }
      // Signed out. A device that finished an earlier version is a reader who
      // is back, greeted as one, with what they answered then marked; anyone
      // else is a new visitor (1.9, his 110).
      if (!mobileWeb && !waits && shouldShowOnboarding() && alive) setStart(roadsBuilt() && finishedEarlierVersion() ? "returning" : "welcome");
    })();
    return () => {
      alive = false;
    };
  }, [pathname, setStart]);

  // "Open Purify", tapped on the front page: what waited comes up. Anyone with nothing to answer goes to Today, as the
  // link says, and so does a tablet, whose website asks nothing before there is an account.
  useEffect(() => {
    if (pathname !== "/") return;
    return onAskToOpen(() => {
      if (!isComputersWebsite() || readLocalSessionUser() || !shouldShowOnboarding()) return false;
      markOpening();
      setTapped(true);
      const resume = resumedAt();
      setStart(resume ?? (roadsBuilt() && finishedEarlierVersion() ? "returning" : "welcome"), resume !== null);
      return true;
    });
  }, [pathname, setStart]);

  if (first)
    return (
      <ClientErrorBoundary fallback={null} onError={() => (showFirst(null), showWelcome(first))}>
        <FirstSteps
          startAt={first}
          tapped={tapped}
          onDone={(end) => {
            setStart(null);
            endTurn("questions");
            // All the way back, they are in the middle of nothing: the next tap begins at the beginning.
            if (end.to === "back") {
              clearResumeStage();
              return clearOpening();
            }
            // Begin opens the first day, and going to it is taking it: the second waits for tomorrow. In the apps too, where
            // the welcome ended on Today: here the reader has pressed the day's own button.
            if (end.to === "first-day") {
              writeWeek(stepTaken(readWeek(), localDay(new Date())));
              router.push(end.href);
            } else if (!native && pathname !== DESKTOP_HOME) router.push(DESKTOP_HOME);
            clearOpening();
          }}
        />
      </ClientErrorBoundary>
    );
  if (!start) return null;
  return (
    <OnboardingFlow
      startAt={start}
      catechismAvailable={catechismAvailable}
      tapped={tapped}
      onDone={(dayOne, elsewhere) => {
        setStart(null);
        // Nothing opens by itself behind them for a minute (lib/ui/windowTurns.ts).
        endTurn("questions");
        // The apps land on Today, where the first-step card waits. The
        // website's home is the front page, so it goes straight to that
        // step. A skip stays where it is.
        if (dayOne && !native) {
          // With the roads on, that step is the first day of their week, and
          // going to it is taking it: the second day waits for tomorrow.
          if (roadsEnabled() && readRoad()) writeWeek(stepTaken(readWeek(), localDay(new Date())));
          router.push(dayOne.href);
        }
        // They were opening Purify: a skip does not leave them on the front page. One on their way elsewhere is let go,
        // and a sign-in brings them back to where they were.
        if (!dayOne && !elsewhere && isOpening()) router.push(DESKTOP_HOME);
        if (isOnboarded()) clearOpening();
      }}
    />
  );
}
