import "server-only";

import { buildSearchCorpus, STATIC_PAGES } from "@/lib/search/buildCorpus";

/**
 * A reader's page by its name, for Traffic's Live (his word, 2026-12-13: "do the page names"): "John 3", "St.
 * Victorinus of Pettau", "On the Creation of the World · St. Victorinus of Pettau", "Your rule · Morning", where the
 * screen read the address in words ("Saints / victorinus of pettau / on the creation of the world").
 *
 * The names are the site's own, from its search list (lib/search/buildCorpus.ts: every saint, work, prayer, akathist,
 * lesson, chant, council, story, topic, plan and fixed page, about a thousand, built in milliseconds), read once per
 * server and kept. A page the list does not name takes its parent's name and its own last part; a Bible chapter is its
 * book and number. A page with no name at all is left to the admin, which reads the address (lib/admin/liveWords.ts).
 */

type Names = { byPath: Map<string, string>; books: Map<string, string> };

let names: Promise<Names> | null = null;

/** A path as the list keeps it: no query, no fragment, no closing slash. */
function bare(path: string): string {
  const p = path.split(/[?#]/)[0]!.replace(/\/+$/, "");
  return p || "/";
}

/** A name short enough for a row: a page's long title is cut at its colon ("Your rule: your own prayers ..."). */
function short(label: string): string {
  const t = label.trim();
  const colon = t.indexOf(": ");
  return colon > 0 && t.length > 40 ? t.slice(0, colon) : t;
}

function titleCase(word: string): string {
  const small = new Set(["a", "an", "and", "at", "by", "for", "in", "of", "on", "or", "the", "to", "with"]);
  return word
    .replace(/[-_]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w, i) => (i > 0 && small.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

async function load(): Promise<Names> {
  const byPath = new Map<string, string>();
  const books = new Map<string, string>();
  for (const item of await buildSearchCorpus()) {
    if (!item.href.startsWith("/")) continue;
    const path = bare(item.href);
    // A Bible book's entry opens its first chapter: kept as the book's name, for "John 3".
    const book = /^\/bible\/([^/]+)\/1$/.exec(path);
    if (item.group === "Bible" && book && item.id.startsWith("book-")) books.set(book[1]!, item.label);
    // A work is said with whose it is ("On the Creation of the World · St. Victorinus of Pettau").
    const name = item.group === "Reading" && item.sublabel && path.startsWith("/saints/") ? `${short(item.label)} · ${item.sublabel}` : short(item.label);
    if (!byPath.has(path)) byPath.set(path, name);
  }
  // A fixed page by its own name, where the list kept another entry for its address: the search list keeps the
  // first to name an address, and Intercessory prayers, a rule, opens /prayers/names, whose own name is Those you pray for.
  for (const page of STATIC_PAGES) {
    if (page.href.startsWith("/") && !page.href.includes("#")) byPath.set(bare(page.href), short(page.label));
  }
  return { byPath, books };
}

/** The namer, ready: the list read once per server (a failed read is tried again on the next call). */
export async function pageNamer(): Promise<(path: string | null | undefined) => string | null> {
  names ??= load().catch((e: unknown) => {
    names = null;
    throw e;
  });
  let got: Names | null = null;
  try {
    got = await names;
  } catch (e) {
    console.warn("[admin/pageNames] the search list could not be read; Live reads addresses", e);
  }
  return (path) => nameOf(path, got);
}

/** A page's name from the list, or null to leave it to the address. Exported for the tests. */
export function nameOf(path: string | null | undefined, list: Names | null): string | null {
  if (!path || !path.startsWith("/")) return null;
  const p = bare(path);
  if (p === "/") return "The front page";
  const chapter = /^\/bible\/([^/]+)\/(\d+)$/.exec(p);
  if (chapter) {
    const book = list?.books.get(chapter[1]!);
    return book ? `${book} ${chapter[2]}` : null;
  }
  if (!list) return null;
  const own = list.byPath.get(p);
  if (own) return own;
  // A page under a named one: its parent's name and its own last part ("Your rule · Morning").
  const cut = p.lastIndexOf("/");
  if (cut > 0) {
    const parent = list.byPath.get(p.slice(0, cut));
    let last = p.slice(cut + 1);
    try {
      last = decodeURIComponent(last);
    } catch {
      /* the address as it came */
    }
    if (parent && last) return `${parent} · ${titleCase(last)}`;
  }
  return null;
}

/** For the tests: the list as the namer reads it. */
export async function namesForTests(): Promise<Names> {
  return load();
}
