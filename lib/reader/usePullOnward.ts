"use client";

// The pull into what comes next, at the end of a page (1.7, the owner's "Do all of these" of 2026-10-15): a reader who
// keeps scrolling past the end is taken on, no tap needed. What counts as a pull is ./pullOnward.ts's to say; this
// listens for it. Taken out of the Bible's KeepScrolling on 2026-12-27, as it stood, when the end of a chapter was
// drawn again: under a finger, a wheel and a key it is the same to the millisecond (docs/plans/v2.1/desktop/chapter-end/).
//
// It moves only on the reader's own scroll: a page that opens already at its end (a jump to the last verse) waits for a
// gesture, and the end has to be held a moment, so a bounce off the bottom does not turn the page.
//
// All three readers use it: the Bible's chapter (components/reader/WayOn.tsx), a Father's work and a council
// (components/saints/KeepReading.tsx, which kept a copy of its own until 2026-12-28).

import { useEffect, type RefObject } from "react";

import { newPullState, noteEnd, noteKey, noteTouchEnd, noteTouchMove, noteTouchStart, noteWheel, pullingOnward, stillHeld } from "./pullOnward";
import { panelsOpen, scrollsOn, takenByPanel } from "./pullFrom";

/** How long the reader rests at the end before the next one opens. The way on comes to full ink in the same time (app/globals.css, [data-way-on]). */
export const HOLD_MS = 450;

export function usePullOnward(
  /** The way on: its first sight is told (`onSeen`), and it wears `data-end-held` while the end is held (never `data-held`,
   *  which is a finger on a post: until 2026-12-28 its ring was drawn round the next chapter's name, app/globals.css). */
  way: RefObject<HTMLElement | null>,
  { on, onSeen, onGo }: { on: boolean; /** Keep both the same from one render to the next. */ onSeen: () => void; onGo: () => void },
): void {
  useEffect(() => {
    if (!on) return;
    // A pull the reader means: begun with the page at its end (./pullOnward.ts).
    const pull = newPullState();
    let raf = 0;
    let hold = 0;
    let done = false;
    let seen = false;
    const held = (is: boolean) => way.current?.toggleAttribute("data-end-held", is);
    // A pull at the very end moves nothing, so it fires no scroll event:
    // the gesture itself asks for a look as well.
    // One that begins in a sheet or a menu is not the page's (lib/reader/pullFrom.ts).
    let taken = false;
    // The finger that came down last: another may rest on the phone's edge all the while.
    let finger = 0;
    const its = (touches: TouchList) => Array.from(touches).find((t) => t.identifier === finger);
    const touchStart = (e: TouchEvent) => {
      taken = takenByPanel(e.target);
      if (taken) return;
      finger = e.changedTouches[0].identifier;
      noteTouchStart(pull, performance.now(), e.changedTouches[0].clientY);
    };
    const touchMove = (e: TouchEvent) => {
      const at = its(e.changedTouches);
      if (taken || !at) return;
      noteTouchMove(pull, performance.now(), at.clientY);
      onScroll();
    };
    // Where it lifts is the last word of a flick: a phone that scrolls tells of a finger's moves only now and then.
    const touchEnd = (e: TouchEvent) => {
      const at = its(e.changedTouches);
      if (taken || !at) return;
      noteTouchMove(pull, performance.now(), at.clientY);
      noteTouchEnd(pull);
      onScroll();
    };
    // Taken from the page by the phone: where it was says nothing.
    const touchCancel = () => {
      noteTouchEnd(pull);
      onScroll();
    };
    const wheel = (e: WheelEvent) => {
      if (takenByPanel(e.target)) {
        // Its glide may outlive the sheet: still the same gesture.
        pull.lastWheel = performance.now();
        return;
      }
      noteWheel(pull, performance.now());
      onScroll();
    };
    const key = (e: KeyboardEvent) => {
      if (!scrollsOn(e)) return;
      noteKey(pull, performance.now());
      onScroll();
    };
    const look = (now: number) => {
      const end = document.documentElement.scrollHeight - window.innerHeight;
      noteEnd(pull, end - window.scrollY, Math.min(window.scrollY, end), now);
    };
    const check = () => {
      raf = 0;
      const el = way.current;
      if (!el || done) return;
      if (!seen && el.getBoundingClientRect().top < window.innerHeight) {
        seen = true;
        onSeen();
      }
      const now = performance.now();
      look(now);
      if (pullingOnward(pull, now)) {
        if (!hold) {
          const panels = panelsOpen();
          held(true);
          hold = window.setTimeout(() => {
            hold = 0;
            if (panelsOpen() > panels) {
              // A sheet opened meanwhile: the page stays, and waits for a new pull.
              pull.gestureStart = -Infinity;
              return held(false);
            }
            look(performance.now());
            if (done || !stillHeld(pull)) return held(false);
            done = true;
            onGo();
          }, HOLD_MS);
        }
      } else if (hold && !stillHeld(pull)) {
        window.clearTimeout(hold);
        hold = 0;
        held(false);
      }
    };
    function onScroll() {
      if (!raf) raf = requestAnimationFrame(check);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchmove", touchMove, { passive: true });
    window.addEventListener("touchend", touchEnd, { passive: true });
    window.addEventListener("touchcancel", touchCancel, { passive: true });
    window.addEventListener("keydown", key);
    raf = requestAnimationFrame(check);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hold);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchmove", touchMove);
      window.removeEventListener("touchend", touchEnd);
      window.removeEventListener("touchcancel", touchCancel);
      window.removeEventListener("keydown", key);
    };
  }, [way, on, onSeen, onGo]);
}
