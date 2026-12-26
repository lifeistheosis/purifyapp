// The fifty, 32 (his yes of 2026-12-14): "Ask a Priest" only while there is a priest to ask, and who
// answers said; the tab promised an answer that might never come, in the most trusted part of the app. From
// 2026-12-23 ("yes build it like this") it opens with the first person the team verifies: until then it waited for
// one to have answered first, so the first priest was welcomed to a tab that was not there.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { CLERGY_ACTIVE_DAYS, activeClergy, askStands, clergyHereOf, kindsWithClergy, tabsWithClergy } from "../clergyActive";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the verified clergy who answer", () => {
  it("counts each who answered in the last thirty days once", () => {
    expect(CLERGY_ACTIVE_DAYS).toBe(30);
    expect(activeClergy([{ user_id: "a" }, { user_id: "b" }, { user_id: "a" }])).toBe(2);
    expect(activeClergy([{ user_id: null }, {}])).toBe(0);
    expect(activeClergy(null)).toBe(0);
  });

  it("reads the counts safely, null when one cannot be known", () => {
    expect(clergyHereOf({ active: 3, verified: 5 })).toEqual({ active: 3, verified: 5 });
    expect(clergyHereOf({ active: 0 })).toEqual({ active: 0, verified: null });
    expect(clergyHereOf({ active: -1, verified: 1.5 })).toEqual({ active: null, verified: null });
    for (const nothing of [null, undefined, "no", { error: "Not found." }]) expect(clergyHereOf(nothing)).toEqual({ active: null, verified: null });
  });

  it("opens Ask a Priest with the first person verified, before they have answered anything", () => {
    expect(askStands({ active: 0, verified: 1 })).toBe(true);
    expect(askStands({ active: 2, verified: null })).toBe(true);
    // An answer from someone whose seal was since taken back still says there was one to ask.
    expect(askStands({ active: 1, verified: 0 })).toBe(true);
  });

  it("shuts it only when it is known that there is none", () => {
    expect(askStands({ active: 0, verified: 0 })).toBe(false);
    expect(askStands({ active: 0, verified: null })).toBe(false);
    for (const unknown of [null, undefined, { active: null, verified: null }]) expect(askStands(unknown)).toBe(true);
    expect(tabsWithClergy(["all", "questions", "discussion"], false)).toEqual(["all", "discussion"]);
    expect(tabsWithClergy(["all", "questions", "discussion"], true)).toEqual(["all", "questions", "discussion"]);
    expect(kindsWithClergy(["discussion", "question", "share"], false)).toEqual(["discussion", "share"]);
    expect(kindsWithClergy(["discussion", "question", "share"], true)).toEqual(["discussion", "question", "share"]);
  });

  it("is asked of the website by counts alone, no names", () => {
    const route = read("app/api/community/clergy/route.ts");
    expect(route).toContain('.select("user_id")');
    expect(route).toContain('.not("author_clergy", "is", null)');
    expect(route).toContain('.select("user_id", { count: "exact", head: true }).eq("status", "verified")');
    expect(route).toContain("return NextResponse.json({ active, verified }");
    expect(route).toContain("export const OPTIONS = corsPreflight;");
  });

  it("draws the tabs once it is known, says who answers only when someone does, and leaves the questions when there is no one to ask", () => {
    const client = read("components/community/CommunityClient.tsx");
    expect(client).toContain("{result === undefined || clergy === undefined ? (");
    expect(client).toContain("tabs={tabsWithClergy(feedTabs(Boolean(groupId)), clergy.stands)}");
    expect(client).toContain('{filter === "questions" && clergy?.active ? (');
    expect(client).toContain('t("community.clergyActive", { count: clergy.active })');
    expect(client).toContain('if (clergy && !clergy.stands && filter === "questions") setFilter("all");');
    expect(read("components/community/ComposePage.tsx")).toContain("const kinds = kindsWithClergy(composeKinds(inGroup), clergy?.stands ?? true);");
    expect(read("components/community/useClergyActive.ts")).toContain('apiFetch("/api/community/clergy")');
    // Their own seal is known before a count kept for ten minutes hears of it.
    expect(read("components/community/useClergyActive.ts")).toContain("stands: mine || askStands(here)");
  });
});
