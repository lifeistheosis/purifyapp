// Sets to learn by heart (2.0; his word of 2026-11-29 and "sure plus"; docs/plans/v2.0/learn-sets.md).
// Every card is a text's own words: each line is held here to the file it was cut from, word for word,
// and to the shape a 1.9 phone keeps, so a reader whose phone is on 1.9 keeps the lines through sync.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import data from "@/data/remember/sets.json";
import { namedBlanks, stepWords } from "@/lib/remember/blanks";
import { cleanItem, ITEMS_MAX, kindOfKey, QUOTE_MAX } from "@/lib/remember/items";
import { hintWords } from "@/lib/remember/schedule";
import { councilGivesLine, heldIn, LEARN_SETS, nextLine, setLineItem, setOfKey, SETS_LIVE } from "@/lib/remember/sets";

type Stored = { sets: { id: string; lines: { key: string; text: string; from: string; blanks: string[] }[] }[] };
const stored = (data as Stored).sets;
const all = stored.flatMap((s) => s.lines);

describe("the sets' lines", () => {
  it("are each the words of the text they were cut from, word for word", () => {
    const files = new Map<string, string>();
    for (const l of all) {
      if (!files.has(l.from)) files.set(l.from, readFileSync(join(process.cwd(), l.from), "utf8"));
      // As the file writes the words: JSON escapes them the same way.
      expect(files.get(l.from), `${l.key} in ${l.from}`).toContain(JSON.stringify(l.text).slice(1, -1));
    }
  });

  it("are kept as quotes a 1.9 phone keeps whole, under keys that name their set", () => {
    const keys = new Set<string>();
    for (const set of LEARN_SETS) {
      for (const line of set.lines) {
        expect(keys.has(line.key), line.key).toBe(false);
        keys.add(line.key);
        expect(kindOfKey(line.key)).toBe("quote");
        const item = setLineItem(line, 1_764_000_000_000);
        // cleanItem is what a phone does to every item it reads or syncs: nothing may be lost.
        expect(cleanItem(line.key, item), line.key).toEqual(item);
        expect(line.text.length).toBeLessThanOrEqual(QUOTE_MAX);
        expect(setOfKey(line.key)?.set.id).toBe(set.id);
      }
    }
  });

  it("fit inside the lines a reader keeps, all four together", () => {
    expect(all.length).toBeLessThanOrEqual(ITEMS_MAX);
    expect(LEARN_SETS.map((s) => s.id)).toEqual(["creed", "councils", "energies", "theotokos"]);
    expect(LEARN_SETS[0].lines).toHaveLength(12);
    expect(LEARN_SETS[1].lines).toHaveLength(7);
  });

  it("blank every word their set names, where the set means it", () => {
    for (const l of all) {
      expect(namedBlanks(hintWords(l.text), l.blanks), `${l.key}: ${l.blanks.join(", ")}`).toHaveLength(l.blanks.length);
    }
  });
});

describe("named blanks", () => {
  it("take each named word after the one before, so a word said twice is blanked where it is meant", () => {
    const article = LEARN_SETS[0].lines[1];
    const words = stepWords(article.text, 1, article.blanks);
    const blanked = words.filter((w) => w.blank).map((w) => w.word);
    expect(blanked).toEqual(["Only-begotten", "ages", "made", "essence"]);
    // "made" is the one of "begotten, not made", not "by whom all things were made".
    const i = words.findIndex((w) => w.blank && w.word === "made");
    expect(words[i - 1].word).toBe("not");
  });

  it("leave a line with none named to the card's own rule", () => {
    const text = "It is plain, then, that there is a God. But what He is in His essence and nature is absolutely incomprehensible and unknowable.";
    expect(stepWords(text, 1, []).some((w) => w.blank)).toBe(true);
    expect(stepWords(text, 1, [])).toEqual(stepWords(text, 1));
  });
});

describe("a reader in a set", () => {
  it("takes up the next line not held, and a line put down is not offered again", () => {
    const creed = LEARN_SETS[0];
    expect(nextLine(creed, {})?.key).toBe("q:screed01");
    const one = setLineItem(creed.lines[0], 1);
    expect(nextLine(creed, { [one.key]: one })?.key).toBe("q:screed02");
    expect(nextLine(creed, { [one.key]: one, "q:screed02": { gone: 2 } })?.key).toBe("q:screed03");
    expect(heldIn(creed, { [one.key]: one, "q:screed02": { gone: 2 } })).toBe(1);
  });

  it("is offered the Seven Councils on the documents that give them a line, and not on others", () => {
    expect(councilGivesLine("chalcedon", "the-definition-of-faith")).toBe(true);
    expect(councilGivesLine("chalcedon", "the-thirty-canons")).toBe(false);
  });
});

describe("before his yes", () => {
  it("is dark: nothing shows unless NEXT_PUBLIC_LEARN_SETS is 1", () => {
    expect(SETS_LIVE).toBe(process.env.NEXT_PUBLIC_LEARN_SETS === "1");
    const sheet = readFileSync(join(process.cwd(), "components/learn/ChooseSheet.tsx"), "utf8");
    expect(sheet).toContain('...(SETS_LIVE ? [{ id: "set" as const, label: t("learn.set") }] : [])');
    expect(readFileSync(join(process.cwd(), "components/learn/LearnSetDoor.tsx"), "utf8")).toContain("if (!SETS_LIVE || !set) return null;");
  });
});
