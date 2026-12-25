/**
 * The link a tap leaves focused, let go of before its page is taken away.
 *
 * A tap focuses the link or the button it falls on. When the page that holds it is then removed, with the page that
 * was asked for already in its place, the browser stops in the middle of the change and styles the whole document,
 * both pages of it, before it will move the focus off (Blink, Document::RemoveFocusedElementOfSubtree). Measured on
 * build 116 with the processor slowed four times: 622 ms of the 1,524 from the tap on "next chapter" to the chapter,
 * and thrown away, since the page is styled again once the old one is out.
 *
 * So the focus is let go of a moment earlier, while nothing on the page has changed yet and there is nothing to style
 * (components/nav/RouteTransition.tsx, just before React puts the new page in). It would have been lost with the page
 * either way: the reader sees and hears no difference, a screen reader's place included, which the router sets on the
 * new page itself.
 *
 * Never a field: one being written in keeps its focus until it goes, so nothing that listens for a reader leaving it
 * hears of it early. And never what stays on the screen (the tab bar, the player): only what is in the page.
 */
const TAPPED = "a, button, summary, [role=button], [role=link], [role=tab], [tabindex]";
const WRITTEN_IN = "input, textarea, select, [contenteditable]";

export function letGoOfTap(held: Element | null = typeof document === "undefined" ? null : document.activeElement): boolean {
  if (!held || !held.matches(TAPPED) || held.matches(WRITTEN_IN) || !held.closest("[data-route-content]")) return false;
  (held as HTMLElement).blur();
  return true;
}
