// A named export taken from a lazily loaded part of the website's code
// (next/dynamic's `.then((m) => m.Sheet)`), or a stale-build error when the
// part has no such export.
//
// After a silent drop, a tab from an older build can be handed a part from
// the newer one. When that part names its exports differently, `m.Sheet` is
// undefined, and React fails with "Minified React error #130" (an element
// type that is undefined): seen on the website alone, on 1.9, twice on
// /bible/numbers/1 in readers' errors of 2026-12-01 to 2026-12-08, and not
// reproduced on a coherent build. Thrown as a ChunkLoadError instead, it is a
// stale part like any other (lib/errors/staleBuild.ts): the page loads again
// once and comes back whole.

export function exported<M extends object, K extends keyof M>(module: M, key: K): M[K] {
  const value = module ? module[key] : undefined;
  if (value === undefined || value === null) {
    throw Object.assign(new Error(`Failed to load chunk: the part has no export "${String(key)}"`), { name: "ChunkLoadError" });
  }
  return value;
}
