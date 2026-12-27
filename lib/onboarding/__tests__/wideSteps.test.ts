// The first steps on a computer (2.1; docs/plans/v2.1/desktop/first-steps/README.md): the picture at the start of the
// screen, and what a phone must never pay for it.

import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { WhereFrom } from "@/components/onboarding/WhereFrom";
import { CHURCH_PICTURE, Side, daySide } from "@/components/onboarding/first/Side";
import { WIDE_STEPS } from "@/components/onboarding/first/useWideSteps";
import { getMessages } from "@/lib/i18n";
import type { FrontDay } from "@/lib/marketing/frontDays";

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const noop = () => {};
const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const inEnglish = (child: Parameters<typeof createElement>[2]) => renderToString(createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as ProviderProps, child));

type Face = NonNullable<FrontDay["face"]>;
const day = (picture: Face["picture"] | null): FrontDay => ({
  day: "2026-12-26",
  at: new Date("2026-12-26T12:00:00Z"),
  name: "A saint",
  href: "/calendar",
  fast: null,
  face: picture ? { picture, cover: null } : null,
  readings: [],
});
const cover = { kind: "cover", src: "/saints/large.jpg" } as Face["picture"];
const icon = { kind: "icon", src: "/saints/small.jpg" } as Face["picture"];

describe("the picture at the start of a computer's screen", () => {
  it("is the day's own where it is large, and otherwise the church: never a small icon drawn large", () => {
    expect(daySide(day(cover)).src).toBe("/saints/large.jpg");
    for (const d of [day(icon), day(null), null]) expect(daySide(d).src).toBe(CHURCH_PICTURE);
    expect(fs.existsSync(path.join(process.cwd(), "public", CHURCH_PICTURE))).toBe(true);
  });

  it("says the day beside it, with the small icon small, and says it aloud when it changes", () => {
    const html = inEnglish(createElement(Side, { picture: daySide(day(icon)), day: day(icon) }));
    expect(html).toMatch(/aria-live="polite"[\s\S]*Saturday, December 26[\s\S]*A saint/);
    expect(html).toContain("/saints/small.jpg");
    expect(inEnglish(createElement(Side, { picture: null, day: null }))).toMatch(/^<div class="fs-side" data-off="">/);
  });

  it("is there only where the stylesheet has room for it, so that a phone fetches none of it", () => {
    expect(read("app/globals.css")).toContain(`@media ${WIDE_STEPS} {\n [data-fs-wide]`);
    expect(read("components/onboarding/first/FirstSteps.tsx")).toMatch(/\{wide \? <Side /);
  });
});

describe("'Prefer not to say' on a computer", () => {
  it("comes after Continue, where it is drawn, and before it everywhere else", () => {
    const order = (preferLast?: boolean) => {
      const html = inEnglish(createElement(WhereFrom, { answer: "catholic", preferLast, onChoose: noop, onContinue: noop, onPreferNot: noop }));
      return html.indexOf("Prefer not to say") > html.indexOf(">Continue<");
    };
    expect(order(true)).toBe(true);
    expect(order()).toBe(false);
  });
});
