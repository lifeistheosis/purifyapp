// Sending the onboarding's counts (1.8): fire and forget, never in the way.
//
// What is counted and why is lib/onboarding/counting.ts. This file only
// sends, through apiFetch so the apps reach purifyapp.net (the same road the
// catechism's events take, components/catechism/events.ts), and decides when
// not to:
//
//   - a browser that is automation (a test run, a crawler) counts nothing;
//   - a device that has opened the admin counts nothing, so the owner's own
//     walks through the questions never land in the totals
//     (components/admin/AdminShell.tsx marks it);
//   - nor does a device in Testers mode (lib/onboarding/testing.ts), whatever
//     it is switched to or walks through;
//   - within one run of the questions, a screen or a question counts once,
//     so going back and forward is not a second reader. "What are you looking
//     for?" counts each of its picks once (1.8), each with its place.
//
// Coming back is counted by the device itself: the flow it finished is kept
// here (FinishedRecord), and on its day 2, 7 and 30 it says so once, with the
// answers it gave. The server never joins two visits.

import { apiFetch } from "@/lib/api/client";
import { isAutomatedAgent } from "@/lib/analytics/bot";
import { cleanTag } from "@/lib/analytics/tag";
import { isDesktopApp } from "@/lib/desktop/bridge";
import { nativePlatform } from "@/lib/platform/native";

import { isTesting } from "./testing";
import {
  COUNT_VERSION,
  eventBody,
  parseFinishedRecord,
  picksToCount,
  returnsDue,
  utcDay,
  type CountPlatform,
  type CountQuestion,
  type CountRoute,
  type CountStep,
  type FinishedRecord,
} from "./counting";
import { isCountedBackground, type Background, type DayOneKey, type Intent, type Level } from "./space";

const OFF_KEY = "purify:count.off";
const FINISHED_KEY = "purify:onboarding.counted";
// The link tag the visit came by, as AnalyticsTracker keeps it for the tab.
const VIA_KEY = "purify:via";

type Answers = { background?: Background; level?: Level; intent?: Intent };

/**
 * The answers as the counts may carry them. "Another Christian tradition"
 * (1.9, ./space.ts) is not on the server's closed list, and is not counted
 * until its sentence on the privacy page is agreed: a row from a reader who
 * tapped it says everything else and leaves that one answer off.
 */
function counted<A extends Answers>(answers: A): A {
  if (!answers.background || isCountedBackground(answers.background)) return answers;
  const rest = { ...answers };
  delete rest.background;
  return rest;
}

type OnboardingEvent =
  | { name: "onboarding_step"; props: { route: CountRoute; step: CountStep } }
  | { name: "onboarding_answer"; props: { route: CountRoute; question: CountQuestion; answer: string; place?: number } }
  | { name: "onboarding_skipped"; props: { route: CountRoute; at: CountStep } }
  | { name: "onboarding_finished"; props: { route: CountRoute; account: boolean } & Answers }
  | { name: "onboarding_dayone"; props: { route?: CountRoute; key: DayOneKey } & Answers }
  | { name: "onboarding_returned"; props: { route: CountRoute; day: 2 | 7 | 30 } & Answers };

/** The words already counted in this run of the questions. */
let seen = new Set<string>();

/** A new run of the questions: every screen and question may count once again. */
export function beginCountRun(): void {
  seen = new Set();
}

/** This device counts nothing from now on (the admin, opened here). */
export function markCountingOff(): void {
  try {
    window.localStorage.setItem(OFF_KEY, "1");
  } catch {
    /* storage blocked: nothing to mark */
  }
}

export function isCountingOff(): boolean {
  try {
    return window.localStorage.getItem(OFF_KEY) === "1";
  } catch {
    return true;
  }
}

function automated(): boolean {
  try {
    if (navigator.webdriver) return true;
    const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands
      ?.map((b) => b.brand)
      .join(", ");
    return isAutomatedAgent(navigator.userAgent, brands);
  } catch {
    return true;
  }
}

/**
 * May this device count at all: in a browser, not automation, not a device
 * the admin has been opened on, and not one in Testers mode. The screens'
 * counts ask the same (lib/analytics/screenCount.ts).
 */
export function countingAllowed(): boolean {
  return typeof window !== "undefined" && !isCountingOff() && !isTesting() && !automated();
}

/** The kind of device, as every count names it. */
export function countPlatform(): CountPlatform {
  return nativePlatform() ?? (isDesktopApp() ? "desktop" : "web");
}

/** The link tag this visit came by, if any (an ad's theme, an email). */
function door(): string | undefined {
  try {
    return cleanTag(window.sessionStorage.getItem(VIA_KEY)) ?? undefined;
  } catch {
    return undefined;
  }
}

/**
 * `v` is the version of the questions the count answers. `kept` is what the
 * device kept when it finished (that version, and the door it came by), for
 * counts made on a later visit.
 */
function send(event: OnboardingEvent, from: { v: number } | { kept: Pick<FinishedRecord, "v" | "door"> | null }): void {
  if (!countingAllowed()) return;
  const kept = "kept" in from ? from.kept : null;
  const body = eventBody(event, { v: kept?.v ?? ("v" in from ? from.v : COUNT_VERSION), platform: countPlatform(), door: kept ? kept.door : door() });
  void apiFetch("/api/track/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

/**
 * Count a screen, an answer or a skip, once per run of the questions. A
 * question counts its one answer once; "What are you looking for?" counts
 * each answer picked once.
 */
export function countOnboarding(
  event: Extract<OnboardingEvent, { name: "onboarding_step" | "onboarding_answer" | "onboarding_skipped" }>,
  v: number = COUNT_VERSION,
): void {
  const key =
    event.name === "onboarding_step"
      ? `step:${event.props.step}`
      : event.name === "onboarding_answer"
        ? event.props.question === "intent"
          ? `answer:intent:${event.props.answer}`
          : `answer:${event.props.question}`
        : "skipped";
  if (seen.has(key)) return;
  seen.add(key);
  // An answer the counts do not take is not sent (see `counted`).
  if (event.name === "onboarding_answer" && event.props.question === "background" && !isCountedBackground(event.props.answer)) return;
  send(event, { v });
}

/** Every pick of "What are you looking for?", each with its place in the order tapped. */
export function countPicks(route: CountRoute, picks: readonly Intent[], v: number = COUNT_VERSION): void {
  for (const { answer, place } of picksToCount(picks)) {
    countOnboarding({ name: "onboarding_answer", props: { route, question: "intent", answer, place } }, v);
  }
}

/**
 * The questions were finished: counted, and kept on the device so that its
 * coming back can be counted with these answers later.
 */
export function countFinished(route: CountRoute, given: Answers, account: boolean, v: number = COUNT_VERSION): void {
  if (seen.has("finished")) return;
  seen.add("finished");
  if (!countingAllowed()) return;
  const answers = counted(given);
  const d = door();
  send({ name: "onboarding_finished", props: { route, account, ...answers } }, { v });
  const record: FinishedRecord = { at: utcDay(new Date()), v, route, ...(d ? { door: d } : {}), ...answers, sent: [] };
  try {
    window.localStorage.setItem(FINISHED_KEY, JSON.stringify(record));
  } catch {
    /* storage blocked: the return days go uncounted */
  }
}

/** The Day 1 card's step was opened from Today. */
export function countDayOne(key: DayOneKey, given: Answers): void {
  if (typeof window === "undefined") return;
  const answers = counted(given);
  const record = readRecord();
  send(
    { name: "onboarding_dayone", props: { key, ...(record ? { route: record.route } : {}), ...answers } },
    { kept: record },
  );
}

/**
 * A reader made or signed in to an account from the card on Today
 * (components/onboarding/RoadCards.tsx, KeepCard): the answer the account
 * step has always counted ("account: signed in"), from the place the roads
 * ask it. Once, by the card's own mark. With the way in and the door the
 * device kept when it finished the questions.
 */
export function countAccountFromCard(): void {
  if (typeof window === "undefined") return;
  const record = readRecord();
  send(
    { name: "onboarding_answer", props: { route: record?.route ?? "new", question: "account", answer: "signed-in" } },
    { kept: record },
  );
}

function readRecord(): FinishedRecord | null {
  try {
    return parseFinishedRecord(window.localStorage.getItem(FINISHED_KEY));
  } catch {
    return null;
  }
}

/** On any page load: say once that this device came back on day 2, 7 or 30. */
export function countReturns(): void {
  if (typeof window === "undefined") return;
  // In Testers mode the device's own record is left as it is, its days unsent.
  if (isTesting()) return;
  const record = readRecord();
  if (!record) return;
  const due = returnsDue(record, utcDay(new Date()));
  if (!due.length) return;
  const answers: Answers = {
    ...(record.background ? { background: record.background } : {}),
    ...(record.level ? { level: record.level } : {}),
    ...(record.intent ? { intent: record.intent } : {}),
  };
  // Marked before it is sent: a device that cannot keep the mark says nothing,
  // rather than saying it came back on every visit.
  try {
    window.localStorage.setItem(FINISHED_KEY, JSON.stringify({ ...record, sent: [...record.sent, ...due] }));
  } catch {
    return;
  }
  for (const day of due) {
    send({ name: "onboarding_returned", props: { route: record.route, day, ...answers } }, { kept: record });
  }
}
