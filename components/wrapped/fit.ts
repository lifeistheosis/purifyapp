// Every line of Purify Wrapped stands whole (N85), at any size of phone and of letters. The stones keep their place, so it is
// the letters that give way.

import { phoneLetters } from "@/lib/ui/phoneLetters";

/** The largest share of its letters, from 1 down to `least`, at which what is measured is no higher than its room. */
export function fitted(high: (share: number) => number, room: number, least: number): number {
  let share = 1;
  while (share > least && high(share) > room) share = Math.max(least, share - 0.03);
  return share;
}

/** What stands on the screen now is set as large as it has room for. */
export function fit(wrapped: HTMLElement): void {
  const words = wrapped.querySelector<HTMLElement>(".wrapped-words");
  const says = words ? [...words.querySelectorAll<HTMLElement>(":scope > .wrapped-say:not([data-goes])")] : [];
  const last = says.at(-1);
  if (words && last) {
    const room = words.clientHeight + 1;
    const foot = parseFloat(getComputedStyle(words).paddingBottom);
    const high = (share: number) => {
      for (const say of says) say.style.setProperty("--fit", String(share));
      return last.offsetTop + last.offsetHeight + foot;
    };
    // Letters a phone is set to larger give way to their own size, and no further: what is longer still is moved by a finger.
    words.toggleAttribute("data-long", high(fitted(high, room, 1 / Math.max(1, phoneLetters(last)))) > room);
    words.scrollTop = 0;
  }
  // A verse stands on a leaf of stones.
  for (const leaf of wrapped.querySelectorAll<HTMLElement>(".wrapped-verse")) {
    const [verse, from] = leaf.children as unknown as HTMLElement[];
    fitted((share) => (leaf.style.setProperty("--fit", String(share)), from.offsetTop + from.offsetHeight - verse.offsetTop), leaf.clientHeight, 0.5);
  }
}
