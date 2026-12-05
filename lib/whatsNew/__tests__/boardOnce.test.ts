// What's new says the release once (his word, 2026-11-29: "the this week at purify is just another
// duplicate message for the updates which we already have 2 sections at the top for"). The weekly
// board message left the page, and on 2026-12-05 the bell too ("Throw away the weekly notes. We're
// just going to incorporate the release notes and the weekly notes into one"): the release's update
// is the one announcement. The apps' content pack still carries the message, which the store builds
// in readers' hands read, so it is kept there and in the admin's records.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the weekly board message", () => {
  it("is not on What's new, under the release and the tour", () => {
    const page = read("app/(app)/whats-new/page.tsx");
    expect(page).not.toMatch(/BoardMessage/);
    expect(page).toContain("<ReleaseHighlights");
    expect(page).toContain('<TakeTheTour look="button" />');
  });

  it("stands in the bell no more: the release's update is the one announcement", () => {
    const sheet = read("components/nav/NotificationsSheet.tsx");
    expect(sheet).not.toMatch(/board\.headline|BoardMessage/);
    expect(read("components/nav/NotificationsButton.tsx")).not.toMatch(/useBoardMessage|currentBoardMessage/);
  });

  it("is still in the content pack the apps read", () => {
    expect(read("lib/packs/server.ts")).toContain("getBoardMessage(),");
  });
});
