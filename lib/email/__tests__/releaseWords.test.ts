import { describe, expect, it } from "vitest";

import { RELEASE_EMAIL } from "@/lib/whatsNew/releaseEmail";

import { ReleaseWordsSchema, withWords, wordsOf, wordsViolations } from "../releaseWords";

/**
 * The release email's words, changeable from the Email page (his word, 2026-12-08:
 * "make it changeable, I guess, if needed"). The shape stays the code's; the words are his.
 */
describe("the release email's words", () => {
  it("opens on the code's own words", () => {
    const base = wordsOf(RELEASE_EMAIL);
    expect(base.version).toBe(RELEASE_EMAIL.version);
    expect(base.intro).toBe(RELEASE_EMAIL.intro);
    expect(base.points).toHaveLength(RELEASE_EMAIL.points.length);
    expect(ReleaseWordsSchema.safeParse(base).success).toBe(true);
  });

  it("lays his words over the letter, point by point, and keeps its pictures and order", () => {
    const words = wordsOf(RELEASE_EMAIL);
    words.intro = "A new opening line.";
    words.points[0] = { name: "A new name", text: "New words for the first point." };
    const out = withWords(RELEASE_EMAIL, words);
    expect(out.intro).toBe("A new opening line.");
    expect(out.points[0]).toMatchObject({ name: "A new name", text: "New words for the first point.", picture: RELEASE_EMAIL.points[0].picture });
    expect(out.points.slice(1)).toEqual(RELEASE_EMAIL.points.slice(1));
    expect(out.picture).toEqual(RELEASE_EMAIL.picture);
  });

  it("never lays one release's words over another's letter", () => {
    const words = { ...wordsOf(RELEASE_EMAIL), version: "9.9", intro: "Not this release." };
    expect(withWords(RELEASE_EMAIL, words)).toBe(RELEASE_EMAIL);
    expect(withWords(RELEASE_EMAIL, null)).toBe(RELEASE_EMAIL);
  });

  it("refuses an empty line or one past its length", () => {
    const words = wordsOf(RELEASE_EMAIL);
    expect(ReleaseWordsSchema.safeParse({ ...words, intro: "  " }).success).toBe(false);
    expect(ReleaseWordsSchema.safeParse({ ...words, closing: "x".repeat(301) }).success).toBe(false);
  });

  it("passes the code's own words, and refuses his words where the send would (an em dash, a raised voice)", () => {
    expect(wordsViolations(wordsOf(RELEASE_EMAIL))).toEqual([]);
    const dashed = { ...wordsOf(RELEASE_EMAIL), intro: "Here is what is new \u2014 all of it." };
    expect(wordsViolations(dashed).map((v) => v.clause)).toContain("no em dashes");
    const loud = wordsOf(RELEASE_EMAIL);
    loud.points[2] = { ...loud.points[2], text: "One bell for everything!" };
    expect(wordsViolations(loud).map((v) => v.clause)).toContain("no exclamation marks");
  });
});
