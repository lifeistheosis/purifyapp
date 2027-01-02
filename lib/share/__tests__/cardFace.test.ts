// No picture of the heritage list goes into a card (lib/marketing/heritagePictures.ts, the owner's word of 2026-11-11):
// works held in Greece and Italy stay in the app. A picture of words is a card a reader sends out, so it leaves out
// every face of that list, a cover as well as an icon, and the app's own screens keep them (../cardFace.ts).

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import rows from "@/data/calendar/profiled-saints.json";
import { COUNCILS } from "@/lib/councils/councils";
import { councilQuote, lineOfCouncil } from "@/lib/councils/lines";
import { councilPicture } from "@/lib/councils/page";
import { HERITAGE_PICTURES, heritageNamedIn } from "@/lib/marketing/heritagePictures";
import { INVITE_LOOK } from "@/lib/parishes/invite";
import type { SaintBrief } from "@/lib/saints/brief";
import { NEVER_SENT } from "@/lib/saints/sentPictures";
import { cardFace, cardLead, staysInTheApp } from "@/lib/share/cardFace";
import { largeOf } from "@/lib/share/largePictures";
import { LOOKS, portraitLook, type QuoteFace } from "@/lib/share/verseCard";
import { APP_ONLY_ICONS, SAINT_FACES, SHAREABLE_ICONS, coverFile, quoteFace, sayingFace } from "@/lib/today/saintFaces";
import { saintWordsFor } from "@/lib/today/saintWords";
import { allSayings } from "@/lib/today/saying";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");
const BRIEFS = rows as SaintBrief[];
const listed = (src: string | null | undefined) => (src ? Object.keys(heritageNamedIn(src)) : []);

/** Every face a card is handed, by whose words they are: each saint's, each saying's and each council's, on the website and in the apps. */
const FACES: { who: string; face: QuoteFace }[] = [true, false].flatMap((native) => [
  ...BRIEFS.map((saint) => ({ who: saint.slug, face: quoteFace(saint, native) })),
  ...allSayings().map((saying) => ({ who: saying.speaker ?? saying.attribution, face: sayingFace(saying, native) })),
  ...COUNCILS.map((council) => {
    const line = lineOfCouncil(council.slug);
    const picture = councilPicture(council.slug, native)?.src ?? null;
    return { who: council.slug, face: line ? (councilQuote(council, { line, documentTitle: "", pageHead: "", picture }).face ?? null) : null };
  }),
]).filter((row): row is { who: string; face: QuoteFace } => row.face !== null);

describe("a card and the heritage list", () => {
  it("share no icon: one held in Greece or Italy stands beside the words in the app, and on no card", () => {
    const heritage = new Set(HERITAGE_PICTURES.flatMap((picture) => picture.files));
    expect([...SHAREABLE_ICONS].filter((file) => heritage.has(`saints/icons/${file}`))).toEqual([]);
    expect([...APP_ONLY_ICONS].filter((file) => !heritage.has(`saints/icons/${file}`))).toEqual([]);
    expect([...SHAREABLE_ICONS].filter((file) => APP_ONLY_ICONS.has(file))).toEqual([]);
  });

  it("no card is drawn with a listed picture, nor asks for one, a cover's larger copy too", () => {
    expect(FACES.length).toBeGreaterThan(150);
    for (const { who, face } of FACES) {
      const drawn = cardFace(face);
      expect([...listed(drawn?.src), ...listed(drawn?.fallback?.src), ...listed(drawn && largeOf(drawn.src))], who).toEqual([]);
    }
  });

  it("the test sees them: without that step these cards would show one", () => {
    const would = new Set(FACES.filter(({ face }) => listed(face.src).length || listed(face.fallback?.src).length).map(({ who }) => who));
    for (const who of ["justinian-the-great", "Abba Moses", "john-chrysostom", "john-of-damascus", "ignatius-of-antioch", "justin-martyr", "first-nicaea"]) expect([...would], who).toContain(who);
  });

  // St. George's own icon never goes out (lib/saints/sentPictures.ts). He has no words, so no card can be made with him.
  // If this fails he has some: have ../cardFace.ts ask sentInPlaceOf, and hold here that his card carries his cover.
  it("no card is made with a picture that never goes out", () => {
    expect(NEVER_SENT).toContain("saint-george");
    const stem = (src?: string) => src?.split("/").pop()?.replace(/\..*$/, "") ?? "";
    // A face without words is no card: a saint's stands on one only where Today has a line of his to set beside it.
    const quiet = new Set(BRIEFS.map((saint) => saint.slug).filter((slug) => !saintWordsFor(slug)));
    for (const saying of allSayings()) quiet.delete(saying.speaker ?? saying.attribution);
    const made = FACES.filter(({ who }) => !quiet.has(who));
    expect(made.length).toBeGreaterThan(40);
    expect(made.filter(({ face }) => [face.src, face.fallback?.src].some((src) => NEVER_SENT.includes(stem(src)))).map(({ who }) => who)).toEqual([]);
    // Nor is it a Father's portrait over his passage, the first look a doctrine's page gives (cardLead).
    expect(NEVER_SENT.filter((slug) => slug in SAINT_FACES)).toEqual([]);
  });

  it("keeps a free portrait, and drops only the listed picture behind it", () => {
    // St John Chrysostom's portrait is free; the mosaic the app carries for when there is no signal is at Hosios Loukas.
    const john = quoteFace(BRIEFS.find((saint) => saint.slug === "john-chrysostom")!, true)!;
    expect(cardFace(john)).toEqual({ ...john, fallback: null });
    const free: QuoteFace = { src: "/covers/authors/basil-the-great.v1.jpg", point: [0.5, 0.3], looks: "left", fallback: null };
    expect(cardFace(free)).toEqual(free);
    // And a free one behind a listed one takes its place.
    const behind = { src: "/saints/icons/saint-george.jpg", point: [0.4, 0.2] as const, looks: "ahead" as const };
    expect(cardFace({ src: "/saints/icons/justinian-the-great.v2.jpg", point: [0.5, 0.27], looks: "ahead", fallback: behind })).toEqual({ ...behind, fallback: null });
    expect(cardFace(quoteFace(BRIEFS.find((saint) => saint.slug === "justinian-the-great")!, true))).toBeNull();
    expect(cardFace(null)).toBeNull();
  });

  it("knows a listed picture by its file, wherever it is asked from", () => {
    for (const file of HERITAGE_PICTURES.flatMap((picture) => picture.files)) {
      expect(staysInTheApp(`/${file}`), file).toBe(true);
      expect(staysInTheApp(`https://purifyapp.net/${file.replace(/\.jpg$/, ".avif")}?v=2`), file).toBe(true);
    }
    expect(staysInTheApp("/covers/share/authors/gregory-the-dialogist.v1.jpg")).toBe(true);
    expect(staysInTheApp("/covers/authors/john-chrysostom.v1.jpg")).toBe(false);
    expect(staysInTheApp("")).toBe(false);
  });

  it("gives a Father's passage his portrait as its first look, unless it is listed", () => {
    const portraits = Object.entries(SAINT_FACES).map(([slug, y]) => portraitLook(coverFile(slug), y / 100));
    const kept = portraits.filter((look) => cardLead(look) === look);
    expect(portraits.filter((look) => cardLead(look) === undefined).every((look) => "src" in look && listed(look.src).length > 0)).toBe(true);
    expect(kept.some((look) => "src" in look && listed(look.src).length > 0)).toBe(false);
    expect(kept.length).toBeGreaterThan(30);
    expect(kept.length).toBeLessThan(portraits.length);
    expect(cardLead(INVITE_LOOK)).toBe(INVITE_LOOK);
    expect(cardLead(undefined)).toBeUndefined();
  });
});

describe("where a card is drawn", () => {
  it("asks this of a face before it is loaded", () => {
    const drawing = read("lib/share/drawVerseCard.ts");
    expect(drawing).toContain("await loadFace(cardFace(subject.face))");
    expect(drawing.match(/loadFace\(/g), "loaded in one place alone").toHaveLength(2);
  });

  it("offers no listed picture as a look: not the looks themselves, nor the one a screen gives", () => {
    for (const look of LOOKS) if ("src" in look) expect(listed(look.src), look.id).toEqual([]);
    const sheet = read("components/share/PictureSheet.tsx");
    expect(sheet).toMatch(/export function PictureSheet\(props: Parameters<typeof Choices>\[0\]\) \{\s*return <Choices \{\.\.\.props\} lead=\{cardLead\(props\.lead\)\} \/>;/);
  });

  it("brings the list with the sheet a tap opens, never with a page", () => {
    const asking: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(path.join(process.cwd(), dir), { withFileTypes: true })) {
        const at = `${dir}/${entry.name}`;
        if (entry.isDirectory()) {
          if (entry.name !== "__tests__") walk(at);
        } else if (/\.tsx?$/.test(entry.name) && /from "(?:@\/lib\/share|\.)\/cardFace"/.test(read(at))) asking.push(at);
      }
    };
    for (const dir of ["app", "components", "lib"]) walk(dir);
    // The film of Purify Wrapped asks on the server, and its page is handed the names alone.
    expect(asking.sort()).toEqual(["components/share/PictureSheet.tsx", "lib/share/drawVerseCard.ts", "lib/wrapped/film/leaves.ts"]);
    expect(read("lib/wrapped/film/leaves.ts")).toContain('import "server-only";');
  });
});
