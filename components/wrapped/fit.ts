// Every line of Purify Wrapped stands whole (N85), at any size of phone and of letters, in the longest of its languages.
// First the words take the room that the picture leaves over them; then it is the letters that give way.

import { phoneLetters } from "@/lib/ui/phoneLetters";

/** The head, and the least it is set in: the system's next size (28 and 22). */
export const HEAD_LEAST = 22 / 28;

/** The largest share of its letters, from 1 down to `least`, at which what is measured is no higher than its room. */
export function fitted(high: (share: number) => number, room: number, least: number): number {
  let share = 1;
  while (share > least && high(share) > room) share = Math.max(least, share - 0.03);
  return share;
}

type Room = {
  /** As high as every scene's words may be, and how much higher they may begin here. */
  room: number;
  rise: number;
  /** How much larger than its own the phone sets every letter: those give way to their own size, and no further. */
  letters: number;
};

/** How a scene's words are set. `high`: how high they stand, with the head and then all of it at such a share of its letters.
 *  `long`: they are longer still, and a finger moves them. */
export function setIn(high: (head: number, all: number) => number, { room, rise, letters }: Room): { head: number; all: number; up: number; long: boolean } {
  const most = room + rise;
  const head = fitted((share) => high(share, 1), most, HEAD_LEAST);
  const all = fitted((share) => high(head, share), most, 1 / Math.max(1, letters));
  const now = high(head, all);
  return { head, all, up: Math.min(rise, Math.max(0, now - room)), long: now > most };
}

/** What stands on the screen now is set as large as it has room for. */
export function fit(wrapped: HTMLElement): void {
  const words = wrapped.querySelector<HTMLElement>(".wrapped-words");
  const say = words ? [...words.querySelectorAll<HTMLElement>(":scope > .wrapped-say:not([data-goes])")].at(-1) : undefined;
  if (words && say) {
    words.removeAttribute("data-long");
    const foot = parseFloat(getComputedStyle(words).paddingBottom);
    const put = (name: string, value: string | number) => say.style.setProperty(name, String(value));
    put("--up", "0px");
    const { up, long } = setIn(
      (head, all) => {
        put("--head", head);
        put("--fit", all);
        // A word wider than its line has no room either.
        return say.scrollWidth > say.clientWidth + 1 ? Infinity : say.offsetTop + say.offsetHeight + foot;
      },
      {
        room: words.clientHeight + 1,
        // Where something is done under the words they begin higher already.
        rise: say.matches("[data-framed], [data-raised]") ? 0 : parseFloat(wrapped.style.getPropertyValue("--rise")) || 0,
        letters: phoneLetters(say),
      },
    );
    put("--up", `${up}px`);
    words.toggleAttribute("data-long", long);
    words.scrollTop = 0;
  }
  // A verse stands on a leaf of stones.
  for (const leaf of wrapped.querySelectorAll<HTMLElement>(".wrapped-verse")) {
    const [verse, from] = leaf.children as unknown as HTMLElement[];
    fitted((share) => (leaf.style.setProperty("--fit", String(share)), from.offsetTop + from.offsetHeight - verse.offsetTop), leaf.clientHeight, 0.5);
  }
}
