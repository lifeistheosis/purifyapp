// Sideways rows (components/ui/ScrollRail.tsx) measured together: every row
// on a page read before any row's fades are written, so the page is laid out
// once however many rows it has (build 103 note 6, below).

/**
 * A row's measure: where it stands, read at once, and the fades to write
 * after every row has been read (null when the row is gone).
 */
export type Write = (() => void) | null;

/**
 * Measure rows together: every row read first, then every row's fades
 * written. Build 103 note 6, the owner, 2026-12-05: "going back from a book to
 * the library has a lag delay". The reading room has fourteen rows, and on
 * Back each one measured itself as it arrived, its size read and its fades
 * written in turn; each write made the next row's read restyle the page
 * again, fourteen restyles in the one long moment before the library showed.
 * Read together and written together, the page is laid out once.
 */
export function measureRails(reads: Iterable<() => Write>): void {
  const writes: (() => void)[] = [];
  for (const read of reads) {
    const write = read();
    if (write) writes.push(write);
  }
  for (const write of writes) write();
}

/** The rows' one observer, and which row each watched element belongs to. */
let railObserver: ResizeObserver | null = null;
const railReads = new Map<Element, () => Write>();

/**
 * Watch a row (its element and its items) with the page's one observer for
 * rows, which measures every row it sees change in one call (measureRails).
 * Returns the way to stop.
 */
export function watchRail(watched: Element[], read: () => Write): () => void {
  if (typeof ResizeObserver === "undefined") {
    read()?.();
    return () => {};
  }
  railObserver ??= new ResizeObserver((entries) => {
    measureRails(new Set(entries.map((e) => railReads.get(e.target)).filter((r): r is () => Write => r !== undefined)));
  });
  for (const el of watched) {
    railReads.set(el, read);
    railObserver.observe(el);
  }
  return () => {
    for (const el of watched) {
      railObserver?.unobserve(el);
      if (railReads.get(el) === read) railReads.delete(el);
    }
  };
}

/** Rows asked to be measured by their own opening move, measured together once the moves are made. */
const soon = new Set<() => Write>();

/** Measure a row with every other row that asks in the same moment (a page of rows opening). */
export function measureSoon(read: () => Write): void {
  if (soon.size === 0) {
    queueMicrotask(() => {
      const reads = [...soon];
      soon.clear();
      measureRails(reads);
    });
  }
  soon.add(read);
}
