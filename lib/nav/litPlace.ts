/**
 * Which of the website's places is lit on a page: the one whose root the page
 * stands in, and where two roots both hold it, the nearer one, the longer root.
 *
 * Today's root is /prayers/today, inside Prayers' /prayers: by the old rule,
 * each place lit wherever the page was inside it, so on Today both Today and
 * Prayers lit (his screenshot, 2026-12-02: "the ui difference on when you
 * click today is very clear. ensure the whole top bar stays consistent no
 * matter the page its on"). One page, one place lit. Tested in
 * lib/nav/__tests__/oneBar.test.ts.
 */
export function litPlace(pathname: string, roots: readonly string[]): string | null {
  let lit: string | null = null;
  for (const root of roots) {
    const inside = pathname === root || pathname.startsWith(root + "/");
    if (inside && (lit === null || root.length > lit.length)) lit = root;
  }
  return lit;
}
