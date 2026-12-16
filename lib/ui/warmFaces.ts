// The faces a sheet or a switch will draw in, asked for before it opens.
//
// Build 102 notes 4 and 7 (the owner, 2026-12-04): "the patristic commentary,
// when it does come up, it's also buggy and not smooth", and "Turning on the
// interlinear Greek is a little buggy and it's a little low FPS". The app's
// serif faces come in parts by script, and a part is fetched only when a page
// first draws a character in its range (app/layout.tsx: the Greek's Cardo is
// preload: false, and Lora's and Noto Serif's other parts are never preloaded).
// When that first draw is a sheet rising or the chapter turning to the Greek,
// each part arrives in the middle of the motion and every word set in that
// face is laid out again. Measured on the export at a phone's speed: John 1:1's
// commentary sheet took three parts while it rose (Noto Serif's polytonic
// Greek and its combining marks, Lora's combining marks), each a layout of the
// whole sheet of 42 to 73ms, and the Greek's parts came in as the chapter
// turned to it, another 81ms.
//
// So a tool's text is handed here before the tool is opened, and the parts of
// a family that its characters need are fetched while the reader is reading:
// the tool opens in faces that are already there. In the apps the files are in
// the bundle, so nothing goes over the network.

/**
 * The characters of some text that decide which parts of a face are fetched:
 * each one once, past plain ASCII (every page draws that part already), with
 * one Latin letter so the family's base part is asked for too. Capped, since a
 * part is fetched for its range and one character of it is enough.
 */
export function partsText(texts: Iterable<string | null | undefined>, limit = 2000): string {
  const seen = new Set<string>(["a"]);
  for (const text of texts) {
    if (!text) continue;
    for (const ch of text) {
      if (seen.size >= limit) break;
      if (ch.codePointAt(0)! > 0x7e) seen.add(ch);
    }
  }
  return [...seen].join("");
}

/**
 * A family list as the faces name it on :root (app/fonts/google/faces.css): each
 * variable's own list ("--font-lora" is "'Lora', 'Lora Fallback'"), joined in
 * the order given, so the serif's Greek and Cyrillic in Noto Serif are asked
 * for with Lora as the page draws them.
 */
export function familyOf(...variables: string[]): string | null {
  if (typeof document === "undefined") return null;
  const style = getComputedStyle(document.documentElement);
  const lists = variables.map((v) => style.getPropertyValue(v).trim()).filter(Boolean);
  return lists.length ? lists.join(", ") : null;
}

/**
 * Fetch the parts of a family that `text` needs, in each style asked. Never
 * throws and never waits on anything: a part that cannot be read is drawn as
 * it was before this existed, in the fallback until it arrives.
 */
export function warmFaces(family: string | null, text: string, styles: readonly ("normal" | "italic")[] = ["normal", "italic"]): void {
  if (!family || !text || typeof document === "undefined" || !document.fonts?.load) return;
  for (const style of styles) {
    try {
      void document.fonts.load(`${style === "italic" ? "italic " : ""}16px ${family}`, text).catch(() => {});
    } catch {
      // A font string the browser cannot read: nothing is warmed, nothing breaks.
    }
  }
}

/** How long a page is left alone before its faces are asked for, and the longest the idle wait may run. */
export const FACES_SETTLE_MS = 1200;
export const FACES_IDLE_LIMIT_MS = 4000;

/**
 * Do `work` once the page has settled and the phone has nothing else to do.
 * Returns the way to call it off (a reader who turned the page before it ran).
 */
export function whenSettled(work: () => void, settleMs = FACES_SETTLE_MS): () => void {
  if (typeof window === "undefined") return () => {};
  let idle: number | undefined;
  const settle = window.setTimeout(() => {
    if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(work, { timeout: FACES_IDLE_LIMIT_MS });
    else work();
  }, settleMs);
  return () => {
    window.clearTimeout(settle);
    if (idle !== undefined && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
  };
}
