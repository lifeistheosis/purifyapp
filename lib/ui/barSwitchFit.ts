/** The size of a switch's words (app/pieces.css, .ui-choice), before the phone makes them larger. */
export const SWITCH_PX = 15;
/** The smallest they are drawn: the app's own floor for letters (lib/ui/__tests__/textFloor.test.ts). */
export const SWITCH_LEAST_PX = 13;

/** Asks the page whether a word is cut, and sets how the switch is drawn. */
export type SwitchDrawn = {
  /** Draws the words at so many px to the eye, with their pictures or without, and says whether one of them is cut. */
  cut: (px: number, pictures: boolean) => boolean;
};

/**
 * How a top bar's switch is drawn so that no word of it is cut: the words at the reader's own size with their
 * pictures, then without them, and only then smaller, half a pixel at a time, down to the app's floor.
 */
export function stepSwitch(drawn: SwitchDrawn, letters: number): { px: number; pictures: boolean } {
  const full = SWITCH_PX * letters;
  if (!drawn.cut(full, true)) return { px: full, pictures: true };
  let px = full;
  while (drawn.cut(px, false) && px > SWITCH_LEAST_PX) px = Math.max(SWITCH_LEAST_PX, px - 0.5);
  return { px, pictures: false };
}

/** The same on the page. `lettersOf` is how much larger the phone draws every letter (./phoneLetters.ts). */
export function fitSwitch(list: HTMLElement, lettersOf: (el: HTMLElement) => number): void {
  const words = [...list.querySelectorAll<HTMLElement>("[data-word]")];
  if (!words.length) return;
  const letters = lettersOf(words[0]);
  const range = document.createRange();
  stepSwitch(
    {
      cut(px, pictures) {
        if (pictures) delete list.dataset.fit;
        else list.dataset.fit = "words";
        // The phone makes a size set here larger too, so it is divided by that first.
        for (const word of words) word.style.fontSize = px === SWITCH_PX * letters ? "" : `${px / letters}px`;
        // By the words' own width: scrollWidth is rounded, and a word half a pixel over its room has its dots already.
        return words.some((word) => {
          range.selectNodeContents(word);
          return range.getBoundingClientRect().width > word.getBoundingClientRect().width + 0.05;
        });
      },
    },
    letters,
  );
}
