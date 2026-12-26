import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";

import manifest from "@/data/library/new.json";
import { LOCALES } from "@/lib/i18n/locales";

import { RELEASE_HIGHLIGHTS, headlineKey } from "../highlights";
import { CURRENT_VERSION, featureRelease } from "../version";

const ROOT = path.resolve(__dirname, "../../..");
const en = JSON.parse(readFileSync(path.join(ROOT, "lib/i18n/messages/en.json"), "utf8")) as Record<string, string>;

describe("release highlights", () => {
  it("belong to the current release, and a patch keeps its release's", () => {
    expect(RELEASE_HIGHLIGHTS.version).toBe(featureRelease(CURRENT_VERSION));
    expect(featureRelease("1.5")).toBe("1.5");
    expect(featureRelease("1.5.1")).toBe("1.5");
    expect(featureRelease("2.0.3")).toBe("2.0");
  });

  it("name every string by a key the catalog has", () => {
    const keys = [
      RELEASE_HIGHLIGHTS.eyebrow,
      RELEASE_HIGHLIGHTS.title,
      ...RELEASE_HIGHLIGHTS.items.flatMap((it) => [it.label, it.caption]),
    ];
    for (const k of keys) expect(en[k], k).toBeTruthy();
  });

  // 2.1's website goes up before its day, in silence: until then the page and the bell tell of 2.0, and its line had gone
  // from the word lists, so twenty languages would have read it in English (found 2026-12-26).
  it("keep the line of the release before, in every language, for the days until this one is told", () => {
    expect(headlineKey(RELEASE_HIGHLIGHTS.version)).toBe(RELEASE_HIGHLIGHTS.title);
    const before = headlineKey(manifest.since.version)!;
    expect(before).toBeTruthy();
    expect([headlineKey("1.9"), headlineKey("")]).toEqual([null, null]);
    const said = LOCALES.map(({ code }) => {
      const words = JSON.parse(readFileSync(path.join(ROOT, `lib/i18n/messages/${code}.json`), "utf8")) as Record<string, string>;
      expect(words[before], code).toBeTruthy();
      expect(words[before], `${code}: the new line stands where the old one goes`).not.toBe(words[RELEASE_HIGHLIGHTS.title]);
      return words[before];
    });
    expect(new Set(said).size, "each language's own").toBe(LOCALES.length);
    for (const f of ["components/nav/bell/BellRows.tsx", "app/(app)/whats-new/page.tsx"]) expect(readFileSync(path.join(ROOT, f), "utf8"), f).toContain("headlineKey(");
  });

  it("point at a picture that exists, at the size it is declared", async () => {
    for (const it of RELEASE_HIGHLIGHTS.items) {
      const file = path.join(ROOT, "public", it.image.src);
      expect(existsSync(file), it.image.src).toBe(true);
      const meta = await sharp(file).metadata();
      expect([meta.width, meta.height], it.image.src).toEqual([it.image.width, it.image.height]);
    }
  });
});
