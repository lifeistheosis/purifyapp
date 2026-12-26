// What a reader has seen, small enough to go with their account (2.1; his word, 2026-12-25: "I want it to be one time,
// one done"). The device's side is ./newMarks.test.ts and the account's ./seenSync.test.ts.

import { describe, expect, it } from "vitest";

import manifest from "@/data/library/new.json";
import { NOTHING_SEEN, has, joinSeen, nameOf, readSeen, sameSeen, storeSeen, tidySeen, withSeen, withTold } from "@/lib/library/seenRecord";

const THINGS = Object.values(manifest.sections).flat();

describe("a thing's name in the record", () => {
  it("is three letters, the same in every build, and no two of an update's things share one", () => {
    // Written out: a build that named them otherwise would show every reader everything again.
    expect(nameOf("/saints/apostle-mark")).toBe("6Ix");
    expect(nameOf("door saints ")).toBe(nameOf("door saints "));
    const names = [...THINGS, "door saints ", "door reading ", "door history ", "door councils ", "door theology ", "door theology /theology/", "door theology /topics/", "door theology /heresies/", "door theology /apologetics/", "door chants "].map(nameOf);
    for (const n of names) expect(n).toMatch(/^[\w-]{3}$/);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("the record", () => {
  const some = withSeen(NOTHING_SEEN, "2.1", ["aaa", "bbb"]);

  it("keeps what is seen by release, and the last version whose notes were opened", () => {
    expect(has(some, "2.1", "aaa")).toBe(true);
    expect(has(some, "2.1", "ccc")).toBe(false);
    expect(has(some, "2.2", "aaa"), "seen in 2.1 is not seen in 2.2").toBe(false);
    expect(withSeen(some, "2.1", ["aaa"]), "nothing new, nothing written").toBe(some);
    expect(withTold(withTold(some, "2.1"), "2.0").told, "never goes back").toBe("2.1");
  });

  it("joins two devices' by adding, never by replacing", () => {
    const other = withTold(withSeen(NOTHING_SEEN, "2.1", ["ccc"]), "2.1");
    for (const joined of [joinSeen(some, other), joinSeen(other, some)]) {
      for (const n of ["aaa", "bbb", "ccc"]) expect(has(joined, "2.1", n)).toBe(true);
      expect(joined.told).toBe("2.1");
    }
    const all = readSeen({ s: { "2.1": "*" } });
    expect(has(joinSeen(some, all), "2.1", "zzz")).toBe(true);
    expect(has(joinSeen(all, some), "2.1", "zzz")).toBe(true);
  });

  it("is a star once everything is seen, forgets what the stores have, and leaves a later version's alone", () => {
    const things = { "2.1": ["aaa", "bbb"] };
    expect(storeSeen(tidySeen(some, things, "2.0"))).toEqual({ s: { "2.1": "*" } });
    expect(storeSeen(tidySeen(withSeen(NOTHING_SEEN, "2.1", ["aaa"]), things, "2.0"))).toEqual({ s: { "2.1": "aaa" } });
    expect(storeSeen(tidySeen(some, things, "2.1")), "2.1 is in the stores").toBeNull();
    // A build that does not know 2.2 yet, reading an account the website's 2.2 has written to.
    expect(storeSeen(tidySeen(withSeen(some, "2.2", ["qqq"]), things, "2.0"))).toEqual({ s: { "2.1": "*", "2.2": "qqq" } });
  });

  it("is a few letters in every signed-in request: all of 2.1 one by one stays under 250, and is a star at the end", () => {
    const allButOne = withSeen(NOTHING_SEEN, manifest.release, THINGS.slice(1).map(nameOf));
    expect(JSON.stringify(storeSeen(allButOne)).length).toBeLessThan(250);
    const all = tidySeen(withSeen(allButOne, manifest.release, [nameOf(THINGS[0])]), { [manifest.release]: THINGS.map(nameOf) }, manifest.since.version);
    expect(storeSeen(withTold(all, manifest.release))).toEqual({ s: { [manifest.release]: "*" }, n: manifest.release });
  });

  it("reads back what it wrote, and takes nothing that is not of its shape", () => {
    const record = withTold(some, "2.1");
    expect(sameSeen(readSeen(JSON.parse(JSON.stringify(storeSeen(record)))), record)).toBe(true);
    for (const bad of [null, 7, "x", [], { s: 5 }, { s: { "2.1": "ab" } }, { s: { "2.1": "a b" } }, { s: { junk: "aaa" } }, { n: "soon" }, { s: { "2.1": 3 } }]) {
      expect(storeSeen(readSeen(bad)), JSON.stringify(bad)).toBeNull();
    }
    // A reader can write their own record: a long one is cut, not carried.
    expect(JSON.stringify(storeSeen(readSeen({ s: { "2.1": "abc".repeat(90_000) } }))).length).toBeLessThan(1400);
  });
});
