import { readdirSync, readFileSync } from "node:fs";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { ART } from "@/lib/art/art";
import { WEEK_PICTURES } from "@/lib/onboarding/weekPicture";
import { WAYS } from "@/lib/prayers/ways";
import { DOORS } from "@/lib/search/places";
import { QUESTIONS } from "@/lib/start/questions";
import { HOUR_PICTURES } from "@/lib/today/firstScreen";

/**
 * A drawing printed in the look's own two colors (components/ui/Print.tsx).
 *
 * Only our own drawings are printed. An icon, a painting, a photograph and a book's cover stand as they are in every
 * look: what a reader would notice if this broke is a saint's face turned the color of a rose page.
 */
const OURS = /^\/(art|today)\//;
const read = (file: string) => readFileSync(file, "utf8");
const screens = ["app", "components"]
  .flatMap((root) => readdirSync(root, { recursive: true, encoding: "utf8" }).map((f) => `${root}/${f}`))
  .filter((f) => f.endsWith(".tsx") && !f.includes("__tests__"));

describe("a print", () => {
  it("is given our own drawings and nothing else, in the sixteen places that draw one", () => {
    const places = screens.filter((f) => f !== "components/ui/Print.tsx" && /<Print\b|className="print"/.test(read(f)));
    expect(places.sort()).toEqual(["components/bible/front/BibleFront.tsx", "components/bible/picker/BookPicture.tsx", "components/discover/DoorTiles.tsx", "components/discover/DoorWall.tsx", "components/notifications/PrayerTile.tsx", "components/onboarding/WeekCard.tsx", "components/parishes/InviteFriend.tsx", "components/parishes/ParishFinderList.tsx", "components/parishes/come/ComeHead.tsx", "components/parishes/come/ComePage.tsx", "components/prayers/home/PrayersHome.tsx", "components/prayers/ways/WayHead.tsx", "components/search/SearchRest.tsx", "components/search/SearchRows.tsx", "components/start/questions/QuestionPicture.tsx", "components/today/FirstScreen.tsx"]);
    // Discover's doors: the art's own file, in both its kinds.
    expect(read("components/discover/DoorTiles.tsx")).toContain("<Print src={door.art.webp} avif={door.art.avif} at={door.art.focus} />");
    expect(read("components/discover/DoorWall.tsx")).toContain('<Print src={door.art.webp} avif={door.art.avif} at="var(--at)" />');
    for (const [name, art] of Object.entries(ART)) for (const src of [art.webp, art.avif]) expect(src, name).toMatch(OURS);
    // Prayers: the four ways to pray, and neither an icon of the day's three nor one of the prayer book's.
    expect([...read("components/prayers/home/PrayersHome.tsx").matchAll(/<Print\b[^>]*>/g)].map((m) => m[0])).toEqual(["<Print src={way.picture} />"]);
    for (const way of WAYS) expect(way.picture, way.id).toMatch(OURS);
    // The two of them that open on their drawing: the Hours and Learn to pray.
    for (const way of ["hours", "learning"]) expect(/\bsrc="([^"]+)"/.exec(read(`app/(app)/prayers/${way}/page.tsx`))?.[1], way).toMatch(OURS);
    // A prayer's tile in Settings: Today's drawing of its hour, which the last test here reads for a hue.
    expect(read("components/notifications/PrayerTile.tsx")).toContain("const picture = HOUR_PICTURES[which].src;");
    for (const hour of ["morning", "evening"] as const) expect(HOUR_PICTURES[hour].src, hour).toMatch(OURS);
    // The Bible's front: its three drawings, and never a cover.
    const front = [...read("components/bible/front/BibleFront.tsx").matchAll(/<Print\b[^>]*>/g)].map((m) => m[0]);
    expect(front.length).toBeGreaterThan(0);
    for (const one of front) expect(one).not.toMatch(/cover|icon|saint/i);
    // The picker of a book: our open Bible for a book that has no icon, and an icon never printed.
    const picture = [...read("components/bible/picker/BookPicture.tsx").matchAll(/<Print\b[^>]*>/g)].map((m) => m[0]);
    expect(picture).toEqual(["<Print src={art.webp} avif={art.avif} at={BOOK_AT} />"]);
    expect(read("components/bible/picker/BookPicture.tsx")).toContain("const art = ART.bible;");
    // "Come with me on Sunday": our church and our door, and three of our windows.
    expect([...read("components/parishes/come/ComeHead.tsx").matchAll(/src: "([^"]+)"/g)].map((m) => `${m[1]}.webp`)).toEqual(["/art/come.v2.webp", "/art/door.v2.webp"]);
    expect([...read("components/parishes/come/ComePage.tsx").matchAll(/<Print\b[^>]*>/g)].map((m) => m[0])).toEqual(["<Print src={`/art/window/${picture}.v1.webp`} />", '<Print src="/art/window/start.v1.webp" />']);
    expect([...read("components/parishes/InviteFriend.tsx").matchAll(/<Print\b[^>]*>/g)].map((m) => m[0])).toEqual(['<Print src="/art/window/parish.v1.webp" />']);
    // The door beside it on Find a parish: the window of the guide to a first Liturgy.
    expect([...read("components/parishes/ParishFinderList.tsx").matchAll(/<Print\b[^>]*>/g)].map((m) => m[0])).toEqual(['<Print src="/art/window/start.v1.webp" />']);
    // Start here: the last of its seven questions alone, whose picture is our little church, and never an icon.
    expect(QUESTIONS.filter((q) => q.picture.drawn).map((q) => q.id)).toEqual(["parish"]);
    for (const q of QUESTIONS) expect(OURS.test(q.picture.src), q.id).toBe(Boolean(q.picture.drawn));
    expect(read("components/start/questions/QuestionPicture.tsx")).toMatch(/if \(!drawn\) \{\s*return \([\s\S]*?\);\s*\}\s*return \(\s*<span[\s\S]*?<Print src=\{src\} avif=\{drawn\.avif\} \/>/);
    // The search: a window of a drawing, and an icon or a face never printed.
    for (const door of DOORS) if (door.picture) expect(door.picture, door.id).toMatch(OURS);
    const rows = read("components/search/SearchRows.tsx");
    expect(rows).toContain('const isDrawing = (src: string) => src.startsWith("/art/");');
    expect(rows).toContain("if (picture && !isDrawing(picture)) {");
    expect(rows).toContain("const icon = shown && !isDrawing(shown) ? shown : undefined;");
  });

  it("on the first week's card stands for a drawing, and an icon or a cover stays as it is", () => {
    const rule = new RegExp(/const drawn = \/(.+)\/\.test\(picture\.src\);/.exec(read("components/onboarding/WeekCard.tsx"))![1]);
    for (const [step, picture] of Object.entries(WEEK_PICTURES)) {
      // Pentecost is an icon, though it stands among Today's files.
      expect(rule.test(picture.src), `${step}: ${picture.src}`).toBe(OURS.test(picture.src) && !picture.src.includes("pentecost"));
      // The print has the picture's own frame in pieces.css, for a picture as tall as its card.
      if (rule.test(picture.src)) expect([picture.tall, picture.small, picture.rtl], step).toEqual([undefined, undefined, undefined]);
    }
  });

  it("on Today takes the file the picture shows, the wide one on a wide page, before the first paint and after", () => {
    for (const file of ["components/today/FirstScreen.tsx", "lib/today/firstPaint.ts"]) {
      expect(read(file), file).toContain("--sheet-wide");
    }
    const pieces = read("app/pieces.css");
    expect(pieces).toMatch(/@media \(min-width: 768px\) \{\s*html:not\(\[data-reading-mode="parchment"\]\) \.tf-pic \.print \{\s*--drawn: var\(--sheet-wide\);/);
    expect(pieces).toMatch(/@media \(min-width: 1024px\) \{\s*html\[data-reading-mode="parchment"\] \.tf-pic \.print \{\s*--drawn: var\(--sheet-wide\);/);
    // Its sky comes out of the page and its foot goes into it, in the apps and on the website alike: with the apps
    // named, a phone on the website had a block of the ink with the day written across its edge (January 1, 2027).
    const melt = /html\[data-reading-mode="parchment"\] (\.tf[^{]*) \.tf-pic \{\s*--sky: 31%;\s*-webkit-mask-image: [^;]+;\s*mask-image: [^;]+;/.exec(pieces);
    expect(melt?.[1]).toBe('.tf:not([data-part="feast"])');
    // A feast's picture is an icon: it is never printed.
    expect(pieces).toMatch(/\.tf\[data-part="feast"\] \.print \{\s*display: none;/);
  });

  it("lays the look's two colors over the drawing as inks, so no phone is too old and no drawing is a mask of its own", () => {
    const pieces = read("app/pieces.css");
    expect(pieces).toMatch(/\.printed \{\s*visibility: var\(--file\);/);
    expect(pieces).toMatch(/\.print \{[^}]*background: var\(--shades\), var\(--lights\), var\(--drawn\);\s*background-blend-mode: screen, multiply, normal;/);
    // As a mask it was drawn apart for each tile, and Discover opened later on a slow phone (January 1, 2027).
    for (const file of ["app/pieces.css", "components/bible/front/front.css"]) expect(read(file), file).not.toMatch(/mask-mode|\.print::before/);
  });

  it("is given drawings without a hue, which the two inks would mix with their own", async () => {
    const sources = [
      ...Object.values(ART).flatMap((art) => [art.webp, art.avif]),
      ...readdirSync("public/today").filter((f) => /^(morning|evening)/.test(f)).map((f) => `/today/${f}`),
      ...Object.values(WEEK_PICTURES).map((picture) => picture.src).filter((src) => OURS.test(src) && !src.includes("pentecost")),
      ...WAYS.map((way) => way.picture),
    ];
    for (const src of new Set(sources)) {
      const { data } = await sharp(`public${src}`).resize(160).removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
      let hue = 0;
      for (let i = 0; i < data.length; i += 3) hue = Math.max(hue, Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]));
      expect(hue, src).toBeLessThan(4);
    }
  });
});
