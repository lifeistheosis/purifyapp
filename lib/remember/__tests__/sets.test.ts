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
import { councilGivesLine, heldIn, LEARN_SETS, nextLine, nextLineDue, setKnown, setLineItem, setOfKey, SETS_LIVE } from "@/lib/remember/sets";
import { widgetVerse } from "@/lib/widget/remember";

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

describe("released, marked for review", () => {
  // His word of 2026-11-30 ("yes"): on, marked for a priest's later reading, with a way to turn it off.
  it("is on unless a build turns it off with NEXT_PUBLIC_LEARN_SETS=0", () => {
    expect(SETS_LIVE).toBe(process.env.NEXT_PUBLIC_LEARN_SETS !== "0");
    const sheet = readFileSync(join(process.cwd(), "components/learn/ChooseSheet.tsx"), "utf8");
    expect(sheet).toContain('...(SETS_LIVE ? [{ id: "set" as const, label: t("learn.set") }] : [])');
    expect(readFileSync(join(process.cwd(), "components/learn/LearnSetDoor.tsx"), "utf8")).toContain("if (!SETS_LIVE || !set) return null;");
  });

  it("stays marked for a priest, with its packet written from the data", () => {
    const stored = data as unknown as { review: { status: string; packet: string } };
    expect(stored.review.status).toBe("awaiting-clergy-review");
    const packet = readFileSync(join(process.cwd(), stored.review.packet), "utf8");
    for (const set of LEARN_SETS) expect(packet).toContain(`## ${set.title}`);
    expect(packet.match(/^\d+\. /gm)).toHaveLength(all.length);
  });
});

// His "yes to all" of 2026-11-30: a new line on a day with room for it, and a finish when a set is known.
describe("a set's next line", () => {
  const creed = LEARN_SETS[0];
  const day = (iso: string) => new Date(`${iso}T09:00:00`).getTime();
  const one = setLineItem(creed.lines[0], day("2026-11-28"));
  const base = { items: { [one.key]: one }, chosen: { key: one.key } };

  it("comes on a day when nothing of the set is due and the newest line was answered", () => {
    const entries = { [one.key]: { box: 2, due: "2026-12-02" } };
    expect(nextLineDue({ ...base, entries }, "2026-11-30")?.key).toBe("q:screed02");
  });

  it("waits while a line is new or due again, since the card asks one thing a day", () => {
    expect(nextLineDue({ ...base, entries: {} }, "2026-11-30")).toBeNull();
    expect(nextLineDue({ ...base, entries: { [one.key]: { box: 1, due: "2026-11-30" } } }, "2026-11-30")).toBeNull();
  });

  it("waits once today's card is answered, and never comes twice in a day", () => {
    const entries = { [one.key]: { box: 2, due: "2026-12-02" } };
    expect(nextLineDue({ ...base, entries, answeredOn: "2026-11-30" }, "2026-11-30")).toBeNull();
    const today = setLineItem(creed.lines[0], day("2026-11-30"));
    expect(nextLineDue({ items: { [today.key]: today }, chosen: { key: today.key }, entries }, "2026-11-30")).toBeNull();
  });

  it("is only for a reader learning a line of a set, and stops at the set's end", () => {
    const entries = { [one.key]: { box: 2, due: "2026-12-02" } };
    expect(nextLineDue({ ...base, chosen: { key: "john/3/16" }, entries }, "2026-11-30")).toBeNull();
    const all = Object.fromEntries(creed.lines.map((l) => [l.key, setLineItem(l, day("2026-11-01"))]));
    const answered = Object.fromEntries(creed.lines.map((l) => [l.key, { box: 3, due: "2026-12-09" }]));
    expect(nextLineDue({ items: all, chosen: { key: "q:screed12" }, entries: answered }, "2026-11-30")).toBeNull();
  });
});

describe("a set known by heart", () => {
  it("is every line past the fifth box, and not before", () => {
    const creed = LEARN_SETS[0];
    const known = Object.fromEntries(creed.lines.map((l) => [l.key, { box: 6, due: "2026-12-30" }]));
    expect(setKnown(creed, known)).toBe(true);
    expect(setKnown(creed, { ...known, "q:screed12": { box: 5, due: "2026-12-16" } })).toBe(false);
    const missing = Object.fromEntries(Object.entries(known).filter(([k]) => k !== "q:screed07"));
    expect(setKnown(creed, missing)).toBe(false);
  });

  it("is shown in the card's own frame, in the house's motion, and still when motion is off", () => {
    const card = readFileSync(join(process.cwd(), "components/today/RememberCard.tsx"), "utf8");
    expect(card).toContain("if (inSet && knew && !wasKnown && setKnown(inSet.set, rememberStore().entries)) setFinished(inSet.set.id);");
    expect(card).toContain('<div data-set-finish="" role="status"');
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    expect(css).toContain(".set-finish-title {\n animation: page-open-rise 520ms var(--ease-house) backwards;");
    expect(css).toContain(':where([data-motion="reduce"]) .set-finish-line {\n animation: none;\n}');
  });
});

describe("the widget", () => {
  it("blanks the words a set names, as the card does", () => {
    const article = LEARN_SETS[0].lines[1];
    const written = widgetVerse(article.text, 1, article.blanks) ?? "";
    expect(written).toContain("the _____________,");
    expect(written).toContain("not ____;");
  });
});
