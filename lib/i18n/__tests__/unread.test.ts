// Kurmanji: written, and read by no native reader yet (docs/plans/update-notes/admin/kurmanji/README.md). What would go
// wrong without this file: the website or a store shows words that nobody who speaks them has read, or a prayer stands
// in the language before its priest has seen it.
//
// Nobody else owes this language anything. Who adds, changes or takes away a line of English leaves it alone, and
// scripts/unread-language.mjs finds the line afterwards. One case stops here: an English line whose {slots} changed.
// Take that line out of lib/i18n/unread/kmr.json, and the app says it in English until it is written anew.

import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { localBookNames, searchBible } from "@/lib/bible/books";
import { giftLength, giftUntil } from "@/lib/gifts/words";

import { audit, UNREAD_DIR } from "../../../scripts/i18n-audit.mjs";
import { owed, PRAYERS_HELD } from "../../../scripts/unread-language.mjs";
import english from "../messages/en.json";
import kurmanji from "../unread/kmr.json";

const KU = kurmanji as Record<string, string>;
const EN = english as Record<string, string>;
const lines = Object.entries(KU);
const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

/** The app's own list of languages and its loader, in a build of one kind or the other. */
async function build(own: boolean) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_TEST_BUILD", own ? "1" : "");
  return { ...(await import("../locales")), ...(await import("../client")), ...(await import("../languagePrepaint")) };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("a language no native reader has read", () => {
  it("is on no website and in no store", async () => {
    const app = await build(false);
    expect(app.LOCALES.map((l) => l.code)).toHaveLength(21);
    expect(app.isLocaleSelectable("kmr")).toBe(false);
    expect(app.resolveLocale("kmr")).toBe("en");
    expect(app.negotiateFromLanguages(["ku-TR", "kmr-TR"])).toBeNull();
    expect(app.negotiateFromAcceptLanguage("ku, kmr;q=0.9")).toBe("en");
    expect(app.LANGUAGE_PREPAINT).not.toMatch(/"ku"|"kmr"/);
    // Asked for all the same, as a phone that held Ven's own build before this one would ask, it is English and whole.
    expect(await app.loadClientCatalog("kmr")).toEqual(EN);
  });

  it("is in Ven's own build, last in the list, with English where a line waits", async () => {
    const app = await build(true);
    expect(app.LOCALES).toHaveLength(22);
    expect(app.LOCALES.at(-1)).toMatchObject({ code: "kmr", nativeLabel: "Kurmancî", ready: true, unread: true });
    expect(app.negotiateFromLanguages(["ku-TR", "tr-TR"])).toBe("kmr");
    expect(app.negotiateFromLanguages(["kmr-TR", "tr-TR"])).toBe("kmr");
    // Sorani is another language, in other letters.
    expect(app.negotiateFromLanguages(["ckb-IQ", "ar-IQ"])).toBe("ar");
    expect(app.LANGUAGE_PREPAINT).toMatch(/"kmr":"ltr"/);
    const words = await app.loadClientCatalog("kmr");
    expect(words["nav.today"]).toBe("Îro");
    expect(words["footer.glory"]).toBe(EN["footer.glory"]);
    expect(Object.keys(words)).toHaveLength(Object.keys(EN).length);
  });

  it("is left out of the other builds' files, its words too", () => {
    // The builder drops what stands behind a switch that is off, and only where the switch itself is asked for.
    expect(read("lib/i18n/client.ts")).toContain('...(process.env.NEXT_PUBLIC_TEST_BUILD === "1" ? { kmr: () => import("./unread/kmr.json") } : {}),');
    expect(read("lib/i18n/index.ts")).not.toContain('"./unread/');
    // Next writes a setting into the pages only when it is set, so the website's build sets it, empty.
    expect(read("scripts/next-build.mjs")).toContain('env: { NEXT_PUBLIC_TEST_BUILD: "", ...process.env, NODE_OPTIONS }');
  });

  it("leaves every prayer, hymn and verse in English", () => {
    expect(PRAYERS_HELD.filter((key) => !(key in EN))).toEqual([]);
    expect(PRAYERS_HELD.filter((key) => key in KU)).toEqual([]);
  });

  it("says what it lacks, and asks for no prayer and no line that waits", () => {
    const before = { a: "Open", b: "Save", c: "Close" };
    const now = { a: "Open", b: "Keep", d: "New", "footer.glory": "Glory", "come.title": "Come", "testers.x": "x" };
    expect(owed({ a: "Veke", b: "Tomar bike", c: "Bigire" }, now, before, ["come"])).toEqual({ missing: ["d"], changed: ["b"], unused: ["c"] });
  });
});

describe("Kurmanji", () => {
  it("carries no structural error", () => {
    const { results, fatal } = audit("kmr", UNREAD_DIR) as { results: { code: string; errors: { kind: string; key?: string }[] }[]; fatal: string | null };
    expect(fatal).toBeNull();
    const errors = results.find((r) => r.code === "kmr")!.errors.filter((e) => e.kind !== "stale-key");
    expect(errors, "an English line's {slots} changed: take the line out of lib/i18n/unread/kmr.json").toEqual([]);
    expect(lines.length).toBeGreaterThan(6000);
  });

  it("has both forms of everything it counts", () => {
    const forms = lines.filter(([key]) => /\.(?:one|other)$/.test(key)).map(([key]) => key);
    const stems = new Set(forms.map((key) => key.slice(0, key.lastIndexOf("."))));
    expect([...stems].filter((stem) => `${stem}.one` in EN && `${stem}.other` in EN && !(`${stem}.one` in KU && `${stem}.other` in KU))).toEqual([]);
  });

  it("is written in Kurdish letters and Kurdish marks", () => {
    const names = /\{[^}]*\}|<[^>]+>|https?:\/\/\S+/g;
    expect(lines.filter(([, line]) => /[ığöüİĞÖÜ]/.test(line.replace(names, ""))).map(([key]) => key)).toEqual([]);
    expect(lines.filter(([, line]) => /[«»„"]/.test(line.replace(names, ""))).map(([key]) => key)).toEqual([]);
    // No ending hangs on a name or on what fills a slot: nobody can say whether a name takes -ê or -a.
    expect(lines.filter(([, line]) => /(?:Purify|Plus|EIKON|\})[’'`]?(?:ê|yê|a|ya|an|ên|î)(?![\p{L}])/u.test(line)).map(([key]) => key)).toEqual([]);
  });

  it("speaks to one reader as tu", () => {
    // "Hûn" and "we" stand where a reader asks us, and where two people are spoken to.
    const several = /^(?:faq|sectionFaq)\.[^.]+\.q$|^profile\.commonHint$/;
    expect(lines.filter(([key, line]) => !several.test(key) && /(?<![\p{L}])(?:[Hh]ûn|we)(?![\p{L}])/u.test(line)).map(([key, line]) => `${key}: ${line}`)).toEqual([]);
  });

  it("finds a verse by the names of its own books, as its example says", () => {
    const books = localBookNames((key: string) => KU[key] ?? key);
    const examples = [...KU["bible.tryExamples"].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    const found = [...examples, "yuhenna 3:16"].map((typed) => {
      const hit = searchBible(typed, 8, {}, books)[0];
      return hit && "chapter" in hit ? `${hit.book.slug} ${hit.chapter}${hit.kind === "verse" ? `:${hit.verse}` : ""}` : null;
    });
    expect(found).toEqual(["john 3:16", "1-corinthians 13", "psalms 23", "john 3:16"]);
  });

  it("writes a gift's length and last day itself, since no phone does", () => {
    vi.spyOn(Intl.DateTimeFormat, "supportedLocalesOf").mockReturnValue([]);
    expect([7, 10, 90, 365].map((days) => giftLength(days, "kmr"))).toEqual(["1 hefte", "10 roj", "3 meh", "1 sal"]);
    vi.restoreAllMocks();
    const until = giftUntil(new Date(2027, 2, 26, 12), "kmr", (day) => KU["yourPlan.until"].replace("{date}", day));
    expect(until.replace(/\u00a0/g, " ")).toBe("Heta 26ê Adara 2027an");
  });
});
