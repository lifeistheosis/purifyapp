/**
 * Every page switch moves (1.9, build 89 note 4; the standard is in CLAUDE.md,
 * the owner's word of 2026-11-10: "it just instantly pulls up the page ... I
 * want that to be the standard too with every single page switch").
 *
 * What a reader sees. Going forward, the page they asked for settles in over
 * the one they were on. Going back, the page they are leaving sinks away and
 * the one behind it returns. Changing tab, or turning to the page beside this
 * one (the next chapter, another of Theology's four ways), the two cross-fade
 * and nothing travels. The tab bar never moves. It is the browser's View
 * Transitions, tuned in app/globals.css ("Every page switch moves"), on the
 * house curve and inside a third of a second; a phone too old to have them
 * (an iPhone before iOS 18) changes pages as it did before.
 *
 * Why there are two ways in, and not one.
 *
 *   FORWARD AND ACROSS go through React. Next 16's own guide
 *   (node_modules/next/dist/docs/01-app/02-guides/view-transitions.md) puts a
 *   <ViewTransition> where a change should be pictured, and React starts the
 *   browser's transition at the moment the new page commits, so the old page
 *   is on screen, live, for exactly as long as the new one takes to be ready.
 *   components/nav/RouteTransition.tsx is that one place, for every route.
 *
 *   BACK cannot. A step through history is rendered by React at once, inside
 *   the browser's popstate, so that the browser can put the scroll back where
 *   it was (lib/ui/scrollReset.ts and returnPlace.ts depend on it), and a
 *   change made at once is never pictured: measured in this app on
 *   2026-11-10, a tap forward started a transition and history.back() started
 *   none. So the app's own ways back (the chevron of a top bar, lib/nav/
 *   goBack.ts; the phone's Back button on Android, components/nav/
 *   RouteTransition.tsx) start the transition themselves, here, BEFORE they
 *   step back: the page being left is held as a picture, the step is taken,
 *   and when the page behind has been put back (and its scroll with it) the
 *   two change places. Nothing about how the step itself is made changes.
 *
 *   The browser's own Back (its button, a swipe from the edge in Safari) is
 *   left alone, as the platform asks: Safari draws its own slide under the
 *   finger, and a second transition on top of it is the fault the
 *   specification's `hasUAVisualTransition` exists to prevent.
 *
 * No React here, so it can be tested with a stubbed document; the mount is
 * components/nav/RouteTransition.tsx. lib/ui/__tests__/routeMotion.test.ts
 * holds the rules below and the wiring that calls them.
 */

/**
 * How a route change moves. "traverse" is a step through history that the
 * app did not start (the browser's Back or Forward): it is told apart only
 * so that it is NOT pictured.
 */
export type NavKind = "forward" | "back" | "swap";
export type NavNote = NavKind | "traverse";

/**
 * A note older than this did not cause the route that follows it. The same
 * length, for the same reason, as lib/ui/scrollReset.ts TRAVERSAL_MS: a
 * popstate for a #hash on the same page commits no route.
 */
export const NOTE_MS = 1500;

/**
 * How long a step back may hold the page as a picture while nothing arrives.
 * A real step fires popstate within a frame or two; at the bottom of the
 * history nothing ever comes (lib/nav/backBar.ts, backOutcome), and the page
 * must not stand frozen for it. Past this the picture is dropped and the
 * step, if it does come, changes the page as it always did.
 */
export const RETURN_HOLD_MS = 200;

/**
 * How long a page takes to arrive, at the longest: the page settling in and
 * a picture travelling to its head (app/globals.css, "Every page switch
 * moves": 340ms), and a frame more.
 */
export const SETTLE_MS = 360;

import { pageShown, quiet } from "./viewTransition";

type Transition = { finished: Promise<unknown>; ready: Promise<unknown>; skipTransition: () => void };
type MovingDocument = Document & { startViewTransition?: (update: () => unknown) => Transition };

let noted: { note: NavNote; at: number } | null = null;
/** When the browser last took a step through history itself (noteBrowserStep). */
let browserStepAt = Number.NEGATIVE_INFINITY;
/** When the page now arriving will have arrived. */
let settledAt = 0;

/**
 * The name a travelling picture wears in a transition (below, "A picture that
 * leads to its own page"). One name, worn by one thing at a time on each
 * side: the browser stops a whole transition that is given two things of one
 * name.
 */
export const CARRIED = "carried";

/**
 * The name a cover wears as it travels, in place of CARRIED (1.9). A cover is
 * one poster at both ends with its words on it, and has to be moved in its
 * own way (app/globals.css, "A cover is one poster"). That was said by a
 * class beside the name (`view-transition-class`), which an iPhone on iOS
 * 18.0 or 18.1 does not have although it has the transitions: there the rule
 * did not match, the two covers passed into each other, and the title was
 * read twice for a few frames. A name of its own needs nothing those phones
 * lack.
 */
export const CARRIED_COVER = "carried-cover";

/**
 * The name a reader's face wears as it travels (2.1, N6). Its frame, a wreath
 * or a lampada, stands a fifth past the picture on every side, and a
 * travelling picture is cut to its own box: the wreath was cut to a square
 * for the length of the change, and was whole again only as it landed. A face
 * is not cut (app/globals.css, "A face is not cut").
 */
export const CARRIED_FACE = "carried-face";

/** The kinds that wear a name of their own. */
const NAMED: Partial<Record<string, string>> = { cover: CARRIED_COVER, face: CARRIED_FACE };

/** How a picture went into a page, kept so that it can come back out the same way. */
type Way = { href: string; key: string; nth: number };

/** How many pages' ways back are kept. The same number as lib/ui/returnPlace.ts keeps places. */
const KEEP_WAYS = 24;

let wearing: HTMLElement[] = [];
/** Cards made to be drawn for the length of a change (see `drawn`). */
let shown: HTMLElement[] = [];
let lifted: (Way & { to: string }) | null = null;
let liftTimer: ReturnType<typeof setTimeout> | null = null;
const ways = new Map<string, Way>();
let returning: { release: () => void; drop: () => void; way: Way | null } | null = null;

function now(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

/** Say what the next route change is, from where it is caused. */
export function noteNav(note: NavNote): void {
  noted = { note, at: now() };
}

/**
 * A step through history that the browser took itself: its Back or Forward, or a swipe from the screen's edge
 * (2.1, his report of 2026-12-19, docs/plans/v2.1/bugs/back-and-book/). A swipe is pictured by the browser,
 * under the finger (`PopStateEvent.hasUAVisualTransition`), and a browser that does not say so pictures its own
 * all the same; the app pictures none of these steps. Noting the step was not enough: the page it brings can
 * come in a transition of React's, and React pictured it, the page being left coming back over the one the
 * browser had already slid in (the homily fading back in, a dip, the library again). So until that page has
 * committed, nothing is pictured (canMove), the cover's travel included.
 */
export function noteBrowserStep(): void {
  browserStepAt = now();
}

/** The page the browser's step brought has committed, or the reader has tapped on: pictures may run again. */
export function browserStepDone(): void {
  browserStepAt = Number.NEGATIVE_INFINITY;
}

/** Whether a step the browser took is still on its way (noteBrowserStep). */
export function inBrowserStep(): boolean {
  return now() - browserStepAt < NOTE_MS;
}

function depth(path: string): string[] {
  return path.split("/").filter(Boolean);
}

/**
 * Two pages that stand side by side: under the same page, at the same depth
 * (John 3 and John 4, two saints, two of Theology's ways). Moving between
 * them goes no deeper, so they cross-fade as tabs do. The first level is not
 * counted: Prayers and the Bible are side by side on the tab bar, which says
 * so itself, and a link from one to the other inside a page goes somewhere.
 */
export function standBeside(from: string, to: string): boolean {
  const a = depth(from);
  const b = depth(to);
  if (a.length < 2 || a.length !== b.length) return false;
  return a.slice(0, -1).join("/") === b.slice(0, -1).join("/");
}

/** The same page, whatever the export's trailing slash says ("/saints/" and "/saints"). */
export function samePage(a: string, b: string): boolean {
  return depth(a).join("/") === depth(b).join("/");
}

/**
 * Pages addressed by their query, not their path, each with the one
 * parameter that says which (1.9, Updates 62). The export's page for a piece
 * is one page, /shop/icons/detail/?slug= (lib/shop/productHref.ts says why
 * the apps reach a piece that way), so from one piece to another only the
 * query changes: to the path alone the two were one page, and the switch was
 * a cut (Updates 46's Open 2, filmed on the export). Here, and only here, the
 * query names the page, and by that parameter alone: anything else such a
 * page writes into its query is not a page switch. `samePage` keeps its
 * meaning for everything that keys on the path.
 */
const NAMED_BY_QUERY: ReadonlyMap<string, string> = new Map([
  ["shop/icons/detail", "slug"],
  // One post of Community, over the feed (2.1, N44; lib/community/postAddress.ts).
  ["community", "post"],
]);

/** In the apps the men of a Church's line share one page too, ?who= (2.2; components/history/line/ManFromQuery.tsx). */
const MEN_OF_A_LINE = /^history\/apostolic-succession\/[^/]+\/man$/;
const queryNaming = (at: string) => NAMED_BY_QUERY.get(at) ?? (MEN_OF_A_LINE.test(at) ? "who" : undefined);

/** Whether the page at this path is addressed by its query (above). */
export function namedByQuery(pathname: string): boolean {
  return queryNaming(depth(pathname).join("/")) !== undefined;
}

/**
 * The page an address opens: its path, and for a page addressed by its
 * query, which one ("shop/icons/detail?slug=basil"). Two addresses open the
 * same page when these are equal.
 */
export function pageOf(pathname: string, search = ""): string {
  const at = depth(pathname).join("/");
  const by = queryNaming(at);
  const which = by ? new URLSearchParams(search).get(by) : null;
  return which ? `${at}?${by}=${encodeURIComponent(which)}` : at;
}

/**
 * What the route change now committing is: what was said of it, or what its
 * two addresses say. Taken once; the note does not outlive its route.
 */
export function takeNav(from: string, to: string): NavNote {
  const said = noted && now() - noted.at < NOTE_MS ? noted.note : null;
  noted = null;
  if (said) return said;
  return standBeside(from, to) ? "swap" : "forward";
}

/**
 * How the page arriving at `to` is moved, of a change that is `note`. A chapter of the Bible comes in where it will
 * stand (2.1, N3: "opening this screen has the text move for a couple frames weirdly"). Every other page settles up by
 * 14px as it shows, which a picture or a list carries well; on a page that is all words, each line was seen to be in
 * one place and then in another, and its round buttons with it. So it is brought in as the next chapter is, a plain
 * fade. What the change IS does not change: the way out of a reader still counts it a step forward.
 */
export function moveOf(note: NavKind, to: string): NavKind {
  const at = depth(to);
  return note === "forward" && at.length === 3 && at[0] === "bible" && /^\d+$/.test(at[2]) ? "swap" : note;
}

/**
 * Set on <html> while the update tour's title page covers the screen (components/whats-new/tour/TourLayer.tsx): its
 * first stop's page comes under it, unseen. A picture of the page taken by the browser would hold the title page inside
 * it. The tour before 2.1 had this fault at every stop: its words blinked to the page's own ground, and the tab bar,
 * pictured apart, stood over Skip, Back and Next for the length of the switch (build 108 note 5, his word of
 * 2026-12-06: "the tour is buggy overrall and laggy"). From one stop to the next the switch is pictured as any other,
 * and the tour's bar stands still over it by a name of its own (app/globals.css, .tour-bar).
 */
export const TOUR_ON_ATTR = "data-tour-on";

/** Whether a page of the app has opened yet: any page drawn after it is brought by a switch. */
let opened = false;

/** The first page is on the screen (components/nav/RouteTransition.tsx). */
export function pageOpened(): void {
  opened = true;
}

/**
 * Whether a page being drawn now comes by a page switch, and not as the app or the website starts. Asked at a page's
 * first draw, so that how it arrives is known before it is styled at all (components/nav/RouteFade.tsx). Never
 * asked of markup the server drew: a component asks useTakingOver first (lib/ui/useTakingOver.ts, which says why).
 */
export function bySwitch(): boolean {
  return opened;
}

/** Whether the update tour's title page covers a page switch (TOUR_ON_ATTR). */
export function tourCarries(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.tourOn !== undefined;
}

/**
 * Whether this screen can picture a page switch, and may: the browser has View Transitions, motion
 * is on, the tour's title page does not cover the switch (TOUR_ON_ATTR), and the browser has not just
 * taken a step through history of its own (noteBrowserStep).
 */
export function canMove(): boolean {
  if (typeof document === "undefined") return false;
  if (inBrowserStep()) return false;
  if (typeof (document as MovingDocument).startViewTransition !== "function") return false;
  // Never while the page is in the background: the browser aborts it (lib/ui/viewTransition.ts).
  if (!pageShown()) return false;
  const { dataset } = document.documentElement;
  return dataset.motion !== "reduce" && dataset.tourOn === undefined;
}

/** True while a step back is held as a picture. */
export function isReturning(): boolean {
  return returning !== null;
}

/**
 * Take a step back as a transition. `step` is the step itself
 * (router.back(), history.back()) and is always taken, exactly once: inside
 * the transition where there can be one, and plainly where there cannot.
 */
export function returnBy(step: () => void): void {
  if (!canMove() || returning) {
    step();
    return;
  }
  const root = document.documentElement;
  let release: () => void = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  let taken = false;
  const take = () => {
    if (taken) return;
    taken = true;
    step();
  };
  // The control that was tapped (the bar's Back) lets go of the focus before the
  // page is pictured. Taken away with its page while it still held it, it made
  // the browser style the page being left once more, at the moment that page
  // went: 318 elements, about 60ms at a phone's speed, in the half second
  // before Back moved at all (build 105 note 4, his word: "going back on the
  // screen here is low fps"). Let go of here, it costs a few elements. The
  // focus lands where it would have anyway: the page behind it, from its top.
  const focused = document.activeElement as HTMLElement | null;
  if (focused && focused !== document.body && typeof focused.blur === "function") focused.blur();
  // Before the page being left is pictured: the head of a page a picture was
  // carried into goes back into its card.
  const way = liftBack(typeof window === "undefined" ? "" : window.location.pathname);
  let transition: Transition;
  try {
    transition = (document as MovingDocument).startViewTransition!(() => {
      markReturning();
      take();
      return held;
    });
  } catch {
    setDown();
    take();
    return;
  }
  dress(root, "back");
  // Nothing behind this page, or a step that is slow to come: let the page
  // go. Skipped first, so the same page is never cross-faded with itself.
  const drop = () => {
    clearTimeout(timer);
    transition.skipTransition();
    release();
  };
  const timer = setTimeout(drop, RETURN_HOLD_MS);
  returning = {
    release: () => {
      clearTimeout(timer);
      release();
    },
    drop,
    way,
  };
  const end = () => {
    clearTimeout(timer);
    returning = null;
    undress(root);
    setDown();
    // The step is taken even if the browser never ran the update at all.
    take();
  };
  quiet(transition);
  transition.finished.then(end, end);
}

/**
 * Every route wrapper says the page is returning before the step is taken, so the
 * page behind is styled once, as a page that returns (build 105 note 4). A wrapper
 * outlives a step between two pages of one section (Doctrine and a study under
 * it are both Theology's, so the template is not drawn again), and told so only
 * once the page behind had come, the whole page was styled a second time while
 * the reader waited on Back. Said here, after the page being left has been
 * pictured and before anything is styled again, it costs nothing: what it marks
 * on the page being left is gone before it is styled. A wrapper drawn anew says
 * so from its first draw (components/nav/RouteFade.tsx).
 */
function markReturning(): void {
  if (typeof document.querySelectorAll !== "function") return;
  for (const el of document.querySelectorAll<HTMLElement>(".route-fade")) {
    if (el.dataset.carried !== "back") el.dataset.carried = "back";
  }
}

/** How many things on the page answer a step back with another face of the same page (answersReturn). */
let answering = 0;

/**
 * The page on screen turns into another at the next step back, though its address keeps its path (the Library's list, over
 * its front page: components/reading/ReadingRoom.tsx). So the picture is held for it as for any page, until it says it has
 * come (`arrived`). Returns the way to stop.
 */
export function answersReturn(): () => void {
  answering += 1;
  return () => {
    answering -= 1;
  };
}

/**
 * The step back landed and brought no page (it closed something that had a
 * history entry of its own): drop the picture now, so what closes is seen
 * closing.
 */
export function dropReturn(): void {
  if (answering === 0) returning?.drop();
}

/**
 * Call when a route has committed. True when it came inside a step back that
 * is being held, which this lets go: the page behind is in place, so the
 * browser may picture it.
 */
export function arrived(): boolean {
  if (!returning) return false;
  if (returning.way) carryBack(returning.way);
  returning.release();
  // It has come, so whoever finds the path unchanged after this (dropReturn) drops nothing.
  returning.drop = () => {};
  return true;
}

/**
 * How a change moves is said to the browser as a class on the page itself
 * (`view-transition-class` on <html>), which the browser takes down WITH the
 * picture of the new page and keeps for as long as the transition runs. So
 * it can be taken off again at any time without touching a transition in
 * flight. It was first an attribute the stylesheet matched, taken off in an
 * effect "after the transition": but React runs that effect early whenever
 * anything else on the page updates, the rules then stopped matching in
 * mid-flight, and the browser's own cross-fade started over from nothing
 * (seen in stills, 2026-11-10). app/globals.css matches
 * `::view-transition-old(root.nav-forward)` and its fellows.
 */
function dress(root: HTMLElement, kind: NavKind): void {
  root.style.setProperty("view-transition-class", `nav-${kind}`);
}

function undress(root: HTMLElement): void {
  root.style.removeProperty("view-transition-class");
  root.style.removeProperty("view-transition-name");
}

/**
 * Begin picturing a route change that React is committing now (forward, or
 * across). Says how it moves, and keeps the whole page in the picture: React
 * leaves the page itself out of a transition when all it knows to have
 * changed is inside a <ViewTransition>, unless the page has been named
 * (react-dom, "viewTransitionName" on the document element), and a route
 * change is the page changing.
 */
export function beginNav(kind: NavKind): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("view-transition-name", "root");
  dress(root, kind);
  settledAt = now() + SETTLE_MS;
}

/**
 * How long until the page now arriving has arrived, in milliseconds; 0 when
 * none is on its way, or none was pictured. For what a page does to itself
 * as it opens and should do after it has arrived: a book takes a returning
 * reader down to the paragraph they left (components/saints/useWorkPlace.ts,
 * useLanding), and a page that scrolled while it was still settling in, with
 * the book's cover still travelling to its head, moved the place the cover
 * was travelling to.
 */
export function untilSettled(): number {
  return Math.max(0, Math.ceil(settledAt - now()));
}

/**
 * The page is itself again. Safe at any time, a transition in flight
 * included (see `dress`); a step back that is still being held keeps what it
 * was given until it ends.
 */
export function endNav(): void {
  if (typeof document === "undefined") return;
  if (returning) return;
  undress(document.documentElement);
  // A picture lifted by a tap that is still on its way keeps its name.
  if (!lifted) setDown();
}

/**
 * The entrance of an (app) route is a fade of its own (app/(app)/template.tsx,
 * `.route-fade`), and after it the page's rows come in one by one
 * (`.cascade`). A page that arrives in a transition has already been brought
 * in, and the wrapper's fade on top would bring it in twice, so the wrapper
 * is told how its page arrived, for as long as it lives (never untold:
 * taking the word off would start the fade then). A page that RETURNS is
 * not assembled again row by row either: the reader has seen it, and it is
 * simply there (app/globals.css, `.route-fade[data-carried]`).
 *
 * The stylesheet says that for the rows' cascade alone. A page with an
 * entrance of its own said nothing, and played it again on every return:
 * Prayers' picture, verse and rule (the rule rising 8px, half a second after
 * the page was back, which is how it was found: build 93 note 1's sweep), the
 * same on You, a saint's icon, a reading page's title. So a page that has
 * returned has every entrance it has begun taken to its end, here, before
 * it is pictured: it comes back whole, as the reader left it.
 */
export function quietEntrance(kind: NavKind): void {
  if (typeof document === "undefined") return;
  for (const el of document.querySelectorAll<HTMLElement>(".route-fade")) {
    // A page wears the word from its first draw (components/nav/RouteFade.tsx): written again, the browser
    // would style the whole page a second time for it (build 105 note 4).
    if (el.dataset.carried === undefined) el.dataset.carried = kind;
    if (kind === "back") settleWithin(el);
  }
}

/**
 * How long an entrance may be, its wait included. What runs longer is not a
 * page arriving but something the page is doing (a ring that fills as a book
 * is saved, a minute counted), and is left to do it.
 */
export const ENTRANCE_MS = 2500;

/** Takes to its end every animation in `el` that runs once and is soon over. Never takes one away. */
function settleWithin(el: HTMLElement): void {
  if (typeof el.getAnimations !== "function") return;
  let all: Animation[];
  try {
    all = el.getAnimations({ subtree: true });
  } catch {
    return;
  }
  for (const animation of all) {
    const timing = animation.effect?.getComputedTiming();
    const ends = timing?.endTime;
    if (!timing || timing.iterations === Infinity || typeof ends !== "number" || !Number.isFinite(ends) || ends > ENTRANCE_MS) continue;
    try {
      animation.finish();
    } catch {
      // One that cannot be finished is left running.
    }
  }
}

// ── A picture that leads to its own page ─────────────────────────────
//
// "A card that opens its own page carries its picture into it" (CLAUDE.md).
// The card's picture and the picture at the head of its page are given one
// name for the length of the transition, and the browser moves the one into
// the place and shape of the other.
//
// Two attributes say which pictures, and nothing else in a component knows
// of this:
//
//   data-carry="<key>"       on the picture inside a link (the element that
//                            is the picture: its frame, cut to its shape)
//   data-carry-into="<key>"  on the picture it becomes on the page it opens;
//                            with no key, a head that takes whatever comes
//
// A key is how a page with several pictures knows which one (the Hours'
// rows: the tile wears the icon of the Hour it is, and goes into that Hour's
// row). Where nothing on the new page takes the picture, it leaves with its
// page and nothing travels.
//
// Going back, the same two change places the other way: the head goes back
// into the card it came out of, found again as the same link (the nth with
// that address, as lib/ui/returnPlace.ts finds the reader's place).

function pageKey(path: string): string {
  return depth(path.split(/[?#]/)[0]).join("/");
}

/**
 * What kind of picture a key names, where it says: "cover:Confessions" is a
 * cover, "face:reader" the reader's own face, "way:creed" one of Theology's ways. A picture known by its own
 * address ("/icons/basil.jpg", "https://...") is of no kind.
 */
export function kindOf(key: string): string | null {
  return /^([a-z]+):(?!\/)/.exec(key)?.[1] ?? null;
}

/**
 * On what stands on a picture in its card: a tile's shade, its name, its
 * line. While the picture travels each is pictured apart from it, over it.
 */
export const OVER_ATTR = "data-carry-over";

/** The names they wear, in the order they stand in the card. Three is what a tile has; a fourth would stay in the page's picture. */
export const OVER = ["carried-over-1", "carried-over-2", "carried-over-3"] as const;

/**
 * `landing`: the picture the travelling one becomes. It is marked while it
 * wears the name, and the stylesheet shows what is in it at once: a picture
 * that fades in as it loads would fade in under the one arriving on it.
 *
 * A picture of a kind wears its kind too, as a class beside the name
 * (`view-transition-class: carried-way`), so the stylesheet can move one
 * kind in its own way. A cover has to be moved in its own way: it is the
 * same poster at both ends with its title and author on it, and passed into
 * each other as two pictures are, the words stood twice for the first
 * frames (seen in the film, 2026-11-10; app/globals.css, "A cover is one
 * poster"). So a cover wears a name of its own, CARRIED_COVER, which is told
 * where a class is not (above).
 *
 * Whatever wears the name says so in a mark of its own as well
 * (`data-carrying`), lifting or landing, for a rule that has to know a
 * picture is in flight without reading its style.
 *
 * And what stands on the picture in its card travels with neither page
 * (1.9). A tile's shade, name and line are drawn over its picture, and the
 * travelling picture is drawn over the page: so on the way back the picture
 * arrived bare, bright where the shade should be, with no name on it, and
 * the words stood on it again only when the change was over, all at once
 * (seen in the film, 2026-11-11: the Akathists tile, back from its page);
 * on the way out they were gone under their own picture in the first frame.
 * Each thing marked `data-carry-over` beside the picture wears a name of its
 * own while the picture wears its name, so the browser draws it over the
 * picture, and the stylesheet brings it in as the picture lands and takes
 * it away as the picture lifts (app/globals.css, "What stands on a
 * travelling picture").
 */
function wear(el: HTMLElement, key: string, landing = false): void {
  const kind = kindOf(key);
  // A cover and a face by their own names; any other kind by the name all
  // pictures share, with its kind beside it for a rule that wants to tell it.
  const named = kind ? NAMED[kind] : undefined;
  el.style.setProperty("view-transition-name", named ?? CARRIED);
  if (kind && !named) el.style.setProperty("view-transition-class", `carried-${kind}`);
  if (landing) el.dataset.carriedIn = "";
  el.dataset.carrying = "";
  wearing.push(el);
  let n = 0;
  for (const beside of Array.from(el.parentElement?.children ?? []) as HTMLElement[]) {
    if (n >= OVER.length) break;
    if (beside === el || beside.getAttribute(OVER_ATTR) === null) continue;
    beside.style.setProperty("view-transition-name", OVER[n]);
    n += 1;
    wearing.push(beside);
  }
}

/**
 * Every picture gives the name back.
 *
 * One that a picture has just landed on keeps a mark of it (`data-landed`,
 * 1.9). While it wore the name it was shown whole, whatever it was waiting
 * for (app/globals.css, `[data-carried-in]`): the reading room's covers wait
 * unseen for their pictures, and a tile is seen at once while its cover
 * travels back into it. Given the name back, a tile whose picture the phone
 * had dropped from memory went unseen again for a moment, under the reader's
 * eyes, until the picture was back. What has landed stays seen.
 */
export function setDown(): void {
  for (const el of wearing) {
    el.style.removeProperty("view-transition-name");
    el.style.removeProperty("view-transition-class");
    if ("carriedIn" in el.dataset) el.dataset.landed = "";
    delete el.dataset.carriedIn;
    delete el.dataset.carrying;
  }
  wearing = [];
  for (const el of shown) el.style.removeProperty("content-visibility");
  shown = [];
}

/**
 * A long list draws a card only once it is near the screen
 * (`content-visibility: auto`, `.cv-card`), and the browser decides that a
 * frame late. A list that has just been put back is pictured before that
 * frame, with the card the reader came out of still undrawn, and a picture
 * in an undrawn card cannot travel: measured on the export, the saint's icon
 * left his page and did not arrive in his card. So the card that takes the
 * picture back is drawn for the length of the change, and given back to the
 * list's own rule after it, by which time it is on the screen.
 */
function drawn(el: HTMLElement): void {
  if (typeof getComputedStyle !== "function") return;
  for (let node: HTMLElement | null = el; node && node !== document.body; node = node.parentElement) {
    if (getComputedStyle(node).contentVisibility !== "auto") continue;
    node.style.setProperty("content-visibility", "visible");
    shown.push(node);
  }
}

function linksTo(href: string): Element[] {
  return [...document.querySelectorAll("a[href]")].filter((a) => a.getAttribute("href") === href);
}

/**
 * The picture a link carries: the one inside it, or, for a link with nothing
 * inside it that is stretched over its card (the shop's piece,
 * components/shop/ProductCard.tsx, whose heart and cart are buttons and
 * cannot stand inside a link), the card's own.
 */
function pictureOf(link: Element | null | undefined): HTMLElement | null {
  if (!link) return null;
  const inside = link.querySelector<HTMLElement>("[data-carry]");
  if (inside) return inside;
  return link.children.length === 0 ? (link.parentElement?.querySelector<HTMLElement>("[data-carry]") ?? null) : null;
}

/** What takes it: a head that is on the page. One kept for another width (a phone's, a computer's) is not drawn, and a picture has nowhere to land in it. */
function takerOf(key: string): HTMLElement | null {
  const all = [...document.querySelectorAll<HTMLElement>("[data-carry-into]")].filter((el) => typeof el.getClientRects !== "function" || el.getClientRects().length > 0);
  return (key ? all.find((el) => el.dataset.carryInto === key) : undefined) ?? all.find((el) => el.dataset.carryInto === "") ?? null;
}

/**
 * What the picture lands in is already there. A page brings its head in
 * with entrances of its own (a fade on the icon, the rows' cascade), and a
 * picture that has travelled to its place must not then fade in again from
 * nothing. Each one-shot entrance above it is taken to its end, never taken
 * away.
 */
function settle(el: HTMLElement): void {
  for (let node: HTMLElement | null = el; node && node !== document.body; node = node.parentElement) {
    if (typeof node.getAnimations !== "function") continue;
    for (const animation of node.getAnimations()) {
      const timing = animation.effect?.getComputedTiming();
      if (!timing || timing.iterations === Infinity) continue;
      try {
        animation.finish();
      } catch {
        // An animation with no end cannot be finished, and is left running.
      }
    }
  }
}

/**
 * A tap. If it is on a link with a picture to carry, the picture takes the
 * name now, so it is in the picture of the page being left whenever that is
 * taken. Call from a capturing click listener.
 */
export function liftFrom(target: EventTarget | null): void {
  // A tap is the reader's own: a step of the browser's that brought no page (a #hash) holds nothing back past it.
  browserStepDone();
  if (typeof document === "undefined") return;
  if (liftTimer) clearTimeout(liftTimer);
  setDown();
  lifted = null;
  if (!canMove()) return;
  const link = (target as Element | null)?.closest?.("a[href]") ?? null;
  const picture = pictureOf(link);
  const href = link?.getAttribute("href") ?? "";
  if (!link || !picture || !href.startsWith("/")) return;
  lifted = { href, key: picture.dataset.carry ?? "", nth: Math.max(0, linksTo(href).indexOf(link)), to: pageKey(href) };
  wear(picture, lifted.key);
  // A tap that goes nowhere (a new tab, a handler that stops it) leaves no
  // name behind it.
  liftTimer = setTimeout(() => {
    lifted = null;
    setDown();
  }, NOTE_MS);
}

/**
 * The page a picture was lifted for has committed: the picture that takes it
 * wears the name too, and the way back is remembered.
 */
export function carryIn(to: string): void {
  if (typeof document === "undefined") return;
  const was = lifted;
  lifted = null;
  if (liftTimer) clearTimeout(liftTimer);
  if (!was || was.to !== pageKey(to)) {
    setDown();
    return;
  }
  const taker = takerOf(was.key);
  if (!taker) return;
  // A card goes with its page, and the picture of it has been taken. One that stands on (the bell's panel, for the length
  // of its fade) gives the name up here: two wore one name, and the browser dropped the whole movement.
  const stayed = wearing.filter((el) => el.isConnected);
  if (stayed.length) {
    for (const el of stayed) {
      el.style.removeProperty("view-transition-name");
      el.style.removeProperty("view-transition-class");
      delete el.dataset.carrying;
    }
    wearing = wearing.filter((el) => !el.isConnected);
  }
  settle(taker);
  wear(taker, was.key, true);
  ways.delete(was.to);
  ways.set(was.to, { href: was.href, key: was.key, nth: was.nth });
  while (ways.size > KEEP_WAYS) ways.delete(ways.keys().next().value as string);
}

/**
 * In sight: some of it is on the screen. The browser pictures a named
 * picture wherever it stands, on the screen or far above it, and a head the
 * reader had scrolled a long way past was flown back into its card from
 * beyond the top of the screen (seen in the film of a book read on,
 * 2026-11-10: the cover came down out of nowhere). A picture that is not in
 * sight has nowhere to be seen leaving from.
 */
function inSight(el: HTMLElement): boolean {
  if (typeof window === "undefined" || typeof el.getBoundingClientRect !== "function") return true;
  const box = el.getBoundingClientRect();
  const height = window.innerHeight;
  return box.bottom > 0 && (!(height > 0) || box.top < height);
}

/**
 * A step back is about to be pictured from this page: its head takes the
 * name, to go back into its card. Only a head that is in sight: from further
 * down the page nothing travels, and the card arrives with its page.
 */
function liftBack(from: string): Way | null {
  const way = ways.get(pageKey(from));
  if (!way) return null;
  const head = takerOf(way.key);
  if (!head || !inSight(head)) return null;
  setDown();
  wear(head, way.key);
  return way;
}

/** The page behind has committed: the card the picture came out of takes the name. */
function carryBack(way: Way): void {
  const picture = pictureOf(linksTo(way.href)[way.nth]);
  if (!picture) return;
  drawn(picture);
  wear(picture, way.key, true);
}

/** Test seam. */
export function resetRouteMotionForTests(): void {
  opened = false;
  answering = 0;
  noted = null;
  browserStepAt = Number.NEGATIVE_INFINITY;
  settledAt = 0;
  returning = null;
  wearing = [];
  shown = [];
  lifted = null;
  if (liftTimer) clearTimeout(liftTimer);
  liftTimer = null;
  ways.clear();
}
