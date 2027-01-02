// The library's shelves (2.1, his word of 2026-12-12: "use your shelves and yes play straight
// through"): every chant on exactly one shelf, each chant once on the home, languages a choice and
// never a shelf of their own, and previous and next along the chant's own shelf.
import fs from "node:fs";
import { describe, expect, it } from "vitest";

import { chantNeighbours } from "@/lib/chants/neighbours";
import { chantIndex } from "@/lib/chants/registry.server";
import { SHELVES, baseLanguage, followOn, homeWall, languagesIn, shelfOf, shelfRows, sungIn } from "@/lib/chants/shelves";
import { chantHref, openedInLanguage, stepHref } from "@/lib/chants/neighbours";

const index = chantIndex();
const slugs = fs
  .readdirSync("data/chants")
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.replace(/\.json$/, ""));

describe("the shelves", () => {
  it("hold every chant in the library, each on exactly one", () => {
    const shelved = SHELVES.flatMap((s) => [...s.chants]);
    for (const slug of slugs) expect(shelved.filter((c) => c === slug), slug).toHaveLength(1);
    for (const slug of shelved) expect(slugs, `${slug} is on a shelf but not in data/chants`).toContain(slug);
  });

  it("are his five, in their order: the Mother of God, the Psalms, Pascha, Lent and the Judgement, Prayer", () => {
    expect(SHELVES.map((s) => s.id)).toEqual(["theotokos", "psalms", "pascha", "lent", "prayer"]);
    const en = JSON.parse(fs.readFileSync("lib/i18n/messages/en.json", "utf8")) as Record<string, string>;
    expect(SHELVES.map((s) => en[`chants.shelf.${s.id}`])).toEqual(["Mother of God", "Psalms", "Pascha", "Lent and the Judgement", "Prayer"]);
  });

  it("say each chant once on the home: the chant at the top stands on the wall under it no more", () => {
    for (const featured of [null, ...slugs]) {
      const shown = homeWall(index, { featured, language: null }).map((r) => r.slug);
      expect(new Set(shown).size, String(featured)).toBe(shown.length);
      if (featured) expect(shown).not.toContain(featured);
      expect(shown.length + (featured ? 1 : 0)).toBe(slugs.length);
      // In the shelves' own order, the order a chant is followed in.
      const order = SHELVES.flatMap((x) => [...x.chants] as string[]).filter((c) => c !== featured);
      expect(shown).toEqual(order);
      // What waits for its own days stands last, the rest as it was (lib/chants/select.ts, homeOf).
      const waiting = homeWall(index, { featured, language: null, waits: (r) => r.slug === "paschal-canon" }).map((r) => r.slug);
      expect(waiting).toEqual([...order.filter((c) => c !== "paschal-canon"), ...order.filter((c) => c === "paschal-canon")]);
    }
  });

  it("keep only what is sung in the language chosen", () => {
    for (const language of languagesIn(index, "en")) {
      const wall = homeWall(index, { featured: null, language });
      expect(wall.length).toBeGreaterThan(0);
      for (const r of wall) expect(r.variants.some((v) => baseLanguage(v.language) === language), `${r.slug} in ${language}`).toBe(true);
    }
    // Serbian in either script is one language: Psalm 135's Srpski and the Judgement's Српски.
    expect(index.filter((r) => sungIn(r, "sr")).map((r) => r.slug).sort()).toEqual(["psalm-135", "terrifying-judgement"]);
  });

  it("offer the reader's own language first among the languages", () => {
    expect(languagesIn(index, "en")[0]).toBe("en");
    expect(languagesIn(index, "el")[0]).toBe("el");
    expect(languagesIn(index, "sr-Latn")[0]).toBe("sr");
  });

  it("give previous and next along the chant's own shelf, and nothing past its ends", () => {
    expect(shelfOf("psalm-135")).toBe("psalms");
    const psalms = shelfRows(index, "psalm-135").map((r) => r.slug);
    expect(psalms).toEqual(["psalm-117", "psalm-135"]);
    const at117 = chantNeighbours(shelfRows(index, "psalm-117"), "psalm-117");
    expect([at117.previous?.slug ?? null, at117.next?.slug ?? null]).toEqual([null, "psalm-135"]);
    const at135 = chantNeighbours(shelfRows(index, "psalm-135"), "psalm-135");
    expect([at135.previous?.slug ?? null, at135.next?.slug ?? null]).toEqual(["psalm-117", null]);
    // A chant alone on its shelf has neither.
    const alone = chantNeighbours(shelfRows(index, "agni-parthene"), "agni-parthene");
    expect([alone.previous, alone.next]).toEqual([null, null]);
  });

  it("play straight through: a chant played to its end is followed by the next on its shelf, in its language", () => {
    const psalm117 = index.find((r) => r.slug === "psalm-117")!;
    const arabic117 = psalm117.variants.find((v) => baseLanguage(v.language) === "ar")!;
    const next = followOn(index, arabic117.audio.src);
    expect(next?.from.slug).toBe("psalm-117");
    expect(next?.row.slug).toBe("psalm-135");
    expect(next?.variant && baseLanguage(next.variant.language)).toBe("ar");
    // From its copy saved on a phone too, whose address ends as the recording's own does.
    expect(followOn(index, "http://localhost/_capacitor_file_/data/user/0/files/chants/psalm-117/ar.mp3")?.row.slug).toBe("psalm-135");
    // At the shelf's end it stops, and a chant alone on its shelf has nothing after it.
    const psalm135 = index.find((r) => r.slug === "psalm-135")!;
    for (const v of psalm135.variants) expect(followOn(index, v.audio.src)).toBeNull();
    const agni = index.find((r) => r.slug === "agni-parthene")!;
    expect(followOn(index, agni.variants[0].audio.src)).toBeNull();
    // A recording that is no chant's (a read-aloud, the ambience) is followed by nothing.
    expect(followOn(index, "/audio/bible/genesis-1.mp3")).toBeNull();
  });

  it("carry the language into a chant's page: from the home's choice, and Next and Previous", () => {
    expect(chantHref("psalm-135")).toBe("/chants/psalm-135");
    expect(chantHref("psalm-135", "ar")).toBe("/chants/psalm-135?lang=ar");
    expect(stepHref("psalm-135")).toBe("/chants/psalm-135?play=1");
    expect(stepHref("psalm-135", "ar")).toBe("/chants/psalm-135?play=1&lang=ar");
    expect(openedInLanguage("?play=1&lang=ar")).toBe("ar");
    expect(openedInLanguage("?play=1")).toBeNull();
    const page = fs.readFileSync("components/chants/ChantPage.tsx", "utf8");
    // The version playing first, then the language it was opened in, then the reader's own.
    expect(page).toContain("?? playingHere ?? inLanguage ?? firstVersion(variants, locale);");
  });

  it("are followed from wherever a chant was started, only when it plays to its own end", () => {
    const store = fs.readFileSync("lib/prayers/persistentAudioStore.ts", "utf8");
    const ended = store.slice(store.indexOf("function trackEnded("), store.indexOf("const finishListeners"));
    // The sleep timer's end and Repeat each return before anyone is told.
    expect(ended.indexOf('snapshot.sleep.kind === "end"')).toBeLessThan(ended.indexOf("for (const cb of finishListeners)"));
    expect(ended.indexOf("repeatsLeft > 0")).toBeLessThan(ended.indexOf("for (const cb of finishListeners)"));
    const root = fs.readFileSync("components/layout/RootFrame.tsx", "utf8");
    expect(root).toContain("<ChantStraightThrough />");
    const through = fs.readFileSync("components/chants/ChantStraightThrough.tsx", "utf8");
    expect(through).toContain("onTrackFinished(");
    expect(through).toContain('!== "playable") return;');
  });
});

