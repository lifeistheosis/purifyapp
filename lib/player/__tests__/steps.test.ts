// The player's previous, next and Read (1.8): drawn in the owner's round 8 A
// (Homebase/boards/purify-master/variants/08-player), left out of the first
// 1.8 build for want of anything behind them, built with his "add
// everything we left out" of 2026-10-28.
//
// What a reader would notice if this broke: a next that leads to a chapter
// with no recording, or past Revelation; a previous before Matthew 1; a chant
// stepping to a version that cannot play; Read opening the wrong chapter, or
// the chapter at its top instead of at the verse being read.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { BOOKS } from "@/lib/bible/books";
import { chapterSteps, chantVersionOf, playingOf, readHref, shareHref, versionSteps } from "@/lib/player/steps";
import { hasReadAloud } from "@/lib/readAloud/chapters";

const root = join(__dirname, "..", "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");

describe("what is playing", () => {
  it("knows a chapter read aloud, from the bucket and from a copy saved on the phone", () => {
    expect(playingOf("https://audio.purifyapp.net/read/john/1.mp3")).toEqual({ kind: "chapter", book: "john", chapter: 1 });
    expect(playingOf("https://localhost/_capacitor_file_/data/files/audio/read/1-john/5.mp3")).toEqual({ kind: "chapter", book: "1-john", chapter: 5 });
  });

  it("knows a chant, by where its recordings are, in the apps and on the website", () => {
    expect(playingOf("/audio/chants/prayer-rope-anthem/fr.mp3")).toEqual({ kind: "chant", slug: "prayer-rope-anthem" });
    expect(playingOf("https://purifyapp.net/audio/chants/prayer-rope-anthem/ar.mp3")).toEqual({ kind: "chant", slug: "prayer-rope-anthem" });
    // 1.8: a recording in Purify's bucket, the same address everywhere.
    expect(playingOf("https://audio.purifyapp.net/chants/psalm-135/el.mp3")).toEqual({ kind: "chant", slug: "psalm-135" });
  });

  it("knows a chant by the library's index too, wherever its recording is kept", () => {
    const rows = [{ slug: "anthem", variants: [{ id: "en", audio: { src: "/audio/anthem-en.mp3" } }] }];
    expect(playingOf("/audio/anthem-en.mp3", rows)).toEqual({ kind: "chant", slug: "anthem" });
    expect(chantVersionOf("https://purifyapp.net/audio/anthem-en.mp3", rows)?.variant.id).toBe("en");
    expect(chantVersionOf("/audio/other.mp3", rows)).toBeNull();
  });

  it("knows the verse of the day read alone, every one there is, and opens and shares its chapter at that verse", () => {
    expect(playingOf("https://purifyapp.net/audio/listen/verse/1-peter-2-9-75fa6748.mp3")).toEqual({ kind: "verse", book: "1-peter", chapter: 2, verse: 9 });
    const sounds = readdirSync(join(root, "public/audio/listen/verse")).filter((f) => f.endsWith(".mp3"));
    expect(sounds.length).toBeGreaterThan(20);
    for (const sound of sounds) {
      const verse = playingOf(`/audio/listen/verse/${sound}`);
      if (verse?.kind !== "verse") throw new Error(`${sound} is no verse`);
      expect(BOOKS.some((b) => b.slug === verse.book && verse.chapter <= b.chapters), sound).toBe(true);
      expect(readHref(verse), sound).toBe(`/bible/${verse.book}/${verse.chapter}#v${verse.verse}`);
      expect(shareHref(verse), sound).toBe(readHref(verse));
    }
    // A few seconds long: Play alone, the places either side of it kept.
    expect(read("components/player/PlayerSteps.tsx")).toContain("onSkip={verse ? undefined : skipBy}");
    expect(read("components/player/Transport.tsx")).toContain('<span aria-hidden className="h-12 w-12 shrink-0" />');
  });

  it("is nothing it does not know", () => {
    expect(playingOf(null)).toBeNull();
    expect(playingOf("/audio/ambience/rain.mp3")).toBeNull();
  });
});

describe("previous and next, for the Bible read aloud", () => {
  it("steps to the chapter before and after", () => {
    expect(chapterSteps("john", 1, hasReadAloud)).toEqual({ previous: { book: "luke", chapter: 24 }, next: { book: "john", chapter: 2 } });
    expect(chapterSteps("john", 21, hasReadAloud).next).toEqual({ book: "acts", chapter: 1 });
  });

  it("has nothing before Matthew 1, whose neighbour has no recording, and nothing after Revelation 22", () => {
    expect(hasReadAloud("malachi", 4)).toBe(false);
    expect(chapterSteps("matthew", 1, hasReadAloud)).toEqual({ previous: null, next: { book: "matthew", chapter: 2 } });
    expect(chapterSteps("revelation", 22, hasReadAloud)).toEqual({ previous: { book: "revelation", chapter: 21 }, next: null });
  });

  it("only to a chapter that has a recording, never past it to a farther one", () => {
    const only = new Set(["john/1", "john/3"]);
    const has = (book: string, chapter: number) => only.has(`${book}/${chapter}`);
    expect(chapterSteps("john", 1, has)).toEqual({ previous: null, next: null });
    expect(chapterSteps("john", 2, has)).toEqual({ previous: { book: "john", chapter: 1 }, next: { book: "john", chapter: 3 } });
  });

  it("reads them at the reader's speed, through the one way a reading starts", () => {
    const steps = read("components/player/PlayerSteps.tsx");
    expect(steps).toContain("chapterSteps(playing.book, playing.chapter, hasReadAloud)");
    expect(steps).toContain("void startReading(to.book, to.chapter,");
    expect(read("lib/readAloud/play.ts")).toContain("rate: readSpeed(),");
    // Listen and the reading that rolls on use the same one, in the words the
    // page shows and only where a recorded voice has read them (N35).
    expect(read("components/bible/ReadAloud.tsx")).toContain('import { listenToChapter } from "@/lib/readAloud/play";');
    expect(read("lib/readAloud/play.ts")).toMatch(/const text = textShown\(o\.bible\);\s*if \(!text \|\| !takeFor\(o\.book, o\.chapter, text\)\) return false;\s*await startReading\(o\.book, o\.chapter, o\.title, o\.t, text\);/);
    // No step to a chapter Heart has not read: the phone's voice that stepped to every chapter is gone.
    expect(steps).not.toContain("() => true");
  });
});

describe("previous and next, for a chant", () => {
  const versions = [{ id: "en" }, { id: "fr" }, { id: "ar" }];
  const all = () => true;

  it("steps to the version before and after, in the chant's own order", () => {
    expect(versionSteps(versions, "fr", all)).toEqual({ previous: { id: "en" }, next: { id: "ar" } });
  });

  it("has nothing past either end", () => {
    expect(versionSteps(versions, "en", all)).toEqual({ previous: null, next: { id: "fr" } });
    expect(versionSteps(versions, "ar", all)).toEqual({ previous: { id: "fr" }, next: null });
    expect(versionSteps([{ id: "en" }], "en", all)).toEqual({ previous: null, next: null });
  });

  it("passes over a version that may not play now, and has nothing where none may", () => {
    expect(versionSteps(versions, "en", (v) => v.id !== "fr")).toEqual({ previous: null, next: { id: "ar" } });
    expect(versionSteps(versions, "fr", () => false)).toEqual({ previous: null, next: null });
    expect(versionSteps(versions, "gone", all)).toEqual({ previous: null, next: null });
  });

  it("plays it through the chants' own way, which never speeds one up", () => {
    const steps = read("components/player/PlayerSteps.tsx");
    expect(steps).toContain('availabilityFor(row.slug, v) === "playable"');
    expect(steps).toMatch(/playChant\(\{ slug: row\.slug, title: t\(chantTitleKey\(row\.key\)\), variant: to,/);
  });
});

describe("previous and next, drawn", () => {
  it("stand at the two ends of the controls, and keep their place where there is nothing to go to", () => {
    const transport = read("components/player/Transport.tsx");
    expect(transport).toMatch(/<StepButton step=\{steps\.previous\} back \/>\s*\{middle\}\s*<StepButton step=\{steps\.next\} \/>/);
    expect(transport).toMatch(/if \(!step\) return <span aria-hidden className=\{cn\("h-11 w-11 shrink-0", edge\)\} \/>;/);
    // A chant's page steps chant to chant since 2.0 (his word, 2026-11-30:
    // "music player options (replay etc skip)"), by links to the chant before
    // and after (lib/chants/neighbours.ts), where Now Playing steps versions.
    expect(read("components/chants/ChantPlay.tsx")).toContain("steps={steps}");
    // Along the chant's shelf, carrying the language playing (2.1, docs/plans/v2.1/chant-shelves/).
    expect(read("components/chants/ChantPlay.tsx")).toContain("href: stepHref(row.slug, baseLanguage(language))");
    expect(read("components/player/NowPlayingSheet.tsx")).toContain('<PlayerTransport audio={audio} className="np-controls" />');
  });
});

describe("Read", () => {
  it("opens the chapter at the verse being read", () => {
    const john = playingOf("https://audio.purifyapp.net/read/john/1.mp3");
    expect(readHref(john, 4)).toBe("/bible/john/1#v4");
  });

  it("opens the chapter at its top while no verse is known yet", () => {
    const john = playingOf("https://audio.purifyapp.net/read/john/1.mp3");
    expect(readHref(john, null)).toBe("/bible/john/1");
    expect(readHref(john)).toBe("/bible/john/1");
  });

  it("opens a chant's page, which shows the version playing", () => {
    expect(readHref(playingOf("/audio/chants/prayer-rope-anthem/fr.mp3"), 3)).toBe("/chants/prayer-rope-anthem");
    const page = read("components/chants/ChantPage.tsx");
    // Its versions as shown: with the cleared words where they are on (note 78).
    // The version playing first; then, since 2.1, the language the page was opened in (the shelves).
    expect(page).toContain("?? playingHere ?? inLanguage ?? firstVersion(variants, locale)");
  });

  it("is not drawn for what it cannot open", () => {
    expect(readHref(null)).toBeNull();
    // Since 2.2 (N49) it is the name over the picture, and a row behind •••, where there is a page; and it puts the player away.
    const sheet = read("components/player/NowPlayingSheet.tsx");
    expect(sheet).toMatch(/\{readTo \? \(\s*<Link href=\{readTo\} onClick=\{\(\) => leaveFor\(readTo\)\}[^>]*>\s*<Reference>\{name\}<\/Reference>/);
    expect(sheet).toMatch(/const leaveFor = \(href: string\) => \{[\s\S]{0,160}closeNowPlaying\(\);/);
    expect(read("components/player/PlayerMore.tsx")).toMatch(/\{read \? \(\s*<Link href=\{read\} onClick=\{\(\) => onRead\(read\)\}/);
  });

  it("is lit from the same verse count the words show", () => {
    const sheet = read("components/player/NowPlayingSheet.tsx");
    expect(sheet).toContain("const verse = verseOf(sung.lines, sung.current);");
    expect(sheet).toContain("const readTo = readHref(playing, verse?.verse);");
  });
});

describe("Share, from the •••", () => {
  it("hands on the page of what is playing", () => {
    expect(shareHref(playingOf("https://audio.purifyapp.net/read/john/1.mp3"))).toBe("/bible/john/1");
    expect(shareHref(playingOf("/audio/chants/prayer-rope-anthem/en.mp3"))).toBe("/chants/prayer-rope-anthem");
    expect(shareHref(null)).toBeNull();
  });
});
