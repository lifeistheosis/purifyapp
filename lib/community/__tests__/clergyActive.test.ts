// The fifty, 32 (his yes of 2026-12-14): "Ask a Priest" only while a verified priest answers, and who
// answers said; the tab promised an answer that might never come, in the most trusted part of the app.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { CLERGY_ACTIVE_DAYS, activeClergy, clergyCountOf, kindsWithClergy, tabsWithClergy } from "../clergyActive";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the verified clergy who answer", () => {
  it("counts each who answered in the last thirty days once", () => {
    expect(CLERGY_ACTIVE_DAYS).toBe(30);
    expect(activeClergy([{ user_id: "a" }, { user_id: "b" }, { user_id: "a" }])).toBe(2);
    expect(activeClergy([{ user_id: null }, {}])).toBe(0);
    expect(activeClergy(null)).toBe(0);
  });

  it("reads the count safely, null when it cannot be known", () => {
    expect(clergyCountOf({ active: 3 })).toBe(3);
    expect(clergyCountOf({ active: 0 })).toBe(0);
    expect(clergyCountOf({ active: null })).toBeNull();
    expect(clergyCountOf({ active: -1 })).toBeNull();
    expect(clergyCountOf(null)).toBeNull();
  });

  it("puts Ask a Priest and its door away only when it is known that none answer", () => {
    expect(tabsWithClergy(["all", "questions", "discussion"], 0)).toEqual(["all", "discussion"]);
    expect(tabsWithClergy(["all", "questions", "discussion"], 2)).toEqual(["all", "questions", "discussion"]);
    expect(tabsWithClergy(["all", "questions", "discussion"], null)).toEqual(["all", "questions", "discussion"]);
    expect(kindsWithClergy(["discussion", "question", "share"], 0)).toEqual(["discussion", "share"]);
    expect(kindsWithClergy(["discussion", "question", "share"], null)).toEqual(["discussion", "question", "share"]);
  });

  it("is asked of the website by a count alone, no names", () => {
    const route = read("app/api/community/clergy/route.ts");
    expect(route).toContain('.select("user_id")');
    expect(route).toContain('.not("author_clergy", "is", null)');
    expect(route).toContain("return NextResponse.json({ active }");
    expect(route).toContain("export const OPTIONS = corsPreflight;");
  });

  it("draws the tabs once the count is known, says who answers, and leaves the questions when none do", () => {
    const client = read("components/community/CommunityClient.tsx");
    expect(client).toContain("{result === undefined || clergy === undefined ? (");
    expect(client).toContain("tabs={tabsWithClergy(feedTabs(Boolean(groupId)), clergy)}");
    expect(client).toContain('t("community.clergyActive", { count: clergy })');
    expect(client).toContain('if (clergy === 0 && filter === "questions") setFilter("all");');
    expect(read("components/community/ComposePage.tsx")).toContain("const kinds = kindsWithClergy(composeKinds(inGroup), clergy ?? null);");
    expect(read("components/community/useClergyActive.ts")).toContain('apiFetch("/api/community/clergy")');
  });
});
