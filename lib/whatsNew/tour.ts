// The guided tour of what a release brings (1.8, the owner's note 49 of build
// 80): "users who are already signed in also whoever updates their app gets
// animated pop up on their screen referring to the new update and they can
// click see whats new and it guides you through the app highlighting what is
// new etc and they can click skip to cancel the guided updated explaining
// mode".
//
// This file is the tour as data, and the arithmetic of moving through it.
// Who is offered it, and what the device keeps, is ./tourState.ts. The store
// the screens share is ./tourStore.ts. The layer that moves between screens
// and lights each element is components/whats-new/tour/TourLayer.tsx, and
// its look is components/whats-new/tour/TourLook.tsx with the "tour-" rules
// in app/globals.css: the look can be replaced without touching any of this.
//
// A STEP names a page, an element on it and two catalog keys. The element is
// the one carrying data-tour="<target>". The tour goes to the page with the
// app's own client navigation (so the export and the apps move offline), waits
// for the element, and lights it. It waits for the page rather than for a
// clock: while the page is still arriving (its skeleton, its parts drawn one
// after another) the tour waits, and only a page that has come and gone still
// without the element (a screen not in this build, or one not drawn for this
// reader) is passed over, so the tour is never stuck on it
// (./tourDom.ts, lookVerdict).
//
// No React and no DOM here, so all of it is tested in node
// (lib/whatsNew/__tests__/tour.test.ts).

import manifest from "@/data/library/new.json";
import { christmasSeason } from "@/lib/reader/christmas";

import { isTold } from "./opens";
import { CURRENT_VERSION, featureRelease } from "./version";

/** The attribute that marks what a step lights: data-tour="<target>". */
export const TOUR_ATTR = "data-tour";

export type TourStep = {
  /** Unique in its tour, and the name the pop-up's highlights use. */
  id: string;
  /**
   * The page the step lives on, as the app's own address ("/theology"). Null
   * for something drawn on every page (a player): it is looked for on the
   * page the reader is already on.
   */
  route: string | null;
  /** The element to light: the one carrying data-tour="<target>". */
  target: string;
  /** Catalog keys: a title, and the stop's one line of the story. */
  title: string;
  body: string;
  /**
   * The line where Purify Plus is not enforced for this reader: a build whose
   * store's Plus switch is off, where every feature is open and nothing is
   * sold (lib/entitlements/entitlements.ts, plusEnforcedFor; the iPhone app
   * has sold Plus since 1.8). Only on a stop whose `body` names Purify Plus,
   * so a reader is never told something is Plus's that is free for them.
   */
  bodyFree?: string;
  /**
   * The lit element takes taps while the step is shown, so the reader can try
   * it (Community's switch). Only for an element that stays on its page when
   * used: a tap that leaves the page ends the tour.
   */
  tryIt?: boolean;
  /**
   * Its screen is being built beside the tour and its element is not marked
   * yet. The tour passes over it without looking, and the pop-up does not
   * name it. lib/whatsNew/__tests__/tour.test.ts holds this true: a step
   * whose data-tour is placed must lose it in the same commit.
   */
  awaiting?: true;
  /**
   * The stop is the season's: shown only through it (December 2026, by the phone's own calendar,
   * lib/reader/christmas.ts), when its look's shelf stands in Reading mode and its line is true. Out
   * of it the step is passed over from the start and never counted, as an awaiting one is, so the
   * tour never waits on a page with nothing to light (build 108 note 3).
   */
  season?: true;
};

export type Tour = {
  /** The release it belongs to, "1.8". Its patches (1.8.1) share it. */
  version: string;
  /**
   * How its title page and close look. "night" (1.8, 1.9): the intro's night, its stars and
   * horizon, and the release's number large. "welcome" (from 2.0): plain dark, the cross alone,
   * and the reader greeted by the name on their account where the number stood (his word of
   * 2026-12-05, "welcome back, whatever the name they put, or welcome back just in general",
   * and his yes the same day to plain dark: the night goes). Left out, "night".
   */
  look?: "night" | "welcome";
  /** The pop-up's name and its one line, catalog keys. */
  name: string;
  line: string;
  /** Two or three step ids the pop-up names under its line. */
  highlights: readonly string[];
  steps: readonly TourStep[];
};

/**
 * 1.8, told as the story of 1.8 (the owner's pick B of sheet r3-14,
 * 2026-10-31): the eight stops the sheet draws, in its order, each a page of
 * the story. One search, the saint web, Community's two rooms, the New
 * Testament read aloud, the Theology path, the atlas, a saint's words as a
 * picture, and Settings. Chants are left out until their rights are settled,
 * as the sheet leaves them out; the player's pill is told within the New
 * Testament's page, as the sheet tells it, so no stop depends on something
 * playing.
 *
 * `body` is the stop's line of the story (tour.story.*), and the title page
 * names the first three, as the sheet's title page does.
 */
const TOUR_1_8: Tour = {
  version: "1.8",
  name: "whatsnew.highlights.eyebrow",
  line: "whatsnew.highlights.title",
  highlights: ["search", "saint-web", "community"],
  steps: [
    {
      id: "search",
      route: "/",
      target: "search",
      title: "tour.step.search.title",
      body: "tour.story.search",
    },
    {
      id: "saint-web",
      route: "/saints/john-chrysostom",
      target: "saint-web",
      title: "tour.step.saintWeb.title",
      body: "tour.story.saintWeb",
    },
    {
      id: "community",
      route: "/community",
      target: "community-halves",
      title: "tour.step.community.title",
      body: "tour.story.community",
      tryIt: true,
    },
    {
      id: "listen",
      route: "/bible/matthew/1",
      target: "listen",
      title: "tour.step.listen.title",
      body: "tour.story.listen",
    },
    {
      id: "theology",
      route: "/theology",
      target: "theology-path",
      title: "tour.step.theology.title",
      body: "tour.story.theology",
    },
    { id: "atlas", route: "/history", target: "atlas", title: "history.map.title", body: "tour.story.atlas" },
    {
      id: "quote-picture",
      route: "/",
      target: "quote-picture",
      title: "tour.step.quote.title",
      body: "tour.story.quote",
    },
    {
      id: "settings",
      route: "/settings",
      target: "settings-panels",
      title: "tour.step.settings.title",
      body: "tour.story.settings",
    },
  ],
};

/**
 * 1.9, told the way 1.8 was (his note 49 of build 80 asks a tour of every
 * release), after the release's own line: "Keep a journal by the Church's
 * day, and go deeper into every verse." Six stops, in the order of the note:
 * the journal's page for the day, a verse opened, the six Bibles to
 * download, the new reading plans, the Creed by council, and History's great
 * events in their pictures. Each is a line of the 1.9 note that is lit in
 * the build, and each lights what every reader sees on its page.
 *
 * Purify Plus is named where it is meant, and only there: the new plans are
 * Plus's, and their line says so in every language; the other stops are
 * every reader's. Where Plus is not enforced (a build whose store's switch is
 * off, where every feature is open) the plans' line names no Plus
 * (`bodyFree`, storyKey).
 * lib/whatsNew/__tests__/tour.test.ts holds all three. The title page names
 * the first three stops, the release's line in three stops.
 *
 * The verse stop lights John 1:1, the first verse of the Gospel the 1.9
 * plans begin with; the Bibles stop lights the way to the translations list
 * on the same page (the reader's ••• on a phone, its translation pill on a
 * computer), whichever is drawn. The plans stop lights the season's plan
 * when it is up, and the plans otherwise; the History stop, the first great
 * event, drawn large with its picture.
 */
const TOUR_1_9: Tour = {
  version: "1.9",
  name: "whatsnew.highlights.eyebrow",
  line: "whatsnew.highlights.title",
  highlights: ["journal", "verse", "bibles"],
  steps: [
    {
      id: "journal",
      route: "/journal",
      target: "journal-today",
      title: "tour.step.journal.title",
      body: "tour.story.journal",
    },
    {
      id: "verse",
      route: "/bible/john/1",
      target: "verse",
      title: "tour.step.verse.title",
      body: "tour.story.verse",
    },
    {
      id: "bibles",
      route: "/bible/john/1",
      target: "bibles",
      title: "tour.step.bibles.title",
      body: "tour.story.bibles",
    },
    {
      id: "plans",
      route: "/plans",
      target: "plans",
      title: "tour.step.plans.title",
      body: "tour.story.plans",
      bodyFree: "tour.story.plansFree",
    },
    { id: "creed", route: "/theology", target: "creed", title: "creed.title", body: "tour.story.creed" },
    {
      id: "history",
      route: "/history",
      target: "history-pictures",
      title: "tour.step.history.title",
      body: "tour.story.history",
    },
  ],
};

/**
 * 2.0 (his word of 2026-12-05: "when you update the app, the first thing that they should see is
 * the actual update guided visual ... welcome back, whatever the name they put ... it also guides
 * the user to each section and also what was added. They can also easily skip"). Its title page
 * greets the reader on plain dark ("welcome"), then nine stops in walking order (his "Yes, all 9"
 * of 2026-12-06, build 108 notes 3 and 4: "I'm sure there has definitely more than just 3 things you
 * can show them on the tour", and "ensure the users knows the new theme was added"): the bell that
 * gathers everything, the i in the Bible's top bar, the Fathers' long notes opening on a summary
 * (John 1:1, as 1.9's verse), Listen on the same page, Your books, Theology's four ways under Go
 * deeper, Learn by heart at the end of the Creed's page, the new chant Agni Parthene, and, last,
 * 2026 Christmas in Reading mode, the season's alone (`season`). Each line is the 2.0 note's own,
 * and each title the app's own where it has one. Your first weeks, the note's first lines, has no
 * stop: its days are drawn only for a reader in their first weeks, never for one who updates.
 *
 * Learn by heart is Purify Plus's, and its line says so in every language; where Plus is not
 * enforced, its line names no Plus (`bodyFree`). The title page names the first three, every
 * reader's. lib/whatsNew/__tests__/tour20.test.ts holds it.
 */
const TOUR_2_0: Tour = {
  version: "2.0",
  look: "welcome",
  name: "whatsnew.highlights.eyebrow",
  line: "whatsnew.highlights.title",
  highlights: ["bell", "notes", "books"],
  steps: [
    // Today, not "wherever the tour began": the bell stands only in the five tabs' own bar
    // (lib/nav/__tests__/tabHeader.test.ts), so a tour taken from What's new, which has none, waited,
    // found no bell and passed its stop over ("1 of 3" on his phone, build 108 note 4).
    { id: "bell", route: "/", target: "bell", title: "tour.step.bell.title", body: "tour.story.bell" },
    // The Bible's own i, named as its sheet is; the line tells of every section's.
    {
      id: "section-info",
      route: "/bible",
      target: "section-info",
      title: "sectionFaq.title.bible",
      body: "tour.story.sectionInfo",
    },
    {
      id: "notes",
      route: "/bible/john/1",
      target: "verse",
      title: "tour.step.notes.title",
      body: "tour.story.notes",
    },
    { id: "listen", route: "/bible/john/1", target: "listen", title: "readAloud.listen", body: "tour.story.recorded" },
    { id: "books", route: "/reading/books", target: "books", title: "reading.books.title", body: "tour.story.books" },
    { id: "ways", route: "/theology", target: "ways", title: "study.apologetics.goDeeper", body: "tour.story.ways" },
    {
      id: "learn",
      route: "/theology/creed",
      target: "learn",
      title: "you.verse.learn",
      body: "tour.story.learn",
      bodyFree: "tour.story.learnFree",
    },
    {
      id: "chant",
      route: "/chants",
      target: "agni-parthene",
      // Both chants new in 2.0 by name (his word, 2026-12-06: "add the terrifying judgement ... and
      // update the notifier"); the light stays on the first of them in the list, Agni Parthene's row.
      title: "tour.step.chants.title",
      body: "tour.story.chant",
    },
    {
      id: "christmas",
      route: "/settings/reading-mode",
      target: "season",
      title: "settings.paletteChristmas",
      body: "tour.story.christmas",
      season: true,
    },
  ],
};

/** The most stops a tour has (his word on 2.0's nine: five at most; docs/plans/his-notes.md, note 35). */
export const TOUR_MAX = 5;

/**
 * From 2.1 a release's tour is its note's own New rows (the Herald, docs/HERALD.md): each a stop on the page the row
 * opens, in the row's own name and line, which every language already has. So a tour is not written, only its elements
 * are marked: data-tour="<the row's address>" on what is new there (lib/whatsNew/__tests__/tourRows.test.ts names one
 * that is missing). Its look is 2.0's, the welcome.
 */
export function tourOfRows(release: string, rows: readonly { href: string; say: readonly string[] }[]): Tour | null {
  const steps = rows.slice(0, TOUR_MAX).map((r) => ({ id: r.href, route: r.href, target: r.href, title: r.say[0], body: r.say[1] }));
  if (steps.length < HIGHLIGHTS_MIN) return null;
  return {
    version: release,
    look: "welcome",
    name: "whatsnew.highlights.eyebrow",
    line: "whatsnew.highlights.title",
    highlights: steps.slice(0, HIGHLIGHTS_MAX).map((s) => s.id),
    steps,
  };
}

/** How many of what the release brings the pop-up names. */
export const HIGHLIGHTS_MIN = 2;
export const HIGHLIGHTS_MAX = 3;

const TOUR_NEW = tourOfRows(manifest.release, manifest.rows);

/**
 * Every release that has a tour, newest first. Only this build's own release
 * is ever shown (TourHost and Take the tour ask for CURRENT_VERSION's), so
 * 1.8's and 1.9's stay as their records, and only 2.0's markers are held
 * (lib/whatsNew/__tests__/tour20.test.ts).
 */
export const TOURS: readonly Tour[] = [...(TOUR_NEW ? [TOUR_NEW] : []), TOUR_2_0, TOUR_1_9, TOUR_1_8];

/** The tour of the release `version` belongs to, or null when it has none. */
export function tourFor(version: string): Tour | null {
  const release = featureRelease(version.trim());
  return TOURS.find((t) => t.version === release) ?? null;
}

/**
 * The tour a reader may be shown now: this build's own, from its day (./opens.ts). Never an older one before it: every
 * tour's name and line are the newest release's words.
 */
export const tourNow = (): Tour | null => (isTold() ? tourFor(CURRENT_VERSION) : null);

/**
 * The stop's line for this reader: `bodyFree` where Purify Plus is not
 * enforced (`plusSold` false: a build whose store's switch is off, where every
 * feature is open), its own line everywhere else.
 */
export function storyKey(step: TourStep, plusSold: boolean): string {
  return !plusSold && step.bodyFree ? step.bodyFree : step.body;
}

/**
 * The steps the pop-up names: its highlights, in their order, but never a
 * step still awaiting its screen, since the pop-up may not promise what the
 * tour then passes over. When fewer than two are left, the tour's other steps
 * fill in, up to three: first those on a page of their own, then those drawn
 * only for some readers (the mini player, with something loaded).
 */
export function highlightSteps(tour: Tour): TourStep[] {
  const ready = tour.steps.filter((s) => !s.awaiting);
  const named = tour.highlights
    .map((id) => ready.find((s) => s.id === id))
    .filter((s): s is TourStep => Boolean(s))
    .slice(0, HIGHLIGHTS_MAX);
  if (named.length >= HIGHLIGHTS_MIN) return named;
  const fill = [...ready.filter((s) => s.route !== null), ...ready.filter((s) => s.route === null)];
  for (const s of fill) {
    if (named.length >= HIGHLIGHTS_MAX) break;
    if (!named.includes(s)) named.push(s);
  }
  return named;
}

/**
 * The steps passed over from the start: those still awaiting their screens, and a season's own
 * out of its season (`at`, the moment the tour begins).
 */
export function awaitingSteps(tour: Tour, at: Date = new Date()): number[] {
  return tour.steps.flatMap((s, i) => (s.awaiting || (s.season && !christmasSeason(at)) ? [i] : []));
}

// ---------------------------------------------------------------------------
// Moving through the steps. The tour only ever moves one step at a time, so
// every step before the one shown has been tried: found, or passed over.

/**
 * The next step to try from `from`, going `dir`, passing over the steps
 * already found missing. Null when there is none that way.
 */
export function stepAfter(from: number, dir: 1 | -1, count: number, missing: readonly number[]): number | null {
  for (let i = from + dir; i >= 0 && i < count; i += dir) {
    if (!missing.includes(i)) return i;
  }
  return null;
}

/**
 * "2 of 8": where the shown step stands among the steps that are there. A
 * step found missing leaves the count, so it reads in order with no gap; the
 * total can only fall, as later steps turn out to be missing.
 */
export function stepCount(index: number, count: number, missing: readonly number[]): { at: number; of: number } {
  const passed = missing.filter((i) => i < index).length;
  return { at: index - passed + 1, of: Math.max(1, count - missing.length) };
}

/**
 * At the close, the last page of the story that was shown: the last step not passed over, or null
 * when every one was. Its words stay under the close's night as the night comes in, so the foot is
 * covered, never cut away first with the page showing in its place (build 108 note 5).
 */
export function lastShownStep(count: number, missing: readonly number[]): number | null {
  return stepAfter(count, -1, count, missing);
}

/** Where the tour was started from, and how: the pop-up, or Take the tour. */
export type TourOrigin = { route: string; via: "offer" | "replay" };

export type TourState =
  | { phase: "idle" }
  /** The pop-up: the release's name, its line, a few highlights, two buttons. */
  | { phase: "offer"; version: string }
  /**
   * A step. Until its element is found the layer is moving to it (going to
   * its page, waiting for the element); once found it is lit, with its words.
   * `shown` is the last step found, whose words stay on the card, quieted,
   * while the tour moves on: a step passed over never shows its words.
   */
  | {
      phase: "step";
      version: string;
      index: number;
      dir: 1 | -1;
      found: boolean;
      shown: number | null;
      missing: readonly number[];
      origin: TourOrigin;
    }
  /** The end card: where to take the tour again. */
  | { phase: "end"; version: string; missing: readonly number[]; origin: TourOrigin };

export type TourAction =
  | { type: "offer"; version: string }
  /** `at`: when it begins (Date.now()), for a season's stop; left out, now. */
  | { type: "start"; version: string; origin: TourOrigin; at?: number }
  /** The element of step `index` is on screen. */
  | { type: "found"; index: number }
  /** The element of step `index` did not come, or went: pass over it. */
  | { type: "missing"; index: number }
  | { type: "next" }
  | { type: "back" }
  /** Skip, Escape, Android's back, or the reader leaving the page: it ends. */
  | { type: "skip" }
  /** The end card's Done. */
  | { type: "finish" };

export const IDLE: TourState = { phase: "idle" };

/** Step `index` of a tour, about to be looked for. */
function at(
  version: string,
  index: number,
  dir: 1 | -1,
  missing: readonly number[],
  origin: TourOrigin,
  shown: number | null,
): TourState {
  return { phase: "step", version, index, dir, found: false, shown, missing, origin };
}

/**
 * The tour's one transition. Pure: what the device keeps (./tourState.ts)
 * and what the screen does (the layer) both follow from the state it returns.
 * An action that does not fit the state changes nothing.
 */
export function reduceTour(state: TourState, action: TourAction): TourState {
  switch (action.type) {
    case "offer":
      return state.phase === "idle" && tourFor(action.version) ? { phase: "offer", version: action.version } : state;

    case "start": {
      if (state.phase !== "idle" && state.phase !== "offer") return state;
      const tour = tourFor(action.version);
      if (!tour) return IDLE;
      // A step still awaiting its screen, or a season's out of its season, is
      // passed over from the start, and never counted.
      const missing = awaitingSteps(tour, action.at === undefined ? undefined : new Date(action.at));
      const first = stepAfter(-1, 1, tour.steps.length, missing);
      if (first === null) return { phase: "end", version: action.version, missing, origin: action.origin };
      return at(action.version, first, 1, missing, action.origin, null);
    }

    case "found":
      if (state.phase !== "step" || state.index !== action.index || state.found) return state;
      return { ...state, found: true, shown: action.index };

    case "missing": {
      if (state.phase !== "step" || state.index !== action.index) return state;
      const tour = tourFor(state.version);
      const count = tour?.steps.length ?? 0;
      const missing = state.missing.includes(action.index) ? state.missing : [...state.missing, action.index];
      // A lit step whose element went has no words to keep on the card.
      const shown = state.shown === action.index ? null : state.shown;
      const onward = stepAfter(action.index, state.dir, count, missing);
      if (onward !== null) return at(state.version, onward, state.dir, missing, state.origin, shown);
      // Going back and nothing is left behind it: on to the next step there is.
      if (state.dir === -1) {
        const ahead = stepAfter(action.index, 1, count, missing);
        if (ahead !== null) return at(state.version, ahead, 1, missing, state.origin, shown);
      }
      return { phase: "end", version: state.version, missing, origin: state.origin };
    }

    case "next": {
      if (state.phase !== "step" || !state.found) return state;
      const count = tourFor(state.version)?.steps.length ?? 0;
      const onward = stepAfter(state.index, 1, count, state.missing);
      if (onward === null) return { phase: "end", version: state.version, missing: state.missing, origin: state.origin };
      return at(state.version, onward, 1, state.missing, state.origin, state.index);
    }

    case "back": {
      if (state.phase !== "step" || !state.found) return state;
      const count = tourFor(state.version)?.steps.length ?? 0;
      const before = stepAfter(state.index, -1, count, state.missing);
      return before === null ? state : at(state.version, before, -1, state.missing, state.origin, state.index);
    }

    case "skip":
      return state.phase === "idle" ? state : IDLE;

    case "finish":
      return state.phase === "end" ? IDLE : state;
  }
}

/** Whether Back has a step to go to from the one shown. */
export function canGoBack(state: TourState): boolean {
  if (state.phase !== "step") return false;
  const count = tourFor(state.version)?.steps.length ?? 0;
  return stepAfter(state.index, -1, count, state.missing) !== null;
}
