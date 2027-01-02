import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { withCapital } from "../capital";
import { dateLocale } from "../deviceDates";
import { LOCALES } from "../locales";

describe("a word at the head of a line", () => {
  it("takes its capital by the language's own rule", () => {
    expect(withCapital("gestern", "de")).toBe("Gestern");
    expect(withCapital("октябрь", "ru")).toBe("Октябрь");
    expect(withCapital("istanbul", "tr")).toBe("İstanbul");
    expect(withCapital("أمس", "ar")).toBe("أمس");
    expect(withCapital("", "en")).toBe("");
  });

  it("is left as it is in Georgian, which has no capitals and whose fonts may draw a box for one", () => {
    expect("ოქტომბერი".toLocaleUpperCase("ka").codePointAt(0)).toBeGreaterThanOrEqual(0x1c90);
    expect(withCapital("ოქტომბერი", "ka")).toBe("ოქტომბერი");
    expect(withCapital("გუშინ", dateLocale("ka"))).toBe("გუშინ");
  });

  it("is never one of those letters for a month or a day, in any language of the app", () => {
    for (const { code } of LOCALES)
      for (let month = 0; month < 12; month++) {
        const day = new Date(2026, month, 15, 12);
        const said = new Intl.DateTimeFormat(dateLocale(code), { weekday: "long", month: "long" }).format(day);
        expect(withCapital(said, dateLocale(code)), code).not.toMatch(/[\u1c90-\u1cbf]/);
      }
  });

  it("is raised here and nowhere else, where the language is the reader's", () => {
    const files = ["lib", "components", "app"].flatMap((root) =>
      readdirSync(root, { recursive: true, encoding: "utf8" })
        .filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__"))
        .map((f) => join(root, f)),
    );
    const own = files.filter((f) => f !== join("lib", "i18n", "capital.ts") && /\.toLocaleUpperCase\([^)]+\)\s*\+/.test(readFileSync(f, "utf8")));
    expect(own).toEqual([]);
  });
});
