// The fifty, 32 (his yes of 2026-12-14): "Ask a Priest" only while there is a priest to ask, and who
// answers said; the tab promised an answer that might never come, in the most trusted part of the app. From
// 2026-12-23 ("yes build it like this") it opens with the first person the team verifies: until then it waited for
// one to have answered first, so the first priest was welcomed to a tab that was not there.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { CLERGY_ACTIVE_DAYS, activeClergy, askStands, clergyHereOf, kindsWithClergy, tabsWithClergy } from "../clergyActive";
import { en, tags, talk, words } from "./drawn";
import { community, freshServer, hold, say, server } from "./screen";
import { closePage, here, settle } from "./standIn";

beforeEach(freshServer);
afterEach(closePage);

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

  it("draws Ask a Priest while there is someone to ask, and says who answers over the questions alone", () => {
    const ask = en["community.filterQuestions"];
    const answers = en["community.clergyActive"].replace("{count}", "3");
    expect(words(talk())).toContain(ask);
    expect(words(talk({ stands: false }))).not.toContain(ask);
    expect(words(talk({ filter: "questions", clergyActive: 3 }))).toContain(answers);
    // Not over the other lists, and never a count that is not known, or is none.
    for (const no of [talk({ clergyActive: 3 }), talk({ filter: "questions", clergyActive: null }), talk({ filter: "questions", clergyActive: 0 })]) expect(tags(no, "data-clergy-active")).toEqual([]);
    // A list that is on goes back to All when it turns out that there is no one to ask, and nothing is asked of no one.
    expect(read("components/community/CommunityClient.tsx")).toContain('if (!stands && filter === "questions") setFilter("all");');
    expect(read("components/community/write/NewPost.tsx")).toContain("const kinds = kindsWithClergy(composeKinds(inGroup), clergy?.stands ?? true);");
    expect(read("components/community/useClergyActive.ts")).toContain('apiFetch("/api/community/clergy")');
    // Their own seal is known before a count kept for ten minutes hears of it.
    expect(read("components/community/useClergyActive.ts")).toContain("stands: mine || askStands(here)");
  });

  it("has Ask a Priest there or not from the first frame, as this phone was last told, so it does not come and go", async () => {
    const ask = en["community.filterQuestions"];
    server.kept = { "purify-community-ask": "0" };
    server.says["/api/community/clergy"] = say({ active: 0, verified: 1 });
    const letGo = hold("/api/community/clergy");
    const page = await community();
    const choices = () => page.querySelector("[data-sweep]")!.textContent;
    expect(choices()).not.toContain(ask);
    letGo();
    await settle();
    // The first priest is verified: it stands, and will from the first frame the next time.
    expect(choices()).toContain(ask);
    expect(here.win.localStorage.getItem("purify-community-ask")).toBeNull();
  });
});
