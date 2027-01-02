// Today, whole (his Yes of January 1, 2027, 20:18 UTC, and to the saint's story at 23:54): his notes N33, N34, N5 and N32, of
// December 29, 2026. Each part below fails on the page as it was. The drawing and its reasons:
// docs/plans/update-notes/system/today/README.md.

import { existsSync, readFileSync, readdirSync } from "node:fs";

import { describe, expect, it } from "vitest";

import en from "@/lib/i18n/messages/en.json";
import { SAINTS } from "@/lib/saints/saints";
import { DAY_ICONS } from "@/lib/today/firstScreen";
import { sayingWith } from "@/lib/today/saying";
import { storyOf } from "@/lib/today/stories";
import heads from "@/lib/today/stories/heads.json";
import type { SaintStory } from "@/lib/today/stories/words";

const read = (f: string) => readFileSync(f, "utf8");
/** Code with its notes taken out, so a note that names a thing is not the thing. */
const code = (f: string) =>
  read(f)
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

describe("N34: nothing stands twice on Today", () => {
  const page = code("components/today/TodayMobileV3.tsx");
  const parts = [...page.slice(page.indexOf("<MobileHeader")).matchAll(/<([A-Z]\w+)/g)].map((m) => m[1]);

  it("has each part once, in this order, and neither the day's prayers nor the Church's day a second time", () => {
    expect(parts).toEqual([
      "MobileHeader",
      "FirstScreen",
      // One card that asks.
      "FirstStepsNudge",
      "FastPathCard",
      "KeepCard",
      "SecondChanceCard",
      "PlusIntroCard",
      // What is the reader's own today.
      "NameDayCard",
      "TodayDiptychs",
      "VerseOfDayCard",
      "FirstLiturgyReminder",
      "CatechismCard",
      "RememberCard",
      "WordCard",
      "WidgetTipCard",
    ]);
  });

  it("asks for one thing at a time: of the cards that ask, the first that stands is the only one seen", () => {
    expect(page).toMatch(/<div className="one-ask">\s*<FirstStepsNudge \/>\s*<FastPathCard \/>\s*<KeepCard \/>\s*<SecondChanceCard \/>\s*<PlusIntroCard \/>\s*<\/div>/);
    expect(read("components/today/first-screen.css")).toMatch(/\.one-ask:empty,\s*\.one-ask > :not\(:first-child\):not\(\[role="dialog"\]\) \{\s*display: none;/);
  });

  it("names the fast once: its card says it only where the day's line has not", () => {
    const card = code("components/today/FastPathCard.tsx");
    expect(card).toContain('const named = firstFastKey(day, fasting)?.startsWith("calendar.fast.nativity");');
    expect(card).toContain('eyebrow={named ? undefined : t("today.nativity.label")}');
    // So much of a key says it: every line of the fast names it, and no other line does.
    const lines = Object.entries(en as Record<string, string>).filter(([key]) => /^calendar\.fast\.\w+\.label$/.test(key));
    expect(lines.length).toBeGreaterThan(8);
    for (const [key, line] of lines) expect(line.includes("Nativity Fast"), key).toBe(key.startsWith("calendar.fast.nativity"));
  });

  it("but never hides what a card opens over the page: in Android 124 the skipped question never came, and the page stayed locked", () => {
    const cards = read("components/onboarding/RoadCards.tsx");
    // The question stands beside its card, in the same place, so the rule that leaves one card must know it is none.
    expect(cards).toMatch(/\{open \? <SecondChance onDone=\{\(\) => setOpen\(false\)\} \/> : null\}/);
    expect(cards).toMatch(/<div\s+role="dialog"\s+aria-modal="true"[^>]*data-second-chance=""/);
  });

  it("offers the account, and then the reminders, once the day is kept, as the website does", () => {
    const css = read("components/today/first-screen.css").replace(/\s+/g, " ");
    expect(css).toContain('.one-ask:has(> [data-road-card="keep-card"]) > [data-first-step-kept] { display: none; }');
    expect(css).toContain('.one-ask > [data-first-step-kept] ~ [data-road-card="keep-card"] { display: block; }');
    expect(read("components/onboarding/FirstStepsNudge.tsx").match(/data-first-step-kept=""/g)).toHaveLength(2);
    expect(read("components/onboarding/RoadCards.tsx").match(/id="keep-card"/g)).toHaveLength(2);
  });
});

describe("N33: the saint of the day tells his story", () => {
  const slugs = readdirSync("lib/today/stories/told").map((f) => f.slice(0, -5));
  const told = (slug: string) => JSON.parse(read(`lib/today/stories/told/${slug}.json`)) as SaintStory;

  it("in one to ten cards, each short enough for a phone, the first and the last with a heading", () => {
    expect(slugs.length).toBeGreaterThan(0);
    for (const slug of slugs) {
      const story = told(slug);
      expect(story.slug).toBe(slug);
      expect(story.cards.length, slug).toBeGreaterThan(0);
      expect(story.cards.length, slug).toBeLessThanOrEqual(10);
      for (const c of [story.cards[0], story.cards[story.cards.length - 1]]) expect(c.title, slug).toBeTruthy();
      // No em dash in anything a reader sees.
      expect(JSON.stringify(story), slug).not.toContain("\u2014");
    }
  });

  it("gives Today its first sentence before it is read, and after it the words it leaves, with a source that can be sent", () => {
    for (const slug of slugs) {
      const { hook, kept } = (heads as Record<string, { hook: string; kept: string }>)[slug];
      const { cards, waits } = told(slug);
      // One that waits for a priest's word says nothing on a reader's Today.
      expect(storyOf(slug) === null, slug).toBe(Boolean(waits));
      expect(cards[0].text.startsWith(hook), slug).toBe(true);
      expect(hook.length, slug).toBeLessThanOrEqual(70);
      // The picture that is sent has the app's own checked saying where it has these words, else the card's, with their place.
      // Words too long for one glance leave his first sentence standing.
      if (cards[cards.length - 1].cite && kept !== hook) expect(kept, slug).toMatch(/^“[^”]+”$/);
      expect(Boolean(sayingWith(slug, kept)) || Boolean(cards[cards.length - 1].cite) || !kept.startsWith("“"), slug).toBe(true);
    }
  });

  it("ends in a door for each kind of reader: each opens a page that is there, and one of them is about the saint", () => {
    const terms = new Set((JSON.parse(read("data/dictionary/terms.json")).terms as { id: string }[]).map((x) => x.id));
    for (const slug of slugs) {
      const places = (["orthodox", "learning", "new"] as const).map((reader) => {
        const { label, href } = told(slug).doors[reader];
        expect(label, `${slug}, ${reader}`).toBeTruthy();
        const [path, at] = href.split("#");
        const [, room, first, second] = path.split("/");
        // A word of the dictionary, a chapter of the Bible, a prayer, or a saint: his page, or a book of his at its place.
        if (path === "/dictionary") expect(terms.has(at), href).toBe(true);
        else if (room === "bible") {
          const { verses } = JSON.parse(read(`data/bible/${first}/${second}.json`)) as { verses: { n: number }[] };
          if (at) expect(verses.some((v) => `v${v.n}` === at), href).toBe(true);
        } else if (room === "prayers") expect(existsSync(`data/prayers/rules/${first}.json`), href).toBe(true);
        else {
          expect(room, href).toBe("saints");
          expect(SAINTS.some((s) => s.slug === first), href).toBe(true);
          if (second) {
            const { sections } = JSON.parse(read(`data/saints/${first}/${second}.json`)) as { sections: { n: number; paragraphs: string[] }[] };
            const [, n, p] = /^p-(\d+)-(\d+)$/.exec(at ?? "") ?? [];
            if (at) expect(sections.find((s) => s.n === Number(n))?.paragraphs[Number(p)], href).toBeTruthy();
          }
        }
        return path;
      });
      // A day of several saints has no page of its own (DAY_ICONS): its door is one of theirs.
      const own = Object.values(DAY_ICONS).some((d) => d.story === slug) ? "/saints/" : `/saints/${slug}`;
      expect(places.some((path) => path.startsWith(own)), `${slug}: one door of his own`).toBe(true);
    }
  });

  it("opens his page as before where no story is written yet", () => {
    expect(storyOf("a-saint-with-no-story")).toBeNull();
    const screen = code("components/today/FirstScreen.tsx");
    expect(screen).toMatch(/href=\{saint\.href\}[\s\S]{0,400}onClick=\{\s*story\s*\?/);
  });

  it("is no part of what the app opens with: its screen's pictures are asked for two cards ahead, and no more", () => {
    expect(code("components/today/SaintStory.tsx")).toContain("story.cards.slice(0, far + 3)");
  });
});

describe("N5: the last card is one word with its face, never a grey box", () => {
  const card = code("components/today/WordCard.tsx");

  it("is a line of the reader's own Florilegium, else a day in the Church's history, else a Desert Father", () => {
    expect(card).toMatch(/const line = lineForDay\(florilegia, todayKey\(day\.today\)\);\s*const event = line \? null : todaysHistoryEvent\(day\.today, style\);/);
    expect(card).toMatch(/if \(line\) return <GatheredBand line=\{line\} \/>;\s*if \(event\) return <HistoryDayBand event=\{event\} \/>;\s*return saying \? <TodaySayingCard saying=\{saying\} \/> : null;/);
  });

  it("wears the look he picked for a Father's words: the face beside them, where they stand, and a way to send them", () => {
    expect(card).toMatch(/<SpeakerBand[\s\S]*face=\{face\}[\s\S]*onShare=/);
  });

  it("is never a word of the day's own saint, who stands at the head of the page", () => {
    expect(card).toContain("(!today || s.speaker !== today)");
  });
});

describe("N32: a verse to learn is a small lesson", () => {
  const card = code("components/today/RememberCard.tsx");

  it("shows how far the reader is in three marks, and its gaps can be tapped one by one", () => {
    expect(card).toMatch(/className="ui-track learn-step">\s*\{\[1, 2, 3\]\.map\(\(n\) => \(\s*<i key=\{n\} data-on=\{n <= step \|\| undefined\} \/>/);
    expect(card).toContain("setGiven({ of: text, at: [...open, i] })");
  });

  it("gives every gap a finger's height, and the word comes on its own plate, so the line never moves", () => {
    const css = read("components/today/learn-card.css");
    expect(css).toMatch(/\.learn-verse:has\(\.learn-word\) \{\s*line-height: 2\.2;/);
    expect(css).toMatch(/\.learn-word \{[^}]*background: var\(--fill\);\s*color: transparent;/);
    expect(css).toMatch(/\.learn-word\[data-on\],\s*\.learn-first \{\s*color: var\(--ink\);/);
  });
});
