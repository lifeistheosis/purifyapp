import { describe, expect, it } from "vitest";
import de from "../messages/de.json";

// A language speaks to the reader in one voice. In German that is "du", as in its What's New notes
// (lib/whatsNew/__tests__/noteForm.test.ts) and its privacy page. 170 older lines said "Sie", so a reader was "du" on
// one page and "Sie" on the next (mended January 2, 2027).
//
// A capital "Sie" or "Ihr" inside a sentence is always the formal "you". At a sentence's start it may be "she" or
// "they", and no test can tell: those are read by eye.
const FORMAL = /(?<![\p{L}])(Sie|Ihnen|Ihr(?:e[mnrs]?)?)(?![\p{L}])/gu;
const insideASentence = (line: string) =>
  [...line.matchAll(FORMAL)].some((m) => {
    const before = line.slice(0, m.index).trimEnd();
    return before !== "" && !/[.!?:…“"]$/.test(before);
  });

/** A priest who has just been verified is greeted formally, as German speaks to a priest. */
const A_PRIEST = /^clergy\.welcome\./;

describe("one voice", () => {
  it("calls the reader du in German, on every page", () => {
    const formal = Object.entries(de as Record<string, string>).filter(([key, line]) => !A_PRIEST.test(key) && insideASentence(line));
    expect(formal).toEqual([]);
  });

  it("tells the formal you from she and they", () => {
    expect(insideASentence("Beginnen Sie dort, wo Sie stehen.")).toBe(true);
    expect(insideASentence("Zurück zu Ihrem Konto")).toBe(true);
    expect(insideASentence("Ihre Schüler und Nachfolger")).toBe(false);
    expect(insideASentence("Noch keine Bestellungen. Sie erscheinen hier.")).toBe(false);
    expect(insideASentence("Sieben kleine Schritte")).toBe(false);
  });
});
