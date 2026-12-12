/**
 * Each reading's writer (lib/calendar/readingWriters.ts): the Calendar shows a reading with its writer's icon (2.1,
 * docs/plans/v2.1/calendar-revamp/). Every book of the New Testament names its writer's page; the books of the Law,
 * Isaiah and the prophets with pages name theirs; Solomon's four books wear his icon with no page; every page named
 * is in the registry and wears an icon with its rights recorded, and a book with no writer shows no one.
 *
 * What a reader would notice if this broke: a Gospel, an Epistle or a reading at Vespers with no picture, or
 * another saint's face over it.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { ICON_ONLY_WRITER, READING_ICON_ONLY, READING_WRITER, writerOf } from "../readingWriters";
import { SAINTS } from "@/lib/saints/saints";
import { iconRightsFor } from "@/lib/saints/iconRights";

const NEW_TESTAMENT = [
  "matthew", "mark", "luke", "john", "acts", "romans", "1-corinthians", "2-corinthians", "galatians", "ephesians",
  "philippians", "colossians", "1-thessalonians", "2-thessalonians", "1-timothy", "2-timothy", "titus", "philemon",
  "hebrews", "james", "1-peter", "2-peter", "1-john", "2-john", "3-john", "jude", "revelation",
];

/** The Old Testament books with a writer's page: the Law, the prophets the app has, and Jeremiah's other two. */
const OLD_TESTAMENT = [
  "genesis", "exodus", "leviticus", "numbers", "deuteronomy", "isaiah",
  "jeremiah", "lamentations", "epistle-of-jeremiah", "ezekiel", "daniel",
  "joel", "amos", "obadiah", "micah", "nahum", "habakkuk", "zephaniah", "haggai", "zechariah", "malachi",
];

const bibleHas = (book: string) => fs.existsSync(path.join(process.cwd(), "data", "bible", book));

describe("each reading's writer", () => {
  it("names a writer for every book of the New Testament and the Old Testament's books with pages, and only for books the app's Bible has", () => {
    expect(Object.keys(READING_WRITER).sort()).toEqual([...NEW_TESTAMENT, ...OLD_TESTAMENT].sort());
    for (const book of [...NEW_TESTAMENT, ...OLD_TESTAMENT, ...Object.keys(READING_ICON_ONLY)]) expect(bibleHas(book), book).toBe(true);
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

  it("gives the five books of the Law to Moses and Isaiah's book to Isaiah", () => {
    for (const book of ["genesis", "exodus", "leviticus", "numbers", "deuteronomy"]) expect(writerOf(book)?.slug, book).toBe("prophet-moses");
    expect(writerOf("isaiah")?.slug).toBe("prophet-isaiah");
  });

  it("gives Lent's other lessons their prophets: Jeremiah with Lamentations, Ezekiel, Zechariah, Joel and Amos", () => {
    for (const book of ["jeremiah", "lamentations", "epistle-of-jeremiah"]) expect(writerOf(book)?.slug, book).toBe("prophet-jeremiah");
    expect(writerOf("ezekiel")?.slug).toBe("prophet-ezekiel");
    expect(writerOf("zechariah")?.slug).toBe("prophet-zechariah");
    expect(writerOf("joel")?.slug).toBe("prophet-joel");
    expect(writerOf("amos")?.slug).toBe("prophet-amos");
  });

  it("gives Solomon's four books his icon, with no page, its rights recorded and the file on disk", () => {
    expect(Object.keys(READING_ICON_ONLY).sort()).toEqual(["ecclesiastes", "proverbs", "song-of-solomon", "wisdom"]);
    for (const book of Object.keys(READING_ICON_ONLY)) {
      expect(READING_WRITER[book], `${book} has no page to name`).toBeUndefined();
      const writer = writerOf(book);
      expect(writer, book).toEqual({ slug: null, name: "King Solomon", iconUrl: "/saints/icons/king-solomon.jpg" });
    }
    for (const { iconUrl } of Object.values(ICON_ONLY_WRITER)) {
      expect(iconRightsFor(iconUrl), `${iconUrl} has its rights recorded`).not.toBeNull();
      expect(fs.existsSync(path.join(process.cwd(), "public", iconUrl)), iconUrl).toBe(true);
    }
    expect(SAINTS.some((s) => s.iconUrl === "/saints/icons/king-solomon.jpg"), "no page wears Solomon's icon").toBe(false);
  });

  it("shows no one for a book with no writer", () => {
    expect(writerOf("job")).toBeNull();
    expect(writerOf("baruch")).toBeNull();
    expect(writerOf("jonah")).toBeNull();
    expect(writerOf("psalms")).toBeNull();
  });
});
