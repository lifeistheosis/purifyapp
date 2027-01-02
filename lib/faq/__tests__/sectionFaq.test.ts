// The section FAQs (2.0): his word of 2026-11-30, his yes to the plan and to
// the drawings (docs/plans/v2.0/section-faq.md). Each section's questions,
// their words, where the "i" stands, and two answers held to the data they
// describe, so they stay true (the pre-build gate, rule 4).
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { BACK_BAR_SECTIONS, SECTIONS, SECTION_FAQ, sectionOfPath, sectionTitleKey } from "@/lib/faq/sectionFaq";

const root = process.cwd();
const code = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
const en = JSON.parse(code("lib/i18n/messages/en.json")) as Record<string, string>;

describe("each section's questions", () => {
  it("covers the eleven sections of the plan, in its order, and not Discover", () => {
    expect(SECTIONS).toEqual(["prayers", "saints", "calendar", "bible", "councils", "theology", "history", "chants", "catechism", "community", "shop"]);
    expect(SECTIONS as readonly string[]).not.toContain("discover");
  });

  it("asks two to five questions a section, every word in English, none blank and no em dash", () => {
    for (const s of SECTIONS) {
      const qs = SECTION_FAQ[s];
      expect(qs.length, s).toBeGreaterThanOrEqual(2);
      expect(qs.length, s).toBeLessThanOrEqual(5);
      for (const key of [sectionTitleKey(s), "sectionFaq.all", ...qs.flatMap((q) => [q.q, ...q.a])]) {
        expect(en[key], `${s}: ${key}`).toBeTruthy();
        expect(en[key], key).not.toMatch(/[—–]/);
      }
      // Each thing once: no question twice in one pop-up.
      expect(new Set(qs.map((q) => q.q)).size, s).toBe(qs.length);
    }
  });

  it("answers with /faq's own words where it has them", () => {
    const calendar = SECTION_FAQ.calendar.map((q) => q.q);
    expect(calendar).toEqual(["faq.calendar.q", "faq.fasting.q", "faq.jurisdiction.q"]);
    expect(SECTION_FAQ.calendar[1].a).toEqual(["ui.trustYourPriestTheFasting"]);
    expect(SECTION_FAQ.bible[0]).toEqual({ q: "faq.bible.q", a: ["ui.theOldTestamentIsBrenton", "ui.theNewTestamentIsThe"] });
    expect(SECTION_FAQ.community[0].a).toEqual(["community.askNote"]);
  });

  it("gives the owners' line in his approved words, split at its question", () => {
    const owners = SECTION_FAQ.saints.find((q) => q.q === "sectionFaq.saints.owners.q")!;
    expect(`${en[owners.q]} ${en[owners.a[0]]}`).toBe(
      "Do you hold the rights to an Orthodox work and want readers to have it? Write to us. We read every offer, and we publish only with written permission.",
    );
  });

  it("says Purify's own words wait for a priest's review, never that they have had one", () => {
    for (const key of ["sectionFaq.councils.notes.a", "sectionFaq.theology.source.a", "sectionFaq.chants.about.a"]) {
      expect(en[key], key).toMatch(/waits? for a priest's review/);
    }
    const all = Object.entries(en).filter(([k]) => k.startsWith("sectionFaq."));
    for (const [k, v] of all) expect(v, k).not.toMatch(/reviewed by (a priest|clergy)|approved by/i);
  });
});

describe("two answers, held to what they describe", () => {
  it("the Bible read aloud: every chapter of the New Testament, and none of the Old", () => {
    expect(en["sectionFaq.bible.listen.a"]).toContain("all 260 of its chapters");
    const read = JSON.parse(code("public/audio/read/index.json")) as string[];
    const books = new Set(read.map((c) => c.split("/")[0]));
    expect(read.length).toBe(260);
    for (const ot of ["genesis", "exodus", "psalms", "isaiah", "malachi"]) expect(books.has(ot), ot).toBe(false);
    for (const nt of ["matthew", "john", "acts", "romans", "revelation"]) expect(books.has(nt), nt).toBe(true);
  });

  it("the councils' words: chiefly Percival's Seven Ecumenical Councils of 1900, and every document names its edition", () => {
    expect(en["sectionFaq.councils.source.a"]).toContain("chiefly Henry Percival's The Seven Ecumenical Councils (1900), and each names its edition");
    const dir = path.join(root, "data/councils");
    const sources = fs
      .readdirSync(dir)
      .flatMap((c) => (fs.statSync(path.join(dir, c)).isDirectory() ? fs.readdirSync(path.join(dir, c)).filter((f) => f.endsWith(".json")).map((f) => path.join(dir, c, f)) : []))
      .map((f) => (JSON.parse(fs.readFileSync(f, "utf8")) as { source?: string }).source ?? "");
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) expect(s.length).toBeGreaterThan(0);
    // "Chiefly": most of them, by far (33 of 38 on 2026-11-30).
    expect(sources.filter((s) => s.includes("The Seven Ecumenical Councils")).length / sources.length).toBeGreaterThan(0.75);
  });
});

describe("where the \"i\" stands", () => {
  it("knows a section's own page, and no other", () => {
    expect(sectionOfPath("/saints")).toBe("saints");
    expect(sectionOfPath("/saints/")).toBe("saints");
    expect(sectionOfPath("/saints/mary-of-egypt")).toBeNull();
    expect(sectionOfPath("/discover")).toBeNull();
    expect(sectionOfPath("/")).toBeNull();
    for (const s of BACK_BAR_SECTIONS) expect(SECTIONS).toContain(s);
  });

  it("stands beside the title on Prayers and the Bible, at the end of the back bar, and after search on the shared bar", () => {
    expect(code("components/mobile/PrayersMobile.tsx")).toContain('<MobileHeader titleKey="nav.prayers" info="prayers" quietPlus />');
    expect(code("app/(app)/bible/page.tsx")).toContain('<MobileHeader titleKey="nav.bible" info="bible" quietPlus />');
    expect(code("components/mobile/MobileHeader.tsx")).toContain('<SectionInfo section={info} className="-ms-1.5 text-paper/80" />');
    expect(code("components/nav/NativeBackBar.tsx")).toContain("<SectionInfo section={info} />");
    expect(BACK_BAR_SECTIONS).toEqual(["saints", "catechism", "community", "shop"]);
    // Chants wears its own bar since 2.2, its "i" at the end of it as Orthodox History's is.
    expect(code("app/(app)/chants/page.tsx")).toContain('trailing={<SectionInfo section="chants" />}');
    // On a computer: first in the app bar's right-hand group, in its links' ink, named on hover (his yes to the drawing).
    const appNav = code("components/nav/AppNav.tsx");
    expect(appNav).toContain('<SectionInfo section={section} className="text-paper/65" />');
    // Its place kept, empty, on every other page, so the bar's links do not move as it comes and goes (2026-12-02).
    expect(appNav).toContain('<span aria-hidden="true" data-section-info-place="" className="h-11 w-11 shrink-0" />');
    expect(appNav.indexOf("<SectionInfo")).toBeLessThan(appNav.indexOf("<NotificationsButton desktop />"));
    expect(code("components/faq/SectionInfo.tsx")).toContain("title={title}");
    for (const [page, s] of [
      ["app/(app)/calendar/page.tsx", "calendar"],
      ["app/(app)/councils/page.tsx", "councils"],
      ["app/(app)/theology/page.tsx", "theology"],
      ["app/(app)/history/page.tsx", "history"],
    ]) {
      expect(code(page), page).toContain(`trailing={<SectionInfo section="${s}" />}`);
    }
  });

  it("is the Info glyph in a 44px target, opening the shared sheet, its answers in place and every question one tap away", () => {
    const info = code("components/faq/SectionInfo.tsx");
    // The top's one round button and its one mark (components/nav/topPlate.ts: 44px, 20px on a 1.8 line).
    expect(info).toContain("<Info size={TOP_ICON.size} strokeWidth={TOP_ICON.strokeWidth} />");
    expect(info).toContain("export const SECTION_INFO_BUTTON = `${TOP_PLATE} text-paper/70");
    expect(info).toContain("<Sheet open={open} onClose={() => setOpen(false)} title={title} desktop>");
    expect(info).toContain("aria-expanded={isOpen}");
    expect(info).toContain('href="/faq"');
    // Not a pill, not a floating button.
    expect(info).not.toMatch(/fixed|bottom-\d|rounded-pill border/);
  });
});
