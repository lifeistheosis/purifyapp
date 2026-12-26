"use client";

// Are prayer campaigns open for this reader? The one answer every door to
// campaigns waits for (Pray together's section, You's rows, the menu).
//
// A closed build (./flags.ts) answers no at once and asks nobody. Any other
// build asks the server once a page load (app/api/campaigns/open): the
// server's own switch decides, so an app follows the website with no new
// store build, and while campaigns are open to testers alone the answer is
// yes only for their accounts.
//
// No until the server has said yes: a door is never drawn and then taken
// away.
//
// A server that could not be reached (no signal, or it failed) is not a
// server that said no. Every door reads both as "not yes", so nothing is
// drawn; a campaign's own page tells them apart (useCampaignsDoor), so an
// address opened with no signal says so and never that campaigns are closed.
// What was not heard is asked again by itself when the signal returns, or
// when the reader taps Try again.
//
// The same answer carries the parts of campaigns the server has switched on
// ("Prayed by many", pictures: lib/campaigns/parts.ts, which only the server
// can load). An app has no value of its own for a part: it is off until the
// server says it is on, so a part opens for every app the moment the website
// says so, with no new store build. One part is held back by the build as
// well: a store build cut without pictures never has them, whatever the
// server says (./partsHere.ts).

import { useEffect, useSyncExternalStore } from "react";

import { apiFetch } from "@/lib/api/client";

import { DOOR_MARK, DOOR_MARKED_NONE, KEPT_ANSWER_KEY } from "./doorPrepaint";
import { campaignsInBuild } from "./flags";
import { CAMPAIGN_PART_NAMES, type CampaignPart } from "./model";
import { partInThisBuild } from "./partsHere";

let answer: boolean | null = null;
let asking = false;
/** The server could not be reached for the answer: "not yes" for every door, and said as itself on a campaign's own page. */
let unreached = false;
/**
 * The last ask had no answer at all: the request itself failed, which is no connection, and not a server that answered
 * with a failure. The card that says the server was not reached says "No signal" at each Try again only then
 * (components/campaigns/CampaignsClosed.tsx; Gate 2.1-1, finding 1).
 */
let unanswered = false;
/** Whether the return of a signal is already being waited for, so it is waited for once. */
let listening = false;
/** The server has answered once in this page load: a page switch is held for the first answer alone (holdForCampaignsDoor). */
let heard = false;

// The server's last answer, kept on the device (Updates 18, Gate 2.0's
// Community settling, 2026-11-13). Community keeps the switch's place empty
// while it waits, so nothing moves when a yes comes; for a reader the server
// had told no, that place was kept for nothing and closed as the answer came,
// and the whole page moved up 77px after it had arrived. A no it gave this
// device last time lets Community draw no place from its first frame. Only a
// no is read before the server answers: a door is still drawn only on a live
// yes, and a campaign's own page still waits for the server.
const KEPT = KEPT_ANSWER_KEY;
let kept: "yes" | "no" | "none" | null = null;
function keptAnswer(): "yes" | "no" | "none" {
  if (kept === null) {
    try {
      const v = localStorage.getItem(KEPT);
      kept = v === "yes" || v === "no" ? v : "none";
    } catch {
      kept = "none";
    }
  }
  return kept;
}
function keepAnswer(open: boolean): void {
  kept = open ? "yes" : "no";
  try {
    localStorage.setItem(KEPT, kept);
  } catch {}
}
/** The parts the server said are on. None until it has answered, and none it did not name. */
let partsOn: ReadonlySet<CampaignPart> = new Set();
const waiting = new Set<() => void>();

/** Ask the server. `again` asks behind an answer that stands, which only Try again and the signal's return do (askCampaignsAgain). */
function ask(again = false): void {
  if (asking || (answer !== null && !again)) return;
  asking = true;
  void apiFetch("/api/campaigns/open")
    .then(async (res) => {
      // A no is an answer (404 while campaigns are closed for this reader). A server that fails gave none.
      if (!res.ok) return { open: false, on: new Set<CampaignPart>(), missed: res.status >= 500, silent: false };
      let told: unknown = null;
      try {
        told = ((await res.json()) as { parts?: unknown }).parts;
      } catch {
        told = null;
      }
      const said = (told && typeof told === "object" ? told : {}) as Record<string, unknown>;
      // Only a part this build knows and has, and only a plain yes.
      return { open: true, on: new Set(CAMPAIGN_PART_NAMES.filter((p) => said[p] === true && partInThisBuild(p))), missed: false, silent: false };
    })
    .catch(() => ({ open: false, on: new Set<CampaignPart>(), missed: true, silent: true }))
    .then(({ open, on, missed, silent }) => {
      answer = open;
      partsOn = on;
      unreached = missed;
      unanswered = silent;
      heard = true;
      // A server that was not reached said nothing to keep.
      if (!missed) keepAnswer(open);
      asking = false;
      if (missed) askWhenOnline();
      for (const cb of waiting) cb();
    });
}

/** What was not heard is asked again the moment the device has a signal, so a door opens with no reload. */
function askWhenOnline(): void {
  if (listening || typeof window === "undefined" || typeof window.addEventListener !== "function") return;
  listening = true;
  window.addEventListener(
    "online",
    () => {
      listening = false;
      askCampaignsAgain();
    },
    { once: true },
  );
}

/**
 * Ask the server again, for an answer that was never heard: by the reader's
 * own tap on Try again, or when the signal returns. A no the server gave is
 * not asked again: it stands for this page load, as a yes does.
 */
export function askCampaignsAgain(): void {
  if (!campaignsInBuild() || asking || !unreached) return;
  // Asked behind the card that says the server was not reached: the answer
  // that stands stays drawn until the new one comes, which says afresh
  // whether the server was reached. Until Updates 93 the pages were told
  // they were asking, so the card gave way to the door's waiting line and
  // came back a frame later: with no signal the read fails at once, and the
  // gate's walk saw a box drawn for one frame and dropped (Gate 4, /campaigns/
  // and four more). Every offline card asks again this way (the rule is in
  // lib/ui/__tests__/retryKeepsCard.test.ts).
  ask(true);
}

/** Wait for the answer, asking for it if nobody has. A closed build waits for nothing and asks nobody. Exported for the test that holds that. */
export function subscribeCampaignsOpen(cb: () => void): () => void {
  if (!campaignsInBuild()) return () => {};
  waiting.add(cb);
  ask();
  return () => {
    waiting.delete(cb);
  };
}
const subscribe = subscribeCampaignsOpen;

/** The answer as it stands: yes only once the server has said yes. Exported for the same test. */
export function campaignsOpenNow(): boolean {
  return campaignsInBuild() && answer === true;
}
const read = campaignsOpenNow;
const never = () => false;

/** Whether campaigns are open for this reader. False on the server, in a closed build, and until the server says yes. */
export function useCampaignsOpen(): boolean {
  return useSyncExternalStore(subscribe, campaignsInBuild() ? read : never, never);
}

const readAnswer = () => answer;
const closedAnswer = () => false as const;
const unasked = () => null;

// The door known shut before the first paint (Updates 78): what the page's
// pre-paint marked on <html> (./doorPrepaint.ts), which is the kept no or, on
// the website, a reader with no account while the server opens campaigns to
// its admins alone. Read once: the mark is set before the page is drawn.
let markedNone: boolean | null = null;
function doorMarkedNone(): boolean {
  if (markedNone === null) {
    try {
      markedNone = document.documentElement.getAttribute(DOOR_MARK) === DOOR_MARKED_NONE;
    } catch {
      markedNone = false;
    }
  }
  return markedNone;
}

const readAnswerOrKnownNo = () => answer ?? (keptAnswer() === "no" || doorMarkedNone() ? false : null);

/** The switch's answer as it stands (below). Exported for the test that holds it. */
export function campaignsAnswerForSwitchNow(): boolean | null {
  return campaignsInBuild() ? readAnswerOrKnownNo() : false;
}

/**
 * Community's switch: the answer, or, until the server has said, a no the
 * device already knows: the one the server gave it last time (KEPT, above),
 * or the one the page's pre-paint marked (doorMarkedNone). Null until then
 * otherwise, and on the server, so nothing is baked into a page's HTML; the
 * HTML's held place is hidden under the same mark (app/globals.css).
 */
export function useCampaignsAnswerForSwitch(): boolean | null {
  return useSyncExternalStore(subscribe, campaignsAnswerForSwitchNow, campaignsInBuild() ? unasked : closedAnswer);
}

/**
 * On the first launch, with no answer kept yet, ask for it as the app opens,
 * so Community, when the reader first goes there, already knows. Mounted once,
 * by the root frame (components/layout/RootFrame.tsx), which every screen has,
 * Today among them. Until Updates 88 it was the (app) frame's, which Today is
 * outside: a cold start at Today asked nothing, the first switch into Community
 * asked as Community was drawn, and the no closed the switch's held place, 77px
 * in one frame with motion reduced, measured on the export (docs/handoffs/
 * updates-88.md). Asks nobody in a closed build, nor once an answer is kept
 * (Community asks again itself).
 */
export function useAskCampaignsAtFirstLaunch(): void {
  useEffect(() => {
    if (campaignsInBuild() && keptAnswer() === "none") ask();
  }, []);
}

/**
 * The same answer for a campaign's own pages, which must tell "not asked yet"
 * from "no": null until the server has answered, then yes or no. A closed
 * build answers no at once (and its pages are not found on the server before
 * this is ever reached).
 */
export function useCampaignsAnswer(): boolean | null {
  return useSyncExternalStore(subscribe, campaignsInBuild() ? readAnswer : closedAnswer, campaignsInBuild() ? unasked : closedAnswer);
}

/** Whether the last ask had no answer at all (no connection). Exported for the test that holds it. */
export function campaignsUnansweredNow(): boolean {
  return campaignsInBuild() && unanswered;
}

/** The same, for the card that says the server was not reached: "No signal" at each Try again only for a lost signal. */
export function useCampaignsUnanswered(): boolean {
  return useSyncExternalStore(subscribe, campaignsUnansweredNow, never);
}

/** What a campaign's own page is to draw: the campaign, a wait, that campaigns are not open, or that the server was not reached. */
export type CampaignsDoor = "asking" | "open" | "closed" | "unreached";

/** The door as it stands. Exported for the test that holds it. */
export function campaignsDoorNow(): CampaignsDoor {
  if (!campaignsInBuild()) return "closed";
  return answer === null ? "asking" : answer ? "open" : unreached ? "unreached" : "closed";
}
const askingDoor = () => "asking" as const;
const closedDoor = () => "closed" as const;

/**
 * The same answer for a campaign's own pages, with the one thing a door
 * elsewhere does not need to know: whether a "not yes" is the server's no, or
 * a server that was not reached. A closed build is closed at once.
 */
export function useCampaignsDoor(): CampaignsDoor {
  return useSyncExternalStore(subscribe, campaignsDoorNow, campaignsInBuild() ? askingDoor : closedDoor);
}

/** Whether the server has switched a part on, as it stands. Exported for the test that holds it. */
export function campaignPartNow(part: CampaignPart): boolean {
  return campaignsInBuild() && answer === true && partsOn.has(part);
}

/**
 * Whether a part of campaigns is on for this reader: "Prayed by many", or
 * pictures. False on the server, in a closed build, until the server has
 * answered, and whenever it has not said yes.
 */
export function useCampaignPart(part: CampaignPart): boolean {
  return useSyncExternalStore(
    subscribe,
    campaignsInBuild() ? () => campaignPartNow(part) : never,
    never,
  );
}

/** The longest a page switch holds the page being left while the door is asked: the signed pages' bound (lib/auth/signedHold.ts). */
export const DOOR_HOLD_MS = 600;

let hold: { over: boolean; wait: Promise<void> } | null = null;

/**
 * The wait a campaign page's door holds a page switch on, or null when it is
 * not to hold (1.9, Updates 90). Until now the door drew an empty box 60% of
 * the screen high while it asked the server, so a switch into a campaign's
 * page stood empty for as long as the answer took. Now the door, mounted by a
 * switch, suspends on this, and React keeps the page being left on the
 * screen (with no new boundary above the door: components/layout/
 * ArrivalBoundary.tsx) until the answer comes or DOOR_HOLD_MS passes. Past
 * the bound the door draws its own waiting line, so a slow line never holds
 * the screen still.
 *
 * Only the first answer of a page load is held for: once the server has
 * answered, an answer asked again (Try again, the signal's return) is asked
 * on a page already drawn, which must never suspend. A closed build holds
 * nothing.
 */
export function holdForCampaignsDoor(): Promise<void> | null {
  if (!campaignsInBuild() || heard || answer !== null) return null;
  if (!hold) {
    const entry: { over: boolean; wait: Promise<void> } = { over: false, wait: Promise.resolve() };
    entry.wait = new Promise<void>((resolve) => {
      const end = () => {
        if (entry.over) return;
        entry.over = true;
        waiting.delete(end);
        resolve();
      };
      waiting.add(end);
      setTimeout(end, DOOR_HOLD_MS);
    });
    hold = entry;
    ask();
  }
  return hold.over ? null : hold.wait;
}

/** Test seam: forget the answer. */
export function __forgetCampaignsOpen(): void {
  heard = false;
  hold = null;
  kept = null;
  markedNone = null;
  answer = null;
  asking = false;
  unreached = false;
  unanswered = false;
  listening = false;
  partsOn = new Set();
}
