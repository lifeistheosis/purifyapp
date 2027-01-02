// The reading plans page (1.9, the owner's pick for Practice, "a mix of A and
// B"): Continue first, the other plans as picture tiles. Vitest has no DOM
// here; the walk at phone size checked the screen. This holds what an edit
// could quietly undo.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { lastRead } from "@/components/plans/PlansClient";
import { planCover } from "@/lib/plans/cover";
import { READING_PLANS, getPlan } from "@/lib/plans/plans";
import { SEASON_PICTURES } from "@/lib/plans/season";
import { readAloudCover } from "@/lib/readAloud/covers";

const read = (rel: string) => fs.readFileSync(path.resolve(__dirname, "../../..", rel), "utf8");
/** Without its comments, which say what a thing was before. */
const plain = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "");
const PAGE = plain(read("components/plans/PlansClient.tsx"));
const PICTURE = plain(read("components/plans/PlanPicture.tsx"));
const SHEET = plain(read("components/plans/plans.css"));
const CSS = read("app/globals.css");

describe("the plan to continue", () => {
  it("is the one read most lately, or begun most lately when none of its days is read", () => {
    expect(lastRead(undefined)).toBe("");
    expect(lastRead({ startedOn: "2026-11-01", done: {} })).toBe("2026-11-01");
    expect(lastRead({ startedOn: "2026-11-01", done: { 0: "2026-11-02", 1: "2026-11-05", 2: "2026-11-03" } })).toBe("2026-11-05");
  });

  it("opens its day as Begin does on the plan's own page, or the upgrade sheet without Plus", () => {
    expect(PAGE).toMatch(/if \(locked\) \{\s*upgrade\.open\("plans"\);\s*return;\s*\}\s*startPlan\(plan\.id\);\s*const session = startPlanSession\(plan, day\);/);
  });
});

describe("a plan's tile", () => {
  it("wears its season's picture, or its saint's cover, streamed and never carried in the apps: one rule for the list and the plan's page", () => {
    for (const plan of READING_PLANS) {
      const cover = plan.season ? { src: SEASON_PICTURES[plan.season], fallback: SEASON_PICTURES[plan.season] } : readAloudCover(plan.cover ?? plan.days[0][0].book);
      expect(planCover(plan), plan.id).toEqual({ src: cover.src, fallback: cover.fallback });
    }
    expect(PICTURE).toContain("const { src, fallback } = planCover(plan);");
    expect(PICTURE).toContain("useCoversVersion();");
    // Nowhere else is a plan's picture chosen or drawn.
    for (const src of [PAGE, read("components/plans/PlanHead.tsx")]) {
      expect(src).toContain("<PlanPicture plan={plan}");
      expect(src).not.toMatch(/<CoverArt|readAloudCover|SEASON_PICTURES/);
    }
  });

  it("wears the saint its books are attributed to, never the manuscript (his rule, 2026-11-09)", () => {
    const saint = (id: string) => {
      const plan = getPlan(id)!;
      return readAloudCover(plan.cover ?? plan.days[0][0].book).nameKey;
    };
    expect(saint("psalter")).toBe("readAloud.cover.david");
    expect(saint("proverbs")).toBe("readAloud.cover.solomon");
    expect(saint("john")).toBe("readAloud.cover.john");
    expect(saint("acts")).toBe("readAloud.cover.luke");
    expect(saint("newtestament")).toBe("readAloud.cover.paul");
    // The library has no icon of the four Evangelists together: St John, his word.
    expect(saint("gospels")).toBe("readAloud.cover.john");
    // Every plan that is not a season's has a saint; a season's keeps its feast's picture.
    for (const plan of READING_PLANS.filter((p) => !p.season)) expect(saint(plan.id), plan.id).not.toBeNull();
  });

  it("shows its picture whole over its words, with nothing laid over it and nothing of it faded", () => {
    expect(PAGE).toMatch(/<PlanPicture plan=\{plan\} tile \/>\s*<span className="pl-tile-words block px-4 pb-4 pt-3">\s*<span className="ui-text pl-name block font-semibold leading-snug"/);
    for (const src of [PAGE, PICTURE, SHEET]) expect(src).not.toMatch(/mask|gradient|mix-blend/);
    expect(CSS).not.toMatch(/\.plan-tile-picture|\.cover-head/);
  });

  it("shows Plus with its mark, never hidden", () => {
    expect(PAGE).toMatch(/\{locked \? <span className=\{cn\(PREMIUM_CHIP, "px-2"\)\}>\{t\("study\.purifyPlus"\)\}<\/span> : null\}/);
    expect(PAGE).toMatch(/\{locked \? \(\s*<span className="mt-1">\s*<span className=\{PREMIUM_CHIP\}>\{t\("study\.purifyPlus"\)\}<\/span>/);
  });
});

// A plan's own page (his note 7 of build 97 with The four Gospels' page: "we need a better plans design"; its head
// written anew on 2027-01-02, so that every saint's head is whole: heads.test.ts).
describe("a plan's own page", () => {
  const HEAD = read("components/plans/PlanHead.tsx");
  const CARD = read("components/plans/PlanTodayCard.tsx");
  const DAYS = read("components/plans/PlanPath.tsx");
  const SHELL = read("app/(app)/plans/[id]/page.tsx");

  it("opens with one card: the picture its tile wears whole beside the plan's name, under the page's plain bar", () => {
    expect(HEAD).toMatch(/<header data-plan-head="" className="ui-card pl-card">\s*<PlanPicture plan=\{plan\} into \/>\s*<div className="pl-words">\s*<h1 id="plan-title" /);
    // The bar starts solid: nothing of the picture stands under it or its buttons.
    expect(SHELL).toContain('revealTitleOn="plan-title" />');
    expect(SHELL).not.toMatch(/\boverlay\b|under-topbar/);
    expect(SHELL).toContain("<PlanHead id={id} />");
    // One name on the page: the shell draws none of its own.
    expect(SHELL).not.toMatch(/<h1\b/);
    // The name stands beside the picture or under it, never over it: no part of the card is drawn up or laid on another.
    expect(SHEET).not.toMatch(/margin[^:;{}]*:[^;]*-\d|z-index|backdrop/);
  });

  it("is the season's card of the list, so a tap carries the card over", () => {
    expect(PAGE).toMatch(/className="ui-card pl-card tap-press">\s*<PlanPicture plan=\{plan\} \/>\s*<span className="pl-words">/);
  });

  it("carries the picture in from the list, and back out", () => {
    expect(PICTURE).toContain('{...(into ? { "data-carry-into": src } : { "data-carry": src })}');
    // Drawn at once under the one that arrives on it, and with the card's corner of its own, which it wears on the way.
    expect(SHEET).toMatch(/\.pl-picture:is\(\[data-carried-in\], \[data-landed\]\) \.img-arrive \{\s*opacity: 1;/);
    expect(SHEET).toMatch(/\.pl-picture \{[^}]*border-start-start-radius: 22px;/);
  });

  it("makes the day one card for reading: its small line, the passage large, one Begin", () => {
    expect(CARD).toMatch(/<p className="font-sans text-caption font-semibold text-quiet">\{t\("plans\.dayOf", \{ day: dayNumber, total \}\)\}<\/p>\s*<h2 id="plan-today" className="[^"]*text-heading /);
    expect(CARD.match(/ui-full/g)).toHaveLength(1);
    expect(CARD).toContain('data-plan-begin=""');
  });

  it("keeps every source, folded under the card behind one quiet line, which a number in the intro opens", () => {
    const card = CARD.slice(CARD.indexOf("<section aria-labelledby=\"plan-today\""), CARD.indexOf("</section>"));
    expect(card).not.toContain("<SourceList");
    expect(CARD).toMatch(/aria-expanded=\{sourcesOpen\}[\s\S]{0,400}\{t\("cite\.sources"\)\}/);
    // It folds open as the prayer book's pages do, so the days under it move with it rather than jump (the
    // motion walk, round 3 apply B: 28px in one frame); shut, it is inert. A number in the intro opens it at
    // once (data-snap), so the jump to the line lands where the line stands.
    expect(CARD).toMatch(
      /<div inert=\{!sourcesOpen\} data-open=\{sourcesOpen \|\| undefined\} data-snap=\{sourcesSnap \|\| undefined\} className="book-fold">\s*<div>\s*<div className="book-page">\s*<SourceList id="plan-sources-list" labelledBy="plan-sources" idPrefix=\{PLAN_SOURCE\} sources=\{sources\}/,
    );
    expect(CARD).not.toMatch(/\{sourcesOpen \? \(\s*<SourceList/);
    expect(CARD).toContain("const [sourcesOpen, setSourcesOpen] = useState(false);");
    expect(CARD).toMatch(/closest\?\.\(`a\[href\^="#\$\{PLAN_SOURCE\}"\]`\)\) flushSync\(\(\) => \{\s*setSourcesSnap\(true\);\s*setSourcesOpen\(true\);\s*\}\);/);
    expect(CARD).toMatch(/onClick=\{\(\) => \{\s*setSourcesSnap\(false\);\s*setSourcesOpen\(\(v\) => !v\);\s*\}\}/);
    // The house's fold, and its still path.
    const css = fs.readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");
    expect(css).toMatch(/\.book-fold \{\s*display: grid;\s*grid-template-rows: 0fr;\s*transition: grid-template-rows 240ms var\(--ease-house\);/);
    expect(css).toContain(':where([data-motion="reduce"]) .book-fold,');
    // With motion reduced the fold is the cut that path allows, and the days under it are named as moving with it.
    expect(DAYS).toMatch(/data-plan-path=""[\s\S]{0,400}data-mock-allow="jump"\s*data-mock-why="the sources above fold open at once with motion reduced/);
  });

  it("lets each day say what it holds: its passage as its words, its number the small part, the check once read", () => {
    expect(DAYS).toContain('{t("paths.day", { n: i + 1 })}');
    expect(DAYS).toContain("{dayLabel(plan.days[i], bookName)}");
    expect(DAYS).toMatch(/\{isRead \? <Check size=\{15\} strokeWidth=\{2\.2\} \/> : isToday \? <span className="block h-2 w-2 rounded-full bg-ink" \/> : null\}/);
    expect(DAYS).toContain('import { Check } from "@/components/ui/icons/Check";');
    // No number in a circle, and no filled white disc beside the page's one Begin.
    expect(DAYS).not.toMatch(/tabular-nums">\{i \+ 1\}/);
    expect(DAYS).not.toMatch(/bg-accent text-on\b/);
    // The window is as it was: two behind, today, four ahead, the rest folded by book.
    expect(DAYS).toContain("const BEHIND = 2;");
    expect(DAYS).toContain("const AHEAD = 4;");
    expect(DAYS).toContain('{t("plans.allDays")}');
  });
});
