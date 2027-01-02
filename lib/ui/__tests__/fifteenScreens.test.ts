// The fifteen screens, round 1 (1.9; his yes to all five, 2026-11-13 about
// 20:47 UTC): Today, and the house rules that hold across the app.
// docs/1.9-build/redesign/README.md, "Round 1, in short".
//
// Each rule is read from the source, so a page that breaks it fails here
// before anyone draws it. Readers' own words and the admin and owner pages
// are not the house's screens and are left out.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../../..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

/** Every .tsx under app/ and components/, but the admin's and the owner's pages. */
function screens(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      const rel = path.posix.join(dir, e.name);
      if (e.isDirectory()) {
        if (/^(app|components)\/(admin|owner)$/.test(rel) || e.name === "__tests__") continue;
        walk(rel);
      } else if (rel.endsWith(".tsx")) out.push(rel);
    }
  };
  walk("app");
  walk("components");
  return out;
}

/** A white pill: the paper ground and the night's ink, the house's one strong button. */
const WHITE = /(?<![\w/[-])bg-paper(?![\w/-])[^"'`]*text-night|text-night[^"'`]*(?<![\w/[-])bg-paper(?![\w/-])/;

describe("Today: the day leads once, with the screen's one white button", () => {
  // What Today's first screen draws (components/today/TodayMobileV3.tsx).
  const FIRST_SCREEN = [
    "components/today/FirstScreen.tsx",
    "components/today/PrayNowCard.tsx",
    "components/today/ChurchTodayRail.tsx",
    "components/today/StreakRow.tsx",
    "components/streak/StreakAtRisk.tsx",
    "components/today/VerseOfDayView.tsx",
  ];

  it("holds one white button, the lead's Begin, and none in the parts under it", () => {
    expect(read("components/today/FirstScreen.tsx")).toMatch(/data-pray-hour=""\s+className="tf-begin/);
    const css = read("components/today/first-screen.css");
    expect(css.match(/background: var\(--color-paper\);\s*color: var\(--color-night\);/g)).toHaveLength(1);
    expect(css).toMatch(/\.tf-begin \{[^}]*background: var\(--color-paper\);/);
    for (const file of FIRST_SCREEN) {
      const whites = read(file).split("\n").filter((line) => WHITE.test(line));
      expect(whites, file).toEqual([]);
    }
  });

  it("holds no other white button in the states round 1 did not draw", () => {
    // Every part Today's screen imports, so a card added later is held too: a
    // new reader's first days (FirstStepsNudge), the verse to learn
    // (RememberCard), the first Liturgy (FirstLiturgyReminder) and the rest.
    /** By name and reason only. */
    const OWN_SURFACE: Record<string, string> = {
      "components/widget/WidgetTip.tsx": "its one white button is the Done of its own sheet, a screen of its own",
    };
    const today = read("components/today/TodayMobileV3.tsx");
    const parts = [...today.matchAll(/^import \{[^}]*\} from "(\.\/|@\/components\/)([^"]+)";$/gm)].map((m) =>
      m[1] === "./" ? `components/today/${m[2]}.tsx` : `components/${m[2]}.tsx`,
    );
    expect(parts).toEqual(
      expect.arrayContaining([
        "components/onboarding/FirstStepsNudge.tsx",
        "components/today/RememberCard.tsx",
        "components/today/FirstLiturgyReminder.tsx",
      ]),
    );
    for (const file of ["components/today/TodayMobileV3.tsx", ...parts]) {
      if (OWN_SURFACE[file]) continue;
      const whites = read(file).split("\n").filter((line) => WHITE.test(line));
      expect(whites, file).toEqual([]);
    }
  });

  it("draws the verse on the page, without a box, and the fast as a row in one tray", () => {
    expect(read("components/today/VerseOfDayView.tsx")).not.toMatch(/<article className="[^"]*\b(border|ui-card|bg-night-deep)\b/);
    expect(read("components/today/ChurchTodayRail.tsx")).toMatch(/data-today-band="fast" className="ui-card /);
    // The prayers above it are rows in one group, and no tray with a shadow is left on Today.
    expect(read("components/today/PrayNowCard.tsx")).toContain('<ul className="ui-group">');
    for (const file of ["ChurchTodayRail.tsx", "PrayNowCard.tsx"]) expect(read(`components/today/${file}`)).not.toContain("theology-tray");
  });
});

describe("No zero as a first sight", () => {
  it("keeps Today's rope for a reader with a kept day, and its numeral hidden at zero", () => {
    const rope = read("components/today/StreakRow.tsx");
    expect(rope).toContain("if (view.ready && view.best === 0 && !view.keptToday) return null;");
    expect(rope).toContain("hidden={view.current === 0}");
  });

  it("shows Theology's count of steps walked only from the first one", () => {
    const hub = read("components/theology/TheologyHub.tsx");
    expect(hub).toContain('label={walked > 0 ? of : ""}');
    expect(hub).toMatch(/\{walked > 0 \? <span[^>]*>\{of\}<\/span> : null\}/);
    // Every other place the count is drawn is guarded the same way.
    expect(hub.match(/\{of\}/g)).toHaveLength(1);
  });

  it("shows a plan's days read, and its bar, only from the first day read (build 97 note 7)", () => {
    // His screenshot of The four Gospels: "0 of 89 days read" over an empty bar.
    // From round 3 the count and its bar stand under the plan's name (PlanState, in the
    // plan's page), and until a day is read the plan is said in words in their place: its
    // length and its own line. The days' own part draws no count.
    const page = read("components/plans/PlanClient.tsx");
    const state = page.slice(page.indexOf("function PlanState("));
    expect(state).toMatch(/\{read > 0 \? \(\s*<>\s*<p[^>]*>\{t\("plans\.progress", \{ read, total \}\)\}<\/p>\s*<div aria-hidden className="mt-3 h-1 /);
    expect(state).toMatch(/\) : \(\s*<p[^>]*>\s*\{tn\("plans\.days", total\)\} · \{t\(`plans\.\$\{id\}\.body`\)\}\s*<\/p>\s*\)\}/);
    expect(page.match(/t\("plans\.progress"/g)).toHaveLength(1);
    // A plan begun with no day read yet is not at one: the count is of days read.
    expect(page).toContain("<PlanState id={id} total={plan.days.length} read={progress ? Object.keys(progress.done).length : 0} />");
    const path = read("components/plans/PlanPath.tsx");
    expect(path).not.toMatch(/plans\.progress|Math\.round/);
    // The bar, here and on the plans list's Continue card, is the same count drawn.
    const bars = (src: string) => [...src.matchAll(/style=\{\{ width: `\$\{Math\.round\(\(read \/ /g)].length;
    expect(bars(page)).toBe(1);
    const list = read("components/plans/PlansClient.tsx");
    expect(bars(list)).toBe(1);
    expect(list).toMatch(/\{read > 0 \? \(\s*<span aria-hidden className="mt-4 block h-1 /);
    // The streak was already guarded: shown from one.
    expect(list).toContain(") : streak > 0 ? (");
    expect(read("components/plans/PlanClient.tsx")).toContain(") : streak > 0 && !finished ? (");
  });
});

describe("The small line: sentence case, never capitals spaced out", () => {
  /** By name and reason only. */
  const ALLOWED: Record<string, string> = {
    "components/reading/ReadTogether.tsx": "a typed join code in its field, not a label",
  };

  it("is in no screen's class names", () => {
    const found: string[] = [];
    for (const file of screens()) {
      if (ALLOWED[file]) continue;
      const src = read(file);
      for (const m of src.matchAll(/["'`]([^"'`]*)["'`]/g)) {
        const cls = m[1];
        if (/(?<![\w-])uppercase(?![\w-])/.test(cls) && /(?<![\w-])tracking-/.test(cls)) found.push(`${file}: ${cls.slice(0, 80)}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("is never fainter than /55", () => {
    // Found by checkMock with pixels on the round 1 export (Updates 29): Theology's
    // "1 of 9" at /50 read 4.39:1 on Cappadocian at 800 and 1032. The small lines
    // the sweep left were already in sentence case, so only their ink was wrong.
    const found: string[] = [];
    for (const file of screens()) {
      for (const m of read(file).matchAll(/font-sans text-caption font-semibold text-paper\/(\d+)\b/g)) {
        if (Number(m[1]) < 55) found.push(`${file}: text-paper/${m[1]}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("is in no rule of the stylesheet", () => {
    // The class names above are half of it: .set-well-ref (Settings' reader
    // size), .gift-eyebrow (the gift) and .tour-brand (the tour) set their
    // capitals in app/globals.css.
    const css = read("app/globals.css");
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter((m) => /text-transform:\s*uppercase/.test(m[2]))
      .map((m) => m[1].trim());
    expect(rules).toEqual([]);
  });
});

describe("Found by checkMock on the round 1 export (Updates 29)", () => {
  // Four places were read under 4.5:1 and had a rule of their own for the looks that fell short: the verse to learn's head,
  // the step's count on a tray, the free card's small line in the graphite card's lit corner, the search doors' names.
  // Each is the quiet now, one voice that holds on all of those grounds in every look (lib/ui/__tests__/faintText.test.ts).
  it("writes the verse to learn's head, a step's count and a search door's name at a share that is the quiet, with no rule for one look", () => {
    const card = read("components/today/RememberCard.tsx");
    expect(card).toMatch(/<div className="learn-head">\s*<p id=\{titleId\} className="ui-line">/);
    expect(read("app/pieces.css")).toMatch(/\n \.ui-line \{\s*color: var\(--quiet\);/);
    // That it is Plus is said where it matters, by the lock on the button, for a reader who has none.
    expect(card).toMatch(/\{t\("remember\.show"\)\}\s*\{locked \? <PlusLock size=\{14\} \/> : null\}/);
    const hub = read("components/theology/TheologyHub.tsx");
    expect(hub.match(/text-caption font-semibold text-paper\/55">\s*\{t\("readingsFlow\.of"/g) ?? []).toHaveLength(2);
    expect(read("components/search/SearchRows.tsx")).toContain('id === current ? "text-paper" : "text-paper/75"');
    const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).not.toMatch(/html[^{]*\[data-[^{]*(?:\.remember-head|\.ui-card|\.ui-group)[^{]*\.text-paper\\\//);
  });

  // Found by the export walk (section 50, Updates 33): the profile kept a grid
  // of its own while the other doors moved to the track, so its
  // doors stood as three bare names and nothing marked the one open.
  it("puts the profile's doors on the one choice with the other doors, so the open one is lit", () => {
    const doors = read("components/community/profile/ProfileDoors.tsx");
    expect(doors).toContain('data-profile-doors className="ui-choice mx-auto max-w-[420px]"');
    expect(doors).not.toMatch(/grid-cols-[234]/);
    expect(doors).toContain("aria-selected={door === open}");
  });

  // Found at a tablet's widths on the study reader the round touched: the part
  // heading's shares were measured on a phone (Updates 33).
  it("draws the study's part heading a step stronger from md, where it stands nearer the light", () => {
    const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const at = css.indexOf("@media (min-width: 768px) {\n html:not([data-reading-mode]):not([data-look]) .reader-part-heading {");
    expect(at).toBeGreaterThan(-1);
    const block = css.slice(at, css.indexOf("\n}\n", at));
    expect(block).toContain('html:not([data-reading-mode]):not([data-look]) .reader-part-heading {\n  color: color-mix(in oklab, var(--color-paper) 66%, transparent);');
    expect(block).toContain('html[data-reading-mode="parchment"]:not([data-look]) .reader-part-heading,\n html[data-reading-mode="candlelight"] .reader-part-heading {\n  color: color-mix(in oklab, var(--color-paper) 76%, transparent);');
    expect(block).toContain('html[data-reading-mode="cappadocian"] .reader-part-heading {\n  color: color-mix(in oklab, var(--color-paper) 74%, transparent);');
  });

  it("tells the checker why the tour's outline stays where it is measured, in every language", () => {
    const tour = read("components/whats-new/tour/TourLook.tsx");
    expect(tour).toMatch(/className="tour-ring"\s+data-mock-allow="mirror"\s+data-mock-why="[^"]*measured on the screen[^"]*"/);
  });

  it("centres the tour's drawing from the reading side's start, so Arabic mirrors it", () => {
    const tour = read("components/whats-new/tour/TourLook.tsx");
    expect(tour).toContain("absolute start-1/2 top-0 h-[168vw] w-[168vw] -translate-x-1/2 overflow-visible rtl:translate-x-1/2");
    expect(tour).not.toMatch(/HorizonDrawing[^>]*\bleft-1\/2/);
  });
});

describe("A row: a name, one line, the chevron; no icon tile", () => {
  /** The house's row in a list: the tray's row, and the Florilegium's. */
  const ROW = /className=\{?[^>]*?(theology-row|FLOR_ROW)/;

  it("has no icon tile in any list row", () => {
    const found: string[] = [];
    for (const file of screens()) {
      const src = read(file);
      for (const m of src.matchAll(/<(Link|a|button)\b/g)) {
        const at = m.index ?? 0;
        const open = src.slice(at, src.indexOf(">", at) + 1);
        if (!ROW.test(open)) continue;
        const end = src.indexOf(`</${m[1]}>`, at);
        const body = src.slice(at, end < 0 ? undefined : end);
        if (/theology-plate|FLOR_PLATE/.test(body)) found.push(`${file}:${src.slice(0, at).split("\n").length}`);
      }
    }
    expect(found).toEqual([]);
  });
});
