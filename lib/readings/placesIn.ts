import { referenceIn } from "@/lib/bible/books";

import type { FlowItem } from "./flow";

/**
 * A reading's places, each with its book in the reader's language (`books`, from localBookNames). Most have one. The Gospel of
 * Holy Thursday has five, out of three Gospels.
 */
export function placesIn(item: FlowItem, books: Readonly<Record<string, string>>): string[] {
  return item.label.split("; ").map((part) => item.places.map((p) => referenceIn(part, p.book, books)).find((named) => named !== part) ?? part);
}
