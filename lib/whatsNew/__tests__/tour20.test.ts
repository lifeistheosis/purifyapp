// 2.0's guided tour (his word of 2026-12-05: "when you update the app, the first thing that they
// should see is the actual update guided visual ... that says welcome back, whatever the name they
// put, or welcome back just in general ... it also guides the user to each section and also what
// was added. They can also easily skip"), and his yes the same day to its still on plain dark.
// lib/whatsNew/tour.ts (TOUR_2_0), components/whats-new/tour/TourLook.tsx and TourLayer.tsx, and
// the "tour-" rules of app/globals.css. This build's own tour is held here; 1.9's stays as the
// record of 1.9 (./tour.test.ts).

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TourClose, TourTitlePage } from "@/components/whats-new/tour/TourLook";

import { TOURS, highlightSteps, storyKey, tourFor } from "../tour";
import { CURRENT_VERSION, featureRelease } from "../version";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8").split("\r\n").join("\n");
const MESSAGES = path.join(ROOT, "lib/i18n/messages");
const LANGS = fs.readdirSync(MESSAGES).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
const CATALOGS = Object.fromEntries(
  LANGS.map((l) => [l, JSON.parse(fs.readFileSync(path.join(MESSAGES, `${l}.json`), "utf8")) as Record<string, string>]),
);
/** Written by its number, so the character itself is in no file. */
const EM_DASH = String.fromCharCode(0x2014);

const TOUR = tourFor("2.0")!;
const GREETINGS = ["tour.welcomeBack", "tour.welcomeBackPlain"];

describe("the 2.0 tour as data", () => {
  it("is this build's own, for 2.0 and its patches, and greets the reader", () => {
    expect(TOUR.version).toBe("2.0");
    expect(featureRelease(CURRENT_VERSION)).toBe("2.0");
    expect(tourFor(CURRENT_VERSION)).toBe(TOUR);
    expect(tourFor("2.0.1")).toBe(TOUR);
    expect(TOURS[0]).toBe(TOUR);
    expect(TOUR.look).toBe("welcome");
    // 1.8's and 1.9's keep the night they were shown on.
    expect(tourFor("1.9")?.look ?? "night").toBe("night");
    expect(tourFor("1.8")?.look ?? "night").toBe("night");
  });

  it("goes to the bell, the Fathers' notes, Your books and Learn by heart, in the order of the note", () => {
    expect(TOUR.steps.map((s) => s.id)).toEqual(["bell", "notes", "books", "learn"]);
    // The title page names the first three, every reader's.
    expect(TOUR.highlights).toEqual(["bell", "notes", "books"]);
    expect(highlightSteps(TOUR).map((s) => s.id)).toEqual(["bell", "notes", "books"]);
    const ids = TOUR.steps.map((s) => s.id);
    const targets = TOUR.steps.map((s) => s.target);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(targets).size).toBe(targets.length);
    expect(TOUR.steps.some((s) => s.awaiting || s.tryIt)).toBe(false);
  });

  it("goes to pages this build carries, the bell's on Today", () => {
    const at = (id: string) => TOUR.steps.find((s) => s.id === id)!;
    // The bell stands only in the five tabs' own bar (lib/nav/__tests__/tabHeader.test.ts): with no page
    // of its own, a tour taken from What's new found none and passed it over, "1 of 3" on his phone
    // (build 108 note 4). Today carries it, and Today's screen wears the tab bar.
    expect(at("bell").route).toBe("/");
    expect(read("components/today/TodayMobileV3.tsx")).toMatch(/<MobileHeader\b/);
    expect(read("components/mobile/MobileHeader.tsx")).toContain("<NotificationsButton />");
    expect(at("notes").route).toBe("/bible/john/1");
    expect(fs.existsSync(path.join(ROOT, "data/bible/john/1.json"))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, "app/(app)/reading/books"))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, "app/(app)/theology/creed/page.tsx"))).toBe(true);
    // The Creed's page ends on Learn by heart's door to its own set.
    expect(read("app/(app)/theology/creed/page.tsx")).toContain('<LearnSetDoor set="creed"');
  });

  it("names Purify Plus on Learn by heart alone, in every language, and nothing Plus where it is not sold", () => {
    for (const s of TOUR.steps) {
      for (const lang of LANGS) {
        const line = CATALOGS[lang][s.body];
        if (s.id === "learn") expect(line, `${lang} ${s.body}`).toContain("Purify Plus");
        else expect(line, `${lang} ${s.body}`).not.toMatch(/\bPlus\b/);
        expect(CATALOGS[lang][s.title], `${lang} ${s.title}`).not.toMatch(/\bPlus\b/);
        if (s.bodyFree) expect(CATALOGS[lang][s.bodyFree], `${lang} ${s.bodyFree}`).not.toMatch(/\bPlus\b/);
      }
      expect(Boolean(s.bodyFree), s.id).toBe(s.id === "learn");
    }
    const learn = TOUR.steps.find((s) => s.id === "learn")!;
    expect(storyKey(learn, true)).toBe("tour.story.learn");
    expect(storyKey(learn, false)).toBe("tour.story.learnFree");
  });
});

describe("the 2.0 tour's words", () => {
  const lines = TOUR.steps.flatMap((s) => [s.body, ...(s.bodyFree ? [s.bodyFree] : [])]);
  const keys = [TOUR.name, TOUR.line, ...TOUR.steps.map((s) => s.title), ...lines, ...GREETINGS];
  /** The tour's own keys, new with it; the rest are the app's words, reused. */
  const own = [...new Set(keys.filter((k) => k.startsWith("tour.")))];

  it("are in all 21 catalogs, translated, never the English copied", () => {
    expect(LANGS.length).toBe(21);
    for (const lang of LANGS) {
      expect(keys.filter((k) => !CATALOGS[lang][k]?.trim()), lang).toEqual([]);
      if (lang !== "en") expect(own.filter((k) => CATALOGS[lang][k] === CATALOGS.en[k]), lang).toEqual([]);
    }
  });

  it("reuse the app's own titles where it has them", () => {
    expect(TOUR.steps.find((s) => s.id === "books")!.title).toBe("reading.books.title");
    expect(TOUR.steps.find((s) => s.id === "learn")!.title).toBe("you.verse.learn");
  });

  it("are short: a title and one line for each stop", () => {
    for (const s of TOUR.steps) {
      expect(CATALOGS.en[s.title].length, s.title).toBeLessThanOrEqual(34);
      for (const lang of LANGS) expect(CATALOGS[lang][s.title].length, `${lang} ${s.title}`).toBeLessThanOrEqual(56);
    }
    for (const k of lines) {
      expect(CATALOGS.en[k].length, k).toBeLessThanOrEqual(80);
      for (const lang of LANGS) expect(CATALOGS[lang][k].length, `${lang} ${k}`).toBeLessThanOrEqual(110);
    }
    // The story begins and ends as 1.8's and 1.9's did.
    expect(CATALOGS.en[TOUR.steps[0].body]).toMatch(/^It begins with /);
    expect(CATALOGS.en["tour.story.learn"]).toMatch(/^Last, /);
    expect(CATALOGS.en["tour.story.learnFree"]).toMatch(/^Last, /);
  });

  it("greet by name in every language, or plainly, never as a man or a woman", () => {
    for (const lang of LANGS) {
      expect(CATALOGS[lang]["tour.welcomeBack"].split("{name}").length, lang).toBe(2);
      expect(CATALOGS[lang]["tour.welcomeBackPlain"], lang).not.toContain("{");
    }
    // ui.welcomeBack is written for a man in these; the tour's greeting is for anyone.
    const forAMan: Record<string, RegExp> = { es: /Bienvenido/, it: /Bentornato/, pt: /Bem-vindo/, bg: /дошъл/, sr: /дошао/ };
    for (const [lang, word] of Object.entries(forAMan)) {
      for (const k of GREETINGS) expect(CATALOGS[lang][k], `${lang} ${k}`).not.toMatch(word);
    }
  });

  it("hold no em dash, and sit together after 1.9's", () => {
    for (const lang of LANGS) {
      for (const k of own) expect(CATALOGS[lang][k], `${lang} ${k}`).not.toContain(EM_DASH);
      const order = Object.keys(CATALOGS[lang]);
      const at = order.indexOf("tour.welcomeBack");
      expect(order.slice(at, at + own.length).sort(), lang).toEqual([...own].sort());
    }
  });
});

describe("where each stop's element is marked", () => {
  // As ./tour.test.ts reads it: data-tour="x", or given to one element of many.
  const marked = (target: string): string[] => {
    try {
      return execFileSync("git", ["grep", "-l", "-E", `tour=([{][^}]*)?"${target}"`, "--", "app", "components"], { cwd: ROOT, encoding: "utf8" })
        .split("\n")
        .filter(Boolean);
    } catch {
      return [];
    }
  };

  it("is placed for every stop", () => {
    expect(marked("bell")).toContain("components/nav/NotificationsButton.tsx");
    expect(marked("verse")).toContain("components/bible/VerseRow.tsx");
    expect(marked("books")).toContain("components/reading/YourBooks.tsx");
    expect(marked("learn")).toContain("components/learn/LearnSetDoor.tsx");
  });

  it("lights Your books with or without books, and the Creed's door alone", () => {
    const books = read("components/reading/YourBooks.tsx");
    expect(books).toContain('data-your-books="empty" data-tour="books"');
    expect(books).toContain('data-your-books="" data-tour="books"');
    expect(read("components/learn/LearnSetDoor.tsx")).toContain('data-tour={set.id === "creed" ? "learn" : undefined}');
  });
});

describe("the title page and the close", () => {
  // React hoists a preload for the cross ahead of the markup when drawing on a server.
  const draw = (el: ReactElement) => renderToStaticMarkup(el).replace(/^(<link rel="preload"[^>]*>)+/, "");
  const noop = () => {};
  const WORDS = { see: "See what's new", skip: "Skip", next: "Next", back: "Back", done: "Done" };
  const title = (greeting: string | undefined, entrance: "intro" | "own") =>
    draw(
      createElement(TourTitlePage, {
        brand: "Purify",
        version: "2.0",
        greeting,
        line: "Your first weeks, kept day by day, and many more of the Fathers.",
        highlights: ["One bell for everything", "The Fathers, told briefly", "Your books"],
        words: WORDS,
        titleId: "t",
        entrance,
        crossSrc: "/purify-cross-mark.png",
        onSee: noop,
        onSkip: noop,
      }),
    );

  it("greets the reader large where the number stood, under Purify and the number small", () => {
    const html = title("Welcome back, Maria", "own");
    expect(html).toMatch(/<p class="tour-brand"[^>]*>Purify 2\.0<\/p>/);
    expect(html).toMatch(/<h2 id="t" class="tour-greeting"[^>]*>Welcome back, Maria<\/h2>/);
    expect(html).toMatch(/<p class="tour-release"[^>]*>Your first weeks/);
    expect(html).not.toContain("tour-version");
  });

  it("stands on plain dark: the cross alone, and over the intro its stars and horizon only to fade", () => {
    const own = title("Welcome back", "own");
    expect(own).toContain('data-ground="plain"');
    expect(own).toContain('class="tour-cross"');
    expect(own).not.toContain("tour-stars");
    expect(own).not.toContain("tour-horizon");
    const intro = title("Welcome back", "intro");
    expect(intro).toContain('data-ground="plain"');
    expect(intro).toContain("tour-stars");
    const css = read("app/globals.css");
    expect(css).toMatch(/\.tour-night\[data-ground="plain"\]\[data-entrance="intro"\] :is\(\.tour-stars, \.tour-horizon\) \{\s*animation: tour-fade-out 700ms/);
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \.tour-night\[data-ground="plain"\] :is\(\.tour-stars, \.tour-horizon\) \{\s*display: none;/);
    expect(css).toMatch(/\.tour-greeting \{[^}]*font-size: 34px;[^}]*overflow-wrap: anywhere;/);
  });

  it("keeps 1.9's night and number where there is no greeting", () => {
    const html = title(undefined, "own");
    expect(html).not.toContain("data-ground");
    expect(html).toContain("tour-stars");
    expect(html).toMatch(/<p class="tour-version"[^>]*>2\.0<\/p>/);
  });

  it("closes on plain dark too", () => {
    const close = (plain: boolean) =>
      draw(createElement(TourClose, { title: "That was 2.0", line: "The story stays in What's new, under the bell {bell}.", signature: "Edgar", words: WORDS, titleId: "c", crossSrc: "/purify-cross-mark.png", plain, onDone: noop }));
    expect(close(true)).toContain('data-ground="plain"');
    expect(close(true)).not.toContain("tour-stars");
    expect(close(false)).toContain("tour-stars");
  });

  it("takes the name from the account on the device, with no network, and greets plainly without one", () => {
    const layer = read("components/whats-new/tour/TourLayer.tsx");
    expect(layer).toContain("const meta = (readLocalSessionUser()?.user_metadata ?? {}) as { display_name?: unknown };");
    expect(layer).toContain('return name ? t("tour.welcomeBack", { name }) : t("tour.welcomeBackPlain");');
    expect(layer).toContain('greeting={tour.look === "welcome" ? greeting : undefined}');
    expect(layer).toContain('plain={tour.look === "welcome"}');
  });
});

describe("the stops' words read on every palette", () => {
  // Where the page stands and its title ("1 of 4 · One bell for everything"), and Skip, are the
  // ink at a share over the foot's ground, the palette's night. Found on the 2.0 stills: 3.1:1 on
  // Light and 4.2:1 on Candlelight at 52%, and Skip 4.4:1 on Light at 64% (4.5:1 is the floor).
  const css = read("app/globals.css");
  const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (rgb: number[]) => {
    const [r, g, b] = rgb.map((v) => {
      const c = v / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: number[], b: number[]) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  /** A palette's night and ink, from the first block of its rules that sets both. */
  const palette = (selector: string) => {
    let from = 0;
    for (;;) {
      const at = css.indexOf(`${selector} {`, from);
      expect(at, selector).toBeGreaterThan(-1);
      const body = css.slice(at, css.indexOf("}", at));
      const night = body.match(/--color-night:\s*(#[0-9a-f]{6})/i)?.[1];
      const paper = body.match(/--color-paper:\s*(#[0-9a-f]{6})/i)?.[1];
      if (night && paper) return { night: hex(night), paper: hex(paper) };
      from = at + 1;
    }
  };
  const PALETTES = {
    // The default, Dark, is the theme's own (Tailwind's @theme block).
    Dark: palette("@theme"),
    Candlelight: palette('html[data-reading-mode="candlelight"]'),
    Monastery: palette('html[data-reading-mode="monastery"]'),
    Black: palette('html[data-reading-mode="black"]'),
    Light: palette('html[data-reading-mode="parchment"]'),
  };
  /** The share of ink a rule's own block (not a group it is listed in) gives its words. */
  const share = (rule: string) => {
    // Its own block: the selector alone on its line, not the last of a group ("a,\nb {").
    let at = css.indexOf(`\n${rule} {`);
    while (at > -1 && css[at - 1] === ",") at = css.indexOf(`\n${rule} {`, at + 1);
    expect(at, rule).toBeGreaterThan(-1);
    const body = css.slice(at, css.indexOf("}", at));
    const m = body.match(/color: color-mix\(in srgb, var\(--color-paper\) (\d+)%, transparent\);/);
    expect(m, rule).not.toBeNull();
    return Number(m![1]) / 100;
  };

  for (const rule of [".tour-page-k", ".tour-quiet"]) {
    it(`${rule} reaches 4.5:1 on all five`, () => {
      const k = share(rule);
      for (const [name, { night, paper }] of Object.entries(PALETTES)) {
        const ink = paper.map((v, i) => v * k + night[i] * (1 - k));
        expect(ratio(ink, night), `${rule} on ${name}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});

// Found on the first stop's still in Arabic (2026-12-05): checkMock's mirror rule, read over the
// whole screen for the first time, flagged the tour's tap guards and the unread dot on Discover's tab.
describe("the first stop in a right-to-left language", () => {
  it("allows the tap guards by name and reason: they stand where the lit thing was measured", () => {
    const layer = read("components/whats-new/tour/TourLayer.tsx");
    const guard = layer.slice(layer.indexOf("blockers.map("), layer.indexOf('className="tour-block"') + 400);
    expect(guard).toContain('data-mock-allow="mirror"');
    expect(guard).toMatch(/data-mock-why="takes a tap round the thing the tour lights[^"]+"/);
  });

  it("puts the unread dots at the glyph's end, so they cross to its other side in Arabic", () => {
    const inbox = read("components/community/NotificationsInbox.tsx");
    const unread = inbox.slice(inbox.indexOf("export function UnreadDot"), inbox.indexOf("export const KIND_KEYS"));
    expect(unread).toContain("absolute -end-0.5 -top-0.5");
    expect(inbox).toContain("reader-lit absolute -end-0.5 -top-0.5");
    expect(inbox).not.toMatch(/absolute -right-0\.5 -top-0\.5/);
  });
});
