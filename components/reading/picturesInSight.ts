/** How much of a picture is on the screen before it counts as seen. */
const SEEN_PX = 24;

/**
 * The books on the screen, each by the address it opens: what travels when the Library turns into its list, from a shelf
 * to its row (lib/ui/inPageMove.ts). The first of each book, since two of one name cannot travel.
 */
export function picturesInSight(page: ParentNode | null): Map<string, HTMLElement> {
  const out = new Map<string, HTMLElement>();
  for (const link of page?.querySelectorAll<HTMLAnchorElement>("li a[href]") ?? []) {
    const href = link.getAttribute("href") ?? "";
    const picture = link.querySelector<HTMLElement>("[data-cover]");
    if (!picture || out.has(href)) continue;
    const r = picture.getBoundingClientRect();
    if (r.width < 1 || r.right < SEEN_PX || r.left > window.innerWidth - SEEN_PX || r.bottom < SEEN_PX || r.top > window.innerHeight - SEEN_PX) continue;
    out.set(href, picture);
  }
  return out;
}
