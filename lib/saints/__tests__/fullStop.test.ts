// A saint's name is written one way in the app, "St. John Chrysostom", as on the saints' pages. It stood in two: one screen
// said "St. John Chrysostom" and the next "St John Chrysostom" (January 2, 2027: 29 English lines of the catalog without the
// full stop, 23 with it). Held here: every English line of the catalog, the English that stands beside its key in code, and a
// line a reader gathered before, which is shown with the full stop while what they kept stays as it was.

import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { sourceOf } from "@/components/florilegium/LineBand";
import { florilegiumAsText, itemSource } from "@/lib/florilegium/asText";
import { FIRST_LINE } from "@/lib/florilegium/example";
import type { Florilegium, FlorilegiumItem } from "@/lib/florilegium/florilegium";
import { HISTORY_ERAS } from "@/lib/history/events";
import { withFullStop } from "@/lib/saints/fullStop";

const WITHOUT = /\bSts?\s+\p{Lu}/u;
const read = (file: string) => readFileSync(file, "utf8");
/** Every line of text in a file's code, its comments left out. */
const said = (file: string) => read(file).replace(/\/\*[\s\S]*?\*\/|(?:^|\s)\/\/.*$/gm, "").match(/"(?:[^"\\\n]|\\.)*"/g) ?? [];

describe("a saint's name has its full stop", () => {
  it("in every English line of the catalog", () => {
    const en = JSON.parse(read("lib/i18n/messages/en.json")) as Record<string, string>;
    expect(Object.entries(en).filter(([, line]) => WITHOUT.test(line))).toEqual([]);
  });

  it("in the English that stands beside its key: the first Liturgy's page, the prostrations' lines and the ages of history", () => {
    for (const file of ["lib/start/firstLiturgy.ts", "lib/prayers/metanies.ts"]) {
      const lines = said(file);
      expect(lines.some((line) => line.includes("St. Basil the Great")), file).toBe(true);
      expect(lines.filter((line) => WITHOUT.test(line)), file).toEqual([]);
    }
    expect(HISTORY_ERAS.filter((era) => WITHOUT.test(JSON.stringify(era)))).toEqual([]);
  });

  it("on a chant's own page: what it is, whose it is and where its words come from", () => {
    const chants = readdirSync("data/chants").filter((f) => f.endsWith(".json"));
    expect(chants).toContain("agni-parthene.json");
    expect(chants.filter((f) => WITHOUT.test(read(`data/chants/${f}`)))).toEqual([]);
  });

  it("in a line a reader gathered before it was written so, and what they kept stays as it was", () => {
    expect(FIRST_LINE.author).toBe("St. John Chrysostom");
    const kept: FlorilegiumItem = { id: "1", addedAt: 1, kind: "father", text: "As St Paul says, pray.", author: "St John Chrysostom", work: "Homilies on St John" };
    const gathering: Florilegium = { id: "g", title: "On prayer", createdAt: 1, updatedAt: 1, items: [kept] };
    expect(sourceOf(kept)).toEqual({ name: "St. John Chrysostom", work: "Homilies on St John" });
    expect(itemSource(kept)).toBe("St. John Chrysostom, Homilies on St John");
    expect(florilegiumAsText(gathering)).toContain("As St Paul says, pray.\nSt. John Chrysostom, Homilies on St John");
    expect(kept.author).toBe("St John Chrysostom");
  });

  it("on Today, where the same line comes round", () => {
    expect(read("components/today/WordCard.tsx")).toContain("withFullStop(item.author)");
  });

  it("once, and in no other word", () => {
    expect(withFullStop("St. John Chrysostom")).toBe("St. John Chrysostom");
    expect(withFullStop("Sts Cyril and Methodius")).toBe("Sts. Cyril and Methodius");
    expect(withFullStop("Ss. Cosmas and Damian of East Syria")).toBe("Ss. Cosmas and Damian of East Syria");
    expect(withFullStop("St Élisabeth")).toBe("St. Élisabeth");
  });
});
