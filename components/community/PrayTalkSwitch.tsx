"use client";

import { useRef, type KeyboardEvent } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { askForBoard } from "@/lib/campaigns/answers";
import { cn } from "@/lib/cn";
import { COMMUNITY_HALVES, type CommunityHalf } from "@/lib/community/halves";
import { tabForKey } from "@/lib/ui/sectionTabs";

/**
 * Community's one switch: Pray together and Talk together, as the one design
 * draws a choice (app/pieces.css, .ui-choice; 2.1, note 44). Two words on one
 * ground, 44 high; the chosen one's ground slides across as the other is
 * chosen, and stands where it is with motion off. The two icons went: the words
 * say it, and the page under them shows it.
 *
 * A tablist, as the app's other switches are (components/ui/SegmentedSwitch,
 * BarSwitch): the arrows move between the halves in the reading direction,
 * Home and End go to the ends, and only the open half is in the tab order.
 * Each half's tab is `${idBase}-tab-${half}` and controls
 * `${idBase}-panel-${half}`; the page below is that panel.
 */
export function PrayTalkSwitch({
  half,
  onChoose,
  idBase,
}: {
  half: CommunityHalf;
  onChoose: (next: CommunityHalf) => void;
  idBase: string;
}) {
  const { t } = useTranslate();
  const listRef = useRef<HTMLDivElement>(null);

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
    const next = tabForKey(e.key, COMMUNITY_HALVES.indexOf(half), COMMUNITY_HALVES.length, rtl);
    if (next === null) return;
    e.preventDefault();
    const id = COMMUNITY_HALVES[next];
    onChoose(id);
    listRef.current?.querySelector<HTMLButtonElement>(`#${idBase}-tab-${id}`)?.focus();
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={t("community.title")}
      // What the release's tour lights, and lets the reader try (lib/whatsNew/tour.ts).
      data-tour="community-halves"
      className="community-halves relative grid min-h-[44px] grid-cols-2 rounded-[14px] bg-fill p-[3px]"
    >
      {/* The chosen half's ground, under the words: it moves, the words stay. */}
      <span
        aria-hidden
        data-half={half}
        className={cn(
          "community-half-thumb pointer-events-none absolute inset-y-[3px] start-[3px] w-[calc(50%-3px)] rounded-[11px] bg-accent",
          half === "talk" && "translate-x-full rtl:-translate-x-full",
        )}
      />
      {COMMUNITY_HALVES.map((id) => {
        const on = id === half;
        return (
          <button
            key={id}
            id={`${idBase}-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls={`${idBase}-panel-${id}`}
            tabIndex={on ? 0 : -1}
            // Who is asked for is on its way before the finger is up.
            onPointerDown={() => {
              if (!on && id === "pray") void askForBoard();
            }}
            onClick={() => {
              if (!on) onChoose(id);
            }}
            onKeyDown={onKeyDown}
            className={cn(
              "community-half hit-44 tap-press relative z-[1] flex min-w-0 items-center justify-center rounded-[11px] px-2 font-sans text-ui font-semibold leading-tight",
              on ? "text-on" : "text-quiet",
            )}
          >
            <span className="min-w-0 text-balance text-center">
              {t(id === "pray" ? "community.prayTogether" : "community.talkTogether")}
            </span>
          </button>
        );
      })}
    </div>
  );
}
