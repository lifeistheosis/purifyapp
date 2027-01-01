/**
 * What steps aside as the reader scrolls goes with the finger (2.1, N22: "it
 * take a while for the top bar to dissaprear going down. but when you move up
 * a little bit the top bar instantly pops up. make a better reveal and
 * showing system that's smoother").
 *
 * Until then the bars waited for 80px of scroll and left over 560ms; scrolled
 * up 32, they came back over 320 on a curve that is most of the way there in
 * its first few frames. Two switches, neither of them the reader's hand. Now
 * they are as far gone as the finger has taken them, at one pace both ways:
 *
 *  - A movement too small to be a direction moves nothing (SLOP_DOWN_PX,
 *    SLOP_UP_PX).
 *  - Past it, TRAVEL_PX of scroll takes them the whole way, down or up. That
 *    is about a bar's own height, so the top bar's foot goes up with the page
 *    that passes under it.
 *  - However fast the page is thrown, the whole way takes GLIDE_MS and a
 *    breath at each end: never a jump (chase).
 *  - Left half way, they finish at the nearer end, a moment after the page has
 *    come to rest with no finger on it. Never half open.
 *  - What cannot be drawn half way goes by itself, once they are past it
 *    (HALF_GOING, HALF_COMING): the player's card turning into its pill, the
 *    reader's pill and round buttons. Under a thumb that stops, a thing that
 *    changes its shape or fades is a plate with half its words on it.
 *
 * How it is drawn. The stylesheet says where everything stands with the bars
 * in sight and with them away, and how each part goes between the two: the
 * tab bar, the top bar, the reader's buttons, the dock and the mini player,
 * each by its own rule (app/globals.css, "Away while the reader reads on").
 * None of that is said again here. The turn is made as it always was, by one
 * attribute; the browser starts the movements the stylesheet asks for; and
 * they are held, and moved by hand to the place the finger says. So what a
 * turn costs is what it cost before, once, and a frame of following sets the
 * time of a handful of movements.
 */

/** A scroll down this small is not reading on: under a line of text. */
export const SLOP_DOWN_PX = 12;
/** A scroll up this small is not a wish. A thumb rolls back as it lifts, and by up to 8 px of roll the page went back 27 (2026-12-28). */
export const SLOP_UP_PX = 28;
/** The scroll that takes the bars the whole way, either way. */
export const TRAVEL_PX = 72;
/** The least time the whole way takes, either way, whatever the page does. */
export const GLIDE_MS = 260;
/** How long they take to get up to that pace, and to come to a stop. */
const BREATH_MS = 60;
/**
 * Where what cannot be drawn half way turns: this far gone as they leave, and this far as they come back. The room
 * between the two is a fifth of the way, 14px of scroll, so a thumb that trembles there turns nothing twice.
 */
export const HALF_GOING = 0.6;
export const HALF_COMING = 0.4;
/** The page has come to rest when it has not moved for this long. */
export const REST_MS = 110;
/** A frame that took longer than this is counted as this, so a slow phone slides and does not leap. */
const FRAME_MOST_MS = 48;

/** How far gone the finger has taken them, 0 in sight to 1 away; how far it has gone the one way; and where the page is. */
export type Follow = { p: number; run: number; y: number };

const between = (v: number, least: number, most: number) => Math.min(Math.max(v, least), most);

/**
 * The next place, from the last one and where the page is now. `byHand` is
 * whether the reader's hand moved it, `top` where they always stand in sight:
 * going up to it they come back with the page, whatever moved it.
 */
export function stepFollow(prev: Follow, y: number, byHand: boolean, top: number): Follow {
  const most = between((y - top) / TRAVEL_PX, 0, 1);
  const dy = y - prev.y;
  if (!byHand) return { p: Math.min(prev.p, most), run: 0, y };
  if (dy === 0) return prev.p > most ? { ...prev, p: most } : prev;
  // The run is how far the reader has gone one way; a turn starts it again.
  const run = prev.run !== 0 && Math.sign(dy) === Math.sign(prev.run) ? prev.run + dy : dy;
  let p = prev.p;
  if (p > 0 && p < 1) p += dy / TRAVEL_PX;
  else if (p <= 0) p = Math.min((run - SLOP_DOWN_PX) / TRAVEL_PX, dy / TRAVEL_PX);
  else p = 1 + Math.max((run + SLOP_UP_PX) / TRAVEL_PX, dy / TRAVEL_PX);
  return { p: between(p, 0, most), run, y };
}

/** Left half way, the nearer end. */
export function nearerEnd(p: number): 0 | 1 {
  return p >= 0.5 ? 1 : 0;
}

/**
 * One frame nearer to where the finger says: where it is drawn now, and how
 * fast it goes (the whole way a millisecond). It gets up to its pace and
 * comes to a stop over BREATH_MS, and a slow finger it keeps to.
 */
export function chase(at: number, speed: number, want: number, ms: number): { at: number; speed: number } {
  const dt = Math.min(ms, FRAME_MOST_MS);
  const left = want - at;
  if (dt <= 0) return { at, speed };
  if (Math.abs(left) < 0.002) return { at: want, speed: 0 };
  const most = 1 / GLIDE_MS;
  const pull = most / BREATH_MS;
  const way = Math.sign(left);
  // As fast as it may go and still stop at the end of the way that is left.
  const may = Math.min(most, Math.sqrt(2 * pull * Math.abs(left)));
  const had = speed * way;
  const now = had + between(may - had, -pull * dt * 1.5, pull * dt);
  const next = at + way * now * dt;
  // Past it, or there: it stands at the place itself.
  if (Math.sign(want - next) !== way) return { at: want, speed: 0 };
  return { at: next, speed: way * now };
}

/** What a turn of the bars may move. Anything else that starts in the same frame is another's, and keeps its own time. */
const MOVES: ReadonlySet<string> = new Set(["transform", "translate", "scale", "opacity", "visibility", "clip-path"]);

type Part = { part: Animation; ends: number };

/** Every movement a turn of the bars starts, held at its first frame. */
function heldBy(turn: () => void): Part[] {
  if (typeof document === "undefined" || typeof document.getAnimations !== "function") {
    turn();
    return [];
  }
  const before = new Set(document.getAnimations());
  turn();
  const parts: Part[] = [];
  for (const part of document.getAnimations()) {
    const property = (part as { transitionProperty?: string }).transitionProperty;
    if (before.has(part) || property === undefined || !MOVES.has(property)) continue;
    const ends = Number(part.effect?.getComputedTiming().endTime);
    if (!Number.isFinite(ends)) continue;
    part.pause();
    // The finger is the pace, so what follows it goes evenly.
    part.effect?.updateTiming({ easing: "linear" });
    parts.push({ part, ends });
  }
  return parts;
}

/**
 * Draws the way between in sight and away. `turn` says which of the two the
 * stylesheet is to draw, `rest` is told when the way is done, and `half` when
 * they are past the middle of it, either way. Nothing is drawn until `step`
 * is called with a place to go. With no `turn` nothing follows, and the two
 * others are told all the same.
 */
export function followDraw(turn: ((away: boolean) => void) | null, { rest, half }: { rest?: (away: boolean) => void; half?: (past: boolean) => void } = {}) {
  /** The end they stand at, or set out from. */
  let from: 0 | 1 = 0;
  let at = 0;
  let speed = 0;
  let out = false;
  let parts: Part[] = [];
  let longest = 0;
  let past = false;

  const middle = () => {
    const now = past ? at > HALF_COMING : at >= HALF_GOING;
    if (now === past) return;
    past = now;
    half?.(past);
  };

  const draw = () => {
    const gone = Math.abs(at - from);
    if (gone <= 0) {
      if (!out) return;
      // Back where it set out from. Each part stands at its first moment as the stylesheet says so again, so the
      // browser finds nothing to move and lets it go. Taken away by hand, it would set out again from the far end.
      for (const { part } of parts) if (part.playState !== "idle") part.currentTime = 0;
      turn?.(from === 1);
    } else {
      if (!out) {
        out = true;
        parts = turn ? heldBy(() => turn(from === 0)) : [];
        longest = Math.max(0, ...parts.map((p) => p.ends));
      }
      if (gone < 1) {
        // One that another rule has taken over since (a sheet rose over the bars) is no longer held.
        for (const { part } of parts) if (part.playState !== "idle") part.currentTime = gone * longest;
        return;
      }
      for (const { part } of parts) if (part.playState !== "idle") part.finish();
      from = from === 0 ? 1 : 0;
    }
    out = false;
    parts = [];
    rest?.(from === 1);
  };

  return {
    /** One frame nearer to `want`; whether there is still some way to go. */
    step(want: number, ms: number): boolean {
      ({ at, speed } = chase(at, speed, want, ms));
      draw();
      middle();
      return at !== want;
    },
    /** There at once, with no way between. */
    jump(to: 0 | 1): void {
      at = to;
      speed = 0;
      draw();
      middle();
    },
    /** Whether they are away, or on the way there. */
    away: () => (out ? from === 0 : from === 1),
    /** Lets everything go: what was held half way goes on by itself from where it stands. */
    drop(): void {
      for (const { part } of parts) if (part.playState === "paused") part.play();
      parts = [];
      from = 0;
      at = 0;
      speed = 0;
      out = false;
      past = false;
    },
  };
}
