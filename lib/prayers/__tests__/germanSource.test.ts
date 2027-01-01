import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Our German texts said that they stand in the tradition of two dioceses' translations. Nothing records that anybody
// there has read them (January 1, 2027). They are our own translation, and they say so.

const jsonUnder = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const at = path.join(dir, e.name);
    if (e.isDirectory()) return jsonUnder(at);
    return e.name.endsWith(".json") ? [at] : [];
  });

const TEXTS = [
  ...jsonUnder(path.join("data", "prayers")),
  ...jsonUnder(path.join("data", "councils")).filter((f) => f.split(path.sep).includes("de")),
  path.join("lib", "i18n", "messages", "en.json"),
  path.join("lib", "i18n", "messages", "de.json"),
];

describe("what our German texts say of where they come from", () => {
  it("leans on no diocese that has not read them", () => {
    expect(TEXTS.filter((f) => /Diözese Berlin|Metropolie von Wien/.test(fs.readFileSync(f, "utf8")))).toEqual([]);
  });

  it("says under the morning, the evening and the Creed that the translation is ours", () => {
    for (const f of ["morning.de.json", "evening.de.json", "creed.de.json", "creed.json"]) {
      expect(fs.readFileSync(path.join("data", "prayers", "rules", f), "utf8"), f).toContain("Deutsche Übersetzung in eigener Verantwortung.");
    }
  });
});
