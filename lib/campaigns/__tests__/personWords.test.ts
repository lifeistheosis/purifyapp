import { describe, expect, it } from "vitest";

import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";
import { interpolate, resolvePluralKey } from "@/lib/i18n/plural";

import { personOf, type Standing } from "../boardList";
import { KIND_LABEL, LIVING_KINDS, publicCampaign, type CampaignKind } from "../model";
import { calledFor, needSaid, personFacts, prayedSaid, untilSaid } from "../personWords";

/**
 * How somebody who is asked for is said, on a row and on their page (2.1, N46). What would go wrong if this broke: a name
 * with a placeholder where the letters should be, a need with no name in the reader's language, or a number beside a person
 * that nobody counted.
 */

const en = getMessages("en") as Record<string, string>;
const t = (key: string, set?: Record<string, string | number>) => interpolate(en[key] ?? key, set);
const tn = (key: string, count: number, set?: Record<string, string | number>) => interpolate(resolvePluralKey(en, key, count, "en"), { count, ...set });

describe("who it is for", () => {
  it("is their name as it was written, and one of July's, which has a title alone, by its title", () => {
    expect(calledFor("Maria", "Prayers for my aunt", t)).toBe("For Maria");
    expect(calledFor(null, "Prayers for my aunt", t)).toBe("Prayers for my aunt");
    // A stranger's own letters are never read as a pattern, nor filled in a second time.
    for (const name of ["$&", "$1", "{name}", "{date}"]) expect(calledFor(name, "", t)).toBe(`For ${name}`);
  });
});

describe("what is asked", () => {
  const all = [...LIVING_KINDS, "departed"] as CampaignKind[];

  it("has its name in every language, and no two needs have one name", () => {
    for (const { code } of LOCALES) {
      const words = getMessages(code) as Record<string, string>;
      const names = all.map((kind) => words[KIND_LABEL[kind]]);
      for (const [i, name] of names.entries()) expect(name, `${code}: ${all[i]}`).toBeTruthy();
      expect(new Set(names).size, code).toBe(all.length);
    }
  });

  it("is said for the living, as Memory eternal for the reposed, and not at all where its asker put it under no head", () => {
    expect(needSaid("living", "healing", t)).toBe("An illness");
    for (const kind of all) expect(needSaid("departed", kind, t)).toBe("Memory eternal");
    expect(needSaid("living", "other", t)).toBe("");
    expect(needSaid("living", null, t)).toBe("");
  });
});

describe("a row's quiet line", () => {
  const person = (standing: Standing, over: object = {}) =>
    personOf(publicCampaign({ id: "c1", title: "For Maria", subject_name: "Maria", intention: "healing", for_whom: "living", status: "active", days: 30, ends_on: "2027-01-31", ...over }), standing);
  const line = (standing: Standing, over: object = {}) => personFacts(person(standing, over), t, "en").join(" · ");

  it("says how the name stands to the reader, and until when", () => {
    expect(line("waiting", { status: "held" })).toBe("Waiting for a moderator");
    expect(line("own")).toBe("You asked · Until January 31");
    expect(line("carried")).toBe("In my prayers · Until January 31");
    expect(line("asked")).toBe("An illness · Until January 31");
    expect(personFacts({ ...person("asked"), circle: "St Nicholas" }, t, "en")).toEqual(["St Nicholas", "An illness", "Until January 31"]);
  });

  it("says of the reader's own that is over how it closed", () => {
    expect(line("over")).toBe("You asked · Ended");
    expect(line("over", { status: "ended" })).toBe("You asked · Ended");
    expect(line("over", { status: "answered" })).toBe(`You asked · ${en["campaigns.closing.answered"]}`);
    expect(line("over", { status: "memory_eternal" })).toBe("You asked · Memory eternal");
  });

  it("has nothing where there is nothing to say: no empty fact, and no date that is none", () => {
    expect(line("asked", { intention: "other", ends_on: null })).toBe("");
    expect(untilSaid(null, t, "en")).toBe("");
    expect(untilSaid("soon", t, "en")).toBe("");
  });

  it("calls for the first prayer only where the server says that nobody has prayed, and says no number in any other case", () => {
    expect(personFacts({ ...person("asked"), prayed: 0 }, t, "en")).toEqual(["An illness", "Be the first to pray"]);
    for (const prayed of [null, 86]) expect(personFacts({ ...person("asked", { ends_on: null }), prayed }, t, "en")).toEqual(["An illness"]);
  });
});

it("says how many have prayed only once somebody has, and the last of them only beside the number", () => {
  expect(prayedSaid({ prayed: 86 }, tn, t)).toBe("86 people have prayed.");
  expect(prayedSaid({ prayed: 1, just_prayed: true }, tn, t)).toBe("1 person has prayed. Someone just prayed.");
  for (const prayed of [0, null, undefined]) expect(prayedSaid({ prayed, just_prayed: true }, tn, t)).toBe("");
});
