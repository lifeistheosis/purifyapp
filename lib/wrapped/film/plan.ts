// The film made of the story (Purify Wrapped, N85): which of its pictures are in it, when each begins and how long it
// stands. Pure: the story in, a list of shots out.
//
// It is for others to see, and it stands between other things on their phone. So it says what `film` says in each picture
// (../story.ts) and nothing else, its stones fly twice as fast as on the screen, and it is never longer than an app lets
// one picture story be.

import type { Way } from "../stones/flight";
import type { Picture } from "../stones/pictures";
import type { Beat, Over, Scene } from "../story";

/** The stage in points, with three pixels to each: 1080 by 1920, thirty pictures a second. */
export const FILM = { w: 360, h: 640, scale: 3, fps: 30 } as const;
/** In thousandths of a second. */
const MOST = 52_000;

export type Shot = {
  picture: Picture;
  way: Way;
  /** When its stones set out, how long they fly, and when they lift again. In thousandths of a second. */
  from: number;
  ms: number;
  to: number;
  head: string;
  line?: string;
  over: readonly Over[];
  sweep: boolean;
};
export type Film = { shots: Shot[]; ms: number };

const within = (v: number, least: number, most: number) => Math.round(Math.min(most, Math.max(least, v)));

/** How long a picture stands: as long as its words take to read at a glance. They are there before the last stone is. */
function stands({ head, line = "", over }: Pick<Shot, "head" | "line" | "over">): number {
  const verse = over.reduce((sum, o) => sum + (o.kind === "verse" ? o.text.length : 0), 0);
  return within(620 + (head.length + line.length) * 34 + verse * 30, 1350, verse ? 4200 : 2600);
}

/** `counted`: with their numbers, which are theirs alone until they say otherwise (../story.ts, Beat.hidden). */
export function filmOf(story: readonly Scene[], { counted }: { counted: boolean }): Film {
  const all = story.flatMap((s) => s.beats).filter((b) => b.film && (counted || !b.hidden));
  const lay = (beats: readonly Beat[]): Film => {
    let at = 0;
    const shots = beats.map((b, i): Shot => {
      const { picture = b.picture, over = b.over ?? [], head, line } = { ...b.film!, ...(counted ? b.film!.counted : null) };
      const ms = within(b.ms * 0.5, 950, 1600);
      // It begins with its first picture laid: that is what a chat shows of a film before anybody plays it.
      const from = i ? at : -ms;
      at = from + ms + stands({ head, line, over }) + (i === beats.length - 1 ? 900 : 0);
      return { picture, way: b.way, from, ms, to: at, head, line, over, sweep: !!b.sweep };
    });
    return { shots, ms: at };
  };
  let beats = all;
  for (;;) {
    const film = lay(beats);
    const spare = beats.reduce<Beat | null>((most, b) => ((b.film!.spare ?? 0) > (most?.film!.spare ?? 0) ? b : most), null);
    if (film.ms <= MOST || !spare) return film;
    beats = beats.filter((b) => b !== spare);
  }
}
