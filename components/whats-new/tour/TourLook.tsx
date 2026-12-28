// The tour's look, drawn again for 2.1 (his word of 2026-12-26 on the one before it, a dark screen with one lit thing:
// "i dont like the shadow system on the right. how about a different approach and usually that highlighting system like
// that with the shadows is low quality"; .claude/rules/design.md, "No spotlight, no glow").
//
//   - The title page (his yes of 2026-12-05). On the first open after the update the apps' intro does not lift away: the
//     cross stays, and the release writes itself in beneath it: Purify and its number, "Welcome back" and the reader's
//     name, its line, three of what is new, See what's new and Skip. On the website it comes as its own entrance.
//   - A stop. The real page, as it is: nothing is darkened and nothing is laid over it. The new thing wears the Herald's
//     own red outline (TourRing, the line of components/library/NewMarks.tsx), so the outline and the tour are one
//     thing. At the foot, in the tab bar's place and in its form, one bar: Skip, where the tour stands, Back and Next
//     (TourBar). The thing says its own name inside the outline, so the bar does not say it again; a screen reader hears
//     the row's name and its line.
//   - No closing page. The last stop's Next says Done, and Done goes back to where the tour began.
//
// THE LOOK ONLY. Every piece is drawn from what it is handed: the words already in the reader's language, what each
// button does. Where the outline stands, the engine writes on the tour's root as --tour-x, --tour-y, --tour-w, --tour-h
// and --tour-r (components/whats-new/tour/TourLayer.tsx), once, when the page has gone still: it fades in there, and
// never sweeps across a page. Its rules are the "tour-" block of app/globals.css ("What's New: the tour"), on the
// page's tokens, all in the app's sans.
//
// No portal and no effect here, so react-dom/server draws every piece as it
// is (lib/whatsNew/__tests__/tourLook.test.ts).

import type { CSSProperties, ReactNode, Ref } from "react";

import { HORIZON_STARS, HorizonDrawing } from "@/components/native/Horizon";

/** The buttons' words, in the reader's language. */
export type TourWords = { see: string; skip: string; next: string; back: string; done: string };

/** How the title page comes: over the apps' intro, which it continues, or as its own entrance. */
export type NightEntrance = "intro" | "own";
/** How it goes: its words first, its ground held for the page coming under it; then all of it. */
export type NightLeaving = "words" | "all";

/**
 * The title page's ground: the dark and the cross (his yes of 2026-12-05: the night goes). Over the apps' intro, whose
 * stars and horizon are on the screen under it, they are drawn once more and fade as the cross rises, so nothing is
 * cut; on its own entrance they are not drawn.
 */
function Night({ entrance, crossSrc, leaving, children }: { entrance: NightEntrance; crossSrc: string; leaving?: NightLeaving; children: ReactNode }) {
  return (
    <div className="tour-night dark-island" data-entrance={entrance} data-leaving={leaving} inert={leaving !== undefined}>
      <div aria-hidden className="tour-night-sky">
        {entrance === "intro" ? (
          <>
            <div className="tour-stars">
              {HORIZON_STARS.map((s) => (
                <i key={`${s.left}${s.top}`} style={{ insetInlineStart: s.left, top: s.top, width: s.size, height: s.size, opacity: s.opacity }} />
              ))}
            </div>
            <div className="tour-horizon">
              <HorizonDrawing id="tour-title" className="absolute start-1/2 top-0 h-[168vw] w-[168vw] -translate-x-1/2 overflow-visible rtl:translate-x-1/2" />
            </div>
          </>
        ) : null}
        {/* eslint-disable-next-line @next/next/no-img-element -- the intro's own cross, as it is in the document */}
        <img src={crossSrc} alt="" decoding="sync" className="tour-cross" />
      </div>
      {children}
    </div>
  );
}

/**
 * The title page: Purify and its number, small, the greeting large (his word of 2026-11-30: "I don't like the number"),
 * the release's line, three of what it brings as quiet rows with a short rule between them (never pills), See what's
 * new and Skip.
 */
export function TourTitlePage({
  brand,
  version,
  greeting,
  line,
  highlights,
  words,
  titleId,
  entrance,
  crossSrc,
  leaving,
  seeRef,
  onSee,
  onSkip,
}: {
  brand: string;
  version: string;
  /** "Welcome back, Maria", or "Welcome back". */
  greeting: string;
  line: string;
  highlights: readonly string[];
  words: Pick<TourWords, "see" | "skip">;
  titleId: string;
  entrance: NightEntrance;
  crossSrc: string;
  leaving?: NightLeaving;
  seeRef?: Ref<HTMLButtonElement>;
  onSee: () => void;
  onSkip: () => void;
}) {
  return (
    <Night entrance={entrance} crossSrc={crossSrc} leaving={leaving}>
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="tour-night-words" data-tour-offer="">
        <p className="tour-brand" style={{ "--at": 0 } as CSSProperties}>
          {brand} {version}
        </p>
        <h2 id={titleId} className="tour-greeting" style={{ "--at": 1 } as CSSProperties}>
          {greeting}
        </h2>
        <p className="tour-release" style={{ "--at": 2 } as CSSProperties}>
          {line}
        </p>
        {highlights.length > 0 ? (
          <ul className="tour-highlights">
            {highlights.map((h, i) => (
              <li key={h} className="tour-highlight" style={{ "--at": 3 + i * 0.5 } as CSSProperties}>
                {h}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="tour-night-actions" style={{ "--at": 5 } as CSSProperties}>
          <button ref={seeRef} type="button" className="tour-see" onClick={onSee}>
            {words.see}
          </button>
          <button type="button" className="tour-quiet" onClick={onSkip}>
            {words.skip}
          </button>
        </div>
      </div>
    </Night>
  );
}

/**
 * The red outline on the new thing a stop shows: the line every new thing wears in its list. Decoration: it takes no tap.
 */
export function TourRing() {
  return (
    <div
      aria-hidden
      className="tour-ring"
      data-mock-allow="mirror"
      data-mock-why="drawn round the thing the tour shows, at the place measured on the screen (TourLayer), so it follows that thing in every language; with nothing shown it is unseen"
    />
  );
}

/**
 * The tour's one bar, in the tab bar's place and form (components/nav/MobileTabBar.tsx; the tabs step aside for it, as
 * for a sheet): Skip, "2 of 4", Back and Next, and on the last stop Done in Next's place. Back keeps its place where
 * there is nothing to go back to, and Next and Done are given one width, so nothing in the bar moves from stop to stop.
 * A tap on the page changes nothing (his word of 2026-11-29), and the bar answers it with a small rise (TourLayer, nudge).
 */
export function TourBar({
  title,
  story,
  count,
  last,
  canBack,
  moving = false,
  words,
  titleId,
  storyId,
  nextRef,
  barRef,
  onNext,
  onBack,
  onSkip,
}: {
  /** The new thing's name and its line, for a reader who hears the screen: on it, the thing says them itself. */
  title: string;
  story: string;
  /** "2 of 4". */
  count: string;
  last: boolean;
  canBack: boolean;
  /** Between two stops: the buttons stand as they are, and wait. */
  moving?: boolean;
  words: Pick<TourWords, "next" | "back" | "skip" | "done">;
  titleId: string;
  storyId: string;
  nextRef?: Ref<HTMLButtonElement>;
  /** The whole bar, which the engine keeps the new thing clear of. */
  barRef?: Ref<HTMLDivElement>;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
}) {
  return (
    <div ref={barRef} className="tour-bar">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={storyId}
        data-tour-bar=""
        className="border-t border-paper/8 bg-night safe-bottom-pad pointer-events-auto"
      >
        <div aria-live="polite" className="sr-only">
          <p id={titleId}>
            {count}. {title}
          </p>
          <p id={storyId}>{story}</p>
        </div>
        <div className="tour-bar-card mx-auto max-w-md px-2" data-tour-row="">
          <button type="button" className="tour-quiet hit-44 justify-self-start" onClick={onSkip}>
            <span>{words.skip}</span>
          </button>
          <p aria-hidden className="tour-count">
            {count}
          </p>
          <span className="tour-way">
            <button type="button" className="tour-quiet hit-44" onClick={onBack} disabled={!canBack} aria-disabled={moving || undefined}>
              <span>{words.back}</span>
            </button>
            <button ref={nextRef} type="button" className="tour-next" onClick={onNext} aria-disabled={moving || undefined}>
              <span aria-hidden={last || undefined}>{words.next}</span>
              <span aria-hidden={!last || undefined}>{words.done}</span>
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
