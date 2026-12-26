import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { readPrayerEnglish } from "@/lib/prayers/english";
import { getHour } from "@/lib/prayers/hours";
import { MODERN_FILES, MODERN_LESSONS, applyModern, modernFileFor, type ModernLessons, type ModernOverlay } from "@/lib/prayers/modern";
import { RULES } from "@/lib/prayers/rules";
import type { Prayer, Rule } from "@/lib/prayers/types";

/**
 * The prayers in modern English (2.1, the owner's word of 2026-12-12: "add it
 * in the settings of the prayers", then "yes do the rest of the prayers";
 * docs/editorial/modern-english/). The overlays are made by
 * scripts/modern-english.mjs from exact changes to the traditional text and
 * marked awaiting clergy review (docs/editorial-standards.md, Clergy /
 * theological review, item 37).
 */

const ROOT = path.resolve(__dirname, "..", "..", "..");
const MODERN = path.join(ROOT, "data/prayers/modern");
const read = <T>(rel: string): T => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8")) as T;
const src = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const LESSONS = "learning/lessons.json";

function overlayFiles(dir = MODERN, rel = ""): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) return overlayFiles(path.join(dir, e.name), r);
    return e.name.endsWith(".json") ? [r] : [];
  });
}

/** The traditional rule as a reader sees it: an Hour with its borrowed prayers joined in. */
function traditional(file: string): Rule {
  if (file.startsWith("hours/")) return getHour(path.basename(file, ".json"))!;
  return read<Rule>(`data/prayers/${file}`);
}

const OVERLAYS = overlayFiles()
  .filter((f) => f !== LESSONS)
  .map((file) => {
    const overlay = read<ModernOverlay>(`data/prayers/modern/${file}`);
    const rule = traditional(file);
    return { file, overlay, rule, modern: applyModern(rule, overlay) };
  });
const LESSON_OVERLAY = read<ModernLessons>(`data/prayers/modern/${LESSONS}`);
const LESSON_TEXTS = read<{ id: string; prayer: string | null }[]>(`data/prayers/${LESSONS}`);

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
  "Christ",
  "Amen",
  "ages of ages",
  "catholic",
  "Mysteries",
  "Body",
  "Blood",
  "Theotokos, save us",
  "vouchsafe",
];
const count = (text: string, word: string) => text.split(word).length - 1;
/** The old forms scripts/modern-english.mjs refuses; the same list, held here too. */
const OLD =
  /\b(thee|thou|thy|thine|thyself|art|hast|hath|wast|wert|dost|doth|doest|didst|hadst|shalt|wilt|canst|mayest|mightest|shouldest|wouldest|ye|unto|spake|wroth|hearken|hearkened|nigh|yea|shew|shewed|wherefore|quicken|ofttimes|saith|(?:is|am|are|truly|not) meet|[a-z]+eth)\b/i;

/** Each English text of a prayer: its words and its English variants, beside the traditional one. */
function pairs(before: Prayer, after: Prayer): [string, string, string][] {
  const out: [string, string, string][] = [["text", before.text ?? "", after.text ?? ""]];
  (before.variants ?? []).forEach((v, i) => {
    if (!/German|Deutsch/.test(v.jurisdiction)) out.push([`variant ${v.jurisdiction}`, v.text, after.variants?.[i]?.text ?? ""]);
  });
  return out;
}

describe("the prayers in modern English", () => {
  it("are what their changes make of the traditional text, and the changes hold", () => {
    // Every change matches the app's own text, no old form is left, and the
    // overlays and the review are current (the script fails otherwise).
    expect(() => execFileSync(process.execPath, ["scripts/modern-english.mjs", "--check"], { cwd: ROOT, stdio: "pipe" })).not.toThrow();
  });

  it("has a loader for every overlay, and an overlay for every loader", async () => {
    expect(OVERLAYS.length).toBeGreaterThan(10);
    expect(Object.keys(MODERN_FILES).sort()).toEqual(OVERLAYS.map((o) => o.file).sort());
    for (const { file, overlay } of OVERLAYS) {
      expect(overlay.basis).toBe(`data/prayers/${file}`);
      expect(await MODERN_FILES[file]()).toEqual(overlay);
    }
    expect(await MODERN_LESSONS()).toEqual(LESSON_OVERLAY);
    expect(LESSON_OVERLAY.basis).toBe(`data/prayers/${LESSONS}`);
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
    const lessonIds = new Set(LESSON_TEXTS.map((l) => l.id));
    for (const id of Object.keys(LESSON_OVERLAY.lessons)) expect(lessonIds.has(id), id).toBe(true);
    expect(LESSON_OVERLAY.review.status).toBe("awaiting-clergy-review");
  });

  it("never puts its own words under a printing's name alone: a wording with a source of its own says first whose modern English it is", () => {
    const lead = read<{ sourceLead: string }>("docs/editorial/modern-english/changes.json").sourceLead;
    /** What stands under Sources, as the reader lists it: each wording's own line, else the prayer's, else the rule's. */
    const credits = (rule: Rule, p: Prayer) =>
      p.variants?.length
        ? p.variants.map((v) => ({ words: v.text, source: v.source }))
        : [{ words: [p.title, p.text, p.refrain, p.instruction].join("\n"), source: p.source ?? rule.source }];
    let wordings = 0;
    for (const { file, rule, modern } of OVERLAYS)
      rule.prayers.forEach((p, i) =>
        credits(rule, p).forEach((printed, n) => {
          const shown = credits(modern, modern.prayers[i])[n];
          const at = `${file} ${p.id} ${n}`;
          if (shown.words !== printed.words) expect(shown.source, at).toBe(`${lead} ${printed.source}`);
          // The German wording of the Creed is not changed, and keeps its printing's name alone.
          else if (p.variants) expect(shown.source, at).toBe(printed.source);
          if (p.variants && shown.words !== printed.words) wordings += 1;
        }),
      );
    // The Creed in English, and St. Ephrem's prayer in its two wordings.
    expect(wordings).toBe(3);
    const reader = src("components/prayers/PrayerRuleReader.tsx");
    expect(reader).toContain("(p.variants ?? []).map((v) => `${v.jurisdiction} · ${v.source}`)");
    expect(reader).toContain('(p.variants?.length ? [] : [p.source ?? rule.source ?? ""])');
  });

  it("never says of its own words that they are the printing's: the line over a prayer and About say modern English there", () => {
    /** Words of ours that call a text the printing's own, to the letter. */
    const PRINTED = /verbatim|word for word|\bher (?:own )?words\b|\bprinted it\b|\btranslation\b(?!, in modern English)/;
    let lines = 0;
    for (const { file, rule, modern } of OVERLAYS) {
      expect(modern.intro ?? "", `${file}: About`).not.toMatch(PRINTED);
      // Under Sources the traditional text is named as such; no line there speaks of the words on the page.
      expect(modern.source, `${file}: Sources`).not.toContain("given below");
      if (PRINTED.test(rule.intro ?? "")) lines += 1;
      rule.prayers.forEach((p, i) => {
        const after = modern.prayers[i];
        const at = `${file} ${p.id}: "${after.instruction}"`;
        if (pairs(p, after).some(([, printed, words]) => printed !== words)) expect(after.instruction ?? "", at).not.toMatch(PRINTED);
        else expect(after.instruction ?? "", at).not.toContain("modern English");
        if (PRINTED.test(p.instruction ?? "")) lines += 1;
      });
    }
    // Four About texts, the line over St. Ephrem's prayer, and those over fifteen psalms.
    expect(lines).toBeGreaterThanOrEqual(20);
  });

  it("keeps the Church's own words, prayer by prayer, and the Creed's procession from the Father alone", () => {
    for (const { file, rule, modern } of OVERLAYS) {
      rule.prayers.forEach((p, i) => {
        expect(modern.prayers[i].id).toBe(p.id);
        for (const [what, before, after] of pairs(p, modern.prayers[i]))
          for (const word of KEPT) expect(count(after, word), `${file} ${p.id} ${what}: ${word}`).toBe(count(before, word));
      });
    }
    for (const lesson of LESSON_TEXTS) {
      const after = LESSON_OVERLAY.lessons[lesson.id]?.prayer;
      if (!lesson.prayer || !after) continue;
      for (const word of KEPT) expect(count(after, word), `lesson ${lesson.id}: ${word}`).toBe(count(lesson.prayer, word));
    }
    const creeds = OVERLAYS.flatMap(({ modern }) => modern.prayers.filter((p) => /creed|symbol-of-faith/.test(p.id)));
    expect(creeds.length).toBeGreaterThan(1);
    for (const p of creeds) {
      const words = p.text ?? p.variants?.find((v) => v.jurisdiction === "English")?.text ?? "";
      expect(words).toContain("who proceeds from the Father;");
      expect(words).toContain("of one essence with the Father");
      expect(words).toContain("for us men and for our salvation");
    }
  });

  it("leaves no old form and no em dash, and keeps every cross mark on its line", () => {
    const check = (where: string, v: string) => {
      expect(OLD.test(v), `${where}: ${v.match(OLD)?.[0]}`).toBe(false);
      expect(v.includes("—"), where).toBe(false);
    };
    for (const { file, rule, modern } of OVERLAYS) {
      modern.prayers.forEach((p, i) => {
        for (const field of ["title", "instruction", "refrain"] as const) check(`${file} ${p.id} ${field}`, p[field] ?? "");
        for (const [what, , after] of pairs(rule.prayers[i], p)) check(`${file} ${p.id} ${what}`, after);
        // Each cross mark follows its line into modern English: as many, each opening a line.
        expect(p.cross?.length, `${file} ${p.id} cross`).toBe(rule.prayers[i].cross?.length);
        for (const mark of p.cross ?? []) expect(p.text?.split("\n").some((line) => line.startsWith(mark)), `${file} ${p.id}: ${mark}`).toBe(true);
      });
    }
    for (const [id, { prayer }] of Object.entries(LESSON_OVERLAY.lessons)) check(`lesson ${id}`, prayer);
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

  it("is read wherever these prayers are prayed, over English words alone", () => {
    // The rules: their pages (the generic one and Morning and Evening's own) and Your rule.
    const pages = src("components/prayers/RuleInReadersLanguage.tsx");
    expect(pages).toMatch(/useModernRule\(value, file, coming \? "" : lang\)/);
    expect(src("app/(app)/prayers/[planId]/page.tsx")).toMatch(/<RuleInReadersLanguage rule=\{loaded\.data\} file=\{meta\.file\}/);
    for (const name of ["morning", "evening"])
      expect(src(`app/(app)/prayers/${name}/page.tsx`)).toMatch(new RegExp(`<RuleInReadersLanguage [^>]*file="rules/${name}\\.json"`));
    for (const file of Object.keys(MODERN_FILES).filter((f) => f.startsWith("rules/")))
      expect(RULES.some((r) => r.file === file && !r.planned), file).toBe(true);
    const mine = src("components/prayers/mine/MyRuleReader.tsx");
    expect(mine).toMatch(/useModernOverlays\(mine\[part\]\.map\(\(item\) => \(item\.kind === "prayer" \? modernFileFor\(item\.rule\) : undefined\)\)\)/);
    expect(mine).toMatch(/const file = entry\.lang === "en" \? modernFileFor\(id\) : undefined;/);
    // The Hours and the Akathist, English alone.
    expect(src("app/(app)/prayers/hours/[id]/page.tsx")).toMatch(/<RuleInChosenEnglish file=\{`hours\/\$\{id\}\.json`\} rule=\{hour\}/);
    expect(src("app/(app)/prayers/akathists/[slug]/page.tsx")).toMatch(/<RuleInChosenEnglish file=\{`akathists\/\$\{slug\}\.json`\} rule=\{akathist\}/);
    expect(modernFileFor("first-hour")).toBe("hours/first-hour.json");
    expect(modernFileFor("compline")).toBe("hours/compline.json");
    expect(modernFileFor("morning")).toBe("rules/morning.json");
    // A campaign's prayer inside a rule, and Learn to pray's quoted prayer.
    const campaigns = src("components/campaigns/CampaignPrayerSteps.tsx");
    // Whatever language the rule around it is prayed in: the psalm is the book's English file in every one.
    expect(campaigns).toMatch(/useModernOverlays\(wanted\.map\(\(w\) => modernFileFor\(w\.key\.split\("\/"\)\[0\]\)\)\);/);
    expect(campaigns).toMatch(/psalm\.ref\.rule === "psalter" \? undefined : modernFileFor/);
    const lesson = src("components/prayers/LessonView.tsx");
    expect(lesson).toMatch(/useModernLessonPrayer\(lesson\.id, coming \? "" : lang\)/);
    expect(lesson).toMatch(/\{modernPrayer \?\? lesson\.prayer\}/);
  });
});
