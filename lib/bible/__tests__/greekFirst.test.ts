import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import en from "@/lib/i18n/messages/en.json";
import { GREEK_FIRST } from "../otOriginal";

// The Greek first beside the Old Testament, the Hebrew a choice (2.1, his word of 2026-12-18 through the
// overseer). What a reader would notice if this broke: the Greek and the Hebrew both beside a verse again,
// the Hebrew chosen for a reader who never chose it, or "Why the Greek?" with no answer under it.

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("one original at a time beside the Old Testament", () => {
  it("is on, at his yes to the drawing (\"Okay\", 2026-12-18; docs/plans/v2.1/greek-first/README.md)", () => {
    expect(GREEK_FIRST).toBe(true);
  });

  it("keeps our answer to \"Why the Greek?\" away from readers until a priest has read it", () => {
    const why = JSON.parse(read("data/reading/why-the-greek.json"));
    expect(why.text).toBe(en["bible.ot.whyAnswer"]);
    const head = read("components/bible/OtOriginalHead.tsx");
    expect(head).toContain(`const WHY_REVIEWED = whyTheGreek.review.status === "reviewed";`);
    expect(head).toContain("{WHY_REVIEWED ? (");
  });

  it("reads the Greek for a reader who never chose, and keeps the Hebrew only when chosen", () => {
    const store = read("lib/bible/otOriginal.ts");
    expect(store).toContain(`return window.localStorage.getItem(KEY) === "hebrew" ? "hebrew" : "greek";`);
    expect(store).toContain(`return useSyncExternalStore(subscribe, read, () => "greek");`);
  });

  it("sets beside the verses the Greek or the Hebrew, never both, while it chooses", () => {
    const reader = read("components/bible/ChapterReader.tsx");
    expect(reader).toContain(`const choosing = GREEK_FIRST && testament === "OT" && greekWanted;`);
    expect(reader).toContain(`const greekBeside = !choosing || otChoice === "greek";`);
    expect(reader).toContain(`const hebrewShown = interlinearOn && hebrewHere && (!choosing || otChoice === "hebrew");`);
    expect(reader).toContain(`originalText={greekBeside ? g?.lines.text[v.n] : undefined}`);
    // Each original's own note is said only while it is the one chosen.
    expect(read("components/bible/GreekNumberingNote.tsx")).toContain(`(GREEK_FIRST && choice !== "greek")`);
    expect(read("components/bible/HebrewNote.tsx")).toContain(`(GREEK_FIRST && choice !== "hebrew")`);
  });

  it("names the Greek first, and answers why", () => {
    const head = read("components/bible/OtOriginalHead.tsx");
    expect(head.indexOf(`id: "greek"`)).toBeLessThan(head.indexOf(`id: "hebrew"`));
    expect(head).toContain(`{t("bible.ot.whyAnswer")}`);
    expect(en["bible.ot.greekHead"]).toBe("The Greek of the Septuagint, the Church's Old Testament.");
    expect(en["bible.ot.whyAnswer"]).toMatch(/Apostles/);
  });
});
