import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * The server hands out the last feed it read, however old, as long as nothing has changed since
 * (lib/community/feedMemo.ts, 2027-01-01). That is only true while every place that changes what a
 * feed shows says so: dropHeldFeeds() for a post that came, went or changed, feedStirred() for a
 * like, a count, a name or a picture. A place that forgets leaves a post that was taken down in the
 * feed of the next reader. So every file that writes to one of these tables says it, or is named
 * here with the reason it need not.
 */

const TABLES = ["community_posts", "community_reactions", "community_responses", "prayer_campaigns", "user_verification", "profiles"];

/** A write to a table a feed is read from, or to one named by a variable in a file that knows these tables. */
const WRITES = new RegExp(`from\\(\\s*(?:"(?:${TABLES.join("|")})"|table)\\s*\\)\\s*\\.(?:insert|update|upsert|delete)\\(|rpc\\("community_bump_reply_count"`);
const SAYS = /\b(?:dropHeldFeeds|feedStirred)\(\)/;

const NEED_NOT: Record<string, string> = {
  // No card of the feed shows what these write.
  "app/api/profile/now-reading/route.ts": "what they are reading is on the profile alone",
  "app/api/profile/patron-saint/route.ts": "the patron saint is on the profile alone",
  "app/api/profile/banner/route.ts": "the cover picture is on the profile alone",
  "lib/profile/bannerFile.ts": "the cover picture is on the profile alone",
  "lib/community/prayerRequestsEnd.ts": "a prayer request is on the profile alone",
  // Run in the reader's browser, where the server's memory is not.
  "lib/profile/displayName.ts": "the browser's: one look late, as feedMemo.ts says",
  "lib/profile/preferences.ts": "the browser's, and no card shows it",
  "lib/i18n/switchLocale.ts": "the browser's, and no card shows it",
  // Part of something that says it.
  "lib/community/avatarFile.ts": "only moderation.ts takes a picture down, and says it when it is done",
  // Not in the feed.
  "lib/campaigns/thread.ts": "a campaign's comments hang from a post of their own, which no feed lists",
  "lib/campaigns/julyRows.ts": "July's campaigns are no post's card",
  // Other tables behind a variable.
  "app/api/admin/shop/reviews/route.ts": "the shop's reviews",
  "app/api/prayer/sync/route.ts": "a reader's own prayers",
  "lib/ops/prune.ts": "old rows of the house's own books",
  "lib/shop/stockShelf.ts": "the shop's shelf",
  "lib/sync/tombstones.ts": "a reader's own kept things",
};

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
    const path = join(dir, f.name);
    if (f.isDirectory()) return f.name === "__tests__" || f.name === "node_modules" ? [] : files(path);
    return /\.tsx?$/.test(f.name) ? [path] : [];
  });
}

const writers = ["app", "lib", "components"].flatMap(files).filter((path) => WRITES.test(readFileSync(path, "utf8")));

describe("what changes a feed lets go of the one that is held", () => {
  it("finds the places that write", () => {
    expect(writers).toContain("lib/community/moderation.ts");
    expect(writers).toContain("lib/community/autoHide.ts");
    expect(writers).toContain("app/api/community/reactions/route.ts");
  });

  it("each says so, or is named above with its reason", () => {
    const silent = writers.filter((path) => !SAYS.test(readFileSync(path, "utf8")) && !(path in NEED_NOT));
    expect(silent).toEqual([]);
  });

  it("names no place that is gone or has nothing to excuse", () => {
    expect(Object.keys(NEED_NOT).filter((path) => !writers.includes(path) || SAYS.test(readFileSync(path, "utf8")))).toEqual([]);
  });

  it("lets go of it when an account is deleted, whose posts go with it", () => {
    expect(readFileSync("app/api/auth/delete/route.ts", "utf8")).toMatch(/deleteUser\([\s\S]*dropHeldFeeds\(\)/);
  });
});
