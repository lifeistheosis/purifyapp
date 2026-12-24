import "server-only";

import fs from "node:fs";
import path from "node:path";

import { allChants } from "@/lib/chants/registry.server";
import { HISTORY_EVENTS } from "@/lib/history/events";
import type { ContentIds } from "@/lib/release/updateMinimum";
import { SAINTS } from "@/lib/saints/saints";

/**
 * What the tree carries now, by id, from the app's own lists: the same ids scripts/lib/content-ids.mjs
 * reads from the files (lib/release/__tests__/updateMinimum.test.ts holds the two equal), without
 * bringing a parser into the website.
 */
export function currentContentIds(root = process.cwd()): ContentIds {
  const names = (dir: string) =>
    fs.existsSync(path.join(/*turbopackIgnore: true*/ root, dir))
      ? fs
          .readdirSync(path.join(/*turbopackIgnore: true*/ root, dir))
          .filter((n) => n.endsWith(".json"))
          .map((n) => n.slice(0, -".json".length))
          .filter((n) => !/\.[a-z]{2}(-[A-Za-z]+)?$/.test(n))
      : [];
  const sorted = (a: string[]) => [...new Set(a)].sort();
  return {
    saints: sorted(SAINTS.map((s) => s.slug)),
    chants: sorted(allChants().map((c) => c.slug)),
    history: sorted(HISTORY_EVENTS.map((e) => e.slug)),
    prayers: sorted(["rules", "hours", "akathists"].flatMap((sub) => names(`data/prayers/${sub}`).map((n) => `${sub}/${n}`))),
  };
}
