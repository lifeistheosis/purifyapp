// The pictures of Today's first screen, and where they and its words stand (2.1's last checker, December 27, 2026).
//
// Pentecost's icon was asked for under /history/media/, which the apps leave out of their files (STASH_PATHS in
// scripts/native-build.mjs): on June 20 Today would have opened on a dark box with the browser's mark of a missing
// picture. Pascha's and the Dormition's had Christ's face under the bar's buttons, for whoever has no Plus.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { FEAST_PICTURES, HOUR_PICTURES } from "../firstScreen";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const CSS = read("components/today/first-screen.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ");
const SCREEN = read("components/today/FirstScreen.tsx");

const pictures = [...Object.entries(HOUR_PICTURES), ...Object.entries(FEAST_PICTURES)].flatMap(([name, p]) =>
  [p.src, p.wide, p.wideRtl].filter((src): src is string => !!src).map((src) => [name, src] as const),
);

describe("every picture of Today's first screen travels with the apps", () => {
  const build = read("scripts/native-build.mjs");
  const aside = [...build.slice(build.indexOf("const STASH_PATHS = ["), build.indexOf("\n];", build.indexOf("const STASH_PATHS = ["))).matchAll(/^\s*\["public",([^\]]+)\]/gm)].map(
    (m) => `/${[...m[1].matchAll(/"([^"]+)"/g)].map((s) => s[1]).join("/")}/`,
  );

  it("knows what the apps leave out", () => {
    expect(aside).toContain("/history/media/");
  });

  it.each(pictures)("%s: %s", (_, src) => {
    expect(fs.existsSync(path.join(process.cwd(), "public", src))).toBe(true);
    expect(aside.filter((folder) => src.startsWith(folder))).toEqual([]);
  });

  it("and one that never comes is not seen: no mark of a missing picture", () => {
    expect(SCREEN).toContain("if (el.complete && el.naturalWidth) return;");
    for (const file of [SCREEN, read("lib/today/firstPaint.ts")]) expect(file).not.toMatch(/onerror|"error"/);
    expect(CSS).toContain(".tf-pic img[data-coming] { opacity: 0; }");
  });
});

describe("Christ's face stands clear of the bar's buttons on Pascha and the Dormition", () => {
  it("each is set by where His halo begins, on a picture whose width it can read", () => {
    for (const feast of ["pascha", "dormition"]) expect(FEAST_PICTURES[feast].focus, feast).toMatch(/^50% calc\(var\(--halo\) - .*cqw/);
    expect(CSS).toContain('.tf[data-part="feast"] .tf-pic { container-type: size;');
  });

  it("under the bar, and near the top in Light", () => {
    expect(CSS).toMatch(/\.tf \{[^}]*--halo: var\(--under\);/);
    expect(CSS).toMatch(/html\[data-reading-mode="parchment"\] \.tf \{ --under: 0px; --halo: 6cqh; \}/);
  });
});

describe("on a tablet in the apps, Today has one edge", () => {
  // The bar's column and the rest of the page's: 760 wide with 1.25rem at each side, 880 from 1024.
  it("the column is what the bar and the page have", () => {
    expect(read("components/today/TodayMobileV3.tsx")).toContain("px-5 pt-4 pb-8 md:mx-auto md:w-full md:max-w-[760px] lg:max-w-[880px]");
  });

  it("the first screen's words begin on it", () => {
    expect(CSS).toContain(".tf[data-app] { --edge: max(1.25rem, 50% - 360px); }");
    expect(CSS).toContain(".tf[data-app] { --edge: calc(50% - 420px); }");
  });
});

// His word of December 29, 2026: "don't put the starting card above our image, keep this design and all of the cards under".
describe("the first screen stands first and whole every day", () => {
  const app = read("components/today/TodayMobileV3.tsx").replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "");
  const web = read("components/prayers/PrayersTodayClient.tsx");
  const drawn = web.slice(web.indexOf("return (")).replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "");

  it("in the apps it is the first thing under the bar, and every card of the page comes after it", () => {
    expect(app).toMatch(/<MobileHeader titleKey="nav\.today" \/>\s*<FirstScreen app \/>/);
    const parts = [...app.slice(app.indexOf("<FirstScreen app")).matchAll(/<([A-Z]\w+)/g)].map((m) => m[1]);
    // The week's card is the first of them, before a fast's path and the verse of the day.
    expect(parts.slice(0, 3)).toEqual(["FirstScreen", "FirstStepsNudge", "FastPathCard"]);
    expect(parts.indexOf("VerseOfDayCard")).toBeGreaterThan(1);
  });

  it("on the website it is the first thing of the page, and the week's place is the first under it", () => {
    expect(drawn).toMatch(/style=\{toneStyle\}>\s*\{first\}\s*<div/);
    expect(drawn.match(/<[A-Z]\w+/g)?.slice(0, 3)).toEqual(["<WeekOnToday", "<TodayMasthead", "<StreakAtRisk"]);
  });

  it("no card changes its picture or the bars over it", () => {
    expect(CSS).not.toMatch(/week/);
    const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const both = [...css.matchAll(/([^{}]+)\{/g)].map((m) => m[1]).filter((s) => /\.tf\b/.test(s));
    expect(both.length).toBeGreaterThanOrEqual(5);
    expect(both.filter((s) => /week/.test(s))).toEqual([]);
  });

  it("closed, the card folds away and what follows glides up, as every card there does", () => {
    expect(read("components/onboarding/WeekCard.tsx")).toContain("onClick={(e) => movePage(onClose, { grows: [e.currentTarget.parentElement] })}");
  });
});

describe("the saint's face on Today travels into his page", () => {
  it("wears the address his page takes a picture by, and none where he has no picture", () => {
    expect(SCREEN).toMatch(/className=\{cn\("tf-icon",[^}]*\)\} data-carry=\{picture && !story \? saint\.saint\?\.iconUrl \|\| undefined : undefined\}/);
  });

  it("where his story is written it grows into the story instead, from the place it has on Today", () => {
    expect(SCREEN).toContain("box: plate.current?.getBoundingClientRect() ?? null");
    expect(SCREEN).toMatch(/<SaintStory\s+slug=\{story\.slug\}\s+picture=\{picture\}\s+iconUrl=\{own\}\s+from=\{from\}/);
  });
});

describe("in the apps the picture gives back what the taller tab bar took", () => {
  // The bar grew from 57 to 80, and to 65 on an iPhone (his word of 2026-12-28): at 360 by 800 with three buttons it cut
  // through the readings, and at 375 by 667, the smallest iPhone, on an evening whose saint's name takes two lines.
  it("as much as the bar grew, on Android and on an iPhone", () => {
    const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ");
    expect(css).toMatch(/:root \{ --tab-bar-full: 80px;[^}]*--tab-bar-took: 23px; \} @supports \(-webkit-touch-callout: none\) \{ :root \{[^}]*--tab-bar-took: 8px; \} \}/);
    expect([80 - 57, 65 - 57]).toEqual([23, 8]);
  });

  it("off its lower edge: the drawing itself keeps its size and its place", () => {
    expect(CSS).toContain(".tf-pic { position: relative; height: max(52svh, 20rem); overflow: hidden;");
    expect(CSS).toContain(
      "@media (max-width: 1023.98px) { .tf[data-app] .tf-pic { height: calc(max(52svh, 20rem) - var(--tab-bar-took)); } .tf[data-app] .tf-pic img { height: max(52svh, 20rem); } }",
    );
  });

  it("and where a stubbier phone cuts a drawing before it is dark, it has the short phone's fade", () => {
    expect(CSS).toContain('@supports not (-webkit-touch-callout: none) { @media (max-width: 1023.98px) and (min-aspect-ratio: 47/100) { .tf[data-app]:not([data-part="feast"]) .tf-pic {');
  });
});

// His note of December 28, 2026: "image shown here is low quality". The evening's was 724 wide and his phone draws it 1221.
describe("the hour's two drawings are as wide as the screens that draw them", () => {
  it.each(Object.entries(HOUR_PICTURES))("%s", async (_, p) => {
    const width = async (src: string) => (await sharp(path.join(process.cwd(), "public", src)).metadata()).width;
    expect(await width(p.src)).toBeGreaterThanOrEqual(1280);
    for (const wide of [p.wide!, p.wideRtl!]) expect(await width(wide)).toBeGreaterThanOrEqual(1640);
  });
});
