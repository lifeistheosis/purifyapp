import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { publishedEvents } from "@/lib/history/events";
import { isLocaleSelectable, LOCALES } from "@/lib/i18n/locales";
import en from "@/lib/i18n/messages/en.json";
import { loadWriting } from "@/lib/saints/load";
import { SAINTS } from "@/lib/saints/saints";
import { inPurify } from "../purify";

// What the Wrapped says of Purify is counted from its files, and says no more of them than is so (the checker's find of
// January 2, 2027: "270 of their works, whole", where some are selections, and some are lives written by others).

const WORDS = en as Record<string, string>;
const purify = inPurify();

describe("what is in Purify, as its Wrapped tells it", () => {
  it("names each number for what it counts, and claims nothing that is not so of every one", () => {
    expect(["head", "works.one", "works.other", "history.one", "history.other", "languages.one", "languages.other"].map((k) => WORDS[`wrappedNew.now.${k}`])).toEqual([
      "Saints in Purify today",
      "{count} work to read",
      "{count} works to read",
      "{count} event of history",
      "{count} events of history",
      "{count} language",
      "{count} languages",
    ]);
  });

  it("counts every saint once, and every event that is published", () => {
    expect(purify.saints).toBe(new Set(SAINTS.map((s) => s.slug)).size);
    expect(purify.history).toBe(new Set(publishedEvents().map((e) => e.slug)).size);
  });

  it("counts a work only where there is something of it to read", async () => {
    const works = SAINTS.flatMap((s) => s.works.map((w) => ({ saint: s.slug, work: w.slug })));
    expect(purify.works).toBe(new Set(works.map((w) => `${w.saint}/${w.work}`)).size);
    const empty = await Promise.all(works.map(async ({ saint, work }) => ((await loadWriting(saint, work))?.sections.length ? [] : [`${saint}/${work}`])));
    expect(empty.flat()).toEqual([]);
  });

  it("counts a language only where the app speaks it", () => {
    const spoken = LOCALES.filter((l) => isLocaleSelectable(l.code));
    expect(purify.languages).toBe(spoken.length);
    for (const { code } of spoken) expect(Object.keys(JSON.parse(readFileSync(`lib/i18n/messages/${code}.json`, "utf8"))).length, code).toBeGreaterThan(1000);
    expect(WORDS["wrappedNew.month.7Line"]).toContain("twenty-one languages");
    expect(spoken).toHaveLength(21);
  });

  it("calls whole what is whole: St. John Chrysostom on Matthew, and the Psalter with St. Augustine", async () => {
    expect(WORDS["wrappedNew.month.6Line"]).toContain("St. John Chrysostom on the whole of Matthew");
    const homilies = (await loadWriting("john-chrysostom", "homilies-on-matthew"))!.sections.map((s) => s.title);
    const chapters = new Set(homilies.map((title) => Number(/Matthew (\d+)/.exec(title)?.[1])));
    for (let chapter = 1; chapter <= 28; chapter++) expect(chapters, `Matthew ${chapter}`).toContain(chapter);

    expect(WORDS["wrappedNew.month.7"]).toBe("The whole Psalter, with St. Augustine beside it.");
    for (let psalm = 1; psalm <= 150; psalm++) expect(readFileSync(`data/bible/commentary/psalms/${psalm}.json`, "utf8"), `Psalm ${psalm}`).toContain('"St. Augustine"');
  });
});
