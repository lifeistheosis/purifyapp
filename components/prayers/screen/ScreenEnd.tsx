"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { RuleEnd } from "@/components/prayers/service/RuleEnd";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import type { Scroll } from "@/lib/ui/readingPlace";

/** How long the end's answer is held, as on the page (components/prayers/PrayerRuleReader.tsx, MOMENT_MS). */
const MOMENT_MS = 1600;
/** The candle is seen once it stands this far up from the screen's foot, clear of where the words go into the ground. */
const SEEN_FROM_FOOT = "0px 0px -18% 0px";

export type ScreenEndProps = {
  /** Every prayer of the rule kept for today. */
  complete: boolean;
  /** The line said where the names from the prayer wall were let go, when they were. */
  wallLeft: string | null;
  /** Where the words come from, one row each; null where there is nothing to name. */
  sources: ReactNode;
  scroll: Scroll | null;
  onDone: () => void;
};

/**
 * The end of a prayer in its own screen (2.1): a screen of its own height under the last prayer, so the last words can go
 * up out of sight. The candle, "Glory to God. The rule is complete for today.", and one quiet way out where Begin stood;
 * the prayer's icon comes back over them as they reach their place (PrayerScreen.tsx). Sources wait at the foot, closed:
 * his word of 2026-12-02, only for who asks.
 *
 * The rule is complete as its last prayer passes the reading place, while the end is still under the screen. So the
 * candle's one moment waits until the reader has it before them. A rule already complete when it was opened shows its end
 * at rest: it was said once.
 */
export function ScreenEnd({ complete, wallLeft, sources, scroll, onDone }: ScreenEndProps) {
  const { t } = useTranslate();
  const place = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<"rest" | "waits" | "moment">("waits");
  const opened = scroll !== null;

  const stood = useRef(complete);
  useEffect(() => {
    if (!opened) stood.current = complete;
  }, [opened, complete]);
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!complete) setStage("waits");
    else if (stood.current) setStage("rest");
  }, [complete, opened]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    const el = place.current;
    if (!opened || !complete || stage !== "waits" || !el) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = window.setTimeout(() => setStage("rest"), 0);
      return () => window.clearTimeout(id);
    }
    // A busy phone hands over "not yet" and "in sight" in one go: any of them is enough, never the first alone.
    const seen = new IntersectionObserver((all) => all.some((entry) => entry.isIntersecting) && setStage("moment"), {
      root: el.closest("[data-prayer-screen-body]"),
      rootMargin: SEEN_FROM_FOOT,
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, [opened, complete, stage]);

  useEffect(() => {
    if (stage !== "moment") return;
    const id = window.setTimeout(() => setStage("rest"), MOMENT_MS);
    return () => window.clearTimeout(id);
  }, [stage]);

  return (
    <div data-screen-end="" data-rule-room="" className="prayer-screen-end">
      <div>
        {/* Where the candle's foot stands: the moment begins as it comes into sight. */}
        <div ref={place} aria-hidden className="h-16 -mb-16 w-px" />
        <RuleEnd complete={complete && stage !== "waits"} moment={stage === "moment"} wallLeft={wallLeft} />
      </div>
      <button
        type="button"
        onClick={onDone}
        data-screen-done=""
        className="tap-press inline-flex min-h-[52px] w-full max-w-[360px] items-center justify-center rounded-[16px] border border-paper/20 px-6 font-sans text-ui font-semibold text-paper/80 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
      >
        {t("common.done")}
      </button>
      {sources ? (
        <details data-prayer-sources="" className="group/sources mt-auto w-full pt-10">
          <summary className="mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 px-4 font-sans text-caption font-medium text-paper/60 [&::-webkit-details-marker]:hidden">
            {t("study.history.sources")}
            <ChevronDown size={15} className="shrink-0 transition-transform motion-reduce:transition-none duration-200 group-open/sources:rotate-180" aria-hidden />
          </summary>
          <ul className="space-y-4 pb-4 pt-2 text-start">{sources}</ul>
        </details>
      ) : null}
    </div>
  );
}
