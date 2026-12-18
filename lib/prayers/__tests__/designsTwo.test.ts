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

  it("puts Begin alone and wide, and under it Save, Share and About as equal tiles named by their words", () => {
    expect(head).toContain('className="tap-press inline-flex min-h-[52px] w-full items-center justify-center rounded-[16px] bg-paper');
    const tiles = head.slice(head.indexOf('<div data-service-tiles=""'), head.indexOf("<PrayWith"));
    expect(tiles).toContain('className="prayer-tile tap-press"');
    expect(tiles).toContain("aria-pressed={bookmarked}");
    expect(tiles).toContain('{bookmarked ? t("prayers.reader.bookmarked") : t("common.save")}');
    expect(tiles).toContain("<ShareButton title={title} tile />");
    expect(tiles).toContain('className="prayer-tile tap-press md:hidden native-md-flex"');
    expect(tiles).not.toMatch(/aria-label=/);
    expect(read("components/ui/ShareButton.tsx")).toContain('<button type="button" onClick={onShare} data-share-tile="" className={cn("prayer-tile tap-press", className)}>');
    // Two or three, they share the row evenly.
    expect(read("app/globals.css")).toMatch(/\.prayer-tile \{[^}]*flex: 1 1 0%;[^}]*min-width: 0;/);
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
    expect(today).toContain("<DayTimeline variant=\"day\" columns={WIDE} held={held}");
    const timeline = read("components/prayers/DayTimeline.tsx");
    expect(timeline).toContain('held === slot.id && "lg:hidden"');
    expect(timeline).toContain("const allHeld = columns && held !== null && slots.every((s) => s.id === held);");
    expect(timeline).toContain('columns && "lg:grid lg:auto-cols-fr lg:grid-flow-col lg:gap-x-8 lg:space-y-0"');
    // The band holds the standard rule, never a rule of the reader's own (a different prayer).
    const rule = read("components/prayers/TodayHourRule.tsx");
    expect(rule).toContain("return todayRuleCard(mine, ruleIdForHour(hour)) ? null : ruleIdForHour(hour);");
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
