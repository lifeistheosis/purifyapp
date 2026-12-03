import { promises as fs } from "node:fs";
import path from "node:path";

import { getBook } from "@/lib/bible/books";

/**
 * The clergy review list, ours only (1.9; editorial standards 27, the owner's
 * rule of 2026-11-06: "if it needs to be reviewed by [clergy], that's going to
 * be on our side. Don't allow that on their side").
 *
 * Every text the editorials wrote carries `review: { status:
 * "awaiting-clergy-review", ... }` in its data file, so a reviewer can find
 * all of it (the standing note, item 8). Readers never see that mark; this
 * list is where the team does: each marked file, its area (the folder under
 * data/), its title, since when, and what it rests on.
 *
 * The Bible's own folder is not read: Scripture is carried verbatim from its
 * editions and never marked, and it is 5,210 of the 5,687 files (2026-11-06).
 * The one place in it that is read is the Fathers' notes (data/bible/commentary,
 * 2.0): there each note that carries our summary is marked on its own, and the
 * list names each note by its verse and its Father (`noteItems`).
 */

export const REVIEW_MARK = "awaiting-clergy-review";

/** The Fathers' notes, under data/: the one part of the Bible's folder that holds our words. */
const NOTES = ["bible", "commentary"] as const;

export type ReviewItem = {
  /** The folder under data/: history, councils, chants, today... */
  area: string;
  /** The file, from the repository's root, to open in git. */
  file: string;
  title: string;
  /** When it was drafted or marked, as the file says it. */
  since: string | null;
  /** What it rests on, where the file says. */
  basis: string | null;
};

export type ReviewQueue = {
  total: number;
  areas: { area: string; count: number }[];
  items: ReviewItem[];
};

const SKIP = new Set(["bible"]);

/** One file's entry, or null when it is not marked. Pure. */
export function reviewItem(rel: string, doc: unknown): ReviewItem | null {
  if (!doc || typeof doc !== "object") return null;
  const o = doc as Record<string, unknown>;
  const review = o.review as Record<string, unknown> | undefined;
  if (!review || review.status !== REVIEW_MARK) return null;
  const parts = rel.split(/[\\/]/);
  const area = parts[0] === "data" ? (parts[1] ?? "data") : (parts[0] ?? "data");
  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const fromSlug = (s: string) => s.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());
  const stem = (parts[parts.length - 1] ?? "").replace(/\.json$/, "");
  const title = str(o.title) ?? str(o.name) ?? (str(o.slug) ? fromSlug(str(o.slug)!) : fromSlug(parts.slice(2).join(" ").replace(/\.json$/, "") || stem));
  return { area, file: rel, title, since: str(review.drafted) ?? str(review.since), basis: str(review.basis) };
}

/**
 * One chapter's file of the Fathers' notes (data/bible/commentary/<book>/<chapter>.json):
 * an entry for each note whose summary waits for a priest, named by its verse and its
 * Father. A note a priest has read, or one with no summary of ours, is not listed. Pure.
 */
export function noteItems(rel: string, doc: unknown): ReviewItem[] {
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return [];
  const parts = rel.split(/[\\/]/);
  const slug = parts[parts.length - 2] ?? "";
  const chapter = (parts[parts.length - 1] ?? "").replace(/\.json$/, "");
  const book = getBook(slug)?.name ?? slug;
  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const items: ReviewItem[] = [];
  for (const [verse, list] of Object.entries(doc as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue;
    for (const entry of list) {
      if (!entry || typeof entry !== "object") continue;
      const note = entry as Record<string, unknown>;
      const review = note.review as Record<string, unknown> | undefined;
      if (!review || review.status !== REVIEW_MARK) continue;
      const by = [str(note.author), str(note.work)].filter(Boolean).join(", ");
      const edition = [str(note.work), str(note.citation)].filter(Boolean).join(", ");
      items.push({
        area: "commentary",
        file: rel,
        title: `${book} ${chapter}:${verse}${by ? `, ${by}` : ""}`,
        since: str(review.drafted) ?? str(review.since),
        basis: str(review.basis) ?? (edition || null),
      });
    }
  }
  return items;
}

/** Every marked file under data/, and every marked note of the Fathers', sorted by area, then title. */
export async function readReviewQueue(root: string): Promise<ReviewQueue> {
  const items: ReviewItem[] = [];
  const dataDir = path.join(root, "data");
  async function walk(dir: string, depth: number): Promise<void> {
    let entries: import("node:fs").Dirent[];
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (depth === 0 && SKIP.has(e.name)) continue;
        await walk(full, depth + 1);
      } else if (e.isFile() && e.name.endsWith(".json")) {
        let raw: string;
        try {
          raw = await fs.readFile(full, "utf8");
        } catch {
          continue;
        }
        if (!raw.includes(REVIEW_MARK)) continue;
        try {
          const item = reviewItem(path.relative(root, full).split(path.sep).join("/"), JSON.parse(raw));
          if (item) items.push(item);
        } catch {
          // A file that does not parse is the library check's to report, not this list's.
        }
      }
    }
  }
  await walk(dataDir, 0);
  // The Fathers' notes: a book's folder, then a file for each chapter, each note marked on its own.
  const notesDir = path.join(dataDir, ...NOTES);
  let books: import("node:fs").Dirent[] = [];
  try {
    books = await fs.readdir(notesDir, { withFileTypes: true });
  } catch {
    // No notes in this tree.
  }
  for (const b of books) {
    if (!b.isDirectory()) continue;
    let files: string[] = [];
    try {
      files = await fs.readdir(path.join(notesDir, b.name));
    } catch {
      continue;
    }
    for (const f of files) {
      if (!f.endsWith(".json")) continue;
      const full = path.join(notesDir, b.name, f);
      let raw: string;
      try {
        raw = await fs.readFile(full, "utf8");
      } catch {
        continue;
      }
      if (!raw.includes(REVIEW_MARK)) continue;
      try {
        items.push(...noteItems(path.relative(root, full).split(path.sep).join("/"), JSON.parse(raw)));
      } catch {
        // As above: a file that does not parse is the library check's to report.
      }
    }
  }
  items.sort((a, b) => a.area.localeCompare(b.area) || a.title.localeCompare(b.title));
  const counts = new Map<string, number>();
  for (const it of items) counts.set(it.area, (counts.get(it.area) ?? 0) + 1);
  const areas = [...counts].map(([area, count]) => ({ area, count })).sort((a, b) => b.count - a.count || a.area.localeCompare(b.area));
  return { total: items.length, areas, items };
}
