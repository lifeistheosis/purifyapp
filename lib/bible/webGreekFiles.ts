import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";

import type { WebGreekBook } from "./webGreek";
import { webGreekBook, webGreekBooks } from "./webGreekIndex";

// The World English Bible's Greek places, as files (2.0; lib/bible/webGreek.ts
// says what they are). Written by scripts/bibles/web-greek.mjs into
// data/bible/web-greek/, one a book, and served as they are.

const DIR = path.join(process.cwd(), "data", "bible", "web-greek");

/** Every book with a chapter that has its Greek: the files a build writes. */
export function webGreekFiles(): { file: string }[] {
  return webGreekBooks().map((book) => ({ file: `${book}.json` }));
}

/** A book's file by its name ("john.json"), or null for a name that is not one. */
export async function webGreekFile(file: string): Promise<WebGreekBook | null> {
  const m = /^([a-z0-9-]+)\.json$/.exec(file);
  if (!m || !webGreekBook(m[1])) return null;
  return JSON.parse(await fs.readFile(path.join(DIR, file), "utf8")) as WebGreekBook;
}
