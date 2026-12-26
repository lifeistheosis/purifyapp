"use client";

// A window that a tap opens, its code fetched by that tap: the picture of a verse, a note's sheet, the atlas. The page
// carries none of it for a reader who never opens it.
//
// WHEN ITS CODE DOES NOT COME IT TAKES ONLY ITSELF. Next's `dynamic` throws in the middle of the page's own drawing, so on
// a weak signal, or after an update of the website, one missing window took the whole page: the wall, or the page loaded
// again, and with it the place in the chapter and a reply half written (the checks of 2026-12-26,
// docs/plans/v2.1/push-2026-12-26/README.md). Here the window is put away, the page stands with everything on it, and a
// line at the foot says that it did not load (lib/errors/partIsHere.ts, partForTap, says when the page is loaded again
// instead). The next tap asks for the code afresh; `dynamic` keeps a failure for as long as the page is open.
//
// A window that fails once it is drawn is put away in the same way, and reported.

import { useState, type ComponentType } from "react";

import { ClientErrorBoundary } from "@/components/ui/ClientErrorBoundary";
import { useTapPart, type TapPart } from "@/lib/errors/useTapPart";

/** Who puts the window away when it does not come: the window's own `onClose`, or `onFailed` where that one will not do. */
type PutAway<P> = P extends { onClose: (...said: never[]) => void } ? { onFailed?: () => void } : { onFailed: () => void };

/** The window `load` brings, drawn once it is here and nothing until then. One that stays on the page with `open` false is asked for when it opens. */
export function openedByTap<P extends object>(load: () => Promise<ComponentType<P>>): ComponentType<P & PutAway<P>> {
  const part: TapPart<ComponentType<P>> = { load, here: null };

  return function OpenedByTap({ onFailed, ...props }: P & PutAway<P>) {
    const own = props as unknown as P & { open?: boolean; onClose?: () => void };
    const asked = own.open !== false;
    const putAway = () => (onFailed ?? own.onClose)?.();
    const Window = useTapPart(part, asked, putAway);
    // Failed as it was drawn: nothing stands here until the next tap opens it anew.
    const [failed, setFailed] = useState(false);
    const [was, setWas] = useState(asked);
    if (asked !== was) {
      setWas(asked);
      if (asked) setFailed(false);
    }
    if (!Window || failed) return null;
    return (
      <ClientErrorBoundary
        fallback={null}
        asked
        onError={() => {
          setFailed(true);
          putAway();
        }}
      >
        <Window {...own} />
      </ClientErrorBoundary>
    );
  };
}
