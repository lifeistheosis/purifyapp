import "server-only";

import fs from "node:fs";
import path from "node:path";

import { APOLOGETICS_TOPICS } from "@/lib/apologetics/topics";
import { HERESIES } from "@/lib/heresies/heresies";

import { THEOLOGY_TOPICS } from "./topics";

/**
 * Every page of Theology's four ways (2.0): the hub, each way's own page and
 * every entry of each, for the sitemap (app/sitemap.ts). Each list is read
 * from its section's folder, so a new entry is in the sitemap as soon as its
 * file is. lib/theology/__tests__/studyPaths.test.ts holds it to the folders.
 */
export function studyPaths(): string[] {
  const topicsDir = path.join(process.cwd(), "data", "topics");
  const topics = fs.existsSync(topicsDir)
    ? fs
        .readdirSync(topicsDir)
        .filter((f) => f.endsWith(".json"))
        .sort()
        .map((f) => f.replace(/\.json$/, ""))
    : [];
  return [
    "/theology",
    "/theology/doctrine",
    ...THEOLOGY_TOPICS.filter((t) => !t.planned).map((t) => `/theology/${t.slug}`),
    "/topics",
    ...topics.map((slug) => `/topics/${slug}`),
    "/heresies",
    ...HERESIES.map((h) => `/heresies/${h.slug}`),
    "/apologetics",
    ...APOLOGETICS_TOPICS.filter((t) => !t.planned).map((t) => `/apologetics/${t.slug}`),
  ];
}
