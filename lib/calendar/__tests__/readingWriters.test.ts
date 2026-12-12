/**
 * Each reading's writer (lib/calendar/readingWriters.ts): the Calendar shows a reading with its writer's icon (2.1,
 * docs/plans/v2.1/calendar-revamp/). Every book of the New Testament names its writer's page, every page named is
 * in the registry and wears an icon with its rights recorded, and a book with no writer's page shows no one.
 *
 * What a reader would notice if this broke: a Gospel or an Epistle with no picture, or another saint's face over it.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { READING_WRITER, writerOf } from "../readingWriters";
import { SAINTS } from "@/lib/saints/saints";
import { iconRightsFor } from "@/lib/saints/iconRights";

const NEW_TESTAMENT = [
  "matthew", "mark", "luke", "john", "acts", "romans", "1-corinthians", "2-corinthians", "galatians", "ephesians",
  "philippians", "colossians", "1-thessalonians", "2-thessalonians", "1-timothy", "2-timothy", "titus", "philemon",
  "hebrews", "james", "1-peter", "2-peter", "1-john", "2-john", "3-john", "jude", "revelation",
];

describe("each reading's writer", () => {
  it("names a writer for every book of the New Testament, and only for books the app's Bible has", () => {
    expect(Object.keys(READING_WRITER).sort()).toEqual([...NEW_TESTAMENT].sort());
    for (const book of NEW_TESTAMENT) expect(fs.existsSync(path.join(process.cwd(), "data", "bible", book)), book).toBe(true);
  });

  it("names only saints whose pages are in the app and wear an icon with its rights recorded", () => {
    for (const [book, slug] of Object.entries(READING_WRITER)) {
      const saint = SAINTS.find((s) => s.slug === slug);
      expect(saint, `${book}: ${slug}`).toBeTruthy();
      expect(saint!.iconUrl, `${book}: ${slug}'s icon`).toBeTruthy();
      expect(iconRightsFor(saint!.iconUrl!), `${book}: ${slug}'s icon has its rights recorded`).not.toBeNull();
      expect(writerOf(book)?.slug, book).toBe(slug);
    }
  });

  it("gives the Gospels their Evangelists, the Acts St. Luke and the Epistle of James its James", () => {
    expect(writerOf("mark")?.slug).toBe("apostle-mark");
    expect(writerOf("luke")?.slug).toBe("apostle-luke");
    expect(writerOf("acts")?.slug).toBe("apostle-luke");
    expect(writerOf("james")?.slug).toBe("apostle-james-brother-of-the-lord");
    expect(writerOf("hebrews")?.slug).toBe("apostle-paul");
  });

  it("shows no one for a book with no writer's page", () => {
    expect(writerOf("isaiah")).toBeNull();
    expect(writerOf("genesis")).toBeNull();
  });
});
