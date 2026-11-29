// What's new says the release once (his word, 2026-11-29: "the this week at purify is just another
// duplicate message for the updates which we already have 2 sections at the top for"). The weekly
// board message left the page; it stands in the bell, which opens What's new, and the apps' content
// pack still carries it, which the store builds in readers' hands read.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the weekly board message", () => {
  it("is not on What's new, under the release and the tour", () => {
    const page = read("app/(app)/whats-new/page.tsx");
    expect(page).not.toMatch(/BoardMessage/);
    expect(page).toContain("<ReleaseHighlights");
    expect(page).toContain("<TakeTheTour />");
  });

  it("stands in the bell, which opens What's new", () => {
    const sheet = read("components/nav/NotificationsSheet.tsx");
    expect(sheet).toMatch(/\{board \? \(\s*<li>\s*<Link href="\/whats-new"/);
    expect(read("components/nav/NotificationsButton.tsx")).toContain("useBoardMessage(currentBoardMessage() ?? null)");
  });

  it("is still in the content pack the apps read", () => {
    expect(read("lib/packs/server.ts")).toContain("getBoardMessage(),");
  });
});
