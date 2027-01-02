import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { firstMissing, type Draft, type Part } from "@/components/community/pray/useAsk";

/**
 * What is still missing on the page for asking (2.1, N46). Its button is always there to be pressed, and a press too soon
 * goes to the first thing that is missing and says so. What would go wrong if this broke: a reader sent down the page and
 * up again, or a press that goes nowhere; or a request that is sent with a blessing nobody gave. That the Terms are never
 * taken as agreed is held in ./startTerms.test.ts.
 */

const nothing: Draft = {
  whom: "living",
  name: "",
  words: "",
  kind: null,
  length: { living: 7, departed: 40 },
  ownDays: 14,
  prayer: null,
  byHand: false,
  circle: null,
  country: null,
  town: "",
  consent: null,
  family: false,
  rules: false,
  terms: false,
};
/** Each part given in its turn, and what is missing before the first and after each. */
function downThePage(from: Draft, gives: Partial<Draft>[]): (Part | null)[] {
  let draft = from;
  return [firstMissing(draft), ...gives.map((given) => firstMissing((draft = { ...draft, ...given })))];
}

describe("what is missing is asked for from the top of the page down", () => {
  it("for the living", () => {
    expect(downThePage(nothing, [{ name: "Maria" }, { kind: "healing" }, { consent: "blessing" }, { rules: true }, { terms: true }])).toEqual(["name", "kind", "blessing", "rules", "terms", null]);
  });

  it("for the reposed, who are asked no need", () => {
    expect(downThePage({ ...nothing, whom: "departed" }, [{ name: "Maria" }, { family: true }, { rules: true }, { terms: true }])).toEqual(["name", "blessing", "rules", "terms", null]);
  });

  it("and each has its place on the page, in that order, with the word that it is still needed", () => {
    const page = readFileSync(join(process.cwd(), "components/community/pray/AskPage.tsx"), "utf8");
    const parts: Part[] = ["name", "kind", "blessing", "rules", "terms"];
    const at = parts.map((part) => page.search(new RegExp(`<(Field|div) (data-ask-)?part="${part}"`)));
    expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(at[0]).toBeGreaterThan(0);
    for (const part of parts.slice(1)) expect(page, part).toContain(`{wanting === "${part}" ? <Needed /> : null}`);
    expect(page).toContain("{part && wanting === part ? <Needed /> : null}");
  });
});

describe("what does not count as given", () => {
  const whole: Draft = { ...nothing, name: "Maria", kind: "healing", consent: "blessing", rules: true, terms: true };

  it("a name of spaces", () => {
    expect(firstMissing({ ...whole, name: "  \n " })).toBe("name");
  });

  it("the blessing of the living for one who has reposed, and the family's word for one who lives", () => {
    expect(firstMissing(whole)).toBeNull();
    expect(firstMissing({ ...whole, whom: "departed" })).toBe("blessing");
    expect(firstMissing({ ...whole, consent: null, family: true })).toBe("blessing");
  });
});
