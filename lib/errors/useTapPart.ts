"use client";

// A part of the code that a tap asks for: a window (components/ui/openedByTap.tsx), or a feature's screen on the Plus page
// (components/billing/PlusTry.tsx).

import { useEffect, useEffectEvent, useState } from "react";

import { partForTap } from "./partIsHere";

/** How the part is fetched, and the part itself once it has come: every later opening draws it at once. */
export type TapPart<T> = { load: () => Promise<T>; here: T | null };

/**
 * The part, or null until it is here. It is asked for while `asked` is true. When it does not come the reader is told
 * (partForTap), and `onGone` puts away what was waiting for it, so that the next tap asks again.
 */
export function useTapPart<T>(part: TapPart<T>, asked: boolean, onGone: () => void): T | null {
  const [came, setCame] = useState<T | null>(() => part.here);
  const gone = useEffectEvent(onGone);
  useEffect(() => {
    if (came || !asked) return;
    let wanted = true;
    void partForTap(part.load, () => wanted).then((it) => {
      if (!wanted) return;
      if (!it) return gone();
      part.here = it;
      setCame(() => it);
    });
    return () => {
      wanted = false;
    };
  }, [part, came, asked]);
  return came;
}
