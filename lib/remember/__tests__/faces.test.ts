// Whose picture stands by what a reader learns (N32; lib/remember/faces.ts). A face is his who says the words, and never
// another's: a line with no face of its own has the house's plate, and a set's line has whoever says it, not the set's icon.

import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { councilPicture } from "@/lib/councils/page";
import { FATHER_ICONS } from "@/lib/florilegium/pictures";
import { SITE_URL } from "@/lib/site";

import { councilIcon, faceName, learnPicture, quotePicture, setPicture, speakerOf } from "../faces";
import { ownItem, verseItem } from "../items";
import { LEARN_SETS, setLineItem } from "../sets";
import { carriedQuotes } from "../sources";

const inPublic = (src: string) => existsSync(join("public", src.replace(SITE_URL, "")));

describe("a Father's words", () => {
  // Abba Moses speaks in a book of St. John Cassian's; the app has no picture of him, and St. John's would be another man.
  const PLATE = ["Abba Isaac", "Abba Moses", "St. Alexander of Alexandria", "St. Photius the Great"];

  it("have his face, and the four the app has no picture of have the plate", () => {
    const without = new Set<string>();
    for (const { by } of carriedQuotes()) {
      const picture = quotePicture(by, true);
      if (picture) expect(picture.src, by).toMatch(/\.(jpg|webp|png)$/);
      else without.add(by);
    }
    expect([...without].sort()).toEqual(PLATE);
  });

  it("are his who says them, not his who wrote the book", () => {
    // His name has two forms: a saying a reader kept under the older one keeps its face.
    for (const name of ["Anthony", "Antony"]) {
      expect(speakerOf(`St. ${name} the Great`)).toBe("anthony-the-great");
      expect(speakerOf(`Abba ${name}, as Abba Isaac tells it`)).toBe("anthony-the-great");
    }
    expect(speakerOf("St. Gregory the Theologian")).toBe("gregory-theologian");
    // A name on no page of ours is nobody's: not the saint whose name it begins with.
    expect(speakerOf("Gregory")).toBeNull();
    expect(speakerOf("St. Basil of Seleucia")).toBeNull();
  });
});

describe("a set", () => {
  it("has an icon of its own, in the app or on the website", () => {
    for (const set of LEARN_SETS) {
      const picture = setPicture(set.id, true);
      expect(picture, set.id).not.toBeNull();
      expect(inPublic(picture!.src), picture!.src).toBe(true);
    }
    expect(new Set(LEARN_SETS.map((s) => setPicture(s.id, true)!.src)).size).toBe(LEARN_SETS.length);
  });

  it("gives each of its lines the picture of whoever says it", () => {
    for (const set of LEARN_SETS) {
      for (const line of set.lines) {
        const at = `${set.id}: ${line.by}`;
        const picture = learnPicture(setLineItem(line), true);
        expect(picture, at).not.toBeNull();
        const [, room, slug] = line.cite.href.split("/");
        if (room === "councils") expect(picture!.key, at).toBe(`council:${slug}`);
        else if (room === "saints") {
          expect(speakerOf(line.by), at).toBe(slug);
          expect(picture!.key, at).toBe(quotePicture(line.by, true)!.key);
          // St. Gregory Palamas stands for the set on the essence and the energies, and over no other Father's words.
          expect(picture!.src, at).not.toBe(FATHER_ICONS["gregory-palamas"].src);
        } else expect(picture!.key, at).toBe(`set:${set.id}`);
      }
    }
  });

  it("travels into the practice only with its own icon: no face turns into another's on the way", () => {
    for (const set of LEARN_SETS) {
      for (const line of set.lines) {
        const same = learnPicture(setLineItem(line), true)!.key === setPicture(set.id, true)!.key;
        expect(faceName(line) === `set:${set.id}`, `${set.id}: ${line.by}`).toBe(same);
      }
    }
  });
});

describe("a council", () => {
  it("has the icon of its own page, in its own shape, from the phone itself", () => {
    const councils = new Set(LEARN_SETS.flatMap((s) => s.lines).map((l) => l.cite.href.split("/")).filter(([, room]) => room === "councils").map(([, , slug]) => slug));
    expect(councils.size).toBe(7);
    for (const slug of councils) {
      const page = councilPicture(slug, true)!;
      const here = councilIcon(slug, true)!;
      expect(here.src, slug).toBe(page.src);
      expect(here.avif, slug).toBe(page.avif);
      expect(here.avif!.startsWith("/"), slug).toBe(true);
      expect(Math.abs(here.shape - page.width / page.height), slug).toBeLessThan(0.002);
    }
  });
});

it("a verse has its book's saint, and a reader's own words have no one", () => {
  expect(learnPicture(verseItem({ book: "john", chapter: 3, verse: 16, label: "John 3:16" })!, true)).not.toBeNull();
  expect(learnPicture(ownItem("Lord, have mercy.")!, true)).toBeNull();
});
