"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ClergyJurisdiction, ClergyParish, ClergyWhere } from "@/components/onboarding/ClergySteps";
import { LookingFor } from "@/components/onboarding/LookingFor";
import { WhereFrom, WhereFromSky } from "@/components/onboarding/WhereFrom";
import { reached as abReached } from "@/lib/ab/device";
import { countAccountIfNew, markAccountFrom } from "@/lib/analytics/moreCount";
import { writeCalendarStyleDefault } from "@/lib/calendar/styleDefault";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { useChurch, useCourseOrder } from "@/lib/calendar/useChurch";
import { useTodayAtOnce } from "@/lib/calendar/useToday";
import { cn } from "@/lib/cn";
import { frontDay } from "@/lib/marketing/frontDays";
import { startReadyAhead } from "@/lib/nav/readyAhead";
import { saveSpaceToAccount } from "@/lib/onboarding/accountSync";
import { NO_ANSWERS, OTHER, TYPED_MAX, isClergyRole, isClergyStep, type ClergyAnswers, type Role } from "@/lib/onboarding/clergy";
import { fileClergyRequest } from "@/lib/onboarding/clergyRequest";
import { beginCountRun, countFinished, countOnboarding, countPicks } from "@/lib/onboarding/count";
import { FIRST_STEPS_COUNT_VERSION as V, routeFor, type CountQuestion } from "@/lib/onboarding/counting";
import { countedStep, firstSteps, leaveFirstSteps, questionOf, readFirstMark, readSeen, stepBefore, writeFirstMark, type FirstStart, type FirstStep } from "@/lib/onboarding/firstSteps";
import { firstDayPicture } from "@/lib/onboarding/firstPictures";
import { FIRST_STEPS_CHURCH } from "@/lib/onboarding/flags";
import { leanOf, roadOf } from "@/lib/onboarding/road";
import { ROAD_PILLS, depthFor, focusesFor, togglePick, type Background, type Intent, type Level } from "@/lib/onboarding/space";
import {
  clearResumeStage,
  markOnboarded,
  readBackground,
  readClergy,
  readIntents,
  readLevel,
  readReturning,
  readRole,
  setResumeStage,
  writeBackground,
  writeClergy,
  writeDepth,
  writeFastingRule,
  writeFocus,
  writeIntents,
  writeKeep,
  writeLevel,
  writeReturning,
  writeRole,
  writeWeek,
} from "@/lib/onboarding/state";
import { previewSignedOut } from "@/lib/onboarding/testing";
import { NEW_WEEK, WEEK_STEPS, localDay, planFirstWeek } from "@/lib/onboarding/week";
import { churchAnswerKept, churchSays, mayBeClergy, type ChurchAnswer } from "@/lib/onboarding/yourChurch";
import { isDesktopApp } from "@/lib/desktop/bridge";
import { isNativeClient } from "@/lib/platform/native";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { clearReminderWish } from "@/lib/push/wish";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { markMoved } from "@/lib/ui/markMoved";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/ui/overlay";

import { ClergyRole } from "./ClergyRole";
import { Account, Finish, FirstWeek, HEADING, OnePrayer, PRAYER_PICTURE, TodayChurch } from "./Screens";
import { Side, daySide } from "./Side";
import { useWideSteps } from "./useWideSteps";
import { YourChurch } from "./YourChurch";

/** One tap that answers and moves on: long enough to see the answer taken. */
const AUTO_ADVANCE_MS = 420;

const hasAccount = () => !!readLocalSessionUser() && !previewSignedOut();

const ASKS: Partial<Record<FirstStep, string>> = {
  background: "onboard.background.title",
  intent: "onboard.intent.lookingFor",
  clergyWhere: "onboard.clergy.whereTitle",
  clergyJurisdiction: "onboard.clergy.jurisdictionTitle",
  clergyParish: "onboard.clergy.parishTitle",
};

/** Tab goes round inside the steps, and never out into the page that lies under them. The website's word about less motion
 *  (components/ui/MotionNotice.tsx) stands over them, so its two buttons are part of the round. */
function keepTab(root: HTMLElement | null, e: KeyboardEvent) {
  if (e.key !== "Tab" || !root) return;
  const note = document.querySelector<HTMLElement>("[data-foot-bar][role='status']");
  const stops = [...focusablesIn(root), ...(note ? focusablesIn(note) : [])].filter((el) => getComputedStyle(el).visibility !== "hidden");
  e.preventDefault();
  stops[nextIndex(stops.length, stops.indexOf(document.activeElement as HTMLElement), e.shiftKey)]?.focus();
}

/** Where the reader goes as the steps close: their first day, Today, a page they chose, or back to where they were. */
export type FirstStepsEnd = { to: "first-day"; key: string; href: string } | { to: "today" } | { to: "back" };

/**
 * A new reader's first steps (2.1's website; his note 26): one short prayer, its finish, the account, where they come
 * from, their Church, what they are looking for, and their first week. Who meets them is lib/onboarding/firstSteps.ts;
 * what each step is and why, docs/plans/v2.1/desktop/first-steps/README.md.
 *
 * Every answer is kept as it is given, with the names the welcome (../OnboardingFlow.tsx) keeps them under, so the rest
 * of Purify reads one thing. So is the step itself: a page loaded again, and a sign-in that leaves it, go on right here.
 */
export function FirstSteps({
  startAt,
  tapped = false,
  onDone,
}: {
  startAt: FirstStart;
  /** They came up at a tap (lib/onboarding/openPurify.ts): the keyboard and a screen reader go on in here. */
  tapped?: boolean;
  /** Fires once the steps have faded. */
  onDone: (end: FirstStepsEnd) => void;
}) {
  const { t } = useTranslate();
  const [kept] = useState(readFirstMark);
  const from = kept?.from ?? startAt;
  const route = kept?.route ?? routeFor(startAt);
  const [onChurch] = useState(() => (isNativeClient() || isDesktopApp() ? FIRST_STEPS_CHURCH.apps : FIRST_STEPS_CHURCH.website));
  const [signedIn, setSignedIn] = useState(hasAccount);

  const [background, setBackground] = useState<Background | null>(() => (kept ? readBackground() : null));
  const [church, chooseChurch] = useChurch();
  const [level, setLevel] = useState<Level | null>(() => (kept ? readLevel() : null));
  const [returning, setReturning] = useState(() => (kept ? readReturning() : false));
  const [picks, setPicks] = useState<Intent[]>(() => (kept ? readIntents() : []));
  const [clergyOpen, setClergyOpen] = useState(() => !!kept && (isClergyRole(readRole()) || kept.at === "role" || isClergyStep(kept.at)));
  const [role, setRole] = useState<Role | null>(() => (kept ? readRole() : null));
  const [clergy, setClergy] = useState<ClergyAnswers>(() => (kept ? readClergy() : NO_ANSWERS));

  const steps = useMemo(
    () => firstSteps({ startAt: from, church: onChurch, clergy: clergyOpen, role, country: clergy.country }),
    [from, onChurch, clergyOpen, role, clergy.country],
  );
  const [step, setStep] = useState<FirstStep>(() => {
    const at = kept && steps.includes(kept.at) ? kept.at : steps[0];
    // Back from a sign-in that left the page.
    return at === "account" && hasAccount() ? "background" : at;
  });
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [exiting, setExiting] = useState(false);
  const [seenBefore] = useState(readSeen);
  const seen = useRef<FirstStep[]>(seenBefore);
  // One answer, one advance: a second tap during the pause must not skip the next step.
  const advancing = useRef(false);
  const scroller = useRef<HTMLDivElement>(null);

  // The reader's own day, by the calendar and the Church they keep at this moment.
  const today = useTodayAtOnce();
  const [style] = useCalendarStyleDefault();
  const order = useCourseOrder();
  // Their Church's day, on the Church's step and, beside a priest's or a deacon's own questions, on a computer.
  const onDay = step === "church" || step === "role" || isClergyStep(step);
  const needsDay = step === "today" || onDay;
  const day = useMemo(() => (today && needsDay ? frontDay(localDay(today), style, order) : null), [today, needsDay, style, order]);

  const answer = churchAnswerKept({ church: level ? church : null, level, returning }, background);

  const countAnswer = useCallback((question: CountQuestion, given: string) => countOnboarding({ name: "onboarding_answer", props: { route, question, answer: given } }, V), [route]);

  useEffect(() => {
    lockBodyScroll();
    beginCountRun();
    const onKey = (e: KeyboardEvent) => keepTab(scroller.current, e);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      unlockBodyScroll();
    };
  }, []);

  // Each step: kept on the device, counted once in a whole run (a page loaded again is the same reader), opened at its
  // top, and named to a screen reader.
  useEffect(() => {
    const counted = countedStep(step);
    if (!seen.current.includes(step)) {
      seen.current.push(step);
      if (counted) countOnboarding({ name: "onboarding_step", props: { route, step: counted } }, V);
    }
    writeFirstMark({ at: step, from, route, seen: seen.current });
    if (step === "account") markAccountFrom("questions");
    // From the account on, a sign-in may leave the page: whoever asks whether someone is in the middle is told so.
    if (step !== "today" && step !== "prayer" && step !== "finish") setResumeStage("assessment");
  }, [step, from, route]);
  const moved = useRef(false);
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
    if (moved.current || tapped) scroller.current?.focus({ preventScroll: true });
    moved.current = true;
  }, [step, tapped]);

  // The prayer's picture, asked for while the church is up.
  useEffect(() => {
    if (step === "today") new Image().src = PRAYER_PICTURE;
  }, [step]);

  const go = useCallback((to: FirstStep, back = false) => {
    setDir(back ? "back" : "fwd");
    setStep(to);
  }, []);
  const next = useCallback(() => {
    const to = steps[steps.indexOf(step) + 1];
    if (to) go(to);
  }, [steps, step, go]);

  const close = useCallback(
    (end: FirstStepsEnd) => {
      setExiting(true);
      window.setTimeout(() => onDone(end), 420);
    },
    [onDone],
  );
  const before = stepBefore(steps, step, signedIn);
  // Back at the very first step, after a tap on the front page, is the front page. Nothing was answered yet.
  const leaves = !before && tapped && from === "welcome";
  const back = () => {
    if (before) go(before, true);
    else if (leaves) {
      leaveFirstSteps(seen.current);
      close({ to: "back" });
    }
  };
  // The phone's own Back, on Android, is the arrow. At the very first step it does nothing, as on a page with nothing
  // behind it, and the page that lies under the steps never moves.
  useAndroidBack(!exiting, back);

  function advanceSoon(to?: FirstStep) {
    advancing.current = true;
    window.setTimeout(() => {
      advancing.current = false;
      go(to ?? steps[steps.indexOf(step) + 1]);
    }, AUTO_ADVANCE_MS);
  }

  // An account made by email. On the front page the steps go on where they stand, and what lies under them is read again
  // with the account; loaded again, that page would show itself between two questions. From /signup, which is closed to
  // whoever is signed in, it is the front page that opens, and they go on there.
  const router = useRouter();
  const onFront = usePathname() === "/";
  const sent = useRef(false);
  const signedInByEmail = () => (onFront ? router.refresh() : window.location.assign("/"));

  // A sign-in that ends without leaving the page (the apps' own browser) moves on by itself. Only state is set in the
  // callback: an auth call made inside onAuthStateChange never returns.
  useEffect(() => {
    if (step !== "account") return;
    const { data } = createClient().auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" || (sent.current && !onFront)) return;
      countAnswer("account", "signed-in");
      // Said at once: this page may never be loaded again (FirstRunGate.tsx says it on a page load).
      countAccountIfNew(session?.user.created_at);
      setSignedIn(true);
      go("background");
    });
    return () => data.subscription.unsubscribe();
  }, [step, countAnswer, go, onFront]);
  // And one that left it (Google and Apple in a browser) is told of here, once: the step it left from is behind them now.
  useEffect(() => {
    if (kept?.at === "account" && hasAccount()) countAnswer("account", "signed-in");
  }, [kept, countAnswer]);

  // --- The answers --------------------------------------------------------

  function chooseBackground(b: Background) {
    if (advancing.current) return;
    setBackground(b);
    writeBackground(b);
  }

  /** What the answer about their Church says of them, kept where the rest of Purify reads it. */
  function setSays(given: ChurchAnswer, from: Background | null, asClergy = false) {
    const says = churchSays(given, from, asClergy);
    if (says.church !== church) chooseChurch(says.church);
    // A Church brings its own calendar; without one a new reader keeps the New.
    if (!says.church) writeCalendarStyleDefault("new");
    writeFastingRule(says.fasting);
    setLevel(says.level);
    writeLevel(says.level);
    writeDepth(depthFor(says.level));
    setReturning(says.returning);
    writeReturning(says.returning);
    return says;
  }

  function leaveChurch() {
    if (!answer) return;
    // Said again as they leave: they may have changed where they come from since it was picked. A priest or a deacon who
    // came back here goes on through their own screens.
    const ordained = clergyOpen && isClergyRole(role) && mayBeClergy(answer, background);
    countAnswer("level", setSays(answer, background, ordained).level);
    if (!ordained) {
      setClergyOpen(false);
      // What they said of being a priest goes with it, so no request for the seal is sent for them (clergyRequest.ts).
      setRole(null);
      writeRole(null);
    }
    go(ordained ? "role" : "intent");
  }

  // The clergy's question behind its quiet line, for the few it is for. A priest or a deacon is practicing.
  function openClergy() {
    if (advancing.current || !answer) return;
    countAnswer("level", setSays(answer, background, true).level);
    setClergyOpen(true);
    advanceSoon("role");
  }
  function chooseRole(r: Role) {
    if (advancing.current) return;
    setRole(r);
    writeRole(r);
    // A layman after all: what they said of their Church stands as it was.
    if (r === "layman" && answer) setSays(answer, background);
    advanceSoon(r === "layman" ? "intent" : "clergyWhere");
  }
  function saveClergy(answers: ClergyAnswers) {
    setClergy(answers);
    writeClergy(answers);
  }

  function toggleIntent(i: Intent) {
    const nextPicks = togglePick(picks, i);
    setPicks(nextPicks);
    writeIntents(nextPicks);
    writeFocus(focusesFor(nextPicks));
  }

  // --- The week, and the end ------------------------------------------------

  const intent = picks[0] ?? null;
  const planned = useMemo(() => {
    const road = roadOf({ background, level, intent, returning });
    if (!today || !road || step !== "week") return null;
    return planFirstWeek({ road, lean: leanOf(intent), level, picks, inParish: church !== null }, localDay(today));
  }, [today, step, background, level, intent, returning, picks, church]);
  const week = planned?.map((key) => WEEK_STEPS[key]) ?? [];

  /** `done`: they came to their week. Skip before it leaves everything they have not answered unasked, as it always did. */
  function finish(done: boolean, end: FirstStepsEnd) {
    if (exiting) return;
    markOnboarded();
    if (done && planned) writeWeek({ ...NEW_WEEK, plan: planned });
    clearResumeStage();
    clearReminderWish();
    void saveSpaceToAccount({ finished: true });
    void fileClergyRequest();
    // The reminders are not asked here. Someone with an account is offered them on Today, after a first day
    // (../RoadCards.tsx, KeepCard); someone without one meets the same card, with the account first.
    if (done && signedIn) writeKeep("in");
    if (done) {
      abReached("finished");
      const answers = { ...(background ? { background } : {}), ...(level ? { level } : {}), ...(intent ? { intent } : {}) };
      void createClient()
        .auth.getSession()
        .then(
          ({ data }) => countFinished(route, answers, !!data.session, V),
          () => countFinished(route, answers, false, V),
        );
    } else {
      // From a priest's or deacon's own screens it counts at the question before them, so the count never says who left.
      countOnboarding({ name: "onboarding_skipped", props: { route, at: countedStep(step) ?? "role" } }, V);
    }
    startReadyAhead();
    close(end);
  }
  const skip = () => finish(step === "week", { to: "today" });

  // A computer's left side: the icon beside the prayer and the account, the day beside the Church, day one's beside the week.
  const wide = useWideSteps();
  const lead = week[0] ? firstDayPicture(week[0].key, intent) : null;
  const side =
    step === "prayer" || step === "account" ? { src: PRAYER_PICTURE, alt: t("onboard.first.icon"), focus: "50% 0%" }
    : onDay ? daySide(day)
    : step === "week" && lead ? { ...lead, alt: "" }
    : null;

  const question = questionOf(step);
  // The prayer and the account have their own way past, and the finish passes by itself.
  const skippable = step !== "prayer" && step !== "account" && step !== "finish";
  const bare = step === "today" || step === "finish";
  // The welcome's own screens keep their headings' names to themselves, so here the question itself names the step.
  const asks = ASKS[step];

  return (
    <div
      ref={scroller}
      role="dialog"
      aria-modal="true"
      aria-labelledby={asks ? undefined : HEADING}
      aria-label={asks ? t(asks) : undefined}
      tabIndex={-1}
      data-first-steps={step}
      data-fs-wide=""
      onScroll={markMoved}
      className={cn(
        "fs-in fixed inset-0 isolate z-[100] flex flex-col bg-night text-paper outline-none [overflow-anchor:none]",
        // Every step scrolls whole when the window is lower than what it holds: a phone on its side, or text made large.
        "overflow-y-auto safe-pb-edge",
        exiting && "ob-exit",
      )}
    >
      <span aria-hidden className={cn("fs-clock", step === "today" && "dark-island")} />
      {step === "background" ? <WhereFromSky /> : null}
      {wide ? <Side picture={side} day={onDay ? day : null} /> : null}
      {bare ? null : (
        <div className="fs-top relative z-10 flex shrink-0 items-center gap-3 px-3">
          <button
            type="button"
            onClick={back}
            aria-label={t("onboard.back")}
            className={cn("inline-flex size-11 shrink-0 items-center justify-center rounded-full text-paper transition-colors rtl:-scale-x-100", !before && !leaves && "invisible")}
          >
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
              <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span aria-hidden className={cn("mx-auto flex max-w-md flex-1 gap-1.5 transition-opacity duration-300 motion-reduce:transition-none", !question && "opacity-0")}>
            {[1, 2, 3].map((n) => (
              <span key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-paper/16">
                <span className={cn("fs-part block h-full rounded-full bg-paper", question && n <= question ? "" : "fs-part-ahead")} />
              </span>
            ))}
          </span>
          <button
            type="button"
            onClick={skip}
            disabled={!skippable}
            className="inline-flex min-h-11 shrink-0 items-center rounded-pill px-3 font-sans text-caption font-medium text-paper transition-colors disabled:invisible"
          >
            {t("onboard.skip")}
          </button>
        </div>
      )}
      <div key={step} data-first-screen={step} className={cn("relative flex flex-1 shrink-0 basis-auto flex-col", bare || step === "prayer" || step === "week" ? null : dir === "fwd" ? "ob-step-fwd" : "ob-step-back")}>
        {step === "today" && <TodayChurch day={day} onBegin={next} onSkip={skip} />}
        {step === "prayer" && <OnePrayer onAmen={next} onNotNow={() => go(signedIn ? "background" : "account")} />}
        {step === "finish" && <Finish onPass={() => go(signedIn ? "background" : "account")} />}
        {step === "account" && (
          <Account
            onSend={() => (sent.current = true)}
            onSignedIn={signedInByEmail}
            onWithout={() => {
              countAnswer("account", "without");
              next();
            }}
          />
        )}
        {step === "background" && (
          <div className="fs-from mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-6 pt-12 md:max-w-2xl md:justify-center md:pt-0 [@media(max-height:700px)]:pb-3 [@media(max-height:700px)]:pt-0">
            <WhereFrom
              answer={background}
              pills={ROAD_PILLS}
              preferLast={wide}
              onChoose={chooseBackground}
              onContinue={() => {
                if (!background) return;
                countAnswer("background", background);
                next();
              }}
              onPreferNot={() => {
                if (advancing.current) return;
                chooseBackground("prefer-not");
                countAnswer("background", "prefer-not");
                advanceSoon();
              }}
            />
          </div>
        )}
        {step === "church" && <YourChurch background={background} answer={answer} day={day} onAnswer={(a) => void setSays(a, background)} onContinue={leaveChurch} onClergy={openClergy} />}
        {step === "role" || isClergyStep(step) ? (
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-6 pt-5 md:justify-center">
            {step === "role" && <ClergyRole role={role} onChoose={chooseRole} />}
            {step === "clergyWhere" && (
              <ClergyWhere
                country={clergy.country}
                onChoose={(c) => {
                  if (advancing.current) return;
                  saveClergy(c === clergy.country ? clergy : { ...NO_ANSWERS, country: c });
                  advanceSoon("clergyJurisdiction");
                }}
              />
            )}
            {step === "clergyJurisdiction" && clergy.country && (
              <ClergyJurisdiction
                country={clergy.country}
                jurisdiction={clergy.jurisdiction}
                otherName={clergy.otherJurisdiction}
                onChoose={(j) => {
                  if (advancing.current) return;
                  saveClergy({ ...clergy, jurisdiction: j });
                  if (j !== OTHER) advanceSoon();
                }}
                onOtherName={(name) => saveClergy({ ...clergy, otherJurisdiction: name.slice(0, TYPED_MAX) })}
                onContinue={next}
              />
            )}
            {step === "clergyParish" && <ClergyParish jurisdiction={clergy.jurisdiction} parish={clergy.parish} onPick={(parish) => saveClergy({ ...clergy, parish })} onContinue={next} />}
          </div>
        ) : null}
        {step === "intent" && (
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pt-5 md:max-w-2xl md:justify-center md:py-6 fs-all">
            <LookingFor
              roomy
              picks={picks}
              onToggle={toggleIntent}
              onContinue={() => {
                if (!intent) return;
                countPicks(route, picks, V);
                next();
              }}
            />
          </div>
        )}
        {step === "week" && today && week.length ? (
          <FirstWeek week={week} today={localDay(today)} first={intent} onBegin={() => finish(true, { to: "first-day", key: week[0].key, href: week[0].href })} />
        ) : null}
      </div>
    </div>
  );
}
