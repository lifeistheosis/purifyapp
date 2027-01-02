import { describe, expect, it } from "vitest";

import { PAGE_WORDS, pageWords, sentencesOf } from "@/lib/reading/pageWords";

describe("the sentences of a text", () => {
  it("end at a stop with whatever closes after it, and never at a short form", () => {
    expect(sentencesOf("He came. “Art Thou He?” he asked. St. John said, Cf. Rom. 8. 3. And it was so.").map((s) => s.words)).toEqual([
      "He came.",
      "“Art Thou He?” he asked.",
      "St. John said, Cf. Rom. 8. 3. And it was so.",
    ]);
    expect(sentencesOf("Oh! what a marvel! what love of God to man! He who sitteth on high is held.").map((s) => s.words)).toEqual([
      "Oh! what a marvel! what love of God to man!",
      "He who sitteth on high is held.",
    ]);
  });
  it("say where each begins", () => {
    const text = "One is here. Two is there.";
    for (const s of sentencesOf(text)) expect(text.slice(s.at, s.at + s.words.length)).toBe(s.words);
  });
});

describe("a page's words", () => {
  const a = "The soul that loves God has its rest in God and in Him alone.";
  const b = "In all the paths men walk in this world they find no peace until they draw near to hope in God.";
  const c = "Be at peace with thine own soul, and heaven and earth will be at peace with thee.";
  const text = `${a} ${b} ${c}`;

  it("begin with the sentence the place is in, and take the next while there is room", () => {
    expect(pageWords(text, 0)).toBe(`${a} ${b}`);
    expect(pageWords(text, a.length + 20)).toBe(`${b} ${c}`);
    expect(pageWords(text, text.length - 3)).toBe(c);
  });
  it("end at a clause where one sentence is longer than the page, never in dots", () => {
    const long = `${"For the priestly office is indeed discharged on earth, but it ranks amongst heavenly ordinances; ".repeat(4)}and so it is.`;
    const page = pageWords(long, 0);
    expect(page.length).toBeLessThanOrEqual(PAGE_WORDS);
    expect(page).toMatch(/[,;:]$/);
    expect(page).not.toMatch(/…|\.\.\./);
    // Further in, it begins at the clause the place is in.
    expect(pageWords(long, 120)).toMatch(/^(For|but)/);
  });
  it("are never cut inside a word, whatever the text", () => {
    const run = "word ".repeat(200).trim();
    expect(pageWords(run, 0)).toMatch(/word$/);
    expect(pageWords("", 0)).toBe("");
  });
});
