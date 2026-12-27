import { prefersReducedMotion } from "@/lib/ui/motion";

/** The moment, start to finish (app/globals.css, "A finish, the same at every end"), and a little over. */
export const MOMENT_MS = 1500;

/**
 * A finish that is still below the screen waits undrawn, and draws itself once as its mark comes up over the screen's
 * foot (components/reader/ReadingFinish.tsx). One already in sight, or with motion off, is left at rest. What it waits
 * for is written on the element itself, not kept in state: nothing on the page is drawn again for it. Returns its undoing.
 */
export function drawnOnArrival(finish: HTMLElement | null, mark: HTMLElement | null): (() => void) | undefined {
  if (!finish || !mark || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;
  if (mark.getBoundingClientRect().top < window.innerHeight) return;
  let over: ReturnType<typeof setTimeout> | undefined;
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      finish.removeAttribute("data-waiting");
      finish.setAttribute("data-moment", "");
      // At rest once drawn, so nothing later (a palette put on) begins it again.
      over = setTimeout(() => finish.removeAttribute("data-moment"), MOMENT_MS);
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 1 },
  );
  finish.setAttribute("data-waiting", "");
  seen.observe(mark);
  return () => {
    seen.disconnect();
    clearTimeout(over);
    finish.removeAttribute("data-waiting");
    finish.removeAttribute("data-moment");
  };
}
