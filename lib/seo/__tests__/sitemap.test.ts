// The sitemap lists every page of the website a search engine should find, once each, and nothing that is not a page
// (2026-12-19, his "let's fix these" to Search Console's report on purifyapp.net). A crawl of the website that day found
// 245 pages in their own right, among them most of the prayers, every lesson, the reading room, Theology's topics, the
// reading plans and The Fathers on, in no sitemap; app/sitemap.ts now reads each section from the list its pages are
// made from, and this holds it.

import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import { STRUGGLES } from "@/lib/fathers/struggles";
import { READING_PLANS } from "@/lib/plans/plans";
import { listAkathists } from "@/lib/prayers/akathists";
import { listHours } from "@/lib/prayers/hours";
import { allLessonParams } from "@/lib/prayers/learning";
import { MY_RULE_PARTS } from "@/lib/prayers/myRule";
import { planIdParams } from "@/lib/prayers/rules";
import { COLLECTION_SLUGS } from "@/lib/reading/feelings";
import { PATH_IDS } from "@/lib/reading/paths";
import { webSlugs } from "@/lib/saints/web";
import { THEOLOGY_SUBJECTS } from "@/lib/theology/subjects";
import { topicParams } from "@/lib/theology/topics";

import { exactRedirects, isAddress, publicFiles, routePatterns } from "./routeTable";

// Async since the shop's pages joined it (they are read from the catalog at build; lib/shop/seo.ts).
const paths = (await sitemap()).map((e) => new URL(e.url).pathname);

describe("the sitemap", () => {
  it("lists each page once", () => {
    const seen = new Set<string>();
    const twice = paths.filter((p) => (seen.has(p) ? true : (seen.add(p), false)));
    expect(twice).toEqual([]);
  });

  it("lists only pages the website has, and no address that redirects", () => {
    const patterns = routePatterns();
    const served = publicFiles();
    const redirects = exactRedirects();
    expect(paths.filter((p) => !isAddress(p, patterns, served))).toEqual([]);
    expect(paths.filter((p) => redirects.has(p))).toEqual([]);
  });

  it("lists every page of the sections a crawl found missing, from their own lists", () => {
    const want = [
      ...planIdParams().map((p) => `/prayers/${p.planId}`),
      ...MY_RULE_PARTS.map((part) => `/prayers/personal/${part}`),
      ...listHours().map((h) => `/prayers/hours/${h.slug}`),
      ...listAkathists().map((a) => `/prayers/akathists/${a.slug}`),
      ...allLessonParams().map((l) => `/prayers/learning/${l.lessonId}`),
      ...PATH_IDS.map((id) => `/reading/paths/${id}`),
      ...COLLECTION_SLUGS.map((slug) => `/reading/collections/${slug}`),
      ...topicParams().flatMap(({ topic }) => [`/theology/${topic}`, `/theology/${topic}/read`]),
      ...THEOLOGY_SUBJECTS.map((s) => `/theology/path/${s.id}`),
      ...READING_PLANS.map((p) => `/plans/${p.id}`),
      ...STRUGGLES.map((t) => `/fathers-on/${t}`),
      ...webSlugs().map((slug) => `/saints/${slug}/web`),
      "/prayers/prayer-rope",
      "/reading",
      "/catechism",
    ];
    const listed = new Set(paths);
    expect(want.filter((p) => !listed.has(p))).toEqual([]);
    expect(want.length).toBeGreaterThan(200);
  });

  it("sends a page Google still holds and the website has not to the saint it was of", () => {
    expect(exactRedirects().has("/saints/nektarios-of-aegina/apolytikion-and-the-rule-of-life")).toBe(true);
    expect(paths).toContain("/saints/nektarios-of-aegina");
  });

  it("leaves out what is no page for a search engine: signing in, and the shop's private pages", () => {
    // The shop's public pages are listed from the catalog (lib/shop/seo.ts, held by lib/shop/__tests__/shopSeo.test.ts);
    // a buyer's, a seller's and the apps' own shop pages never are.
    const privateShop = /^\/shop\/(cart|checkout|orders|messages|request|requests|sell|seller|ambassador|support|stores)(\/|$)|^\/shop\/icons\/detail$/;
    expect(paths.filter((p) => /^\/(signin|signup|forgot)(\/|$)/.test(p) || privateShop.test(p))).toEqual([]);
  });
});
