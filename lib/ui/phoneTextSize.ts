import { phoneLetters, sayPhoneLetters } from "./phoneLetters";

/**
 * The phone's own text size, in the iPhone and iPad apps (2.1, the fifty, 9,
 * his yes of 2026-12-14: "check every screen grows with the phone's
 * larger-text setting").
 *
 * Android's WebView scales the app's text by the phone's font size by itself.
 * iOS's does not: a reader who chose larger text in iOS Settings read the app
 * at its own size. WebKit says the size the reader chose through the system
 * font `-apple-system-body`, 17px at iOS's default, so the app's text is
 * scaled by that over 17, as `-webkit-text-size-adjust` (the way Capacitor's
 * own Text Zoom plugin does it on iOS), from the app's own size up to half
 * again: iOS's accessibility sizes reach three times, where the bars and the
 * cards stop holding their words. A smaller choice leaves the app as drawn, so
 * the 13px floor stands (lib/ui/__tests__/textFloor.test.ts).
 *
 * Android starts the page anew at another size. Here the page stands, so
 * whoever works a size out is told when it has changed (./phoneLetters.ts).
 */
export const IOS_BODY_PX = 17;
export const MOST_TEXT_SCALE = 1.5;

/** The scale for the body size iOS reports, held between the app's own size and half again. */
export function textScaleFor(bodyPx: number): number {
  if (!Number.isFinite(bodyPx) || bodyPx <= 0) return 1;
  return Math.min(MOST_TEXT_SCALE, Math.max(1, bodyPx / IOS_BODY_PX));
}

/** Reads the reader's chosen size and scales the app's text to it, again whenever the app comes back. */
export function followPhoneTextSize(): () => void {
  const apply = () => {
    const probe = document.createElement("span");
    probe.setAttribute("aria-hidden", "true");
    // At its own size: under the page's scale it was read already enlarged on each return, and enlarged again.
    probe.style.cssText = "font: -apple-system-body; -webkit-text-size-adjust: 100%; position: absolute; visibility: hidden; pointer-events: none;";
    probe.textContent = "A";
    document.body.appendChild(probe);
    const px = parseFloat(getComputedStyle(probe).fontSize);
    const root = document.documentElement;
    const scale = Math.round(textScaleFor(px) * 100);
    root.style.setProperty("-webkit-text-size-adjust", `${scale}%`);
    root.dataset.textScale = String(scale);
    // What the page really draws, never what was asked for: an iPad's web view leaves the letters as they are. A size
    // worked out from its box is divided by it (lib/ui/lettersPrepaint.ts, which reads an Android phone's own).
    probe.style.cssText = "position: absolute; visibility: hidden; pointer-events: none;";
    const letters = Math.round(phoneLetters(probe) * 100) / 100;
    probe.remove();
    const before = root.style.getPropertyValue("--letters");
    if (letters > 1) root.style.setProperty("--letters", String(letters));
    else root.style.removeProperty("--letters");
    if (root.style.getPropertyValue("--letters") !== before) sayPhoneLetters();
  };
  apply();
  // A size chosen in Settings while the app was away is read on its return.
  const back = () => {
    if (document.visibilityState === "visible") apply();
  };
  document.addEventListener("visibilitychange", back);
  return () => document.removeEventListener("visibilitychange", back);
}
