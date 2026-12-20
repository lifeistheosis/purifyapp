// What's new as one announcement (2.0). His word, 2026-12-05, on three screenshots of the page (the
// release's card, the tour's row and the long letter under them): "clean up the update board,
// because there's 3 ... the first thing they see is like the most recent update, rather than like a
// title explaining what's going on ... Throw away the weekly notes", and his yes to the drawing
// (docs/plans/v2.0/whats-new-board/). The same evening, on the line under Release notes: "remove
// this to clear up space". Every test here fails on build 106's code.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const PAGE = read("app/(app)/whats-new/page.tsx");
const CATALOGS = readdirSync(join(process.cwd(), "lib/i18n/messages")).filter((f) => f.endsWith(".json"));
const catalog = (f: string) => JSON.parse(read(`lib/i18n/messages/${f}`)) as Record<string, string>;

const NEW_LINES = ["whatsnew.isHere", "whatsnew.earlier", "settings.joinDiscord"];
/** The weekly note's label, the old title, and the letter under the card: used nowhere now. */
const GONE_LINES = [
  "whatsnew.chip",
  "whatsnew.h1",
  "whatsnew.eyebrow",
  "ui.ifYouAreNewHere",
  "ui.theSingleBestPlaceTo",
  "ui.theWorkUnderneathStaysThe",
  "ui.theFullReleaseByRelease",
  "ui.wennDuNeuHierBist",
  "ui.derMitAbstandBesteOrt",
  "ui.dieArbeitDarunterBleibtDieselbe",
  "ui.dasVollstNdigeVersionsprotokollLebt",
  "ui.hier",
  "ui.bei",
  "ui.here",
];

describe("What's new opens on the update itself", () => {
  it("reads top to bottom as one announcement: picture, date, 'Purify 2.0 is here.', what it brings, the tour, who it is from", () => {
    const at = (s: string) => {
      const i = PAGE.indexOf(s);
      expect(i, s).toBeGreaterThan(-1);
      return i;
    };
    const order = [
      'data-release-banner=""',
      "{entries[0]?.date",
      '<h1 id="whats-new-title"',
      '<T k="whatsnew.isHere" replacements={{ name: "Purify " + RELEASE_HIGHLIGHTS.version }} />',
      "<ReleaseHighlights bare",
      '<TakeTheTour look="button" />',
      '<WhatsNewWord k="signature">',
      // Then the release's own notes and one row to the ones before it (2.1, round 12, 8).
      'data-release-notes=""',
      "<ReleaseDetails entry={entries[0]} editable />",
      'href="/whats-new/earlier"',
    ].map(at);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(catalog("en.json")["whatsnew.isHere"]).toBe("{name} is here.");
  });

  it("says it once: no weekly note, no title explaining the page, no long letter", () => {
    for (const k of GONE_LINES) expect(PAGE, k).not.toContain(`"${k}"`);
    expect(PAGE).not.toMatch(/WhatsNewWelcome|CLOSING/);
    expect(read("components/whats-new/WhatsNewInReadersLanguage.tsx")).not.toContain("WhatsNewWelcome");
    // Taken out of every language, not left behind unused.
    for (const f of CATALOGS) {
      const m = catalog(f);
      for (const k of GONE_LINES) expect(m, `${f} ${k}`).not.toHaveProperty([k]);
    }
  });

  it("draws the release's card bare inside it, and the tour as its one button", () => {
    const card = read("components/whats-new/ReleaseHighlights.tsx");
    expect(card).toContain("export function ReleaseHighlights({ name, bare = false }");
    // The bare card has no frame of its own: the page's title names the release.
    const bare = card.slice(card.indexOf("if (bare) {"), card.indexOf("return (\n    <section"));
    expect(bare).toContain('<div data-release-highlights="">');
    expect(bare).not.toMatch(/CARD|CARD_BG|<section/);
    const tour = read("components/whats-new/TakeTheTour.tsx");
    expect(tour).toContain('export function TakeTheTour({ look = "row" }: { look?: "row" | "button" })');
    expect(tour).toMatch(/className="tap-press mt-7 inline-flex min-h-12 w-full [^"]*bg-paper [^"]*text-on-paper[^"]*"/);
  });

  it("keeps to what is new: the small post about Purify is gone, its Discord a row of Settings' Purify (2.1, round 12, 8)", () => {
    // From 2.0 to 2.1 a small post here said what Purify is, with the Discord as its button.
    expect(PAGE).not.toMatch(/data-about-purify|whatsnew\.about|discord\.gg/);
    const settings = read("components/settings/SettingsClient.tsx");
    const about = settings.slice(settings.indexOf("function AboutSection("), settings.indexOf("function SignOutSection("));
    expect(settings).toContain('const DISCORD_INVITE = "https://discord.gg/VzBYYUsNJ6";');
    expect(about).toContain('<LinkRow href={DISCORD_INVITE} external icon={<Discord size={17} />} label={t("settings.joinDiscord")} />');
    // An outside link opens apart, as every outside link of the app does.
    expect(read("components/settings/LitPanel.tsx")).toContain('<a href={href} target="_blank" rel="noopener noreferrer" className="set-row set-link">');
    for (const f of CATALOGS) for (const k of ["whatsnew.about.title", "whatsnew.about.body", "whatsnew.about.discord"]) expect(catalog(f), `${f} ${k}`).not.toHaveProperty([k]);
  });

  it("has no line under Release notes explaining the list (his word: 'remove this to clear up space')", () => {
    expect(PAGE).not.toMatch(/k="grouped"|GROUPED|Newest first, by month/);
    expect(Object.keys(JSON.parse(read("data/pages/whats-new.de.json")))).not.toContain("grouped");
  });

  it("has its new lines in every language, the name kept and no em dash", () => {
    expect(CATALOGS.length).toBe(21);
    for (const f of CATALOGS) {
      const m = catalog(f);
      for (const k of NEW_LINES) {
        expect(m[k], `${f} ${k}`).toBeTruthy();
        expect(m[k], `${f} ${k}`).not.toContain("—");
      }
      expect(m["whatsnew.isHere"], f).toContain("{name}");
      expect(m["settings.joinDiscord"], f).toContain("Discord");
    }
  });
});
