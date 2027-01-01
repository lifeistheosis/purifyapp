/**
 * Watch the elements that carry these ids, and go on with the next ones when a page puts others in their place.
 *
 * `watch` is given the elements as they stand (null for one that is not there) and returns how to stop. It is asked again
 * only when an id stands on another element than before: a prayer's page draws its title anew when its words come a moment
 * late (another language, or Modern English), and the one that was watched has left the page by then.
 *
 * Two looks by id for each change of the page's elements, and nothing at all while it scrolls.
 */
export function followIds(ids: readonly (string | undefined)[], watch: (found: (HTMLElement | null)[]) => () => void): () => void {
  const find = () => ids.map((id) => (id ? document.getElementById(id) : null));
  let found = find();
  let stop = watch(found);
  if (typeof MutationObserver === "undefined") return () => stop();
  const mo = new MutationObserver(() => {
    const now = find();
    if (now.every((el, i) => el === found[i])) return;
    stop();
    found = now;
    stop = watch(found);
  });
  mo.observe(document.body, { childList: true, subtree: true });
  return () => {
    mo.disconnect();
    stop();
  };
}
