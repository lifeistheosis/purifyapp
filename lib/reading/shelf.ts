import "server-only";

import { getSaint } from "@/lib/saints/saints";

import { buildRoom } from "./cards";
import type { ShelfFile } from "./yourBooks";

/**
 * The shelf for Your books (lib/reading/yourBooks.ts): each book of the reading room as its row draws
 * it, its title, the name on its cover, its length and its picture, with the name of the saint whose
 * page holds it. Built once by the build (app/reading-data/books.json), with the pictures' addresses of
 * that build: the website's own, or the ones the apps load (lib/reading/cards.ts).
 */
export function shelfFile(native: boolean): ShelfFile {
  const books: ShelfFile["books"] = {};
  for (const c of buildRoom(native).cards) {
    books[c.key] = {
      title: c.title,
      author: c.author,
      minutes: c.minutes,
      saint: getSaint(c.key.split("/")[0])?.name ?? c.author ?? "",
      ...(c.selections ? { selections: c.selections } : {}),
      ...(c.cover ? { cover: c.cover } : {}),
    };
  }
  return { v: 1, books };
}
