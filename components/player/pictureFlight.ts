"use client";

/**
 * The picture's three ways in the full player (2.2, N49; lib/ui/fly.ts says how it flies):
 *
 *   - Opened, it rises from the picture that was tapped, or another of what plays, into its place, as the screen comes up.
 *   - Closed, it goes back down to it, from wherever it stands: a finger may have pulled the screen half away. Where the
 *     one it came from is gone it goes to another small picture of what plays (lib/player/carry.ts).
 *   - Words pressed, it goes from the middle to the corner over the words, and back when they are put away.
 *
 * Each way may be turned back before it ends: the next begins from where the picture is. One picture goes with the reader,
 * so what stands at either end is unseen while it flies. Nothing flies with motion off, nor between the page and a card
 * that stands beside it (a wide screen), nor where its picture has not come.
 */

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

import { carryBack, takeCarry } from "@/lib/player/carry";
import { flyPicture, holdPicture, pictureIn, placeOf, type Flight, type Place } from "@/lib/ui/fly";
import { canGlide } from "@/lib/ui/glide";
import { letGoOfPull } from "@/lib/ui/pullDown";

/** The screen's way up and down, and the picture's with it (now-playing.css, .np-panel). */
export const SLIDE_MS = 380;
/** Where the player is a card beside the page (now-playing.css). */
export const BESIDE = "(min-width: 768px) and (min-height: 561px)";

/** The picture's copies are made ready this long after anything moved: while it moves there is no time for them. */
const HOLD_AFTER_MS = 500;

export function usePictureFlight({
  here,
  up,
  words,
  plainRef,
  root,
  panel,
  picture,
  small,
}: {
  /** Something is loaded, and the player is built. */
  here: boolean;
  up: boolean;
  /** The words are shown, and the picture stands in their corner. */
  words: boolean;
  /** This close takes no picture with it: the reader leaves by a link, and the page under it changes. Read and let go. */
  plainRef: RefObject<boolean>;
  root: RefObject<HTMLElement | null>;
  panel: RefObject<HTMLElement | null>;
  /** The picture large, and small. */
  picture: RefObject<HTMLElement | null>;
  small: RefObject<HTMLElement | null>;
}): void {
  const flight = useRef<Flight | null>(null);
  const opener = useRef<Element | null>(null);
  const was = useRef({ up: false, words });
  const holding = useRef(0);

  // Its copies, ready before they are needed (lib/ui/fly.ts, holdPicture): once it is here, and again after each flight.
  const hold = useRef(() => {
    window.clearTimeout(holding.current);
    holding.current = window.setTimeout(() => {
      if (!flight.current) holdPicture(pictureIn(picture.current));
    }, HOLD_AFTER_MS);
  });
  useEffect(() => {
    const box = picture.current;
    const later = hold.current;
    if (!here || !box) return;
    later();
    box.addEventListener("load", later, true);
    return () => {
      box.removeEventListener("load", later, true);
      window.clearTimeout(holding.current);
    };
  }, [here, picture]);

  useLayoutEffect(() => {
    const before = was.current;
    was.current = { up, words };
    const opens = up && !before.up;
    const closes = !up && before.up;
    if (!opens && !closes && (!up || words === before.words)) return;

    const slab = panel.current;
    const noted = opens ? (takeCarry() ?? carryBack(null)) : null;
    if (opens) opener.current = noted?.el ?? null;
    const leaves = closes && plainRef.current;
    plainRef.current = false;
    // Caught on its way, it turns from where it is.
    const midway = flight.current?.at() ?? null;
    flight.current?.end();
    flight.current = null;

    const beside = window.matchMedia(BESIDE).matches;
    if (!slab || !root.current || !canGlide() || leaves || ((opens || closes) && beside)) {
      letGoOfPull(slab);
      return;
    }
    /** Where a part will stand once the screen is up: it covers the whole of it, so what it is still moved by is taken off. */
    const settled = (el: Element | null): Place | null => {
      const place = placeOf(el);
      if (!place || beside) return place;
      const at = slab.getBoundingClientRect();
      return { ...place, left: place.left - at.left, top: place.top - at.top };
    };
    const shown = (words ? small : picture).current;
    const back = closes ? carryBack(opener.current) : null;
    const from = midway ?? (opens ? (noted?.place ?? null) : closes ? placeOf(shown) : settled((words ? picture : small).current));
    const to = closes ? (back?.place ?? null) : settled(shown);
    // Measured where the finger left it: from there it goes on by its own way.
    if (closes) letGoOfPull(slab);
    const img = pictureIn(picture.current) ?? pictureIn(small.current);
    if (!img || !from || !to) return;
    flight.current = flyPicture(img, from, to, {
      ms: SLIDE_MS,
      layer: 1,
      within: root.current,
      hides: [picture.current, small.current, back?.el ?? (noted?.el as HTMLElement | undefined)],
      done: () => {
        flight.current = null;
        hold.current();
      },
    });
  }, [up, words, plainRef, root, panel, picture, small]);
}
