"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Slider } from "@/components/ui/Slider";
import { Play } from "@/components/ui/icons/Play";
import { cn } from "@/lib/cn";

/**
 * The player's own controls, in one place for Now Playing and a chant's Sing
 * along (1.8, the owner's picks of 2026-10-27, rounds 8 and 9): where it is
 * and how far it has to go, then back 15, the white Play and forward 15.
 * Both screens play through the app's one player, so they wear one set of
 * controls. Now Playing adds previous and next at either end, as round 8 A
 * drew them (lib/player/steps.ts says where each goes).
 */

/** m:ss. */
export function clock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Where it is, and how far it has to go. The slider's box is 44px tall for a
 * thumb, drawn where the 24px scrubber was. Without `onSeek` it only shows
 * the length: a version not yet in the player.
 */
export function PositionBar({
  current,
  duration,
  onSeek,
  className,
}: {
  current: number;
  duration: number;
  onSeek?: (at: number) => void;
  className?: string;
}) {
  const { t } = useTranslate();
  const max = duration > 0 ? duration : 0;
  return (
    <div className={className}>
      {onSeek ? (
        <Slider
          value={current}
          max={max}
          step={5}
          onChange={onSeek}
          label={t("player.position")}
          valueText={`${clock(current)} / ${clock(duration)}`}
          className="-mb-2.5"
        />
      ) : (
        // The same line, still: nothing is playing here to move it.
        <div aria-hidden className="relative -mb-2.5 h-11">
          <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-paper/15" />
        </div>
      )}
      <div className="mt-2 flex justify-between font-sans text-caption tabular-nums text-paper/55">
        <span>{clock(current)}</span>
        <span>-{clock(Math.max(0, duration - current))}</span>
      </div>
    </div>
  );
}

/**
 * Where previous or next goes, named for a screen reader, or null where there
 * is nothing to go to: a thing to do (`go`, Now Playing's steps), or a page to
 * open (`href`, the chant card's chant before and after, 2.0), which opens as a
 * link does, in the house's page motion.
 */
export type Step = ({ label: string } & ({ go: () => void; href?: undefined } | { href: string; go?: undefined })) | null;

/**
 * Back 15, Play or Pause, forward 15. `size` is the white button's: 68px in
 * Now Playing, 64px on a chant's page, as the two were drawn.
 *
 * With `steps` (Now Playing, 1.8, round 8 A), previous and next stand at the
 * two ends of the row, the five spread across it as drawn. A step with
 * nowhere to go is not drawn, and its place is kept, so Play and the others
 * never move between one track and the next.
 */
/** The transport row stays in its order in Arabic, as checkMock's mirror pass is told by name and reason. */
const TIME_ROW = {
  "data-transport": "",
  "data-mock-allow": "mirror",
  "data-mock-why": "media controls name the direction of time, not of reading: back 15, play, forward 15 and next keep their order in every language",
} as const;

export function Transport({
  playing,
  onToggle,
  onSkip,
  canPlay = true,
  canSkip = true,
  busy = false,
  size = 68,
  steps,
  className,
}: {
  playing: boolean;
  onToggle: () => void;
  onSkip: (seconds: number) => void;
  canPlay?: boolean;
  canSkip?: boolean;
  /** The list of recordings is still being read. */
  busy?: boolean;
  /** Play's width and height: pixels, or a length from the stylesheet ("var(--dock-play)"), so a bar sets it by width in the first frame. */
  size?: number | string;
  /** Previous and next, at the row's ends. */
  steps?: { previous: Step; next: Step };
  className?: string;
}) {
  const { t } = useTranslate();
  const middle = (
    <>
      <button
        type="button"
        onClick={() => onSkip(-15)}
        disabled={!canSkip}
        aria-label={t("player.back15")}
        className="tap-press grid h-12 w-12 place-items-center rounded-full text-paper hover:bg-paper/[0.06] disabled:opacity-35"
      >
        <SkipGlyph back />
      </button>
      <button
        type="button"
        onClick={onToggle}
        disabled={!canPlay && !playing}
        aria-busy={busy || undefined}
        aria-label={playing ? t("prayers.pause") : t("prayers.play")}
        className="tap-press grid shrink-0 place-items-center rounded-full bg-paper text-night shadow-[0_10px_30px_-8px_rgba(0,0,0,0.6)] motion-safe:transition-opacity disabled:opacity-40"
        style={{ width: size, height: size }}
      >
        {playing ? (
          <svg width={26} height={26} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <rect x="5.5" y="4" width="4.6" height="16" rx="1.3" />
            <rect x="13.9" y="4" width="4.6" height="16" rx="1.3" />
          </svg>
        ) : (
          // The house's Play, centred on its own box: the same triangle, its
          // weight on the button's centre. It was drawn here with a nudge of
          // 2px to the right, which stayed on the right in Arabic, where
          // everything else in the row turns round (gate-run-1.md, the
          // chants' icons). A play mark points right in every language.
          <Play size={28} centered />
        )}
      </button>
      <button
        type="button"
        onClick={() => onSkip(15)}
        disabled={!canSkip}
        aria-label={t("player.forward15")}
        className="tap-press grid h-12 w-12 place-items-center rounded-full text-paper hover:bg-paper/[0.06] disabled:opacity-35"
      >
        <SkipGlyph />
      </button>
    </>
  );
  // The row names the direction of time, not of reading, so it keeps its
  // order in every language: back 15, Play, forward 15, next (build 98, from
  // Updates 98i's Arabic still). It followed the page in Arabic, and read
  // forward 15, Pause, back 15 from the right with next on the left.
  if (!steps)
    return (
      <div dir="ltr" {...TIME_ROW} className={cn("flex items-center justify-center gap-10", className)}>
        {middle}
      </div>
    );
  return (
    <div dir="ltr" {...TIME_ROW} className={cn("flex items-center justify-between", className)}>
      <StepButton step={steps.previous} back />
      {middle}
      <StepButton step={steps.next} />
    </div>
  );
}

/**
 * Previous or next. Its mark stands on the row's edge, as drawn, so the
 * button reaches a little past it. Nothing to go to: its empty place.
 */
function StepButton({ step, back = false }: { step: Step; back?: boolean }) {
  const edge = back ? "-ms-2.5" : "-me-2.5";
  if (!step) return <span aria-hidden className={cn("h-11 w-11 shrink-0", edge)} />;
  const look = cn("tap-press grid h-11 w-11 shrink-0 place-items-center rounded-full text-paper hover:bg-paper/[0.06]", edge);
  if (step.href)
    return (
      <Link href={step.href} aria-label={step.label} className={look}>
        <StepGlyph back={back} />
      </Link>
    );
  return (
    <button type="button" onClick={step.go} aria-label={step.label} className={look}>
      <StepGlyph back={back} />
    </button>
  );
}

/**
 * Previous and next as round 8 A draws them: a triangle against a bar. Next
 * points on in time in every language, as its row keeps its order (Transport).
 */
export function StepGlyph({ back = false }: { back?: boolean }) {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {back ? (
        <>
          <path d="M19 20L9 12l10-8z" />
          <path d="M5 19V5" />
        </>
      ) : (
        <>
          <path d="M5 4l10 8-10 8z" />
          <path d="M19 5v14" />
        </>
      )}
    </svg>
  );
}

/**
 * One of the choices under Now Playing's controls (round 8 A: "four choices
 * under it"): its mark over a small word, quiet until it is on, then white
 * with a soft white glow (the owner, 2026-10-28: a glowing white, never
 * yellow). Loop, Speed, Ambience, the sleep timer and Read wear it, each a
 * share of one row (1.8), so five fit a 360px phone in every language: the
 * word under a mark may take a second line (OptionWord). No side padding,
 * and half the gap between them (1.9): with 4px a side and 4px between,
 * "Ambience" (56.5px) had 54.9px at 390 and broke as "Ambienc / e". The
 * share is the word's whole room now, 58.4px at 360 and 64.4px at 390.
 */
export function optionClass(on: boolean): string {
  return cn(
    "tap-press flex min-h-11 min-w-0 flex-col items-center justify-start gap-1.5 rounded-xl px-0 py-1 font-sans text-[11.5px] font-semibold leading-none motion-safe:transition-colors hover:bg-paper/[0.05]",
    on
      ? "text-paper [text-shadow:0_0_10px_rgba(255,255,255,0.45)] [&_svg]:[filter:drop-shadow(0_0_6px_rgba(255,255,255,0.5))]"
      : "text-paper/60 hover:text-paper",
  );
}

/**
 * The word under a choice's mark. It keeps to its share of the row: a long
 * word ("Klangkulisse", "Χρονοδιακόπτης ύπνου") breaks onto a second line,
 * hyphenated where the language allows, and never runs into its neighbour.
 * Not balanced (1.9): balancing the lines broke words that fit, as
 * "Elalv / ási időzítő" for "Elalvási / időzítő" and "Фонов / ый звук".
 *
 * The words are the row's own (player.option.*, 1.9, rec 80): in the
 * fourteen languages where a single word was wider than its share at 360px
 * ("Wiederholen", "Temporizador", "Επανάληψη"), a shorter one ("Schleife",
 * "Dormir", "Ξανά"); in the rest, the word as before. Each button keeps the
 * full name for a screen reader (its aria-label).
 */
export function OptionWord({ children }: { children: React.ReactNode }) {
  return <span className="max-w-full text-center leading-[1.15] [overflow-wrap:anywhere] hyphens-auto">{children}</span>;
}

export function SkipGlyph({ back = false }: { back?: boolean }) {
  return (
    <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {back ? (
        <>
          <path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5" />
          <path d="M4.5 3.5v4h4" />
        </>
      ) : (
        <>
          <path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5" />
          <path d="M19.5 3.5v4h-4" />
        </>
      )}
      <text x="12" y="15.4" fill="currentColor" stroke="none" fontSize="7.2" fontWeight="700" textAnchor="middle" fontFamily="var(--font-sans), sans-serif">
        15
      </text>
    </svg>
  );
}
