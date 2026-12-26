/**
 * How the website's top bar comes in (components/nav/AppNav.tsx; his word, 2026-12-26, with two pictures of the front
 * page, the bar clear and then dark: "ensure the top bar comes in smooth").
 *
 * At the very top of a page the bar wears nothing, so what stands behind it is seen whole: the front page's picture, a
 * look's, the soft light of a study, the store's own dark. Once the page has moved it has a ground, a line and a blur.
 * Until now it waited for 32px and put on all of them in one frame. Two things are asked of it, and they pull apart:
 *
 *  - Over the front page's picture the ground fades in: a little for each pixel the page goes, whole after FADE_OVER,
 *    and always a breath behind. One turn of the wheel brings it in over a fifth of a second, no frame of it a step the
 *    eye can catch, and it goes the same way back. The breath grows shorter the further the page has gone. The blur goes
 *    with the page and waits for no breath: on a laptop one turn of the wheel brings the title under the bar while the
 *    ground is still on its way, and there it is a soft light behind the names, never letters among them.
 *    The EIKON store is the same: its page is black on every palette, and in a light one the bar would go from black to
 *    light in one frame. Its first word stands further off than the title.
 *  - On every other page no word may be read through the bar (2 Kings and Genesis, 2026-11-29). Its ground goes with the
 *    page, with no breath, and is whole, with its blur, after COVER_OVER, before the first word of any page can reach it.
 *
 * The line fades on every page. Which of the two a page has is in app/globals.css, "The website's bar comes in". Held by
 * lib/nav/__tests__/barGround.test.ts.
 */

/**
 * The page has gone this far when the front page's blur is whole, and the ground too, but for its breath, in px. The
 * title's first letter stands 44 under the bar where it is nearest (Georgian, 1024 by 600), of 21 languages on 15 low
 * windows. In Arabic a mark over the letters stands 20 under it, and comes while the blur is still growing.
 */
export const FADE_OVER = 40;

/** How long a breath is near the top of the page, in ms: after it, two thirds of what was left to do is done. */
export const FADE_SOFT = 120;

/** How long it is, in ms, once the page has gone FADE_FAR, in px. */
export const FADE_QUICK = 50;
export const FADE_FAR = 160;

/**
 * The ground of every other page is whole after this, in px. Of 129 pages on five windows, the nearest word stands 9.5
 * under the bar: Prayers, the Bible, Discover and You, on a phone.
 */
export const COVER_OVER = 8;

/** The bar's blur when it is whole, in px. Every other page has it from app/globals.css, the same number. */
export const BLUR = 8;

const share = (of: number) => Math.min(1, Math.max(0, of));

/** What the page's place asks of the fade: 0 at its top (and above it, where a phone pulls the page down), then to 1. */
export const fadeAt = (scrollY: number) => share(scrollY / FADE_OVER);

/** The same of the ground that covers. */
export const coverAt = (scrollY: number) => share(scrollY / COVER_OVER);

/** The same of the blur over the front page's picture: it begins where the ground that covers is whole. */
export const blurAt = (scrollY: number) => share((scrollY - COVER_OVER) / (FADE_OVER - COVER_OVER));

/** Where the fade stands `ms` later, on its way from `now` to `goal`. It lands on the goal itself, never beside it. */
export function nextFade(now: number, goal: number, scrollY: number, ms: number): number {
  const breath = FADE_SOFT + (FADE_QUICK - FADE_SOFT) * share((scrollY - FADE_OVER) / (FADE_FAR - FADE_OVER));
  const next = goal + (now - goal) * Math.exp(-ms / breath);
  return Math.abs(goal - next) < 0.01 ? goal : next;
}

/** What the bar wears, each 0 to 1. Only the fade has a breath: the other two are where the page puts them. */
export interface BarWear {
  fade: number;
  cover: number;
  blur: number;
}

/** What the driver asks of the window, and what it writes on the bar. */
export interface BarPage {
  scrollY(): number;
  /** A reader who asks for less motion: the fade is where the page puts it, and never moves by itself. */
  still(): boolean;
  frame(step: (time: number) => void): number;
  cancel(id: number): void;
  wear(now: BarWear): void;
}

/**
 * Moves what the bar wears with the page. A frame is asked for only while the fade is on its way. At once in three
 * places: where the bar first stands (a reload half way down a page), under the phone's menu, which opens at once as
 * well, and for a reader who asks for less motion.
 */
export function barDriver(page: BarPage) {
  /** Null until the bar has stood anywhere. */
  let fade: number | null = null;
  let menu = false;
  let frame = 0;
  let last = 0;

  const fadeGoal = () => (menu ? 1 : fadeAt(page.scrollY()));
  const put = (value: number) => {
    fade = value;
    const y = page.scrollY();
    page.wear({ fade, cover: menu ? 1 : coverAt(y), blur: menu ? 1 : blurAt(y) });
  };
  const step = (time: number) => {
    put(nextFade(fade ?? 0, fadeGoal(), page.scrollY(), last ? time - last : 1000 / 60));
    last = time;
    frame = fade === fadeGoal() ? 0 : page.frame(step);
  };
  const stop = () => {
    if (frame) page.cancel(frame);
    frame = 0;
  };
  /** The page has moved, or the bar first stands. */
  const follow = () => {
    if (frame || fade === fadeGoal()) return;
    if (fade === null || menu || page.still()) {
      put(fadeGoal());
      return;
    }
    last = 0;
    frame = page.frame(step);
  };

  return {
    follow,
    menu(open: boolean) {
      menu = open;
      if (open) stop();
      follow();
    },
    stop,
  };
}
