// Orthodox History, held to the owner's note 20 of 2026-10-16: "The
// interactive timeline's colored era backgrounds need redoing; it still uses
// the red dot ... every section is barely written; it needs better structure
// and photos." And to his patterns of the same day: one top bar, movable
// sheets, no generic AI look (the striped box, the sparkle, the red dot,
// gradient words, all-caps labels, arrows set as characters, coloured bands).
//
// Since 2.2 (N16: "i want structure, simplicity, and better formatting and
// flow") the one long list, its filter and its slider are gone: the history is
// eleven ages, each a page of its events (lib/history/__tests__/ages.test.ts).
//
// What a reader would notice if this broke: a colour wash behind an age, an
// arrow or a star drawn as a character, a gold toggle, History under two bars
// in the apps, a picture the apps try to find in their own bundle, or a word
// in English on a Greek screen.
//
// This reads the source. How the built app draws it is section 42 of
// scripts/export-walk.mjs.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { CERTAINTY_LEVELS, EVENT_CATEGORIES, HISTORY_ERAS } from "@/lib/history/events";
import { wholePlateWidth } from "@/lib/history/media";
import { partJumpTop } from "@/lib/history/scroll";
import { LOCALES } from "@/lib/i18n/locales";
import { STREAMED_ROOTS } from "@/lib/media/streamed";

const root = join(__dirname, "..", "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");
/** A file's code without its notes, so a note about the old way is not read as the way. */
const code = (path: string) =>
  read(path)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "");

const COMPONENTS = ["components/history", "components/history/line"].flatMap((dir) =>
  readdirSync(join(root, dir))
    .filter((f) => f.endsWith(".tsx") || f.endsWith(".ts"))
    .map((f) => `${dir}/${f}`),
);
// No loading.tsx, on purpose: see "arrives whole and still" below.
const AGE = "app/(app)/history/ages/[age]/page.tsx";
const LINES = "app/(app)/history/apostolic-succession";
const PAGES = [
  "app/(app)/history/page.tsx",
  AGE,
  "app/(app)/history/[slug]/page.tsx",
  // The twelve Churches, one Church's line, and a man's page on the website and in the apps (N17).
  `${LINES}/page.tsx`,
  `${LINES}/[church]/page.tsx`,
  `${LINES}/[church]/[man]/page.tsx`,
  `${LINES}/[church]/man/page.tsx`,
];
const FILES = [...COMPONENTS, ...PAGES];
/** The pages' own names: the front's, an age's, an event's, the lines' and a Church's (each in its page), and a bishop's. */
const OWN_TITLE = new Set([
  "app/(app)/history/page.tsx",
  "components/history/AgePage.tsx",
  "components/history/EventArticle.tsx",
  `${LINES}/page.tsx`,
  `${LINES}/[church]/page.tsx`,
  "components/history/line/Man.tsx",
]);
/** The front and the page of an age. */
const FRONT = code("components/history/HistoryFront.tsx");
const AGE_PAGE = code("components/history/AgePage.tsx");
/** What the pages share: an age's years, an event as a row; and a picture in its frame. */
const PIECES = code("components/history/AgePieces.tsx");
const FRAMED = code("components/history/Framed.tsx");
const AGES_CSS = read("components/history/ages.css").replace(/\/\*[\s\S]*?\*\//g, "");

describe("Orthodox History's look", () => {
  it("has no colour per era, no red dot and no retired face", () => {
    expect(existsSync(join(root, "components", "history", "eraHue.ts")), "eraHue.ts").toBe(false);
    for (const file of FILES) {
      const source = code(file);
      expect(source, `${file}: crimson`).not.toMatch(/\b(?:bg|border|text|ring)-crimson\b/);
      expect(source, `${file}: an era's hue`).not.toMatch(/era-hue|ERA_HUE|cinema-|account-(?:atmosphere|dropcap|ornament|reveal|parallax|slide)/);
      expect(source, `${file}: the retired display face`).not.toMatch(/font-display-serif/);
      expect(source, `${file}: gold`).not.toMatch(/\b(?:text|bg|border|ring)-(?:gold|yellow|amber|premium)\b/);
      expect(source, `${file}: a side stripe`).not.toMatch(/\bborder-[lrse]-(?:2|4)\b/);
      expect(source, `${file}: gradient words`).not.toMatch(/bg-clip-text/);
      expect(source, `${file}: capitals by CSS`).not.toMatch(/\buppercase\b/);
      expect(source, `${file}: letter-spaced labels`).not.toMatch(/tracking-(?:wide|wider|widest)\b/);
      expect(source, `${file}: a sparkle`).not.toMatch(/\bSparkle\b/);
    }
    const css = read("app/globals.css");
    expect(css).not.toMatch(/\.cinema-era|\.account-atmosphere|\.account-ornament|\.history-marker-in/);
    const history = css.slice(css.indexOf("/* ============================== History"), css.indexOf("/* ── Gift box"));
    expect(history, "the History rules name no crimson").not.toMatch(/crimson/);
  });

  it("draws its marks and never sets a character in their place", () => {
    // Arrows, chevrons, checks, daggers, triangles, stars and the era
    // ornaments of 1.6, and the decorative curly quote, written as their
    // codes so this file holds none of them.
    const glyphs = [
      0x2192, 0x2190, 0x203a, 0x2039, 0x2713, 0x2020, 0x25b3, 0x25b2, 0x2605, 0x2726, 0x2629, 0x2720, 0x2756,
      0x2736, 0x25c6, 0x2727, 0x2724, 0x273a, 0x271a, 0x25c8, 0x201c,
    ].map((c) => String.fromCharCode(c));
    for (const file of FILES) {
      const source = code(file);
      for (const g of glyphs) expect(source.includes(g), `${file} draws ${g}`).toBe(false);
    }
  });

  it("moves only behind the app's motion switch", () => {
    for (const file of FILES) {
      const source = code(file);
      for (const m of source.matchAll(/(?<![\w:-])(transition(?:-[a-z]+)?|animate-[a-z-]+|duration-\d+)(?![\w-])/g)) {
        expect(m[1], `${file}: ${m[1]} outside motion-safe:`).toBe("");
      }
    }
    const css = read("app/globals.css");
    // The picture's slow pan exists only under the switch.
    expect(css).toMatch(/:where\(\[data-motion="full"\]\) \.history-pan \{/);
    expect(css).not.toMatch(/^\.history-pan\s*\{/m);
  });
});

describe("the ages", () => {
  it("are one list in the order of time, every one a door to its page, with a picture, its years and its name", () => {
    expect(FRONT).toContain("{HISTORY_ERAS.map((era, i) => (");
    expect(FRONT).toMatch(/<ol className="history-ages"/);
    // A real link, for a search engine and a reader without script.
    expect(FRONT).toContain('<Link href={ageHref(era)} className="history-age tap-press">');
    expect(FRONT.indexOf("<Plate")).toBeLessThan(FRONT.indexOf("<AgeYears era={era} />"));
    expect(FRONT.indexOf("<AgeYears era={era} />")).toBeLessThan(FRONT.indexOf('<TileName k={eraKey(era, "label")} />'));
    // The beginning and today stand as wide as the page; the ages between them stand two to a row on a phone.
    expect(AGES_CSS).toMatch(/\.history-ages > :is\(:first-child, :last-child\) \{\s*grid-column: 1 \/ -1;/);
    expect(AGES_CSS).toMatch(/\.history-ages \{\s*--in-row: 2;/);
  });

  it("ask nothing before they show it: no filter, no slider, no field, no sheet and no pill", () => {
    for (const file of [...COMPONENTS, ...PAGES]) {
      if (/EventPartsNav|EventThread|EventJourney|Succession/.test(file)) continue;
      expect(code(file), file).not.toMatch(/<Sheet\b|<SearchField\b|<input\b|ui-chip|ui-choice|rounded-full/);
    }
    for (const gone of ["HistoryTimelinePage", "TimelineCore", "TimelineFilters", "CenturyScrubber", "EraJumpList", "HistorySearch", "EventPeekSheet"]) {
      expect(existsSync(join(root, "components", "history", `${gone}.tsx`)), gone).toBe(false);
    }
    expect(read("app/globals.css")).not.toMatch(/\.history-(?:cv|node|scrubber|era)\b(?!-head)/);
  });

  it("read on from the first to today: an age's page ends with the next one", () => {
    expect(AGE_PAGE).toContain("<Later era={era} />");
    expect(AGE_PAGE).toContain("<Link href={next ? ageHref(next) : LITURGY_TODAY.href}");
    // The age opens with its first event, large; the others are rows, each with its picture, its title and its date.
    expect(AGE_PAGE).toContain("const [first, ...rest] = ageEvents(era);");
    expect(AGE_PAGE).toMatch(/<Opening event=\{first\} \/>\s*\{rest\.map\(/);
    expect(AGE_PAGE).toContain("<EventRow event={event} first={i < 3} />");
    expect(PIECES).toContain('className="ui-row history-event"');
  });

  it("read on from the foot of every event too, in the same rows: what led here, what flowed from it, earlier, later", () => {
    const foot = code("components/history/EventRelations.tsx");
    expect(foot.match(/<EventRow event=\{event\} \/>/g)).toHaveLength(2);
    for (const key of ["study.history.whatLedHere", "study.history.whatFlowed", "study.history.earlier", "study.history.later"]) expect(foot, key).toContain(`"${key}"`);
    expect(foot).not.toMatch(/border-t|truncate/);
  });

  it("set every name whole, wrapping if it must, and stand one to a row where the letters are too large for two", () => {
    for (const source of [FRONT, AGE_PAGE, AGES_CSS]) expect(source).not.toMatch(/truncate|line-clamp|text-overflow|ellipsis/);
    // A long word goes to a line of its own before it is parted ("Imperial and con-ciliar" beside an empty line; the Overseer's find).
    for (const file of COMPONENTS) {
      const names = code(file).match(/className="history-age-name"/g)?.length ?? 0;
      expect(code(file).match(/className="history-age-name">\s*<TileName k=/g)?.length ?? 0, file).toBe(names);
    }
    expect(FRONT).toContain("<TileName k=");
    expect(AGES_CSS).toMatch(/\.history-long-word \{\s*display: inline-block;\s*max-width: 100%;\s*overflow-wrap: anywhere;\s*hyphens: auto;/);
    expect(AGES_CSS.match(/hyphens: auto/g)).toHaveLength(1);
    expect(AGES_CSS).toContain("120px * var(--letters, 1)");
  });

  it("keep the years beside an age: its name and its words stay at the side on a computer while its events pass", () => {
    expect(AGES_CSS).toMatch(/\.history-age-head \{\s*position: sticky;\s*top: calc\(var\(--history-sticky-top\)/);
    expect(code(AGE)).toContain('className="history-page history-line"');
  });

  it("wear their own bar, in the apps too, and not the back bar as well", () => {
    expect(code("app/(app)/history/page.tsx")).toMatch(
      /<MobileTopBar titleKey="nav\.discoverMenu\.history" back backFallback="\/discover" revealTitleOn="history-title" trailing=\{<SectionInfo section="history" \/>\} \/>/,
    );
    expect(code("app/(app)/history/page.tsx")).toContain('id="history-title"');
    expect(code(AGE)).toMatch(
      /<MobileTopBar titleKey=\{eraKey\(age, "label"\)\} shortTitleKey=\{eraKey\(age, "short"\)\} back backFallback="\/history" revealTitleOn="age-title" trailing=\{<SectionInfo section="history" \/>\} \/>/,
    );
    expect(AGE_PAGE).toContain('id="age-title"');
    const event = code("app/(app)/history/[slug]/page.tsx");
    expect(event).toMatch(
      /<MobileTopBar\s+title=\{meta\.shortTitle \?\? meta\.title\}\s+back\s+backFallback="\/history"\s+revealTitleOn="event-title"\s+trailing=\{<EventBarActions meta=\{meta\} \/>\}\s+\/>/,
    );
    const backBar = read("lib/nav/backBar.ts");
    for (const pattern of ["/^\\/history$/,", "/^\\/history\\/[^/]+$/,", "/^\\/history\\/ages\\/[^/]+$/,"]) expect(backBar, pattern).toContain(pattern);
  });

  it("arrive whole and still: written before they are asked for, no loading screen, the first pictures with the page", () => {
    // The owner's note 66 of build 80: "when you're on Discover section and
    // then you click the historical timeline ... there's like a frame where
    // it bugs in". What moved there read the device after the page was drawn.
    // Nothing on these pages asks the device anything.
    expect(existsSync(join(root, "app", "(app)", "history", "loading.tsx")), "a loading screen").toBe(false);
    for (const file of ["components/history/HistoryFront.tsx", "components/history/AgePage.tsx", "components/history/AgePieces.tsx"]) {
      expect(read(file), file).not.toMatch(/^"use client"/m);
      expect(code(file), file).not.toMatch(/useEffect|useState|window\./);
    }
    // A page waits for a picture that is not lazy and says nothing of its arrival (React's own rule).
    expect(FRAMED).toContain('<img src={src} alt={alt} decoding="async" fetchPriority={lead ? "high" : undefined} />');
    expect(FRAMED).toContain('<ArrivingImage src={src} alt={alt} loading="lazy" decoding="async" />');
    expect(FRONT).toContain("first={at < ON_THE_FIRST_SCREEN}");
    expect(AGE_PAGE).toMatch(/lands\s+first\s+lead/);
  });

  it("carry the picture that was tapped: front, age, event, and back", () => {
    expect(FRONT).toContain("carry={eventCarry(event.slug)}");
    expect(AGE_PAGE).toContain("carry={eventCarry(event.slug)}");
    expect(PIECES).toContain("carry={eventCarry(event.slug)}");
    expect(FRAMED).toContain("data-carry={carry} data-carry-into={lands ? carry : undefined}");
    expect(code("app/(app)/history/[slug]/page.tsx")).toContain("carry={eventCarry(meta.slug)}");
    const plate = code("components/history/EventPlate.tsx");
    // Whatever shape the event's picture has, its frame is where the small one lands.
    expect(plate.match(/data-carry-into=\{carry\}/g)).toHaveLength(3);
    // And the page waits for it, so it lands sharp: React is told of no arrival of the page's first picture.
    expect(plate).toMatch(/onLoad=\{\s*priority\s*\? undefined/);
    expect(plate).toContain("const [arrived, setArrived] = useState(priority && inside);");
  });
});

describe("an event's page", () => {
  it("is in four parts, our words in DM Sans and the Church's own in Lora italic", () => {
    const article = code("components/history/EventArticle.tsx");
    for (const key of ["study.history.whatHappened", "study.history.part.matters", "study.history.part.people", "study.history.sources"]) {
      expect(article, key).toContain(`"${key}"`);
    }
    expect(article).toContain("<EventPartsNav");
    expect(article).toContain("<EventPeople");
    // On a computer each grows with the window (2.0, lib/ui/desktopReading.ts), so the class may be a template.
    expect(article).toMatch(/<blockquote className=\{?[`"]font-serif text-body italic/);
    expect(article).toMatch(/<p data-mk-text=\{at \? "" : undefined\} className=\{?[`"]font-sans text-body/);
    // One h1, the event's title.
    expect((article.match(/<h1\b/g) ?? []).length).toBe(1);
    for (const file of FILES.filter((f) => !OWN_TITLE.has(f))) {
      expect(code(file), file).not.toMatch(/<h1\b/);
    }
  });

  it("carries Share and Save in its bar, so its head is the date and place, the title and the summary", () => {
    // The owner's note 67 of build 80: "Optimize the share in the bookmark
    // button. In the individual historical timeline event. Because they're
    // just floating there." A Share pill and a bookmark stood in a row of
    // their own under the summary. They are a pair of the bar's 44px icon
    // buttons now, after its search, as on a doctrine's page and a council's.
    expect(code("app/(app)/history/[slug]/page.tsx")).toContain("trailing={<EventBarActions meta={meta} />}");
    const article = code("components/history/EventArticle.tsx");
    const head = article.slice(article.indexOf("export function EventHeader"), article.indexOf("export function EventBarActions"));
    expect(head).toContain('id="event-title"');
    expect(head).not.toMatch(/<ShareButton|<BookmarkEventButton/);
    const bar = article.slice(article.indexOf("export function EventBarActions"), article.indexOf("export function EventArticle"));
    expect(bar).toMatch(/<ShareButton[^>]*\bround\b[\s\S]*<BookmarkEventButton/);
    expect(bar).toContain('className="border-0 bg-transparent text-paper/70 hover:text-paper"');
    const save = code("components/history/BookmarkEventButton.tsx");
    // The top bar's one plate, h-11 w-11 (components/nav/topPlate.ts, build 89 note 15).
    expect(save).toContain("`tap-press ${TOP_PLATE} ");
    // It knows its state in the first frame: no gate that draws it unsaved first.
    expect(save).not.toMatch(/useEffect|useState|mounted/);
    // Saved, its drawing is filled.
    expect(save).toContain("filled={saved} />");
  });

  it("lands a tapped part at the foot of the pinned row of parts", () => {
    // Sources, 7,712px down the page on a 360px phone, under a row pinned at
    // 51px and 74px tall: the page scrolls 7,587px and the part starts at
    // 125px, on the row's foot. The export walk of 2026-10-17 found it 74px
    // lower, The people's pill filled.
    expect(partJumpTop({ scrollY: 0, partTop: 7712, rowTop: 51, rowHeight: 74 })).toBe(7587);
    expect(partJumpTop({ scrollY: 7000, partTop: 712, rowTop: 51, rowHeight: 74 })).toBe(7587);
    // Never above the top of the page.
    expect(partJumpTop({ scrollY: 0, partTop: 60, rowTop: 51, rowHeight: 74 })).toBe(0);
    // The row's taps use it: scrollIntoView added the page's scroll padding.
    const nav = code("components/history/EventPartsNav.tsx");
    expect(nav).toContain("partJumpTop(");
    expect(nav).not.toContain("scrollIntoView");
  });

  it("has the room to land its last parts on a tall screen, and pins its row under the bar", () => {
    // The owner's iPad, 1.7 on TestFlight: a page scrolls no further than it
    // is long, and on a tall screen a shorter account ran out of page under
    // The people and Sources, so a tap stopped at the page's foot (section 43
    // of scripts/export-walk.mjs taps them on every iPad).
    const css = read("app/globals.css");
    expect(css).toMatch(/\.history-part:last-of-type \{\n position: relative;\n\}/);
    const room = /\.history-part:last-of-type::after \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(room).toMatch(/content: "";/);
    expect(room).toMatch(/position: absolute;/);
    expect(room).toMatch(/top: 0;/);
    expect(room).toMatch(/height: calc\(100vh - var\(--history-sticky-top\) - 3\.5rem\);/);
    expect(room).toMatch(/pointer-events: none;/);
    // The 3.5rem is the row, a pixel or two short: py-2 and a choice 44 tall.
    const nav = code("components/history/EventPartsNav.tsx");
    expect(nav).toContain('"history-era-head -mx-5 px-5 py-2');
    expect(nav).toMatch(/<ul className="ui-choice /);
    // Every part is a section of the article, and Sources is the last.
    const article = code("components/history/EventArticle.tsx");
    expect(article).toMatch(/<section id=\{id\} aria-labelledby=\{`\$\{id\}-title`\} className="history-part mt-12">/);
    const parts = article.slice(article.indexOf("<EventPartsNav"));
    expect(parts.lastIndexOf("<Part id=")).toBe(parts.indexOf("<Part id={PART_IDS.sources}"));
    // In the apps the bar is 3rem and the status bar's inset (.topbar-safe);
    // at 3rem alone the row slid under it, 24px on an iPad.
    expect(css).toMatch(/html\.is-native \.history-line \{\n --history-sticky-top: calc\(3rem \+ var\(--inset-top\)\);\n\}/);
    expect(css).toMatch(/html\.is-native \.topbar-safe \{\n padding-top: var\(--inset-top\);\n height: calc\(3rem \+ var\(--inset-top\)\);/);
  });

  it("shows its pictures to every reader, moving and all, and keeps Plus for the Thread (1.9)", () => {
    // The owner, 2026-11-06: "I want images on for everyone", always in full
    // dress. The pan and the more pictures were Immersive History until 1.9;
    // Plus's history is now the Thread (components/history/EventThread.tsx).
    const page = code("app/(app)/history/[slug]/page.tsx");
    expect(page).toContain("<EventPictures");
    const pictures = code("components/history/EventPictures.tsx");
    expect(pictures).toContain("<EventPlate picture={picture} carry={carry} pan priority />");
    expect(pictures).not.toMatch(/PlusMark|upgrade\.open|usePlusFeatures/);
    expect(code("components/councils/CouncilHero.tsx")).not.toContain("usePlusFeatures");
    expect(code("components/history/EventThread.tsx")).toContain('upgrade.open("history")');
    expect(existsSync(join(root, "components", "history", "ImmersivePreviewCard.tsx"))).toBe(false);
    expect(existsSync(join(root, "components", "history", "EventHero.tsx"))).toBe(false);
  });
});

describe("History's pictures", () => {
  it("are the website's, asked for by the apps, and never named in a component", () => {
    expect(STREAMED_ROOTS).toContain("/history/media/");
    for (const file of FILES) {
      expect(code(file), `${file} names a picture's path`).not.toContain("/history/media/");
    }
  });

  it("hold their place before they arrive, so the account under them never moves", () => {
    // A whole picture's frame waited for the picture to learn its size: a
    // line 24px tall, then 464px. An iPad keeps no place when a page grows
    // above it, so a part tapped to in that moment fell 440px (1.7.1).
    expect(wholePlateWidth({ width: 941, height: 1200 })).toBe("min(100%, 941px, calc(min(58svh, 440px) * 941 / 1200))");
    // Under a step of the account, shorter, and as still (build 93 note 5).
    expect(wholePlateWidth({ width: 941, height: 1200 }, "200px")).toBe("min(100%, 941px, calc(200px * 941 / 1200))");
    const plate = code("components/history/EventPlate.tsx");
    // The frame gives the height too, by the picture's proportions; until 2.1 the picture did, and one that
    // failed gave none in the iPhone's engine (lib/ui/__tests__/pictureStaysOffline.test.ts).
    expect(plate).toContain("style={{ width: wholePlateWidth(picture, tallest), aspectRatio: `${picture.width} / ${picture.height}` }}");
    expect(plate).not.toMatch(/\b[wh]-auto\b/);
    expect(plate).toContain("width={picture.width}");
    expect(plate).toContain("height={picture.height}");
    // A wide picture's frame was 16:9 from the start.
    expect(plate).toContain("relative aspect-[16/9] w-full");
  });

  it("never show half arrived: a blurred preview first, the picture once whole and decoded (1.7.2)", () => {
    const plate = code("components/history/EventPlate.tsx");
    expect(plate).toContain("src={picture.preview}");
    expect(plate).toContain("e.currentTarget.decode().then(done, done)");
    expect(plate).toContain('arrived ? "opacity-100" : "opacity-0"');
    // The fade follows the app's motion switch, never the system's.
    expect(plate).toContain("motion-safe:transition-opacity");
    expect(plate).toContain('<source type="image/avif" srcSet={picture.avif} />');
    // An AVIF the website lacks falls back to the JPEG instead of losing the picture.
    expect(plate).toContain('e.currentTarget.currentSrc.endsWith(".avif")) setJpegOnly(true)');
  });
});

describe("History's words", () => {
  const en = JSON.parse(read("lib/i18n/messages/en.json")) as Record<string, string>;
  const registry: [string, string][] = [
    ...HISTORY_ERAS.flatMap((e) => [
      [`study.history.era.${e.id}.label`, e.label],
      [`study.history.era.${e.id}.short`, e.shortLabel],
      [`study.history.era.${e.id}.blurb`, e.blurb],
    ] as [string, string][]),
    ...EVENT_CATEGORIES.flatMap((c) => [
      [`study.history.category.${c.id}.label`, c.label],
      [`study.history.category.${c.id}.description`, c.description],
    ] as [string, string][]),
    ...CERTAINTY_LEVELS.flatMap((c) => [
      [`study.history.certainty.${c.id}.label`, c.label],
      [`study.history.certainty.${c.id}.gloss`, c.gloss],
    ] as [string, string][]),
  ];

  it("in English are the registry's English, letter for letter", () => {
    for (const [key, english] of registry) expect(en[key], key).toBe(english);
  });

  it("are in every language, with no arrow and no em dash", () => {
    const keys = [
      ...registry.map(([k]) => k),
      "study.history.countLine.other",
      "study.history.continueAt",
      "study.history.chooseEra",
      "study.history.eraCount.other",
      "study.history.timelineLabel",
      "study.history.filterWithCount",
      "study.history.shownCount",
      "study.history.noMatch",
      "study.history.part.matters",
      "study.history.part.people",
      "study.history.pill.story",
      "study.history.pill.meaning",
      "study.history.pill.people",
      "study.history.pill.sources",
      "study.history.partsNav",
      "study.history.howSure",
      "study.history.inScripture",
      "study.history.rel.councils",
      "study.history.rel.theology",
      "study.history.rel.heresies",
      "study.history.earlier",
      "study.history.later",
      "study.history.inEnglish",
      "study.history.pictures",
      "study.history.pictureOf",
      "study.history.viewInHistory",
    ];
    for (const { code: locale } of LOCALES) {
      // The catalog itself, not the merged one, which would lend English.
      const m = JSON.parse(read(`lib/i18n/messages/${locale}.json`)) as Record<string, string>;
      for (const key of keys) {
        expect(m[key]?.trim(), `${locale} ${key}`).toBeTruthy();
        expect(m[key]?.includes(String.fromCharCode(0x2014)), `${locale} ${key}: em dash`).toBe(false);
      }
      for (const [key, value] of Object.entries(m)) {
        if (!key.startsWith("study.history.")) continue;
        expect(value, `${locale} ${key}: an arrow`).not.toMatch(/[←→]/);
      }
      // The words retired with the 1.6 timeline are gone.
      for (const gone of ["study.eventsAcross", "study.erasCouncilsAndSchismsSaints", "study.continueExploring", "study.history.openFullAccountArrow", "study.history.viewInHistoryArrow", "study.exploreTheInteractiveTimeline"]) {
        expect(m[gone], `${locale} still has ${gone}`).toBeUndefined();
      }
    }
  });
});
