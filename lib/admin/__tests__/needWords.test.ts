import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { MOMENTS } from "@/lib/drop/kit";

import { inSentence, needInOneLine, needWords } from "../needWords";
import { ADMIN_VIEW_TABS } from "../pages";

/**
 * What needs him, in a person's words (his note N53: "content context (i.e it says DROP V1.9 BUT WE ARE ALREADY IN
 * V2.1)"): the thing by the name the app gives it, then what to do, then the page it is done on.
 */
describe("what needs him, in words", () => {
  it("names a release by its version and its step as the release's own page says it", () => {
    expect(needWords({ text: "2.1 drop: with the store submissions", when: "today", rule: "drop:2.1:m:submit" })).toEqual({ name: "Purify 2.1", line: "Store texts, then submit both builds", tab: "drop" });
    expect(needWords({ text: "2.1 drop: the day a store has it", when: "since Jan 1", rule: "drop:2.1:m:stores" }).line).toBe("The release email, the update prompt, the cards · since Jan 1");
    for (const m of MOMENTS) {
      const { name, line, tab } = needWords({ text: "x", when: "today", rule: `drop:3.0:m:${m}` });
      expect([name, tab], m).toEqual(["Purify 3.0", "drop"]);
      // The name has said the version, and no step is left without its words.
      expect(line.length, m).toBeGreaterThan(5);
      expect(line, m).not.toContain("3.0");
      expect(`${name} ${line}`, m).not.toMatch(/\bdrop\b/i);
    }
  });

  it("names the box once, with what is to be done, or how long it was not done", () => {
    expect(needWords({ text: "Open this month's EIKON Box drop", when: "since Jan 1", rule: "eikon-open:2027-01" })).toEqual({ name: "The EIKON Box", line: "Open this month's drop · since Jan 1", tab: "eikon-box" });
    expect(needWords({ text: "The EIKON Box drop: not opened for 2 months", when: null, rule: "eikon-open" })).toEqual({ name: "The EIKON Box", line: "Not opened for 2 months", tab: "eikon-box" });
  });

  it("keeps his own words as he wrote them, and says since when", () => {
    expect(needWords({ text: "Order the boxes for February", when: "today", rule: null })).toEqual({ name: "Order the boxes for February", line: "Today", tab: "calendar" });
    expect(needWords({ text: "Call the printer", when: "since Jan 1" })).toEqual({ name: "Call the printer", line: "Since Jan 1", tab: "calendar" });
    expect(needWords({ text: "Call the printer", when: null, rule: null }).line).toBe("");
    // A rule it does not know is said by its title, never lost.
    expect(needWords({ text: "Something new", when: "today", rule: "new-rule:2027" }).name).toBe("Something new");
    expect(needWords({ text: "x", when: "today", rule: "drop:2.1:m:nothing" }).name).toBe("x");
  });

  it("says one in a sentence and in one breath for his phone", () => {
    expect(inSentence("The EIKON Box")).toBe("the EIKON Box");
    expect(inSentence("A refund request")).toBe("a refund request");
    expect(inSentence("Theophany cards")).toBe("Theophany cards");
    expect(needInOneLine({ text: "2.1 drop: with the store submissions", when: "today", rule: "drop:2.1:m:submit" })).toBe("Purify 2.1 (store texts, then submit both builds)");
    expect(needInOneLine({ text: "Order the boxes", when: "today", rule: null })).toBe("Order the boxes");
  });

  it("leads to pages the panel has, each with its sign", () => {
    for (const tab of ["drop", "eikon-box", "calendar", "orders", "messages"]) {
      expect(ADMIN_VIEW_TABS, tab).toContain(tab);
      expect(fs.existsSync(path.join(process.cwd(), `public/email/row-${tab}.png`)), tab).toBe(true);
    }
  });
});
