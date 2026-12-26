// The front page, as a search engine reads it (his note 39, 2026-12-23; docs/plans/v2.1/search-console.md, "Looked at
// again"): its heading stood twice in the one document, the phone's page and the computer's, and nothing in it said that
// Purify is an app. On a built website: scripts/search-engine-walk.mjs.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { CURRENT_RELEASE } from "@/lib/appUpdate/release";
import EN from "@/lib/i18n/messages/en.json";
import { appJsonLd } from "@/lib/seo/jsonld";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");
const PAGE = read("app/page.tsx");

describe("the front page's one heading", () => {
  it("is the phone's, the page Google reads: the document holds one <h1>", () => {
    const parts = ["components/marketing", "components/marketing/phoneHome"].flatMap((dir) =>
      readdirSync(join(process.cwd(), dir)).filter((f) => f.endsWith(".tsx")).map((f) => `${dir}/${f}`),
    );
    const opens = ["app/page.tsx", ...parts].filter((f) => /<h1[\s>]/.test(read(f).replace(/\{\/\*[\s\S]*?\*\/\}/g, "")));
    expect(opens).toEqual(["components/marketing/phoneHome/PhoneHero.tsx"]);
  });

  it("is still the computer's to a screen reader, and to the eye", () => {
    const hero = PAGE.slice(PAGE.indexOf('role="heading"') - 20, PAGE.indexOf('t(m, "home.heroH1")'));
    expect(hero).toMatch(/aria-level=\{1\}/);
    // What every <h1> takes from the stylesheet, and this no longer does by itself.
    expect(hero).toMatch(/fontFamily: "var\(--font-heading\)"/);
    expect(hero).toMatch(/\bfont-bold\b/);
    expect(read("app/globals.css").match(/main > section :is\(h1, \[data-hero-heading\]\)/g)).toHaveLength(2);
  });
});

describe("the front page tells a search engine that Purify is an app", () => {
  const words = (EN as Record<string, string>)["home.heroSubtitle"];
  const app = appJsonLd(words);

  it("with what Google asks for, in the page's own words", () => {
    expect(app).toMatchObject({ "@context": "https://schema.org", "@type": "MobileApplication", name: "Purify", description: words, applicationCategory: "ReferenceApplication", operatingSystem: "Android, iOS" });
    expect(app.offers).toEqual({ "@type": "Offer", price: 0, priceCurrency: "USD" });
    expect(app.installUrl).toEqual([CURRENT_RELEASE.androidStoreUrl, CURRENT_RELEASE.iosStoreUrl]);
  });

  it("with no rating: Google forbids ratings gathered from other sites", () => {
    expect(JSON.stringify(app)).not.toMatch(/"(?:aggregateRating|rating\w*|reviews?)"/i);
  });

  it("once, and on the website alone", () => {
    expect(PAGE.match(/appJsonLd\(/g)).toHaveLength(1);
    // Inside the part the apps' export leaves out.
    expect(PAGE.indexOf("appJsonLd(")).toBeGreaterThan(PAGE.indexOf("{IS_STATIC_EXPORT || !proof ? null : ("));
  });
});
