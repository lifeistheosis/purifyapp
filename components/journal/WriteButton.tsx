"use client";

// The journal's one way to write (1.7, the owner's note 23: "one Write button always in reach"; drawn new for N13 of the
// update notes). It stands in the journal's head, as wide as the page, and nothing lies over what was written before: until
// then it was a pill at the foot of the screen, over the first entry a reader saw. Once the head has gone up with the page, a
// round pen at the foot's end takes its place, over the tab bar and the mini player, as the flow bars stand
// (components/flow/FlowBarShell.tsx). On a computer the head stays beside the list, so the pen is never needed there.
//
// Everyone writes, from 1.9 (docs/1.9-build/JOURNAL.md): it carries no Plus mark.

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Pen } from "@/components/ui/icons/Pen";
import { cn } from "@/lib/cn";
import { useKeyboardUp } from "@/lib/ui/viewport";

export function WriteButton({
  onClick,
  draft,
  hidden = false,
}: {
  onClick: () => void;
  /** A draft is waiting: the button says it will go on with it. */
  draft: boolean;
  /** Something else stands at the foot of the screen (Undo). */
  hidden?: boolean;
}) {
  const { t } = useTranslate();
  const keyboard = useKeyboardUp();
  const head = useRef<HTMLButtonElement>(null);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const el = head.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    // Gone when none of it is left under the phone's bar.
    const watch = new IntersectionObserver(([e]) => setAway(!e.isIntersecting && e.boundingClientRect.top < 200), { rootMargin: "-72px 0px 0px 0px" });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const label = draft ? t("journal.continueWriting") : t("journal.write");
  // While a field of the journal's own has the keyboard (its search), the
  // button stands down: it rode up on the keyboard and lay over the field
  // being typed in (build 95, the walk with a keyboard of 320px).
  const shown = away && !keyboard && !hidden;
  return (
    <>
      <button ref={head} type="button" onClick={onClick} data-journal-write="" className="ui-full tap-press mt-5 w-full">
        <Pen size={18} className="shrink-0" />
        {label}
      </button>
      <div
        className="now-playing-lift over-player pointer-events-none fixed inset-x-0 bottom-0 z-[50] flex justify-end px-5 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] print:hidden"
        style={{ transform: "translateY(calc(-1 * var(--now-playing-h, 0px)))" } as CSSProperties}
      >
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          aria-hidden={!shown}
          tabIndex={shown ? undefined : -1}
          data-journal-write-foot=""
          data-shown={shown || undefined}
          className={cn(
            "grid size-14 place-items-center rounded-full bg-accent text-on shadow-float transition-[opacity,translate,visibility] duration-200 ease-house motion-reduce:transition-none",
            shown ? "pointer-events-auto opacity-100" : "invisible translate-y-2 opacity-0",
          )}
        >
          <Pen size={22} />
        </button>
      </div>
    </>
  );
}
