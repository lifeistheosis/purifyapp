import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { readPrayerEnglish } from "@/lib/prayers/english";
import { MODERN_FILES, applyModern, type ModernOverlay } from "@/lib/prayers/modern";
import type { Rule } from "@/lib/prayers/types";

/**
 * The prayers in modern English (2.1, the owner's word of 2026-12-12: "add it
 * in the settings of the prayers"; docs/editorial/modern-english/). The
 * overlays are made by scripts/modern-english.mjs from exact changes to the
 * traditional text and marked awaiting clergy review
 * (docs/editorial-standards.md, Clergy / theological review, item 37).
 */

const ROOT = path.resolve(__dirname, "..", "..", "..");
const MODERN = path.join(ROOT, "data/prayers/modern");
const read = <T>(rel: string): T => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8")) as T;
const src = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

function overlayFiles(dir = MODERN, rel = ""): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) return overlayFiles(path.join(dir, e.name), r);
    return e.name.endsWith(".json") ? [r] : [];
  });
}

const OVERLAYS = overlayFiles().map((file) => {
  const overlay = read<ModernOverlay>(`data/prayers/modern/${file}`);
  const rule = read<Rule>(overlay.basis);
  return { file, overlay, rule, modern: applyModern(rule, overlay) };
});

/** The Church's own words: never lost or added in modern English, counted prayer by prayer. */
const KEPT = [
  "Theotokos",
  "Only-begotten",
  "begotten",
  "essence",
  "incarnate",
  "Master",
  "Comforter",
  "Trinity",
  "Cherubim",
  "Seraphim",
  "Holy Spirit",
  "Father",
  "Son",
  "Amen",
  "ages of ages",
  "catholic",
  "Theotokos, save us",
];
const count = (text: string, word: string) => text.split(word).length - 1;
const OLD = /\b(thee|thou|thy|thine|art|hast|hath|wast|wert|dost|doth|unto|spake|wroth|meet|[a-z]+eth)\b/i;

describe("the prayers in modern English", () => {
  it("are what their changes make of the traditional text, and the changes hold", () => {
    // Every change matches the app's own text, no old form is left, and the
    // overlays and the review are current (the script fails otherwise).
    expect(() => execFileSync(process.execPath, ["scripts/modern-english.mjs", "--check"], { cwd: ROOT, stdio: "pipe" })).not.toThrow();
  });

  it("has a loader for every overlay, and an overlay for every loader", async () => {
    expect(OVERLAYS.length).toBeGreaterThan(0);
    expect(Object.keys(MODERN_FILES).sort()).toEqual(OVERLAYS.map((o) => o.file).sort());
    for (const { file, overlay } of OVERLAYS) {
      expect(overlay.basis).toBe(`data/prayers/${file}`);
      expect(await MODERN_FILES[file]()).toEqual(overlay);
    }
  });

  it("is laid over prayers its rule has, credits itself and the traditional text, and is marked for review", () => {
    for (const { file, overlay, rule } of OVERLAYS) {
      const ids = new Set(rule.prayers.map((p) => p.id));
      for (const id of Object.keys(overlay.prayers)) expect(ids.has(id), `${file} ${id}`).toBe(true);
      expect(overlay.source.startsWith("Modern English by Purify"), file).toBe(true);
      expect(overlay.source.endsWith(rule.source), file).toBe(true);
      expect(overlay.review.status).toBe("awaiting-clergy-review");
      expect(fs.existsSync(path.join(ROOT, overlay.review.basis))).toBe(true);
    }
  });

  it("keeps the Church's own words, prayer by prayer, and the Creed's procession from the Father alone", () => {
    for (const { file, rule, modern } of OVERLAYS) {
      rule.prayers.forEach((p, i) => {
        const before = p.text ?? "";
        const after = modern.prayers[i].text ?? "";
        expect(modern.prayers[i].id).toBe(p.id);
        for (const word of KEPT) expect(count(after, word), `${file} ${p.id}: ${word}`).toBe(count(before, word));
      });
      const creed = modern.prayers.find((p) => p.id === "creed")?.text;
      if (creed) {
        expect(creed).toContain("who proceeds from the Father;");
        expect(creed).toContain("of one essence with the Father");
        expect(creed).toContain("for us men and for our salvation");
      }
    }
  });

  it("leaves no old form and no em dash, and keeps every cross mark on its line", () => {
    for (const { file, rule, modern } of OVERLAYS) {
      modern.prayers.forEach((p, i) => {
        for (const field of ["title", "instruction", "text"] as const) {
          const v = p[field] ?? "";
          expect(OLD.test(v), `${file} ${p.id} ${field}: ${v.match(OLD)?.[0]}`).toBe(false);
          expect(v.includes("—"), `${file} ${p.id} ${field}`).toBe(false);
        }
        expect(p.cross).toEqual(rule.prayers[i].cross);
        for (const mark of p.cross ?? []) expect(p.text?.split("\n").some((line) => line.startsWith(mark)), `${file} ${p.id}: ${mark}`).toBe(true);
      });
    }
  });

  it("changes only the fields its overlay names", () => {
    const rule = {
      id: "r",
      title: "R",
      intro: "",
      estimatedMinutes: 1,
      source: "Old book.",
      prayers: [
        { id: "a", title: "Glory to Thee", text: "Glory to Thee.", cross: ["Glory"] },
        { id: "b", title: "Amen", text: "Amen." },
      ],
    } satisfies Rule;
    const overlay: ModernOverlay = {
      basis: "x",
      source: "Modern English by Purify. Old book.",
      review: { status: "awaiting-clergy-review", drafted: "2026-12-12", basis: "x" },
      prayers: { a: { title: "Glory to You", text: "Glory to You." } },
    };
    const out = applyModern(rule, overlay);
    expect(out.source).toBe("Modern English by Purify. Old book.");
    expect(out.prayers[0]).toEqual({ id: "a", title: "Glory to You", text: "Glory to You.", cross: ["Glory"] });
    expect(out.prayers[1]).toBe(rule.prayers[1]);
    expect(rule.prayers[0].text).toBe("Glory to Thee.");
  });
});

describe("the choice, in Settings' Prayers", () => {
  it("is the traditional text until a reader picks Modern", () => {
    expect(readPrayerEnglish()).toBe("traditional");
    expect(src("lib/prayers/usePrayerEnglish.ts")).toMatch(/useSyncExternalStore<PrayerEnglish>\(subscribe, readPrayerEnglish, \(\) => "traditional"\)/);
  });

  it("is drawn in Settings as a track of two, under the tab bar's praying hands, in words the catalog has", () => {
    const settings = src("components/settings/SettingsClient.tsx");
    const at = settings.indexOf('<Section id="prayers"');
    expect(at).toBeGreaterThan(settings.indexOf('<Section id="reading"'));
    expect(at).toBeLessThan(settings.indexOf('<Section id="calendar"'));
    const section = settings.slice(at, settings.indexOf("</Section>", at));
    expect(section).toMatch(/<PrayingHands size=\{18\} \/>/);
    expect(section).toMatch(/value: "traditional"[\s\S]*value: "modern"/);
    expect(section).toMatch(/onChange=\{pickPrayerEnglish\}/);
    const en = read<Record<string, string>>("lib/i18n/messages/en.json");
    for (const key of ["nav.prayers", "settings.prayerEnglish", "settings.prayerEnglishHint", "settings.prayerEnglishTraditional", "settings.prayerEnglishModern"]) {
      expect(en[key], key).toBeTruthy();
      expect(section.includes(`t("${key}")`), key).toBe(true);
    }
  });

  it("is read where these rules are prayed: their pages and Your rule, over English words alone", () => {
    const pages = src("components/prayers/RuleInReadersLanguage.tsx");
    expect(pages).toMatch(/useModernRule\(value, file, coming \? "" : lang\)/);
    expect(pages).toMatch(/rule=\{shown\.rule\}/);
    const mine = src("components/prayers/mine/MyRuleReader.tsx");
    expect(mine).toMatch(/const overlays = useModernOverlays\(\);/);
    expect(mine).toMatch(/entry\.lang === "en" \? overlays\[getRuleMeta\(id\)\?\.file \?\? ""\] : undefined/);
    // Both rules with an overlay are prayed on pages that read the choice.
    for (const file of Object.keys(MODERN_FILES)) {
      const page = src(`app/(app)/prayers/${path.basename(file, ".json")}/page.tsx`);
      expect(page).toMatch(new RegExp(`<RuleInReadersLanguage [^>]*file="${file}"`));
    }
  });
});
