// What a page reads from the server is asked at the tap that opens it (../askAhead.ts, ../going.ts; 2.1, note 44). Before,
// Community asked once it had been drawn: on an older phone half a second after the tap, with the server's own time on
// top. What would go wrong if this broke: the page empty for that long again, or a question asked for a page nobody opens.

import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { askAhead, askAtTheTap } from "../askAhead";
import { going, goingDone } from "../going";

const HERE = { origin: "https://localhost", pathname: "/discover/", search: "" };
/** A link as the page has it, standing in a bar: only whether it is asked matters here. */
const link = (pathname: string, more: Partial<{ search: string; target: string; origin: string; download: boolean }> = {}) =>
  ({ origin: HERE.origin, search: "", target: "", ...more, pathname, hasAttribute: () => more.download === true, closest: () => null }) as unknown as HTMLAnchorElement;
const tap = (over: Partial<MouseEvent> = {}) => ({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false, ...over }) as MouseEvent;

afterEach(() => {
  goingDone();
  vi.unstubAllGlobals();
});

describe("the question a page leaves for its tap", () => {
  it("is asked as a link to it is tapped, with what its address names, and the export's slash or none is one page", () => {
    vi.stubGlobal("window", { location: HERE });
    const ask = vi.fn();
    askAtTheTap("/people", ask);
    going(link("/people/"), tap());
    going(link("/people", { search: "?post=1" }), tap());
    expect(ask.mock.calls).toEqual([[""], ["?post=1"]]);
  });

  it("is not asked for another page, nor by a tap that opens nothing here", () => {
    vi.stubGlobal("window", { location: HERE });
    const ask = vi.fn();
    askAtTheTap("/people", ask);
    going(link("/saints/"), tap());
    going(link("/people/more/"), tap());
    going(link("/people/"), tap({ metaKey: true }));
    going(link("/people/"), tap({ defaultPrevented: true }));
    going(link("/people/", { target: "_blank" }), tap());
    going(link("/people/", { origin: "https://elsewhere.example" }), tap());
    vi.stubGlobal("window", { location: { ...HERE, pathname: "/people/" } });
    going(link("/people/"), tap());
    expect(ask).not.toHaveBeenCalled();
    expect(() => askAhead({ pathname: "/nobody-asks-here/", search: "" })).not.toThrow();
  });
});

describe("Community's", () => {
  it("is left by its own code, which the apps run ahead of the tap, and not by the frame round every page", () => {
    const read = (file: string) => fs.readFileSync(path.join(__dirname, "../../..", file), "utf8");
    expect(read("lib/community/feedAsk.ts")).toContain('askAtTheTap("/community"');
    expect(read("lib/nav/readyAhead.ts")).toContain('"/community/"');
    for (const file of ["lib/nav/askAhead.ts", "lib/nav/going.ts", "components/nav/RouteTransition.tsx"]) expect(read(file), file).not.toMatch(/from "[^"]*community/);
  });
});
