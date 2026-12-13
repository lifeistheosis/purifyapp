import { beforeAll, describe, expect, it } from "vitest";

import { nameOf, namesForTests, pageNamer } from "../pageNames";

/**
 * Live's pages by their names (his word, 2026-12-13: "do the page names"), read from the site's own search list.
 * His screenshots showed "Saints / victorinus of pettau / on the creation of the world" and "Prayers / personal /
 * morning", the addresses in words.
 */
let list: Awaited<ReturnType<typeof namesForTests>>;
beforeAll(async () => {
  list = await namesForTests();
});

describe("a page by its name", () => {
  it("names the front page, a saint, a work with whose it is, a prayer and a chant", () => {
    expect(nameOf("/", list)).toBe("The front page");
    expect(nameOf("/saints/victorinus-of-pettau", list)).toBe("St. Victorinus of Pettau");
    expect(nameOf("/saints/victorinus-of-pettau/on-the-creation-of-the-world", list)).toBe(
      "On the Creation of the World · St. Victorinus of Pettau",
    );
    expect(nameOf("/prayers/morning", list)).toBe("Morning prayers");
    expect(nameOf("/chants/agni-parthene", list)).toBe("Agni Parthene");
  });

  it("says a Bible chapter as it is said", () => {
    expect(nameOf("/bible/john/3", list)).toBe("John 3");
    expect(nameOf("/bible/genesis/1", list)).toBe("Genesis 1");
    expect(nameOf("/bible/no-such-book/3", list)).toBeNull();
  });

  it("gives a fixed page its own name where a prayer rule shares its address, cut short at its colon", () => {
    expect(nameOf("/prayers/personal", list)).toBe("Your rule");
  });

  it("names a page under a named one by its parent and its own last part", () => {
    expect(nameOf("/prayers/personal/morning", list)).toBe("Your rule · Morning");
  });

  it("reads an address as the list keeps it: no query, fragment or closing slash", () => {
    expect(nameOf("/saints/victorinus-of-pettau/?from=search#life", list)).toBe("St. Victorinus of Pettau");
  });

  it("leaves a page with no name to the address", () => {
    expect(nameOf("/no-such-page/at-all", list)).toBeNull();
    expect(nameOf(null, list)).toBeNull();
    expect(nameOf("not-a-path", list)).toBeNull();
  });
});

describe("the namer the stats route asks", () => {
  it("reads the list once and names as the list does", async () => {
    const name = await pageNamer();
    expect(name("/bible/john/3")).toBe("John 3");
    expect(name("/prayers/personal/morning")).toBe("Your rule · Morning");
    const again = await pageNamer();
    expect(again("/")).toBe("The front page");
  });
});
