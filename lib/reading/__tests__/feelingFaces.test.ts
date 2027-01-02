// How you feel's pages, redrawn for 2.1 at his yes of 2026-12-20 (docs/plans/v2.1/feelings-revamp/): beside
// each passage's line stands the face of whoever wrote it, the Father or the writer of the Scripture book, or
// the book's plate where the book's writer has no picture. Never another saint's face over words that are not
// his.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { READING_ICON_ONLY, READING_WRITER } from "@/lib/calendar/readingWriters";
import { collectionPage } from "@/lib/reading/collectionView";
import { PASSAGES } from "@/lib/reading/collections";
import { COLLECTION_SLUGS } from "@/lib/reading/feelings";
import { getSaint } from "@/lib/saints/saints";

describe("How you feel: the face beside each passage", () => {
  it("is on every passage of the eight: its writer's face, or the book's plate", () => {
    expect(COLLECTION_SLUGS).toHaveLength(8);
    for (const slug of COLLECTION_SLUGS) {
      const page = collectionPage(slug, false);
      expect(page.passages.length, slug).toBe(PASSAGES[slug].length);
      page.passages.forEach((shown, i) => {
        const p = PASSAGES[slug][i];
        const at = `${slug} ${i + 1}`;
        if (p.kind === "father") {
          // A Father's words wear his own face, from his own page.
          expect(shown.face?.slug, at).toBe(p.saint);
          expect(getSaint(p.saint), at).toBeTruthy();
          return;
        }
        const writer = READING_WRITER[p.book] ?? READING_ICON_ONLY[p.book];
        if (writer) expect(shown.face?.slug, `${at} (${p.book})`).toBe(writer);
        // A book whose writer has no picture (the Psalms, Sirach) wears its plate, never a face.
        else expect(shown.face, `${at} (${p.book})`).toBeNull();
      });
    }
  });

  it("draws every face from a file the app carries", () => {
    for (const slug of COLLECTION_SLUGS) {
      for (const shown of collectionPage(slug, false).passages) {
        const src = shown.face?.iconUrl;
        if (!src) continue;
        expect(src.startsWith("/"), src).toBe(true);
        expect(fs.existsSync(path.join(process.cwd(), "public", src.split("?")[0])), src).toBe(true);
      }
    }
  });

  it("leads each page with its door's picture and ends it on the other seven doors", () => {
    for (const slug of COLLECTION_SLUGS) {
      const page = collectionPage(slug, false);
      expect(page.others.map((d) => d.slug), slug).toEqual(COLLECTION_SLUGS.filter((s) => s !== slug));
      if (page.cover) expect(page.cover.focusY, slug).toBeGreaterThanOrEqual(0);
    }
  });
});

// Gate on 2.1's export (guardrail walk, "carried"): the head drew the cover's JPEG, which the apps do not carry (they carry
// each cover's AVIF alone, lib/media/carried.ts), so with no signal a reader saw the cross plate where the feeling's picture
// leads. A cover offers the carried AVIF first, and since N24 the page opens on its picture as a book does.
describe("How you feel: the page's picture in the apps is the one they carry", () => {
  it("is the door's own, and its AVIF is the bundle's wherever the apps carry it", async () => {
    const { isCarried } = await import("@/lib/media/carried");
    const { avifFor } = await import("@/lib/media/streamed");
    for (const slug of COLLECTION_SLUGS) {
      const app = collectionPage(slug, true).cover;
      if (!app) continue;
      const door = collectionPage(COLLECTION_SLUGS.find((s) => s !== slug)!, true).others.find((d) => d.slug === slug);
      expect(app.src, slug).toBe(door?.cover?.src);
      const avif = avifFor(app.src, true);
      expect(avif, slug).toBeTruthy();
      if (isCarried(avif!)) expect(avif, slug).toMatch(/^\/covers\/feelings\//);
    }
    expect(avifFor(collectionPage("grief", true).cover!.src, true)).toBe("/covers/feelings/grief.v1.avif");
  });

  it("is drawn whole, with the feeling's name once beside it, and travels by that name", () => {
    const view = fs.readFileSync(path.join(process.cwd(), "components/reading/CollectionView.tsx"), "utf8");
    expect(view).toContain("<BookPicture title={name} cover={cover ?? undefined} priority");
    expect(view).toContain("<BookPicture title={t(collectionNameKey(door.slug))}");
    expect(view.match(/<h1\b/g)).toHaveLength(1);
  });
});
