import "server-only";

import fs from "node:fs";
import path from "node:path";

import { allHeresyFiles } from "@/lib/heresies/load";

import { THEOLOGY_SUBJECTS, type TheologySubject } from "./subjects";
import { THEOLOGY_TOPICS } from "./topics";

/**
 * The map of the faith by subject with every entry that files itself under
 * one (2.0).
 *
 * THEOLOGY_SUBJECTS (./subjects.ts) lists by hand what stood on the map in
 * 1.8. From 2.0 an entry is one file in its section's folder and nothing else
 * is edited, so a new entry names its own subject in its file (`subject`: a
 * heresy in data/heresies, a study in data/theology, a question in
 * data/topics) and is added here after those of 1.8, in its section's order.
 * Only the server reads it (the path's steps, the pages that find an entry's
 * subject); lib/theology/__tests__/subjects.test.ts holds every entry to a
 * subject, from the list or from its file.
 */
export function subjectsFilled(): TheologySubject[] {
  const topicSubjects = topicFileSubjects();
  return THEOLOGY_SUBJECTS.map((s) => ({
    ...s,
    topics: add(s.topics, topicSubjects.filter((t) => t.subject === s.id).map((t) => t.slug)),
    studies: add(s.studies, THEOLOGY_TOPICS.filter((t) => t.subject === s.id && !t.planned).map((t) => t.slug)),
    heresies: add(s.heresies, allHeresyFiles().filter((h) => h.subject === s.id).map((h) => h.slug)),
  }));
}

/** The subject an entry's file names, or the one the 1.8 map lists it under. */
export function subjectOf(kind: "topics" | "studies" | "heresies", slug: string): TheologySubject | null {
  return subjectsFilled().find((s) => s[kind].includes(slug)) ?? null;
}

function add(list: string[], more: string[]): string[] {
  return [...list, ...more.filter((m) => !list.includes(m))];
}

function topicFileSubjects(): { slug: string; subject: string }[] {
  const dir = path.join(process.cwd(), "data", "topics");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as { slug: string; subject?: string })
    .filter((t): t is { slug: string; subject: string } => typeof t.subject === "string");
}
