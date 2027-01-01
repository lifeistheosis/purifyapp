import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import en from "@/lib/i18n/messages/en.json";
import { readTiming } from "@/lib/chants/media";
import { chantTitleKey } from "@/lib/chants/names";
import { chantIndex } from "@/lib/chants/registry.server";
import type { ChantIndexRow, ChantIndexVariant } from "@/lib/chants/types";
import { chantAskLater, liesOver, localDay, markAsked, setAskBeforePrayers, shouldAsk } from "@/lib/player/chantAsk";
import { choiceId, prayerChoices, prayerVersion, readChantIndex } from "@/lib/player/chants";
import { previewSrc } from "@/lib/player/preview";

const MESSAGES = en as Record<string, string>;

/** A recording's line starts: from its timing file, kept beside the words (note 78: it rides in the app as /chant-timing/...). */
function lineTimes(v: ChantIndexVariant): number[] {
  const file = path.join("data", "chants", "timing", v.timing!.replace(/^\/chant-timing\//, ""));
  return readTiming(JSON.parse(fs.readFileSync(file, "utf8")))!.lines.map((l) => l.at);
}

describe("the chants a prayer can play under it", () => {
  // Pray with chant opens the same library as Chants (the owner, 2026-10-16):
  // every chant in it, each once (build 102 note 6, his word of 2026-12-04:
  // "make sure you show all the prayers, not just the prayer rope anthem").
  const index = chantIndex();
  const choices = prayerChoices(index);
  const all = choices.flatMap((c) => c.variants.map((v) => ({ chant: c.chant, v })));

  it("are every chant in the library, each once, named in the catalog", () => {
    // Build 102 offered one chant, the Prayer Rope Anthem, three times over.
    expect(choices.map((c) => c.chant.slug).sort()).toEqual(index.map((r) => r.slug).sort());
    expect(new Set(choices.map((c) => c.chant.slug)).size).toBe(choices.length);
    expect(choices.length).toBeGreaterThan(1);
    expect(new Set(all.map(({ chant, v }) => choiceId(chant, v))).size).toBe(all.length);
    for (const { chant } of all) expect(MESSAGES[chantTitleKey(chant.key)], chant.slug).toBeTruthy();
  });

  it("previews a stretch of 8 to 20 seconds that is sung, from a sung line", () => {
    for (const { chant, v } of all) {
      const id = `${chant.slug}/${v.id}`;
      const { from, to } = v.preview;
      expect(to - from, id).toBeGreaterThanOrEqual(8);
      expect(to - from, id).toBeLessThanOrEqual(20);
      expect(v.timing, `${id} has a timing file`).toBeTruthy();
      const times = lineTimes(v);
      // It starts within a second of a line beginning, so it never opens
      // mid-word, and it ends before the song does.
      expect(times.some((t) => Math.abs(t - from) <= 1), id).toBe(true);
      expect(Math.max(...times), id).toBeGreaterThan(to);
      expect(to, id).toBeLessThan(v.audio.durationSec);
    }
  });

  it("plays the preview by its own address, so it stops there by itself", () => {
    const { v } = all[0];
    expect(previewSrc(v.audio.src, v.preview.from, v.preview.to)).toBe(`${v.audio.src}#t=${v.preview.from},${v.preview.to}`);
  });

  const row = (slug: string, variants: Partial<ChantIndexVariant>[]): ChantIndexRow =>
    ({
      slug,
      key: slug,
      title: slug,
      kind: "hymn",
      when: { anytime: true },
      addedOn: "2026-10-16",
      traditions: ["greek"],
      shortest: 60,
      variants: variants.map((v, i) => ({
        id: `v${i}`,
        language: "el",
        label: "Ελληνικά",
        tradition: "greek",
        performer: null,
        audio: { src: `/audio/chants/${slug}/v${i}.mp3`, durationSec: 60 },
        preview: { from: 0, to: 10 },
        ...v,
      })),
    }) as ChantIndexRow;

  it("puts a chant that ships in the app first, since it plays with no signal", () => {
    const order = prayerChoices([row("streamed", [{ audio: { src: "/audio/chants/streamed/a.mp3", durationSec: 60 } }]), row("bundled", [{ audio: { src: "/audio/bundled.mp3", durationSec: 60 } }])]);
    expect(order.map((c) => c.chant.slug)).toEqual(["bundled", "streamed"]);
    // A chant with no version marked for prayer is offered all the same (build 102 note 6).
    expect(prayerChoices([row("quiet", [{ underPrayer: false }])]).map((c) => c.chant.slug)).toEqual(["quiet"]);
  });

  it("plays the version picked, else the reader's own language, else one marked for prayer, else the first", () => {
    const anthem = prayerChoices([row("anthem", [{ id: "el", language: "el" }, { id: "en", language: "en", underPrayer: true }, { id: "fr", language: "fr-FR" }])])[0];
    expect(prayerVersion(anthem, "el", "fr").id).toBe("el");
    expect(prayerVersion(anthem, undefined, "fr").id).toBe("fr");
    expect(prayerVersion(anthem, undefined, "ja").id).toBe("en");
    expect(prayerVersion(anthem, "gone", "ja").id).toBe("en");
    const plain = prayerChoices([row("plain", [{ id: "a", language: "ar" }, { id: "b", language: "sr" }])])[0];
    expect(prayerVersion(plain, undefined, "ja").id).toBe("a");
  });

  it("reads the index file the export writes, and nothing else", () => {
    expect(readChantIndex(chantIndex())).not.toBeNull();
    expect(readChantIndex({ slug: "x" })).toBeNull();
    expect(readChantIndex([{ slug: 1 }])).toBeNull();
  });

  it("keeps the reader on the prayer: no way out to the Chants page, and the ambience beside the chants", () => {
    // Build 102 note 6: "when you click all chants, it sends you to the chant screen, which ... ruins the flow".
    const picker = fs.readFileSync(path.join("components", "player", "PrayWithChant.tsx"), "utf8");
    const sheet = picker.slice(picker.indexOf("export function ChantPicker"), picker.indexOf("export function AskCard"));
    expect(sheet).not.toMatch(/href=\{?["']\/chants/);
    expect(sheet).not.toContain("next/link");
    expect(picker).not.toContain('from "next/link"');
    // One row a chant, its versions chosen under its name, and the ambience's own row.
    expect(sheet).toContain("key={chant.slug}");
    expect(sheet).toContain('aria-label={t("chants.tab.versions")}');
    expect(sheet).toContain("data-prayer-ambience");
    expect(sheet).toContain("ambience.open()");
  });
});

describe("when a prayer asks", () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => void store.set(k, v),
        },
      },
    });
  });
  afterEach(() => {
    // @ts-expect-error -- the node test environment has no window of its own.
    delete globalThis.window;
  });

  const morning = new Date(2026, 9, 16, 7, 30);
  const evening = new Date(2026, 9, 16, 21, 0);
  const tomorrow = new Date(2026, 9, 17, 7, 30);

  it("asks once a day, and not while something plays", () => {
    expect(shouldAsk(true, morning)).toBe(false);
    expect(shouldAsk(false, morning)).toBe(true);
    markAsked(morning);
    expect(shouldAsk(false, evening)).toBe(false);
    expect(shouldAsk(false, tomorrow)).toBe(true);
  });

  it("never asks once the reader turns it off, until they turn it on", () => {
    setAskBeforePrayers(false);
    expect(shouldAsk(false, tomorrow)).toBe(false);
    setAskBeforePrayers(true);
    expect(shouldAsk(false, tomorrow)).toBe(true);
  });

  it("counts the day by the reader's own clock", () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });

  describe("on a prayer screen", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(morning);
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it("comes a moment after the prayer opens, and is the day's once it stands there", () => {
      let asked = 0;
      chantAskLater(1600, () => false, () => asked++);
      vi.advanceTimersByTime(1599);
      expect(asked).toBe(0);
      vi.advanceTimersByTime(1);
      expect(asked).toBe(1);
      // The card says it has come (markAsked), where it has room; without room the day's question is not spent.
      expect(shouldAsk(false)).toBe(true);
      const card = fs.readFileSync("components/player/PrayWithChant.tsx", "utf8");
      expect(card).toContain("if (PRAYER_SCREEN && card.current && onAButton(card.current)) onDismiss();\n    else markAsked();");
      expect(card.match(/markAsked\(\)/g)).toHaveLength(1);
    });

    it("has no room where a button is under it, touches it, or stands nearer than 8 px", () => {
      // At 390 by 844 Chant and Ambience, 44 px high, stood wholly under the card; at 434 by 964 they touched its edge.
      const card = { left: 12, top: 676, right: 378, bottom: 744 };
      expect(liesOver(card, { left: 130, top: 690, right: 330, bottom: 734 })).toBe(true);
      expect(liesOver(card, { left: 130, top: 631.7, right: 330, bottom: 675.7 })).toBe(true);
      expect(liesOver(card, { left: 130, top: 625, right: 330, bottom: 669 })).toBe(true);
      expect(liesOver(card, { left: 130, top: 623, right: 330, bottom: 667 })).toBe(false);
      // Beside it on a wide screen, the same.
      expect(liesOver(card, { left: 385, top: 690, right: 429, bottom: 734 })).toBe(true);
      expect(liesOver(card, { left: 387, top: 690, right: 431, bottom: 734 })).toBe(false);
    });

    it("does not come once the reader has opened the picker first", () => {
      // The export walk, 2026-10-17: Chant tapped before the moment, and the
      // question rose over the picker the reader had just opened.
      let asked = 0;
      const callOff = chantAskLater(1600, () => false, () => asked++);
      vi.advanceTimersByTime(800);
      callOff();
      vi.advanceTimersByTime(10_000);
      expect(asked).toBe(0);
      // Not asked, so a later prayer that day may still ask.
      expect(shouldAsk(false)).toBe(true);
    });

    it("reads what plays when the moment comes, not when the screen opens", () => {
      let playing = false;
      let asked = 0;
      chantAskLater(1600, () => playing, () => asked++);
      playing = true;
      vi.advanceTimersByTime(1600);
      expect(asked).toBe(0);
    });
  });
});
