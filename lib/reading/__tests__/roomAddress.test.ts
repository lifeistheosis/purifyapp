// The Library's list is one step over its front page (January 2027). On the phone, one Back from its search left the search
// standing under the front page's address, and the next Back, or Cancel, left the Library: the step had been written with
// the router's own state, which the router takes for its own and tells nobody of.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { isList, plain, rewrite, stepHere, stepInto } from "@/lib/reading/roomAddress";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

/** A window with a history of its own, and the router's mark on what it stands on (Next puts `__NA` on its entries). */
function room(search = "") {
  const entries: { state: unknown; url: string }[] = [{ state: { __NA: true, tree: "front" }, url: `/reading/${search}` }];
  let at = 0;
  const win = {
    get location() {
      const [pathname, question] = entries[at].url.split("?");
      return { pathname, search: question === undefined ? "" : `?${question}` };
    },
    history: {
      get state() {
        return entries[at].state;
      },
      pushState: (state: unknown, _: string, url: string) => {
        entries.splice(at + 1);
        entries.push({ state, url });
        at += 1;
      },
      replaceState: (state: unknown, _: string, url: string) => {
        entries[at] = { state, url };
      },
    },
  };
  const go = (by: number) => void (at += by);
  return { win: win as unknown as Window, entries, go };
}

describe("the Library's list, over its front page", () => {
  it("is asked for by a word, a theme, a writer, a time, an era or a tradition, and by nothing else", () => {
    for (const s of ["q=", "q=anger", "theme=prayer", "author=john-chrysostom", "era=desert", "length=under20", "tradition=latin"]) expect(isList(s), s).toBe(true);
    for (const s of ["", "tour=1", "from=discover"]) expect(isList(s), s).toBe(false);
  });

  it("opens as a step of its own, never with the router's state on it, and remembers where the front page stood", () => {
    const { win, entries } = room();
    expect(stepHere(win)).toBeNull();
    stepInto("length=under20", 951, win);
    expect(entries.map((e) => e.url)).toEqual(["/reading/", "/reading/?length=under20"]);
    expect(entries[1].state).not.toHaveProperty("__NA");
    expect(stepHere(win)).toEqual({ top: 951 });
  });

  it("asks for more in the same step, which stays the Library's own", () => {
    const { win, entries } = room();
    stepInto("q=", 0, win);
    rewrite("q=anger", win);
    expect(entries).toHaveLength(2);
    expect(win.location.search).toBe("?q=anger");
    expect(stepHere(win)).toEqual({ top: 0 });
  });

  it("closes with one Back, and forward it is as it was left", () => {
    const { win, go } = room();
    stepInto("q=", 320, win);
    rewrite("q=anger", win);
    go(-1);
    expect(isList(win.location.search)).toBe(false);
    expect(stepHere(win)).toBeNull();
    go(1);
    expect(plain(win.location.search)).toBe("q=anger");
    expect(stepHere(win)).toEqual({ top: 320 });
  });

  it("compares two addresses as the router writes them", () => {
    expect(plain("?length=under20")).toBe("length=under20");
    expect(plain("?q=holy%20fire")).toBe(plain("q=holy+fire"));
  });
});

describe("the room turns into its list itself", () => {
  const src = read("components/reading/ReadingRoom.tsx");

  it("in the page before anything is painted, and at the list's own top", () => {
    expect(src).toMatch(/stepInto\(search, stood\.current\);[\s\S]{0,90}flushSync\(\(\) => draw\(search, 0\)\);/);
    expect(src).toMatch(/if \(from\.current === null\) return;\s*window\.scrollTo\(\{ top: from\.current, left: 0, behavior: "instant" \}\);/);
  });

  it("writes no step of its own beside lib/reading/roomAddress.ts, and listens to none beside the router", () => {
    // A listener of its own ran before the router's on one visit and after it on another: after it, the field kept the
    // caret, and the next tap on it opened nothing (the walk of 2 January 2027).
    expect(src).not.toMatch(/pushState\(|popstate/);
  });

  it("closes at the router's word: the field lets go of the caret, the front page stands where it stood, a held picture goes on", () => {
    expect(src).toMatch(/input\.current\?\.blur\(\);\s*draw\(search, stood\.current\);/);
    expect(src).toMatch(/from\.current = null;[\s\S]{0,140}arrived\(\);/);
    expect(src).toContain("useEffect(() => (open ? answersReturn() : undefined), [open]);");
  });

  it("never writes the list's address over the front page's", () => {
    expect(src).toMatch(/if \(!isList\(window\.location\.search\)\) return;\s*shown\.current = asked\(query, filters\);/);
  });

  it("Cancel is one step back where the front page is behind the list, and never leaves the Library", () => {
    const close = src.slice(src.indexOf("const close = () => {"), src.indexOf("// The day's book"));
    expect(close).toMatch(/if \(stepHere\(\)\) \{\s*returnBy\(\(\) => window\.history\.back\(\)\);\s*return;\s*\}/);
    expect(close).toContain('window.history.replaceState(null, "", window.location.pathname);');
  });
});
