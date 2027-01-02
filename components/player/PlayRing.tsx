import { Pause } from "@/components/ui/icons/Pause";
import { Play } from "@/components/ui/icons/Play";
import { cn } from "@/lib/cn";

/**
 * The small player's one button (2.2, N49): Play or Pause, with a ring round it that is how far it has played, in the
 * page's ink while it plays and quiet while it waits. The ring is his pick of r3-05 B, where it stood round the picture and
 * cut it to a disc of 36px; round the button it says the same, and the picture is whole. Drawn for the eye: the time is in
 * the full player.
 *
 * Two sizes: the card's, and the smaller one's it draws in to (components/prayers/NowPlayingBar.tsx).
 */

/** The button's box, its ring at the edge, and its mark. */
export const RING_SIZES = { card: { box: 40, mark: 18 }, pill: { box: 32, mark: 14 } } as const;

/** How thick the ring is drawn. */
export const RING_STROKE = 2;

/**
 * The ring's radius and whole length in a box this size, and how much of it
 * is lit for how far the track has played (0 to 1). Anything outside that,
 * or not a number (a stream with no length), lights none of it or all of it.
 */
export function ringArc(box: number, played: number): { r: number; length: number; lit: number } {
  const r = box / 2 - RING_STROKE / 2;
  const length = 2 * Math.PI * r;
  const share = Number.isFinite(played) ? Math.min(1, Math.max(0, played)) : 0;
  return { r, length, lit: share * length };
}

export function PlayRing({
  played,
  playing,
  onToggle,
  label,
  size,
}: {
  /** How far it has played, 0 to 1. */
  played: number;
  playing: boolean;
  onToggle: () => void;
  label: string;
  size: keyof typeof RING_SIZES;
}) {
  const { box, mark } = RING_SIZES[size];
  const arc = ringArc(box, played);
  const ring = { cx: box / 2, cy: box / 2, r: arc.r, fill: "none", strokeWidth: RING_STROKE };
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      className={cn("tap-press hit-44 relative grid shrink-0 place-items-center rounded-full text-ink", size === "card" ? "size-10" : "size-8")}
    >
      {/* It starts at the top and runs clockwise. With nothing played there is no arc: a round cap on none would be a dot. */}
      <svg aria-hidden data-ring={playing ? "playing" : "waiting"} viewBox={`0 0 ${box} ${box}`} className="absolute inset-0 size-full -rotate-90">
        <circle {...ring} className="stroke-line" />
        {arc.lit > 0 ? (
          <circle {...ring} strokeLinecap="round" strokeDasharray={`${arc.lit} ${arc.length}`} className={playing ? "stroke-ink" : "stroke-quiet"} />
        ) : null}
      </svg>
      {playing ? <Pause size={mark} /> : <Play size={mark} centered />}
    </button>
  );
}
