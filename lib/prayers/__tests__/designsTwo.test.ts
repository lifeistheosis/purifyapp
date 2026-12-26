// Two designs built at his yes (2026-12-18, 22:44 UTC, his own words in the overseer's chat: "yes to both, with your
// two fixes on Today"), drawn in docs/plans/v2.1/suggestions/designs-2.md. 1: a prayer's page, its icon under the
// clear bar on a phone, Begin alone and wide, Save, Share and About as equal tiles, its count in parts. 2: Today on a
// computer, the hour's prayer as the head, the Church's day in one row, the day's word, the day's prayers across the
// width, with the overseer's two fixes: Morning prayers once (the head's prayer leaves its column), and the verse's
// ··· beside its three buttons. Every test here fails on the code before it.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { serviceArt, serviceHeadArt } from "@/lib/prayers/serviceArt";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const LANGS = ["ar", "bg", "de", "el", "en", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];

describe("a prayer's page", () => {
  const head = read("components/prayers/service/ServiceHeader.tsx");

  it("opens on its icon from the screen's top on a phone, melting into the page, and keeps the plate from a tablet up", () => {
    expect(head).toContain('<div data-prayer-head-picture="" className="under-topbar relative -mx-5 -mt-8 w-[calc(100%+2.5rem)] md:hidden">');
    expect(head).toMatch(/<img src=\{head\.src\}[^>]*className="picture-melt aspect-\[4\/5\] max-h-\[62svh\] w-full object-cover"/);
    expect(head).toContain('<ArtPlate id={artId} size="md" className="hidden shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] md:block" />');
    // The name stands on the icon's foot.
    expect(head).toContain('className="doctrine-shadow relative -mt-16 text-title');
  });

  it("draws the head from the widest copy the app carries of its icon", () => {
    expect(serviceHeadArt("evening").src).toBe("/sections/prayers.v4.jpg");
    expect(serviceHeadArt("morning").src).toBe("/icons/prayer/anastasis.jpg");
    expect(serviceHeadArt("compline").src).toBe(serviceArt("compline").src);
  });

  it("puts Begin alone and wide, and under it Save, Share and About as plain actions named by their words", () => {
    expect(head).toContain('className="tap-press inline-flex min-h-[52px] w-full items-center justify-center rounded-[16px] bg-paper');
    // Plain since 2.1 (round 12, 4): each mark beside its word, no box (they were tiles from designs-2).
    const actions = head.slice(head.indexOf('<div data-service-quiet=""'), head.indexOf("<PrayWith"));
    expect(actions).toContain('className="prayer-action tap-press"');
    expect(actions).toContain("aria-pressed={bookmarked}");
    // Save and Saved, the Bible's own pair: "Bookmarked" jumped the mark 24px sideways at the tap (gate 2.1-4).
    expect(actions).toContain('{bookmarked ? t("common.saved") : t("common.save")}');
    expect(actions).not.toContain("prayers.reader.bookmarked");
    expect(actions).toContain("<ShareButton title={title} action />");
    // About stands on a computer too, and opens there (his note, 2026-12-23; lib/ui/__tests__/openIsSeen.test.ts).
    expect(actions).toMatch(/onClick=\{\(\) => setAbout\(true\)\}\s+aria-haspopup="dialog"\s+className="prayer-action tap-press"/);
    expect(actions).not.toMatch(/aria-label=|prayer-tile/);
    expect(read("components/ui/ShareButton.tsx")).toContain('<button type="button" onClick={onShare} data-share-action="" className={cn("prayer-action tap-press", className)}>');
    // Two or three, they share the row evenly, a finger's height, with no ground or edge of their own.
    const css = read("app/globals.css");
    const rule = css.slice(css.indexOf(".prayer-action {"), css.indexOf("}", css.indexOf(".prayer-action {")));
    expect(rule).toMatch(/flex: 1 1 0%;[^}]*min-width: 0;/);
    expect(rule).toContain("min-height: 44px;");
    expect(rule).not.toMatch(/background|box-shadow|border:/);
    expect(css).not.toContain(".prayer-tile");
  });

  it("counts its parts, in every language, as the old count's own forms", () => {
    expect(head).toContain('tn("prayers.reader.partCount", rule.prayers.length)');
    for (const lang of LANGS) {
      const m = JSON.parse(read(`lib/i18n/messages/${lang}.json`)) as Record<string, string>;
      const forms = (key: string) => Object.keys(m).filter((k) => k.startsWith(`${key}.`)).map((k) => k.slice(key.length + 1)).sort();
      expect(forms("prayers.reader.partCount"), lang).toEqual(forms("prayers.reader.prayerCount"));
      for (const f of forms("prayers.reader.partCount")) expect(m[`prayers.reader.partCount.${f}`], `${lang} ${f}`).toContain("{count}");
    }
    expect(JSON.parse(read("lib/i18n/messages/en.json"))["prayers.reader.partCount.other"]).toBe("{count} parts");
  });

  it("starts its bar clear over the icon on all six routes that draw it", () => {
    for (const page of ["morning/page.tsx", "evening/page.tsx", "[planId]/page.tsx", "hours/[id]/page.tsx", "akathists/[slug]/page.tsx", "personal/[part]/page.tsx"]) {
      expect(read(`app/(app)/prayers/${page}`), page).toContain('revealTitleOn="prayer-title" overlay beforeSearch={<ChantInBar />} />');
    }
  });
});

describe("Today on a computer", () => {
  const today = read("components/prayers/PrayersTodayClient.tsx");

  it("is the website's alone: the apps' builds keep every class as it was", () => {
    expect(today).toContain("const WIDE = !IS_STATIC_EXPORT;");
    expect(today).toContain('WIDE ? "lg:grid lg:grid-cols-3 lg:items-start lg:gap-x-8" : "lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-x-10"');
  });

  it("has no dateline and no Jesus Prayer at the foot there, and dissolves its two columns into one grid", () => {
    expect(today).toContain('<div className={cn(WIDE && "lg:hidden")}>\n          <TodayMasthead day={day} />');
    expect(today).toContain('className={cn("mt-16 border-t border-paper/12 pt-12 lg:mt-20", WIDE && "lg:hidden")}');
    expect(today.match(/WIDE && "lg:contents/g)).toHaveLength(3);
  });

  it("stands the hour's prayer first, then the Church's day in one row, the word, the day's prayers, the reader's thread", () => {
    const order = (block: string) => {
      const i = today.indexOf(block);
      expect(i, block).toBeGreaterThan(0);
      const m = /lg:order-(\d)/.exec(today.slice(i, i + 400));
      expect(m, block).not.toBeNull();
      return Number(m![1]);
    };
    expect(today).toContain('<div className={cn(WIDE && "lg:order-1 lg:col-span-3")}>\n              <TodayHourRule wide={WIDE} />');
    expect(order('<section aria-labelledby="today-church"')).toBe(3);
    expect(order('aria-labelledby="today-verse"')).toBe(4);
    expect(order('<section aria-labelledby="today-pray"')).toBe(5);
    for (const thread of ["<StreakCard", "<FirstLiturgyReminder", "<NameDayCard", "<TodayDiptychs", "<TodayPersonalRail", "<OnThisDayHistory"]) expect(order(thread), thread).toBe(6);
    expect(today).toContain("<ChurchTodayRail row={WIDE} />");
  });

  it("draws the hour's prayer as a band with its own icon, from a computer's width alone", () => {
    const rule = read("components/prayers/TodayHourRule.tsx");
    expect(rule).toContain('<section aria-labelledby="today-act-wide" data-today-band-head="" className="relative hidden overflow-hidden rounded-[28px] bg-night-deep lg:block">');
    expect(rule).toContain('<section aria-labelledby="today-act" className={cn(wide && "lg:hidden")}>');
    expect(rule).toContain("src={serviceHeadArt(rule.id).src}");
  });

  it("takes the head's own prayer out of its column (Morning prayers once), and a part left empty out of the row", () => {
    expect(today).toContain("const held = useHeldRuleId();");
    expect(today).toContain("<DayTimeline variant=\"day\" columns={WIDE} held={held ?? null}");
    const timeline = read("components/prayers/DayTimeline.tsx");
    expect(timeline).toContain('held === slot.id && "lg:hidden"');
    expect(timeline).toContain("const allHeld = columns && held !== null && slots.every((s) => s.id === held);");
    expect(timeline).toContain('columns && "lg:grid lg:auto-cols-fr lg:grid-flow-col lg:gap-x-8 lg:space-y-0"');
    // The band holds the standard rule, never a rule of the reader's own (a different prayer).
    const rule = read("components/prayers/TodayHourRule.tsx");
    expect(rule).toContain("return todayRuleCard(mine, ruleIdForHour(hour)) ? null : ruleIdForHour(hour);");
  });

  it("shows nothing on its first frame that the clock could change: no part about to empty, no guessed prayer", () => {
    // The overseer's note of 2026-12-18: an emptied part never shows, not even for a moment on load. The server's
    // page cannot know the reader's hour, so what the hour decides waits for it, each line held at its height.
    const rule = read("components/prayers/TodayHourRule.tsx");
    expect(rule).toContain("export function useHeldRuleId(): string | null | undefined {");
    expect(rule).toContain("if (hour === null) return undefined;");
    expect(today).toContain('<DayTimeline variant="day" columns={WIDE} held={held ?? null} waiting={held === undefined}');
    const timeline = read("components/prayers/DayTimeline.tsx");
    expect(timeline).toContain('columns && waiting && "lg:invisible"');
    // The band before the hour is read: its dark ground, no picture, no minutes, no Begin.
    const band = rule.slice(rule.indexOf("const band = wide ?"), rule.indexOf("{band}"));
    expect(band).toMatch(/\{ready \? \(\s*\/\/ eslint-disable-next-line @next\/next\/no-img-element[^\n]*\n\s*<img/);
    expect(band).toContain("{(ready &&");
    expect(band).toContain('<div className={cn("mt-8", !ready && "invisible")}>');
    // Its picture arrives in a fade, and is simply there with motion off.
    const css = read("app/globals.css");
    expect(css).toContain("animation: today-hero-picture-in 700ms var(--ease-house) backwards;");
    expect(css).toContain(':where([data-motion="reduce"]) .today-hero-picture {');
    // The Church's day keeps the row's shape while it loads, so nothing under it moves when the day lands.
    const rail = read("components/today/ChurchTodayRail.tsx");
    expect(rail).toContain('const bone = row && "lg:min-h-[235px]";');
    expect(rail).toContain('<div aria-hidden data-church-bones="" className={cn("flex flex-col gap-2", row && "lg:grid lg:auto-cols-fr lg:grid-flow-col lg:gap-4")}>');
  });

  it("sets the verse's ··· beside its three buttons on the website's Today, and the phone's Today tab as it was", () => {
    const actions = read("components/today/VerseCardActions.tsx");
    expect(actions).toContain('!moreBeside && "absolute end-0 top-1/2 -translate-y-1/2"');
    expect(read("app/(app)/prayers/today/page.tsx")).toContain('<VerseOfDayCard headingId="today-verse" moreBeside />');
    expect(read("components/today/TodayMobileV3.tsx")).not.toContain("moreBeside");
  });

  it("keeps the saint's words on the solid shade in the row, whatever his icon", () => {
    const rail = read("components/today/ChurchTodayRail.tsx");
    expect(rail).toContain('saint.picture && row && "lg:max-w-[52%]"');
    expect(rail).toContain('row && "lg:from-[52%] lg:to-[80%]"');
    expect(rail).toContain('row && "lg:w-[48%]"');
  });
});
