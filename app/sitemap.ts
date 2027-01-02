import type { MetadataRoute } from "next";
import { allChapterParams } from "@/lib/bible/books";
import { SAINTS } from "@/lib/saints/saints";
import { COUNCILS } from "@/lib/councils/councils";
import { AGES_WITH_PAGES } from "@/lib/history/ages";
import { churchHref } from "@/lib/history/churches";
import { publishedEvents } from "@/lib/history/events";
import { GATHERED } from "@/lib/history/lines";
import { LINES_OPEN } from "@/lib/history/linesOpen";
import { WRITTEN } from "@/lib/history/men";
import { SITE_URL as SITE } from "@/lib/site";
import { liveChants } from "@/lib/chants/registry.server";
import { WALKTHROUGHS } from "@/lib/walkthroughs";
import { onlyWalk } from "@/lib/walkthroughs/bookPage";
import { walkthroughsEnabled } from "@/lib/walkthroughs/flags";
import { isTestWeb } from "@/lib/testWeb";
import { studyPaths } from "@/lib/theology/studyPaths";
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
import { listLiveStoreSlugs, listPublishedProductIndex } from "@/lib/shop/catalog";
import { CATEGORY_LABELS } from "@/lib/shop/format";
import { shopEnabled } from "@/lib/shop/flags";
import { piecePath } from "@/lib/shop/address";
import { shopSitemapPaths } from "@/lib/shop/seo";
import { pageDates } from "@/lib/seo/pageWords.server";

// Static for the Android export (output:export); unchanged on the website.
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The test web lists nothing (lib/testWeb/rules.ts).
  if (isTestWeb()) return [];
  const STATIC = [
    "/",
    "/whats-new",
    "/whats-new/earlier",
    "/pricing",
    "/about",
    "/faq",
    "/support",
    "/bible",
    "/saints",
    "/councils",
    "/history",
    "/calendar",
    "/parishes",
    "/start",
    "/start/first-liturgy",
    "/prayers",
    "/prayers/today",
    "/prayers/morning",
    "/prayers/evening",
    "/prayers/learning",
    "/prayers/bows",
    // Chants (1.7) and every live chant's page.
    "/chants",
    ...liveChants().map((c) => `/chants/${c.slug}`),
    "/saved",
    "/account",
    ...(walkthroughsEnabled()
      ? // While there is one walk, /walkthroughs is that walk's own page under a second address, and says so (its canonical).
        [...(onlyWalk() ? [] : ["/walkthroughs"]), ...Object.values(WALKTHROUGHS).flatMap((w) => [`/walkthroughs/${w.book}`, ...w.chapters.map((c) => `/walkthroughs/${w.book}/${c.n}`)])]
      : []),
  ];

  const entries: MetadataRoute.Sitemap = STATIC.map((p) => ({
    url: `${SITE}${p}`,
    changeFrequency: p === "/" || p === "/prayers/today" ? "daily" : "weekly",
    priority: p === "/" ? 1 : 0.7,
  }));

  // Every Bible chapter, a book's first a little higher, as its landing (it was listed a second time for that until
  // 2026-12-19: each book's first chapter twice; lib/seo/__tests__/sitemap.test.ts lists each page once).
  for (const { book, chapter } of allChapterParams()) {
    entries.push({
      url: `${SITE}/bible/${book}/${chapter}`,
      changeFrequency: "yearly",
      priority: Number(chapter) === 1 ? 0.55 : 0.5,
    });
  }

  // Saints + works.
  for (const s of SAINTS) {
    entries.push({
      url: `${SITE}/saints/${s.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
    });
    for (const w of s.works) {
      entries.push({
        url: `${SITE}/saints/${s.slug}/${w.slug}`,
          changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  }

  // Councils + documents.
  for (const c of COUNCILS) {
    entries.push({
      url: `${SITE}/councils/${c.slug}`,
      changeFrequency: "monthly",
      priority: 0.65,
    });
    for (const d of c.documents) {
      if (d.href) continue; // read elsewhere in the app, listed there
      entries.push({
        url: `${SITE}/councils/${c.slug}/${d.slug}`,
          changeFrequency: "monthly",
        priority: 0.55,
      });
    }
  }

  // The ages of Orthodox History (2.2), then its events (published only; drafts never route).
  for (const age of AGES_WITH_PAGES) {
    entries.push({ url: `${SITE}/history/ages/${age}`, changeFrequency: "monthly", priority: 0.6 });
  }
  for (const e of publishedEvents()) {
    entries.push({
      url: `${SITE}/history/${e.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  // Theology's four ways and every entry of each (2.0), read from their folders.
  for (const p of studyPaths()) {
    entries.push({ url: `${SITE}${p}`, changeFrequency: "monthly", priority: 0.6 });
  }

  // The line of Constantinople's bishops back to Christ (2026-12-02). Once the lines are open to readers
  // (lib/history/linesOpen.ts): the twelve Churches at this address, each Church's line, and the men whose lives are written.
  // Every other man's page says noindex until his is (lib/history/men.ts).
  entries.push({ url: `${SITE}/history/apostolic-succession`, changeFrequency: "monthly", priority: 0.6 });
  if (LINES_OPEN) {
    for (const c of GATHERED) entries.push({ url: `${SITE}${churchHref(c)}`, changeFrequency: "monthly", priority: 0.6 });
    for (const { church, man } of WRITTEN) entries.push({ url: `${SITE}${churchHref(church)}/${man}`, changeFrequency: "monthly", priority: 0.5 });
  }

  // What the lists above had left out, found by a crawl of the website for Search Console (2026-12-19, his "let's fix
  // these"): 245 pages that answered 200 as pages in their own right (their own canonical, never noindex) and were in
  // no sitemap, among them most of the prayers, every lesson, the reading room, Theology's topics, the reading plans
  // and The Fathers on. Each section is read from the list its pages are made from, so a page added there is listed
  // here too; lib/seo/__tests__/sitemap.test.ts holds it.
  const listed = new Set(entries.map((e) => e.url));
  const more = [
    "/discover",
    "/community",
    "/catechism",
    "/privacy",
    "/terms",
    "/give",
    "/credits",
    ...planIdParams().map((p) => `/prayers/${p.planId}`),
    "/prayers/prayer-rope",
    "/prayers/personal",
    "/prayers/names",
    ...MY_RULE_PARTS.map((part) => `/prayers/personal/${part}`),
    "/prayers/hours",
    ...listHours().map((h) => `/prayers/hours/${h.slug}`),
    ...listAkathists().map((a) => `/prayers/akathists/${a.slug}`),
    ...allLessonParams().map((l) => `/prayers/learning/${l.lessonId}`),
    "/reading",
    "/reading/themes",
    "/reading/traditions",
    "/reading/councils",
    ...COUNCILS.filter((c) => c.documents.length > 0).map((c) => `/reading/councils/${c.slug}`),
    "/reading/paths",
    ...PATH_IDS.map((id) => `/reading/paths/${id}`),
    ...COLLECTION_SLUGS.map((slug) => `/reading/collections/${slug}`),
    "/theology/creed",
    ...topicParams().flatMap(({ topic }) => [`/theology/${topic}`, `/theology/${topic}/read`]),
    ...THEOLOGY_SUBJECTS.map((subject) => `/theology/path/${subject.id}`),
    "/plans",
    ...READING_PLANS.map((plan) => `/plans/${plan.id}`),
    "/fathers-on",
    ...STRUGGLES.map((topic) => `/fathers-on/${topic}`),
    ...webSlugs().map((slug) => `/saints/${slug}/web`),
  ];
  for (const p of more) {
    const url = `${SITE}${p}`;
    if (listed.has(url)) continue;
    listed.add(url);
    entries.push({ url, changeFrequency: "monthly", priority: 0.5 });
  }

  // The shop's public pages (2026-12-19, lib/shop/seo.ts): the home, the policies, each category with pieces in it,
  // each live store and each published piece at its own address (lib/shop/address.ts), read from the catalog at
  // build. A read that fails lists only the home and the policies; the sitemap never fails the build over it.
  if (shopEnabled()) {
    const [pieces, stores] = await Promise.all([listPublishedProductIndex(), listLiveStoreSlugs()]);
    const piecePaths = new Set(pieces.map((p) => piecePath(p)));
    for (const p of shopSitemapPaths({ pieces, stores, categories: Object.keys(CATEGORY_LABELS) })) {
      const piece = piecePaths.has(p);
      entries.push({
        url: `${SITE}${p}`,
          changeFrequency: p === "/shop" ? "daily" : "weekly",
        priority: p === "/shop" ? 0.7 : piece ? 0.6 : 0.5,
      });
    }
  }

  // Each page's own day, and none for a page that has none (lib/seo/pageWords.server.ts): Google believes these dates
  // only where they hold, and until 2026-12-24 every page here was given the moment of the last deploy.
  const dates = pageDates(new Date().toISOString().slice(0, 10));
  return entries.map((e) => {
    const lastModified = dates.get(new URL(e.url).pathname);
    return lastModified ? { ...e, lastModified } : e;
  });
}
