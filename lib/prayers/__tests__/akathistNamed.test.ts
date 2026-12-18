// The Akathist's page is named for what it holds (Suggestions round 9, item 1; his yes of 2026-12-18, "yes to all the
// prayers ideas"). It held the opening Kontakion alone, under "Akathist to the Most Holy Theotokos", with "About 1 min
// · 1 prayer": a reader who opened it to pray the Akathist found one verse, a promise that was not true (the pre-build
// gate, check 4). Until the whole hymn is in (13 kontakia and 12 ikoi, from a public-domain English named first), its
// name in every language says it is the Kontakion, and so does the Theotokos's door to it.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import akathist from "@/data/prayers/akathists/theotokos.json";

const MESSAGES = path.join(process.cwd(), "lib/i18n/messages");
const languages = fs.readdirSync(MESSAGES).filter((f) => f.endsWith(".json"));
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(MESSAGES, f), "utf8")) as Record<string, string>;

/** The whole Akathist: thirteen kontakia and twelve ikoi. */
const WHOLE = 25;

describe("the Akathist, named for what it holds", () => {
  const whole = akathist.prayers.length >= WHOLE;

  it("holds the opening Kontakion alone today", () => {
    expect(akathist.prayers.map((p) => p.id)).toEqual(["kontakion-1"]);
  });

  it.runIf(!whole)("is called its Kontakion in every language, on its page, its tile and the Theotokos's door", () => {
    expect(languages.length).toBe(21);
    const en = read("en.json");
    expect(en["prayers.akathist.theotokos.title"]).toBe("The Kontakion of the Akathist");
    expect(en["saints.prayAkathist"]).toBe("Pray the Akathist's Kontakion");
    for (const f of languages) {
      const m = read(f);
      for (const key of ["prayers.akathist.theotokos.title", "saints.prayAkathist"]) {
        // Each language's own word for the Kontakion is in the name, as its "Kontakion {n}" heading has it.
        // (Arabic's heading carries the article, "القنداق"; a name in the construct state drops it.)
        const word = m["prayers.akathist.kontakion"].replace(/\s*\{n\}\s*/, "").trim().replace(/^ال/, "");
        const stem = word.slice(0, Math.max(4, word.length - 2)).toLowerCase();
        expect(m[key]?.toLowerCase(), `${f} ${key}`).toContain(stem);
      }
    }
    expect(akathist.title).toBe("The Kontakion of the Akathist to the Most Holy Theotokos");
  });
});
