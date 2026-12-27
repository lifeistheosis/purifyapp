import fs from "node:fs";
import path from "node:path";
import { Children, createElement, Fragment, type ReactElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import sharp from "sharp";
import { beforeAll, describe, expect, it, vi } from "vitest";

import TheologyHubPage from "@/app/(app)/theology/page";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { longestWord } from "@/components/page/FrameHeading";
import { COUNCILS } from "@/lib/councils/councils";
import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";
import { THEOLOGY_SUBJECTS } from "@/lib/theology/subjects";

// Theology on a computer (note 74, his yes of 2026-12-27): the nine subjects as icons on the first screen, the library in words
// with its search, the seven councils whole with Orthodox History after them, and the six Fathers the studies quote most. The
// phone's page stands beside it, and each shows where the other does not.

/** Whether the device is as wide as a computer, which the server cannot know (lib/shop/useWide.ts). */
const device = vi.hoisted(() => ({ wide: false }));
vi.mock("@/lib/shop/useWide", () => ({ useWide: () => device.wide }));

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");
const css = (file: string) => read(file).replace(/\/\*[\s\S]*?\*\//g, "");

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const pages: Record<string, string> = {};
/** The computer's page alone, as the server writes it. */
const wide = (code: string) => {
  const out = pages[code];
  const from = out.indexOf('data-theology-wide=""');
  expect(from, code).toBeGreaterThan(0);
  return out.slice(from, out.indexOf('<section class="bg-night px-5', from));
};
const links = (html: string, to: RegExp) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]).filter((h) => to.test(h));

beforeAll(async () => {
  // Without the bar, which wants the app's router.
  const page = (await TheologyHubPage()) as ReactElement<{ children: ReactNode }>;
  const under = createElement(Fragment, null, ...Children.toArray(page.props.children).slice(1));
  const drawn = (code: string) => renderToString(createElement(MessagesProvider, { locale: code, messages: getMessages(code) } as ProviderProps, under));
  for (const code of ["en", "ka", "ar"]) pages[code] = drawn(code);
  device.wide = true;
  pages.computer = drawn("en");
  device.wide = false;
});

describe("Theology on a computer", () => {
  it("stands from 1024 wide, and the phone's page under it", () => {
    expect(pages.en).toMatch(/<div class="hidden lg:block"><div class="pf tw bg-night" data-theology-wide="">/);
    expect(pages.en).toMatch(/<section class="bg-night px-5[^"]*\blg:hidden\b/);
  });

  it("shows the nine subjects by their icons, in the Creed's order", () => {
    const out = wide("en");
    expect(links(out, /^\/theology\/path\//).slice(-9)).toEqual(THEOLOGY_SUBJECTS.map((s) => `/theology/path/${s.id}`));
    for (const s of THEOLOGY_SUBJECTS) expect(out, s.id).toContain(`data-carry="${s.picture.src}"`);
    // Whoever is new begins, and nothing stands as walked before the device says so.
    expect(out).toContain(getMessages("en")["onboard.day1.open"]);
    expect(out).not.toContain("tw-walked");
  });

  it("has the four doors with their search, the seven councils, and History after them", () => {
    const out = wide("en");
    expect(links(out, /^\/(theology\/doctrine|topics|heresies|apologetics)$/)).toHaveLength(4);
    expect(out).toContain('class="tw-search tap-press"');
    const seven = COUNCILS.filter((c) => c.kind !== "local").sort((a, b) => (a.ordinal ?? 0) - (b.ordinal ?? 0)).slice(0, 7);
    expect(links(out, /^\/(councils\/|history$)/)).toEqual([...seven.map((c) => `/councils/${c.slug}`), "/history"]);
  });

  it("shows six Fathers, Chrysostom among them", () => {
    const six = links(wide("en"), /^\/saints\//);
    expect(new Set(six).size).toBe(6);
    expect(six).toContain("/saints/john-chrysostom");
  });

  // The ninth step's Next, the studies and readers' own links open it, and an address opens at the first thing of its name,
  // hidden or not: the name stood in the phone's half alone, and on a computer it led nowhere.
  it("answers to /theology#go-deeper in the half that is seen, and there alone", () => {
    const named = (page: string) => {
      const phone = page.indexOf('<section class="bg-night px-5');
      return [...page.matchAll(/ id="go-deeper"/g)].map((m) => (m.index > phone ? "phone" : "computer"));
    };
    expect(named(pages.en)).toEqual(["phone"]);
    expect(named(pages.computer)).toEqual(["computer"]);
    expect(pages.computer).toMatch(/<section id="go-deeper" class="pf-row tw-deeper"/);
    // Every link of the page to a place in it finds one.
    for (const page of [pages.en, pages.computer]) for (const [, to] of page.matchAll(/href="#([^"]+)"/g)) expect(page).toContain(` id="${to}"`);
  });

  it("says no key in place of a word", () => {
    for (const code of Object.keys(pages)) expect(wide(code), code).not.toMatch(/>(study|nav|discover|creed|common|onboard)\.[a-zA-Z.]+</);
  });

  it("shows Christ from the larger photograph, its licence recorded", async () => {
    const { src } = THEOLOGY_SUBJECTS.find((s) => s.id === "christ")!.picture;
    const { width, height } = await sharp(path.join(ROOT, "public", src)).metadata();
    // An icon's place is 259 wide on a computer of 1440, twice that on a sharp screen.
    expect(width).toBeGreaterThanOrEqual(518);
    // The same cut as the prayers' own file, so that it stands on the wall as it was drawn.
    expect(width! / height!).toBeCloseTo(392 / 766, 2);
    expect(read("docs/licensing/SECTION_MEDIA.md")).toContain(path.basename(src));
  });
});

describe("the page frame at a phone's larger letters", () => {
  const FRAME = "components/page/frame.css";
  const sizes = (file: string) => [...css(file).matchAll(/font-size:\s*([^;]+);/g)].map((m) => m[1]);

  it("grows its letters no further than their column, and none otherwise", () => {
    for (const file of [FRAME, "components/theology/theology-wide.css"]) {
      expect(sizes(file).length, file).toBeGreaterThan(3);
      // One unit for all of them, or, where the longest word is fitted to its column, the phone's own size taken out of it.
      for (const s of sizes(file)) expect(s, file).toMatch(/\* var\(--px\)|var\(--letters, 1\)/);
      for (const s of sizes(file)) if (/cqi|vw/.test(s)) expect(s, file).toContain("var(--letters, 1)");
    }
    // At the drawn size the unit is one pixel at every width.
    expect(css(FRAME)).toMatch(/--px: 1px;/);
    expect(css(FRAME)).toMatch(/--px: clamp\(1px \/ var\(--letters, 1\), \(100vw - 9rem\) \/ 880 \/ var\(--letters, 1\), 1px\);/);
  });

  it("keeps the longest word's length under a name of its own", () => {
    // --letters is the phone's (lib/ui/lettersPrepaint.ts): a heading that wrote its own over it was never made smaller.
    expect(longestWord("The Ecumenical Councils")).toEqual({ "--word": 10 });
    for (const { code } of LOCALES) {
      const words = getMessages(code)["study.theology.ecumenicalCouncils"];
      expect(longestWord(words), code).toEqual({ "--word": Math.max(...words.split(/\s+/).map((w) => [...w].length)) });
    }
    expect(wide("ka")).toMatch(/<h2[^>]*style="--word:\d+"/);
    expect(pages.en).not.toMatch(/style="[^"]*--letters:/);
  });
});
