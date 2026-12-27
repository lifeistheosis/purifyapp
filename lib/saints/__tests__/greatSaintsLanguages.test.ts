// The entries of the ten great saints (docs/plans/saints/README.md) in the language of the phone: every one of the
// app's other twenty, whole, and loaded on the device one language at a time.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { IN_EVERY_LANGUAGE, LIFE_LOADERS } from "@/components/saints/lifeLoaders";
import { LOCALES } from "@/lib/i18n/locales";
import { SAINTS } from "@/lib/saints/saints";

const TEN = [
  "demetrius-of-thessalonica",
  "panteleimon-the-healer",
  "john-climacus",
  "macrina-the-younger",
  "joachim-and-anna",
  "olga-of-kiev",
  "vladimir-of-kiev",
  "andrew-of-crete",
  "charalampus-of-magnesia",
  "blaise-of-sebaste",
];

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const saint = (slug: string) => SAINTS.find((s) => s.slug === slug)!;
const others = LOCALES.map((l) => l.code).filter((code) => code !== "en");
type Words = Partial<Record<"byname" | "epithet" | "shortBio", string>>;
const wordsIn = (code: string) => JSON.parse(read(`data/pages/saints.${code}.json`)) as Record<string, Words>;

describe("the ten entries in the reader's language", () => {
  it("are in every language the app has, each with the words the English has, and none left in English", () => {
    expect(others).toHaveLength(20);
    for (const code of others) {
      const all = wordsIn(code);
      expect(Object.keys(all).sort(), code).toEqual([...IN_EVERY_LANGUAGE].sort());
      for (const slug of IN_EVERY_LANGUAGE) {
        const en = saint(slug);
        const keys = (["byname", "epithet", "shortBio"] as const).filter((k) => en[k]);
        expect(Object.keys(all[slug]), `${code} ${slug}`).toEqual(keys);
        for (const k of keys) {
          expect(all[slug][k]?.trim().length, `${code} ${slug} ${k}`).toBeGreaterThan(0);
          expect(all[slug][k], `${code} ${slug} ${k}`).not.toBe(en[k]);
          expect(all[slug][k], `${code} ${slug} ${k}`).not.toMatch(/[\u2013\u2014]/);
        }
        // The line under the name is the epithet's first part (components/saints/SaintInReadersLanguage.tsx).
        expect(all[slug].epithet!.split(" · "), `${code} ${slug}`).toHaveLength(en.epithet.split(" · ").length);
      }
    }
  });

  it("name every saint of the ten, and load him alone out of his language's file, on the device", async () => {
    expect([...IN_EVERY_LANGUAGE].sort()).toEqual(expect.arrayContaining([...TEN].sort()));
    const loaders = read("components/saints/lifeLoaders.ts");
    for (const code of others) expect(loaders, code).toContain(`${code}: () => import("@/data/pages/saints.${code}.json")`);
    for (const slug of IN_EVERY_LANGUAGE) {
      expect(Object.keys(LIFE_LOADERS[slug]).sort(), slug).toEqual([...others].sort());
      expect(await LIFE_LOADERS[slug].el!(), slug).toEqual(wordsIn("el")[slug]);
    }
  });
});
