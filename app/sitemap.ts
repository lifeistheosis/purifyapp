import type { MetadataRoute } from "next";
import { allChapterParams, BOOKS } from "@/lib/bible/books";
import { SAINTS } from "@/lib/saints/saints";
import { COUNCILS } from "@/lib/councils/councils";
import { publishedEvents } from "@/lib/history/events";
import { SITE_URL as SITE } from "@/lib/site";
import { liveChants } from "@/lib/chants/registry.server";
import { WALKTHROUGHS } from "@/lib/walkthroughs";
import { walkthroughsEnabled } from "@/lib/walkthroughs/flags";
import { isTestWeb } from "@/lib/testWeb";
import { studyPaths } from "@/lib/theology/studyPaths";
import { listLiveStoreSlugs, listPublishedProductIndex } from "@/lib/shop/catalog";
import { CATEGORY_LABELS } from "@/lib/shop/format";
import { shopEnabled } from "@/lib/shop/flags";
import { shopSitemapPaths } from "@/lib/shop/seo";

// Static for the Android export (output:export); unchanged on the website.
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The test web lists nothing (lib/testWeb/rules.ts).
  if (isTestWeb()) return [];
  const now = new Date();

  const STATIC = [
    "/",
    "/whats-new",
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
      ? ["/walkthroughs", ...Object.values(WALKTHROUGHS).flatMap((w) => [`/walkthroughs/${w.book}`, ...w.chapters.map((c) => `/walkthroughs/${w.book}/${c.n}`)])]
      : []),
  ];

  const entries: MetadataRoute.Sitemap = STATIC.map((p) => ({
    url: `${SITE}${p}`,
    lastModified: now,
    changeFrequency: p === "/" || p === "/prayers/today" ? "daily" : "weekly",
    priority: p === "/" ? 1 : 0.7,
  }));

  // Every Bible chapter.
  for (const { book, chapter } of allChapterParams()) {
    entries.push({
      url: `${SITE}/bible/${book}/${chapter}`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.5,
    });
  }
  // Bible book root (chapter 1 is the implicit landing; the explicit
  // book index is covered by the per-chapter URLs above).
  for (const b of BOOKS) {
    entries.push({
      url: `${SITE}/bible/${b.slug}/1`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.55,
    });
  }

  // Saints + works.
  for (const s of SAINTS) {
    entries.push({
      url: `${SITE}/saints/${s.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    });
    for (const w of s.works) {
      entries.push({
        url: `${SITE}/saints/${s.slug}/${w.slug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  }

  // Councils + documents.
  for (const c of COUNCILS) {
    entries.push({
      url: `${SITE}/councils/${c.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.65,
    });
    for (const d of c.documents) {
      if (d.href) continue; // read elsewhere in the app, listed there
      entries.push({
        url: `${SITE}/councils/${c.slug}/${d.slug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.55,
      });
    }
  }

  // History events (published only; drafts never route).
  for (const e of publishedEvents()) {
    entries.push({
      url: `${SITE}/history/${e.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  // Theology's four ways and every entry of each (2.0), read from their folders.
  for (const p of studyPaths()) {
    entries.push({ url: `${SITE}${p}`, lastModified: now, changeFrequency: "monthly", priority: 0.6 });
  }

  // The line of Constantinople's bishops back to Christ (2026-12-02).
  entries.push({ url: `${SITE}/history/apostolic-succession`, lastModified: now, changeFrequency: "monthly", priority: 0.6 });

  // The shop's public pages (2026-12-19, lib/shop/seo.ts): the home, the policies, each category with pieces in it,
  // each live store and each published piece, read from the catalog at build. A read that fails lists only the home
  // and the policies; the sitemap never fails the build over it.
  if (shopEnabled()) {
    const [pieces, stores] = await Promise.all([listPublishedProductIndex(), listLiveStoreSlugs()]);
    for (const p of shopSitemapPaths({ pieces, stores, categories: Object.keys(CATEGORY_LABELS) })) {
      const piece = p.startsWith("/shop/icons/");
      entries.push({
        url: `${SITE}${p}`,
        lastModified: now,
        changeFrequency: p === "/shop" ? "daily" : "weekly",
        priority: p === "/shop" ? 0.7 : piece ? 0.6 : 0.5,
      });
    }
  }

  return entries;
}
