/**
 * Nothing moves under a reader who comes back (N24). Several of the Library's lists are in an order that follows what has
 * been read, and it changed the moment a book was opened: back from a book of the card "The Nativity", that book had gone
 * from the first row to the third (Android 130). So a list keeps the order it was first drawn in, for that day and for as
 * long as the app is open. What is new to it stands where it comes. On another day, and the next time the app is opened,
 * the list is as it would be.
 */
let day = "";
let orders = new Map<string, readonly string[]>();

/** `items`, in the order the list named `list` had earlier today. */
export function asItStood<T>(list: string, today: Date, items: readonly T[], keyOf: (item: T) => string): T[] {
  const now = today.toDateString();
  if (now !== day) {
    day = now;
    orders = new Map();
  }
  const place = new Map((orders.get(list) ?? []).map((key, i) => [key, i]));
  const at = (item: T) => place.get(keyOf(item));
  const known = items.filter((x) => at(x) !== undefined).sort((a, b) => at(a)! - at(b)!);
  let next = 0;
  const out = items.map((x) => (at(x) === undefined ? x : known[next++]));
  orders.set(list, out.map(keyOf));
  return out;
}

/** Test seam: another sitting. */
export function closeForTests(): void {
  day = "";
  orders = new Map();
}
