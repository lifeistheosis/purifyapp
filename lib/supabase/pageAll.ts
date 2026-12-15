// Every row a query matches, fetched 1,000 at a time.
//
// The API caps a response at 1,000 rows no matter what .limit() asks for, and
// it does so silently: .limit(50_000) returns 1,000 rows and no error. A read
// with no .limit() at all is capped the same way, and so is a function that
// returns rows. Any count or tally built on one request therefore stops at
// 1,000. Page instead.
//
// GIVE THE QUERY A TOTAL ORDER. Each page is its own request, and rows with
// no stated order, or tied on the column they are ordered by, may come back
// in a different order on the next one. A page boundary then repeats a row or
// skips one. Order by a unique column, or by a column and then a unique one:
// .order("created_at").order("id"). lib/supabase/__tests__/rowCap.test.ts
// refuses a .range() with no .order() at all.
//
// `cap` is a stop, not a promise: past it the walk ends and returns what it
// has. A caller that passes one compares the length to it and says so.

const PAGE = 1000;

type Page<T, E = { message: string }> = { data: T[] | null; error: E | null };

/**
 * pageAll for a caller that branches on the error, the way it would on one
 * request: { data, error }, with the error object as the API gave it, code and
 * all. A walk that fails on any page answers with no rows, never with the
 * pages it had read so far.
 */
export async function pageAllSettled<T, E extends { message: string } = { message: string }>(
  fetch: (from: number, to: number) => PromiseLike<Page<T, E>>,
  cap = 250_000,
): Promise<{ data: T[]; error: null } | { data: null; error: E }> {
  const out: T[] = [];
  for (let from = 0; from < cap; from += PAGE) {
    const { data, error } = await fetch(from, from + PAGE - 1);
    if (error) return { data: null, error };
    out.push(...(data ?? []));
    if (!data || data.length < PAGE) break;
  }
  return { data: out, error: null };
}

/** Throws on a failed page. The error the API gave is on the thrown one as `cause`. */
export async function pageAll<T>(
  fetch: (from: number, to: number) => PromiseLike<Page<T>>,
  cap = 250_000,
): Promise<T[]> {
  const { data, error } = await pageAllSettled(fetch, cap);
  if (error) throw new Error(error.message, { cause: error });
  return data;
}

/**
 * pageAll for a read too long to walk one page after another (the owner,
 * 2026-12-15, on the Sources panel: "all time option caps the 40k"). The rows
 * are counted in the database first, then their pages are fetched `lanes` at a
 * time and put back in order, so a long window costs the time of a few pages,
 * not of all of them in a line.
 *
 * Pages read side by side are only right on a window that cannot move while it
 * is read: bound the query on both sides with a time taken once (.gte and
 * .lte), so a row that arrives meanwhile is outside it, and give it a total
 * order, so every offset names the same row on every request. `cap` is a stop,
 * as in pageAll: past it the read ends, and `counted` says how many there were.
 */
export async function pageAllCounted<T>(
  count: () => PromiseLike<{ count: number | null; error: { message: string } | null }>,
  fetch: (from: number, to: number) => PromiseLike<Page<T>>,
  { cap = 250_000, lanes = 8 }: { cap?: number; lanes?: number } = {},
): Promise<{ rows: T[]; counted: number }> {
  const head = await count();
  if (head.error) throw new Error(head.error.message, { cause: head.error });
  const counted = head.count ?? 0;
  const want = Math.min(counted, cap);
  const starts: number[] = [];
  for (let from = 0; from < want; from += PAGE) starts.push(from);
  const pages: T[][] = [];
  let next = 0;
  const lane = async () => {
    while (next < starts.length) {
      const i = next++;
      const from = starts[i];
      const { data, error } = await fetch(from, Math.min(from + PAGE, want) - 1);
      if (error) throw new Error(error.message, { cause: error });
      pages[i] = data ?? [];
    }
  };
  await Promise.all(Array.from({ length: Math.min(lanes, starts.length) }, lane));
  return { rows: pages.flat(), counted };
}

/**
 * pageAll for an .in() filter over a list that may be long.
 *
 * The list travels in the address of the request, and an address has a length
 * limit of its own, so a long enough list is refused before the database sees
 * it. The list goes in pieces instead, each piece read in pages: 100 uuids
 * make about 4 KB of address. Ids are taken once each, so a row is never
 * returned for two pieces.
 */
export async function pageAllIn<T, K = string>(
  ids: Iterable<K>,
  fetch: (some: K[], from: number, to: number) => PromiseLike<Page<T>>,
  size = 100,
): Promise<T[]> {
  const unique = [...new Set(ids)];
  const out: T[] = [];
  for (let i = 0; i < unique.length; i += size) {
    const some = unique.slice(i, i + size);
    out.push(...(await pageAll<T>((from, to) => fetch(some, from, to))));
  }
  return out;
}
