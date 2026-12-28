"use client";

// The tour, run on the page (1.8, the owner's note 49 of build 80; drawn again
// for 2.1 with nothing darkened and nothing lit, his word of 2026-12-26).
// Mounted by TourHost only while the tour is on (the title page, a stop), and
// its script loaded only then, so a reader who never sees it never carries it.
//
// What it does, and nothing of how it looks (TourLook.tsx draws that):
//   - The title page, over the apps' intro when TourHost held it
//     (lib/whatsNew/tourDom.ts, holdIntro): once drawn over the intro's cover
//     it takes it, and the cover goes, unseen under it. At See what's new its
//     words leave at once and its ground stays until the first stop's page has
//     come under it, so no other page is seen between the two.
//   - A stop: it goes to the stop's page with the app's own client navigation,
//     so the apps' export moves offline, and with the app's own page switch,
//     the one page fading into the next with the tour's bar standing still over
//     both. The first move adds one entry to the history and the rest take its
//     place, so Back after the tour leads to where the reader was.
//   - It watches the page for the stop's element (a MutationObserver, checked
//     at most once a frame and only after the page changed). An element on the
//     page that is still fading in, which no observer sees, is looked at every
//     frame until it is drawn (tourDom.ts, targetComing). It gives up on it
//     only by the rule in tourDom.ts (lookVerdict): a page that has settled
//     without it, or one that never settles.
//   - Once the page has gone still it is moved to the element, if it stands
//     further down (tourDom.ts, planStop), and then the red outline comes on
//     it. The outline never crosses a page: it fades where it stood and comes
//     where it is wanted. While a stop is shown it follows its element by
//     observers (its size, the page's size, a scroll, an animation ending),
//     never by measuring every frame. An element that goes is passed over.
//   - On the website the next stop's page is fetched while the reader reads
//     this one (router.prefetch), so Next does not wait for it. Not in the
//     apps: their export does not carry the per-part files a prefetch asks
//     for (scripts/native-build.mjs leaves them out), and a prefetch that
//     found none held the next page back by about 30 s on the export.
//   - The page under a stop cannot be scrolled (lockBodyScroll), nor tapped
//     (2.0, his word of 2026-11-29: "when on the guided update showcase make
//     it lock click anywhere else other than the buttons"): one clear sheet
//     stands over it and takes the tap, and the bar answers with a small rise,
//     so the tap is seen to have been heard.
//   - Escape and Android's back end it, as Skip does. The keyboard stays in
//     the bar (Tab), and the arrow keys move between stops.
//   - Done, on the last stop, goes back to where the tour began, as the app's
//     own Back does.

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { clientSurface } from "@/lib/entitlements/client";
import { plusEnforcedFor } from "@/lib/entitlements/entitlements";
import { isNativeClient } from "@/lib/platform/native";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { haptic, prefersReducedMotion } from "@/lib/ui/motion";
import { lockBodyScroll, setOverlayOpen, sheetLeaves, sheetRises, unlockBodyScroll } from "@/lib/ui/overlay";
import { TOUR_ON_ATTR, noteNav, returnBy } from "@/lib/ui/routeMotion";
import { notePageMoved } from "@/lib/ui/scrollAway";
import { atLastStop, canGoBack, highlightSteps, stepAfter, stepCount, storyKey, tourFor } from "@/lib/whatsNew/tour";
import {
  GLIDE_MS,
  REPLAN_PX,
  bandFor,
  boxOf,
  findTarget,
  houseEase,
  introHeld,
  isPinned,
  lookVerdict,
  maxScroll,
  mixNumber,
  pageArriving,
  pageStill,
  phoneEdges,
  planStop,
  releaseIntro,
  ringOn,
  sameBox,
  samePage,
  shownBox,
  takeIntro,
  targetComing,
  type Ring,
  type Stage,
} from "@/lib/whatsNew/tourDom";
import { fitTourBar } from "@/lib/whatsNew/tourBarFit";
import { dispatchTour, getTourState, startTour, useTour } from "@/lib/whatsNew/tourStore";

import { TourBar, TourRing, TourTitlePage, type NightEntrance, type TourWords } from "./TourLook";

/** The title page's ground lifting away (app/globals.css, .tour-night[data-leaving]). */
const LIFT_MS = 600;
/** At See what's new its ground waits this long at most for the first stop's page to come under it. */
const TITLE_HOLD_MS = 2500;
/** The bar and the outline going, at Skip or at Done (--duration-fast). */
const EXIT_MS = 200;
/** The tabs coming back as the bar goes: a sheet's own time (app/globals.css, --sheet-leave-duration). */
const TABS_BACK_MS = 300;
/** The outline fading where it stood, before it comes anywhere else (app/globals.css, .tour-ring). */
const RING_OUT_MS = 160;
/** An element gone this long is passed over. */
const GONE_MS = 1000;
/** Second plans for one stop at most, for a page that moves under it. */
const REPLANS = 3;
/** Until the bar has been measured: Android's, the taller (app/globals.css, --tab-bar-full). */
const BAR_GUESS_PX = 80;
/** The intro's cross, from the document when the apps carry it, or the same picture from the bundle. */
const CROSS_FILE = "/purify-cross-mark.png";

export function TourLayer() {
  const state = useTour();
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { t } = useTranslate();
  const ids = useId();
  // Purify Plus is named only where it is enforced for this reader: never in a
  // build whose store's switch is off, where every feature is open
  // (lib/whatsNew/tour.ts, storyKey).
  const plusSold = plusEnforcedFor(clientSurface());

  // The title page: up; its words gone and its ground held for the first stop's page; lifting away; gone.
  const [title, setTitle] = useState<"up" | "held" | "lifting" | null>(() => (getTourState().phase === "offer" ? "up" : null));
  const [exiting, setExiting] = useState(false);
  // How the title page comes: over the intro TourHost held, or on its own.
  const [entrance] = useState<NightEntrance>(() => (introHeld() ? "intro" : "own"));
  const [crossSrc] = useState(() => document.querySelector<HTMLImageElement>(".launch-cross")?.src || CROSS_FILE);
  // The reader is greeted by the name on their account, read from the session the device keeps, with
  // no network: "Welcome back, Maria", or "Welcome back" when there is no name or no one is signed in
  // (his word of 2026-12-05). The plain greeting is the tour's own key, not ui.welcomeBack, which is
  // written for a man in five languages; the tour's is for anyone.
  const [greeting] = useState(() => {
    const meta = (readLocalSessionUser()?.user_metadata ?? {}) as { display_name?: unknown };
    const name = typeof meta.display_name === "string" ? meta.display_name.trim() : "";
    return name ? t("tour.welcomeBack", { name }) : t("tour.welcomeBackPlain");
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const seeRef = useRef<HTMLButtonElement>(null);
  const pathnameRef = useRef(pathname);
  /** The outline as last drawn, or null while none is shown. */
  const ringRef = useRef<Ring | null>(null);
  /** The frame loop moving the page, while one runs. */
  const glideRef = useRef(0);
  /** The page the stop shown stands on; leaving it ends the tour. */
  const pageRef = useRef<string | null>(null);
  /** Whether the tour has added its one entry to the history. */
  const pushedRef = useRef(false);
  /** What had the keyboard before the tour, given back after. */
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const tour = state.phase === "idle" ? null : tourFor(state.version);

  useLayoutEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  // ---------------------------------------------------------------------------
  // The outline and the page's move: written on the page, never through React.

  /** The outline at its place, or taken away: app/globals.css fades it (.tour-ring). */
  const drawRing = useCallback((ring: Ring | null) => {
    ringRef.current = ring;
    const root = rootRef.current;
    if (!root) return;
    if (!ring) {
      root.removeAttribute("data-ring");
      return;
    }
    root.style.setProperty("--tour-x", `${ring.box.left.toFixed(1)}px`);
    root.style.setProperty("--tour-y", `${ring.box.top.toFixed(1)}px`);
    root.style.setProperty("--tour-w", `${ring.box.width.toFixed(1)}px`);
    root.style.setProperty("--tour-h", `${ring.box.height.toFixed(1)}px`);
    root.style.setProperty("--tour-r", `${ring.radius.toFixed(1)}px`);
    root.setAttribute("data-ring", "");
  }, []);

  /**
   * The page to `to` on the house curve, and then `done`; at once with motion off. It is the page's own move, not the
   * reader's, so the bars do not step aside for it (lib/ui/scrollAway.ts). Each frame's scroll is "auto", which the
   * root keeps instant (app/globals.css, html scroll-behavior).
   */
  const glideTo = useCallback((to: number, done: () => void) => {
    cancelAnimationFrame(glideRef.current);
    glideRef.current = 0;
    const from = window.scrollY;
    if (Math.abs(to - from) < 0.5) {
      done();
      return;
    }
    const move = (top: number) => {
      notePageMoved();
      window.scrollTo({ top, behavior: "auto" });
    };
    if (prefersReducedMotion()) {
      move(to);
      done();
      return;
    }
    const start = performance.now();
    const frame = (now: number) => {
      const u = Math.min(1, Math.max(0, (now - start) / GLIDE_MS));
      move(mixNumber(from, to, houseEase(u)));
      if (u < 1) {
        glideRef.current = requestAnimationFrame(frame);
        return;
      }
      glideRef.current = 0;
      done();
    };
    glideRef.current = requestAnimationFrame(frame);
  }, []);

  // ---------------------------------------------------------------------------
  // The page holds still for as long as the layer is up, and what had the
  // keyboard has it back afterwards.

  useEffect(() => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = rootRef.current;
    lockBodyScroll();
    const onResize = () => window.dispatchEvent(new Event("tour:replan"));
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      unlockBodyScroll();
      cancelAnimationFrame(glideRef.current);
      releaseIntro();
      // Given back only from the tour's own buttons or from nothing.
      const back = returnFocusRef.current;
      const now = document.activeElement;
      const onThePage = now instanceof HTMLElement && now !== document.body && !root?.contains(now);
      if (back?.isConnected && !onThePage) back.focus({ preventScroll: true });
    };
  }, []);

  // What stands at the foot of the screen (the tabs, a player, a reader's pill)
  // steps aside while the tour is on, as it does for a sheet, and comes back as
  // the tour goes (lib/ui/overlay.ts; app/globals.css, "What stands behind a
  // sheet"). The tour's bar stands in the tabs' place.
  useLayoutEffect(() => {
    if (exiting) return;
    setOverlayOpen(true);
    const risen = sheetRises();
    return () => {
      risen();
      const gone = sheetLeaves();
      window.setTimeout(() => {
        gone();
        setOverlayOpen(false);
      }, TABS_BACK_MS);
    };
  }, [exiting]);

  // Under the title page the page changes unseen, and the browser pictures no
  // switch: its picture would hold the title page inside the page's (lib/ui/
  // routeMotion.ts, TOUR_ON_ATTR). From one stop to the next it pictures the
  // switch as any other's, with the bar standing still over it.
  const covered = title !== null;
  useLayoutEffect(() => {
    if (!covered) return;
    const html = document.documentElement;
    html.setAttribute(TOUR_ON_ATTR, "");
    return () => html.removeAttribute(TOUR_ON_ATTR);
  }, [covered]);

  // Over the intro: once the title page has been drawn over the cover, the
  // cover may go, at once and unseen.
  const offering = state.phase === "offer";
  useEffect(() => {
    if (!offering || entrance !== "intro") return;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => takeIntro());
    });
    return () => cancelAnimationFrame(raf);
  }, [offering, entrance]);

  // See what's new: the ground lifts once the first stop's page is under it.
  const found = state.phase === "step" && state.found;
  useEffect(() => {
    if (title !== "held") return;
    const timer = window.setTimeout(() => setTitle("lifting"), found ? 0 : TITLE_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [title, found]);
  useEffect(() => {
    if (title !== "lifting") return;
    const timer = window.setTimeout(() => setTitle(null), prefersReducedMotion() ? 0 : LIFT_MS);
    return () => window.clearTimeout(timer);
  }, [title]);

  /** Off to a stop's page: one entry in the history, then in its place. The two pages fade one into the other. */
  const go = useCallback(
    (route: string, origin: string) => {
      if (pushedRef.current && samePage(route, origin)) {
        pushedRef.current = false;
        returnBy(() => router.back());
        return;
      }
      noteNav("swap");
      if (!pushedRef.current) {
        pushedRef.current = true;
        router.push(route);
        return;
      }
      router.replace(route);
    },
    [router],
  );

  // ---------------------------------------------------------------------------
  // A stop not found yet: go to its page, and watch for its element.

  useEffect(() => {
    if (state.phase !== "step" || state.found) return;
    const steps = tourFor(state.version)?.steps ?? [];
    const step = steps[state.index];
    const index = state.index;
    if (!step) {
      dispatchTour({ type: "missing", index });
      return;
    }
    pageRef.current = null;
    const fadingMs = ringRef.current && !prefersReducedMotion() ? RING_OUT_MS : 0;
    drawRing(null);
    const away = Boolean(step.route && !samePage(pathnameRef.current, step.route));
    if (away && step.route) go(step.route, state.origin.route);

    const root = rootRef.current;
    const began = performance.now();
    let arrivedAt: number | null = away ? null : began;
    let changedAt = began;
    let frames = 0;
    let dirty = true;
    /** Its element is on the page but still fading in: looked at every frame. */
    let coming = false;
    let alive = true;
    let raf = 0;
    /** When its element was first found; the outline waits for the page to go still. */
    let foundAt: number | null = null;
    let lastFrameAt = began;

    const watch = new MutationObserver((records) => {
      for (const r of records) {
        if (root && root.contains(r.target)) continue;
        changedAt = performance.now();
        frames = 0;
        dirty = true;
        return;
      }
    });
    watch.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-tour", "class", "hidden", "style", "data-skeleton"],
    });

    const frame = () => {
      if (!alive) return;
      frames += 1;
      const now = performance.now();
      const frameMs = now - lastFrameAt;
      lastFrameAt = now;
      const onPage = !step.route || samePage(pathnameRef.current, step.route);
      if (onPage && arrivedAt === null) {
        arrivedAt = now;
        changedAt = now;
        frames = 0;
        dirty = true;
      }
      // Looked for only after the page changed (or while it is fading in), and no longer once found:
      // finding it measures it, and a page still laying itself out is laid out again by every
      // measure. Asked every frame while John 1 went still, that was 1.7 s of the move, filmed.
      if (onPage && foundAt === null && (dirty || coming)) {
        dirty = false;
        if (findTarget(step.target)) {
          foundAt = now;
          coming = false;
        } else {
          coming = targetComing(step.target);
        }
      }
      // Not until the page has gone still: a page moved while it is still laying itself out stops
      // and starts. Still is counted, never measured: frames since the page last changed, and how
      // long the last one took. And not until the outline has faded where it stood before.
      if (foundAt !== null && now - began >= fadingMs && pageStill({ framesSinceChange: frames, frameMs, sinceFound: now - foundAt })) {
        pageRef.current = pathnameRef.current;
        dispatchTour({ type: "found", index });
        return;
      }
      const looking = {
        onPage,
        sinceStart: now - began,
        sinceArrived: arrivedAt === null ? null : now - arrivedAt,
        sinceChange: now - changedAt,
        framesSinceChange: frames,
        arriving: false,
      };
      let verdict = lookVerdict(looking);
      if (verdict === "missing" && onPage) verdict = lookVerdict({ ...looking, arriving: coming || pageArriving() });
      if (verdict === "missing") {
        dispatchTour({ type: "missing", index });
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      watch.disconnect();
    };
  }, [state, go, drawRing]);

  // ---------------------------------------------------------------------------
  // A stop found: the page to it, the outline on it, then follow it for as
  // long as it is shown.

  useEffect(() => {
    if (state.phase !== "step" || !state.found) return;
    const steps = tourFor(state.version)?.steps ?? [];
    const step = steps[state.index];
    if (!step) return;
    const index = state.index;
    const target = step.target;
    let alive = true;
    let replans = 0;
    let stage: Stage | null = null;
    let goneSince: number | null = null;
    let queued = 0;
    let settled = false;

    /** The outline as the element stands now, or null when none of it can be shown. */
    const ringNow = (): Ring | null => {
      const el = findTarget(target);
      const shown = el && stage ? shownBox(boxOf(el), stage) : null;
      return el && shown ? ringOn(el, shown) : null;
    };

    const planNow = () => {
      const el = findTarget(target);
      if (!el) return false;
      const plan = planStop({
        box: boxOf(el),
        pinned: isPinned(el),
        view: { width: window.innerWidth, height: window.innerHeight },
        band: bandFor(el),
        insets: phoneEdges(),
        bar: barRef.current?.offsetHeight || BAR_GUESS_PX,
        scrollY: window.scrollY,
        maxScrollY: maxScroll(),
      });
      stage = plan.stage;
      settled = false;
      if (Math.abs(plan.scrollTo - window.scrollY) >= 0.5) drawRing(null);
      glideTo(plan.scrollTo, () => {
        if (!alive) return;
        settled = true;
        drawRing(ringNow());
        queue();
      });
      return true;
    };

    /** After the page moved under the element: follow it, or plan again when it moved far. */
    const follow = () => {
      queued = 0;
      if (!alive || !settled) return;
      const want = ringNow();
      if (!want) {
        goneSince ??= performance.now();
        if (performance.now() - goneSince > GONE_MS) {
          dispatchTour({ type: "missing", index });
          return;
        }
        window.setTimeout(queue, 250);
        return;
      }
      goneSince = null;
      const now = ringRef.current;
      if (now && sameBox(want.box, now.box)) return;
      const far =
        !now ||
        Math.abs(want.box.top - now.box.top) > REPLAN_PX ||
        Math.abs(want.box.height - now.box.height) > REPLAN_PX ||
        Math.abs(want.box.left - now.box.left) > REPLAN_PX;
      if (far && replans < REPLANS) {
        replans += 1;
        planNow();
        return;
      }
      drawRing(want);
    };
    const queue = () => {
      if (!queued) queued = requestAnimationFrame(follow);
    };

    if (!planNow()) {
      dispatchTour({ type: "missing", index });
      return;
    }

    // The next stop's page, fetched while this one is read: on the website
    // only (see the head of this file).
    const nextIndex = stepAfter(index, 1, steps.length, state.missing);
    const nextRoute = nextIndex !== null ? steps[nextIndex].route : null;
    if (nextRoute && !samePage(pathnameRef.current, nextRoute) && !isNativeClient()) router.prefetch(nextRoute);

    const root = rootRef.current;
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(queue);
    const el = findTarget(target);
    if (sizes && el) {
      sizes.observe(el);
      sizes.observe(document.body);
    }
    const watch = new MutationObserver((records) => {
      for (const r of records) {
        if (root && root.contains(r.target)) continue;
        queue();
        return;
      }
    });
    watch.observe(document.body, { childList: true, subtree: true });
    const onReplan = () => {
      replans = 0;
      if (settled) planNow();
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("tour:replan", onReplan);
    document.addEventListener("animationend", queue, true);
    document.addEventListener("transitionend", queue, true);
    return () => {
      alive = false;
      cancelAnimationFrame(queued);
      sizes?.disconnect();
      watch.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("tour:replan", onReplan);
      document.removeEventListener("animationend", queue, true);
      document.removeEventListener("transitionend", queue, true);
    };
  }, [state, router, glideTo, drawRing]);

  // The reader left the stop's page (the system's back): the tour ends where
  // they went.
  useEffect(() => {
    const s = getTourState();
    if (s.phase !== "step" || !s.found || !pageRef.current || samePage(pathname, pageRef.current)) return;
    pageRef.current = null;
    pushedRef.current = false;
    dispatchTour({ type: "skip" });
  }, [pathname]);

  // ---------------------------------------------------------------------------
  // The reader's moves.

  const see = useCallback(() => {
    const s = getTourState();
    if (s.phase !== "offer") return;
    haptic("light");
    setTitle("held");
    startTour(s.version, { route: pathnameRef.current, via: "offer" });
  }, []);

  /** The tour going: the bar and the outline fade together as the tabs come back, and then it is over. */
  const leaveBy = useCallback(
    (over: () => void, ms: number) => {
      if (prefersReducedMotion()) {
        over();
        return;
      }
      drawRing(null);
      setExiting(true);
      window.setTimeout(over, ms);
    },
    [drawRing],
  );

  /** Skip on the title page: it lifts away onto the page. */
  const skipOffer = useCallback(() => {
    setTitle("lifting");
    leaveBy(() => dispatchTour({ type: "skip" }), LIFT_MS);
  }, [leaveBy]);

  /** Skip on a stop: the reader is left on its page. */
  const skip = useCallback(() => leaveBy(() => dispatchTour({ type: "skip" }), EXIT_MS), [leaveBy]);

  /** Done: back to where the tour began, as the app's own Back goes, the bar giving way to the tabs on the way. */
  const finish = useCallback(() => {
    const over = () => {
      dispatchTour({ type: "next" });
      dispatchTour({ type: "finish" });
    };
    const away = pushedRef.current;
    pushedRef.current = false;
    pageRef.current = null;
    if (away) {
      returnBy(() => {
        over();
        router.back();
      });
      return;
    }
    leaveBy(over, EXIT_MS);
  }, [leaveBy, router]);

  // The last stops passed over: there is nothing left to show, and the tour is over.
  const ended = state.phase === "end";
  useEffect(() => {
    if (ended) finish();
  }, [ended, finish]);

  const next = useCallback(() => {
    const s = getTourState();
    if (s.phase !== "step" || !s.found) return;
    haptic("light");
    if (atLastStop(s)) finish();
    else dispatchTour({ type: "next" });
  }, [finish]);

  const back = useCallback(() => {
    haptic("light");
    dispatchTour({ type: "back" });
  }, []);

  /** A tap on the page, which the tour holds still: what is in the bar rises a little and settles (its ground stays at the screen's foot, or the page would show under it), or, with motion off, the bar's edge lights. */
  const nudge = useCallback(() => {
    const card = barRef.current?.querySelector<HTMLElement>("[data-tour-bar]");
    if (!card || typeof card.animate !== "function") return;
    haptic("light");
    const ink = getComputedStyle(card).color;
    const still = prefersReducedMotion();
    (still ? card : (card.querySelector<HTMLElement>("[data-tour-row]") ?? card)).animate(
      still ? [{ borderColor: ink }, { borderColor: ink, offset: 0.6 }, {}] : [{ transform: "translateY(0)" }, { transform: "translateY(-5px)", offset: 0.3 }, { transform: "translateY(0)" }],
      { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, []);

  /** Skip, Escape and Android's back: each ends what is showing. */
  const leave = useCallback(() => {
    const s = getTourState();
    if (s.phase === "offer") skipOffer();
    else if (s.phase === "step") skip();
  }, [skipOffer, skip]);

  useAndroidBack(true, leave);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const s = getTourState();
      if (s.phase === "idle") return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        leave();
        return;
      }
      const dialog = rootRef.current?.querySelector<HTMLElement>('[role="dialog"]');
      if (e.key === "Tab" && dialog) {
        const stops = focusablesIn(dialog);
        const at = nextIndex(stops.length, stops.indexOf(document.activeElement as HTMLElement), e.shiftKey);
        if (at >= 0) {
          e.preventDefault();
          stops[at].focus();
        }
        return;
      }
      if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && s.phase === "step" && s.found) {
        if (!rootRef.current?.contains(document.activeElement)) return;
        const rtl = document.documentElement.dir === "rtl";
        const forward = (e.key === "ArrowRight") !== rtl;
        e.preventDefault();
        if (!forward) {
          if (canGoBack(s)) back();
        } else if (!atLastStop(s)) next();
      }
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [leave, next, back]);

  // The bar's words fit it at the phone's larger letters too, before it is first painted (lib/whatsNew/tourBarFit.ts).
  const at = state.phase === "step" ? state.index : null;
  const barUp = at !== null;
  const counts = (tour?.steps ?? []).map((_, i, all) => t("home.reviews.position", { index: i + 1, total: all.length })).join("\n");
  useLayoutEffect(() => {
    const row = barUp ? barRef.current?.querySelector<HTMLElement>("[data-tour-row]") : null;
    return row ? fitTourBar(row, counts.split("\n")) : undefined;
  }, [barUp, counts]);

  // The keyboard goes to the way on: See what's new, then Next.
  useEffect(() => {
    if (offering) seeRef.current?.focus({ preventScroll: true });
  }, [offering]);
  useEffect(() => {
    if (!found) return;
    const bar = barRef.current;
    if (bar && !bar.contains(document.activeElement)) nextRef.current?.focus({ preventScroll: true });
  }, [found, at]);

  if (!tour) return null;

  const words: TourWords = {
    see: t("tour.offer.see"),
    skip: t("onboard.skip"),
    next: t("common.next"),
    back: t("common.back"),
    done: t("common.done"),
  };
  const step = at !== null ? tour.steps[at] : undefined;
  // Where it is going is said at the tap; the thing's own words only once it is there, so a stop passed over is never
  // spoken of.
  const count = at !== null && state.phase === "step" ? stepCount(at, tour.steps.length, state.missing) : null;

  return createPortal(
    <div
      ref={rootRef}
      className="tour-root"
      data-tour-root={state.phase}
      data-tour-stop={found && step ? step.id : undefined}
      data-tour-moving={step && !found ? "" : undefined}
      data-exiting={exiting ? "" : undefined}
    >
      {step && count ? (
        <>
          <TourRing />
          {/* Over the whole page: a tap anywhere but the bar changes nothing (his word, 2026-11-29), and the bar answers it. */}
          <div aria-hidden className="tour-block" onPointerDown={nudge} />
          <TourBar
            title={found ? t(step.title) : ""}
            story={found ? t(storyKey(step, plusSold)) : ""}
            count={t("home.reviews.position", { index: count.at, total: count.of })}
            last={atLastStop(state)}
            canBack={canGoBack(state)}
            moving={!found}
            words={words}
            titleId={`${ids}-title`}
            storyId={`${ids}-story`}
            nextRef={nextRef}
            barRef={barRef}
            onNext={next}
            onBack={back}
            onSkip={skip}
          />
        </>
      ) : null}
      {title !== null ? (
        <TourTitlePage
          brand={t(tour.name).replace(tour.version, "").trim() || "Purify"}
          version={tour.version}
          greeting={greeting}
          line={t(tour.line)}
          highlights={highlightSteps(tour).map((s) => t(s.title))}
          words={words}
          titleId={`${ids}-offer`}
          entrance={entrance}
          crossSrc={crossSrc}
          leaving={title === "up" ? undefined : title === "held" ? "words" : "all"}
          seeRef={seeRef}
          onSee={see}
          onSkip={skipOffer}
        />
      ) : null}
    </div>,
    document.body,
  );
}
