// What's new as one announcement (2.0). His word, 2026-12-05, on three screenshots of the page (the
// release's card, the tour's row and the long letter under them): "clean up the update board,
// because there's 3 ... the first thing they see is like the most recent update, rather than like a
// title explaining what's going on ... Throw away the weekly notes", and his yes to the drawing
// (docs/plans/v2.0/whats-new-board/). The same evening, on the line under Release notes: "remove
// this to clear up space". Every test here fails on build 106's code.

import { existsSync, readFileSync, readdirSync } from "node:fs";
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
  it("reads top to bottom as one announcement: picture, 'Purify 2.1 is here.', its line, its day, the update itself with its tour, the ones before it, who it is from", () => {
    const at = (s: string) => {
      const i = PAGE.indexOf(s);
      expect(i, s).toBeGreaterThan(-1);
      return i;
    };
    const order = [
      'data-release-banner=""',
      '<h1 id="whats-new-title"',
      '<T k="whatsnew.isHere" replacements={{ name: "Purify " + release }} />',
      "<T k={RELEASE_HIGHLIGHTS.title} />",
      "{newest?.date",
      'data-release-notes=""',
      "<ReleaseBoard board={board}",
      "tour={<TakeTheTour />}",
      'href="/whats-new/earlier"',
      '<WhatsNewWord k="signature">',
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

  // His word, 2026-12-26: "take the tour button could look better and fit better with a new design". It stood alone
  // under the day, an outlined pill with a lamp in it, and it and its air put the fourth new thing under the tabs.
  it("has the tour as its one button, when the release has one: at the end of the heading New, over what it walks through", () => {
    const tour = read("components/whats-new/TakeTheTour.tsx");
    // The tour's own Next, a little smaller (./tourLook.test.ts holds the two to one look). Quiet: it was once a white
    // pill from edge to edge, by far the brightest thing on the page ("I don't like the ui design its too bright").
    expect(tour).toContain('className="tour-take hit-44"');
    expect(tour).not.toMatch(/components\/ui\/icons|bg-paper(?!\/)|text-on-paper/);
    const board = read("components/whats-new/ReleaseBoard.tsx");
    expect(board).toContain('<Part id="fresh" inCard={inCard} name={<T k="library.new" />} end={tour}>');
    expect(board.match(/end=\{/g)).toHaveLength(1);
    // Beside the heading and not under it, and the heading keeps its own height.
    expect(board).toMatch(/<div className="flex items-center justify-between gap-4">\s*<Name [\s\S]*?<\/Name>\s*\{end\}\s*<\/div>/);
    expect(read("app/globals.css")).toMatch(/\.tour-take \{[^}]*min-height: 36px;\s*margin-block: -8px;/);
    // The pills that opened a picture of each thing went in 2.1: a row opens the thing itself.
    expect(existsSync(join(process.cwd(), "components/whats-new/ReleaseHighlights.tsx"))).toBe(false);
  });

  // His word, 2026-12-25, on 2.1's page: "I don't like the ui design its too bright." Under its picture the first
  // screen gave off five times the light it does now.
  it("is calm: the app's own rows on the page's ground, in its sans, with no lit panel and a quieter picture", () => {
    expect(PAGE).toContain('<section data-sans-headings="" className="bg-night ');
    expect(PAGE).not.toMatch(/text-display/);
    const board = read("components/whats-new/ReleaseBoard.tsx");
    expect(board).not.toMatch(/set-panel|font-heading/);
    // A row as the Saints page draws one: the page's own ground until it is touched.
    expect(board).toContain('className={cn("press-card hover:bg-paper/[0.04]", look)}');
    expect(read("components/whats-new/ReleaseBannerPicture.tsx")).toContain('<span aria-hidden className="absolute inset-0 bg-black/25" />');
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
