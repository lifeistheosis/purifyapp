import { describe, expect, it } from "vitest";

import { orthodoxPascha, paschaOf } from "@/lib/calendar/pascha";
import { todayNow } from "@/lib/calendar/useToday";
import { chantIndex } from "@/lib/chants/registry.server";
import { SHORT_SECONDS, chantsHome, homeOf, inHolyWeek, inTradition, isDue, restingChant, traditionsIn } from "@/lib/chants/select";
import { languagesIn } from "@/lib/chants/shelves";
import type { ChantIndexRow, ChantTradition, ChantWhen } from "@/lib/chants/types";

const day = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d, 12));

function row(slug: string, over: Partial<ChantIndexRow> = {}): ChantIndexRow {
  const tradition: ChantTradition = over.traditions?.[0] ?? "greek";
  return {
    slug,
    key: slug,
    title: slug,
    kind: "troparion",
    when: { anytime: true },
    addedOn: "2026-10-01",
    traditions: [tradition],
    shortest: 180,
    variants: [
      { id: "a", language: "el", label: "Ελληνικά", tradition, performer: null, audio: { src: `/audio/chants/${slug}/a.mp3`, durationSec: over.shortest ?? 180 }, preview: { from: 0, to: 10 } },
    ],
    ...over,
  };
}

describe("the Chants home with the library as it is today", () => {
  // 1.8: the Prayer Rope Anthem, and since the owner's "Add all 6 now" of
  // 2026-10-30 Psalm 117, Psalm 135 and the Paschal Canon. The coordinator's
  // walk of 2026-10-30 found the home opening on Psalm 117's empty square, so
  // the top became a chant with a cover, except the Paschal Canon on its own
  // days; until the owner's note 57 (2026-10-31) that was the Anthem alone.
  // Now every chant has its icon, and out of season the top is the chant sung
  // in the most languages (the owner, 2026-10-31): Psalm 135, in four, rather
  // than Psalm 117, the newest by name but in Arabic only.
  const index = chantIndex();
  const pascha2027 = orthodoxPascha(2027);
  const fromPascha = (days: number) => new Date(pascha2027.getTime() + days * 86_400_000);

  it("opens out of season on the chant in the most languages, with its icon, and draws no row with nothing in it", () => {
    expect(index.every((r) => r.cover)).toBe(true);
    const home = chantsHome(index, day(2026, 10, 30), "new");
    expect(home.featured?.slug).toBe("psalm-135");
    expect(home.featured?.cover?.src).toBe("/audio/art/david.v1.jpg");
    expect(restingChant(index)?.slug).toBe("psalm-135");
    for (const s of home.sections) expect(s.rows.length, s.id).toBeGreaterThan(0);
    expect(home.sections.find((s) => s.id === "psalms")?.rows.map((r) => r.slug)).toEqual(["psalm-117", "psalm-135"]);
    expect(home.all?.length).toBe(index.length);
  });

  it("opens on the Paschal Canon from the night of Pascha through Bright Week, on a prayer for mercy in Holy Week, and on Psalm 135 either side", () => {
    for (const d of [0, 3, 6]) expect(chantsHome(index, fromPascha(d), "new").featured?.slug, `Pascha ${d}`).toBe("paschal-canon");
    for (const d of [-6, -2, -1]) expect(chantsHome(index, fromPascha(d), "new").featured?.slug, `Pascha ${d}`).toBe("prayer-rope-anthem");
    for (const d of [-8, -7, 7]) expect(chantsHome(index, fromPascha(d), "new").featured?.slug, `Pascha ${d}`).toBe("psalm-135");
  });
});

// Found by the builds' checker, January 2, 2027: a feast's chant was offered from seven days before it, so from Palm
// Sunday on, and on Great Friday itself, Chants opened with "For the feast", the Paschal Canon and the icon of the
// Resurrection. What the canon sings begins at midnight, with its own Matins.
describe("nothing of Pascha stands on Chants before the night of Pascha", () => {
  const index = chantIndex();
  const DAY = 86_400_000;
  /** Sung of the Resurrection as come: its days reach Pascha. */
  const ofPascha = (r: ChantIndexRow) => Boolean(r.when.windows?.some((w) => "paschal" in w && w.paschal[1] >= 0));
  const canon = index.filter(ofPascha).map((r) => r.slug);
  const languages = [null, ...languagesIn(index, "en")];

  it("through the Triodion, Great Lent and Holy Week, on both calendars and by either Pascha, in every language", () => {
    expect(canon).toEqual(["paschal-canon"]);
    for (const reckoning of ["orthodox", "western"] as const)
      for (const style of ["new", "old"] as const)
        for (let year = 2027; year <= 2036; year++) {
          const pascha = paschaOf(year, reckoning).getTime();
          for (let d = -70; d < 0; d++)
            for (const language of languages) {
              const on = `${reckoning}, ${style}, ${year}, ${d} days from Pascha, ${language ?? "any language"}`;
              const home = homeOf(index, { today: new Date(pascha + d * DAY), style, reckoning, language });
              expect(canon, on).not.toContain(home.featured?.slug);
              expect(home.due, on).toBe(false);
              // It stays in the library, where a singer learns it, and last there.
              const listed = home.more.map((r) => r.slug);
              if (listed.includes("paschal-canon")) expect(listed.at(-1), on).toBe("paschal-canon");
            }
          for (let d = 0; d <= 6; d++) {
            const home = homeOf(index, { today: new Date(pascha + d * DAY), style, reckoning, language: null });
            expect([home.featured?.slug, home.due], `${reckoning}, ${style}, ${year}, Pascha and ${d}`).toEqual(["paschal-canon", true]);
          }
        }
  });

  it("turns at the reader's own midnight, when the Matins of Pascha begin", () => {
    const at = (h: number, m: number, d: number) => homeOf(index, { today: todayNow(new Date(2027, 4, d, h, m)), style: "new", reckoning: "orthodox", language: null }).featured?.slug;
    expect(at(23, 59, 1)).toBe("prayer-rope-anthem");
    expect(at(0, 0, 2)).toBe("paschal-canon");
  });

  it("opens in Holy Week on a chant that fits a fast, or on none, and on what is sung of its days where there is one", () => {
    const friday = new Date(paschaOf(2027).getTime() - 2 * DAY);
    expect(inHolyWeek(friday)).toBe(true);
    const palms = new Date(paschaOf(2027).getTime() - 7 * DAY);
    expect(inHolyWeek(palms)).toBe(false);
    const mercy = row("mercy", { when: { anytime: true, fast: true } });
    const joy = row("joy", { addedOn: "2026-12-01" });
    const pascha = row("christ-is-risen", { when: { windows: [{ paschal: [0, 38] }] } });
    const friday15 = row("today-he-who-hung", { when: { windows: [{ paschal: [-2, -2] }] } });
    expect(chantsHome([joy, mercy, pascha], friday, "new").featured?.slug).toBe("mercy");
    expect(chantsHome([joy, pascha], friday, "new").featured).toBeNull();
    expect(chantsHome([joy, mercy, pascha, friday15], friday, "new").featured?.slug).toBe("today-he-who-hung");
    expect(chantsHome([joy, mercy, pascha, friday15], palms, "new").featured?.slug).toBe("joy");
  });

  it("is so for any feast: a hymn whose days hold a great feast begins with it, and is not offered in its tone's week or as the newest", () => {
    const FEASTS = ["12-25", "01-06", "02-02", "03-25", "08-06", "08-15", "09-08", "09-14", "11-21"];
    const holds = (from: string, to: string, feast: string) => (from <= to ? from <= feast && feast <= to : feast >= from || feast <= to);
    for (const r of index)
      for (const w of r.when.windows ?? []) {
        if ("paschal" in w) expect(w.paschal[0] < 0 && w.paschal[1] >= 0, `${r.slug} begins before Pascha and goes on into it`).toBe(false);
        else for (const feast of FEASTS) if (holds(...w.fixed, feast)) expect(w.fixed[0], `${r.slug} sings of ${feast} before it has come`).toBe(feast);
      }
    // In Lent, in the fifth tone's week, and added last: still not before its day.
    const pascha = row("christ-is-risen", { when: { windows: [{ paschal: [0, 38] }] }, tone: 5, addedOn: "2027-01-01" });
    const psalm = row("psalm", { addedOn: "2026-01-01" });
    for (let d = -48; d < 0; d++) expect(chantsHome([pascha, psalm], new Date(paschaOf(2027).getTime() + d * DAY), "new").featured?.slug ?? null).not.toBe("christ-is-risen");
    expect(homeOf([pascha], { today: null, style: "new", reckoning: "orthodox", language: null })).toEqual({ featured: null, due: false, more: [] });
  });
});

describe("what the home offers", () => {
  const pascha = row("christ-is-risen", { when: { windows: [{ paschal: [0, 38] }] }, kind: "troparion", tone: 5, shortest: 60 });
  const nativity = row("thy-nativity", { when: { windows: [{ fixed: ["12-25", "12-31"] }] }, tone: 4 });
  const tone2 = row("tone-two", { tone: 2, addedOn: "2026-09-01" });
  const psalm = row("psalm-103", { kind: "psalm", psalm: 103, traditions: ["russian"] });
  const newest = row("newest", { addedOn: "2026-10-15" });

  it("puts the feast first on its days, then this week's tone, then the newest", () => {
    // Pascha 2026 is 12 April; the week of 11 October is in the second tone.
    expect(chantsHome([tone2, pascha, newest], day(2026, 4, 12), "new").featured?.slug).toBe("christ-is-risen");
    expect(chantsHome([pascha, tone2, newest], day(2026, 10, 11), "new").featured?.slug).toBe("tone-two");
    expect(chantsHome([pascha, newest], day(2026, 10, 11), "new").featured?.slug).toBe("newest");
  });

  it("opens out of season on a chant with a cover, the newest of them, before any without (1.8)", () => {
    const cover = { src: "/audio/art/anthem.jpg", alt: "an icon", credit: "public domain" };
    const older = row("older-with-cover", { addedOn: "2026-09-01", cover });
    // The newest has no cover, so the top is the newest that has one.
    expect(chantsHome([older, newest, tone2], day(2026, 10, 16), "new").featured?.slug).toBe("older-with-cover");
    expect(restingChant([older, newest])?.slug).toBe("older-with-cover");
    // This week's tone with a cover comes before it; without one, after it.
    expect(chantsHome([older, newest, row("tone-two-covered", { tone: 2, cover })], day(2026, 10, 11), "new").featured?.slug).toBe("tone-two-covered");
    expect(chantsHome([older, newest, tone2], day(2026, 10, 11), "new").featured?.slug).toBe("older-with-cover");
    // In its own season the feast's chant opens the home, with a cover or without.
    expect(chantsHome([older, newest, pascha], day(2026, 4, 12), "new").featured?.slug).toBe("christ-is-risen");
    expect(restingChant([])).toBeNull();
  });

  it("offers a feast's chants on its days and never before, and on the Old Calendar thirteen days later", () => {
    expect(isDue(nativity.when, day(2026, 12, 24), "new")).toBe(false);
    expect(isDue(nativity.when, day(2026, 12, 25), "new")).toBe(true);
    expect(isDue(nativity.when, day(2026, 12, 31), "new")).toBe(true);
    expect(isDue(nativity.when, day(2027, 1, 1), "new")).toBe(false);
    expect(isDue(nativity.when, day(2027, 1, 6), "old")).toBe(false);
    expect(isDue(nativity.when, day(2027, 1, 7), "new")).toBe(false);
    expect(isDue(nativity.when, day(2027, 1, 7), "old")).toBe(true);
    // A span over the new year.
    const theophany: ChantWhen = { windows: [{ fixed: ["12-30", "01-14"] }] };
    expect(isDue(theophany, day(2027, 1, 6), "new")).toBe(true);
    expect(isDue(theophany, day(2026, 12, 31), "new")).toBe(true);
    // Movable feasts move with Pascha, alike on both calendars.
    expect(isDue(pascha.when, day(2026, 5, 20), "old")).toBe(true);
    expect(isDue(pascha.when, day(2026, 5, 21), "old")).toBe(false);
    // A chant for any day is never "the feast".
    expect(isDue({ anytime: true }, day(2026, 4, 12), "new")).toBe(false);
  });

  it("draws a row only when it has a chant the top does not already show", () => {
    const home = chantsHome([pascha, tone2, psalm, newest], day(2026, 4, 12), "new");
    // The feast row would be the featured chant alone: not drawn.
    expect(home.sections.map((s) => s.id)).not.toContain("feast");
    // Bright Week has a tone a day, the first on Pascha: none of these.
    expect(home.sections.map((s) => s.id)).not.toContain("tone");
    expect(home.sections.find((s) => s.id === "psalms")?.rows.map((r) => r.slug)).toEqual(["psalm-103"]);
    // Pascha's troparion is short, and is the featured one, alone in its row.
    expect(home.sections.map((s) => s.id)).not.toContain("short");
  });

  it("names the week's tone with its row", () => {
    const home = chantsHome([newest, tone2, row("tone-two-b", { tone: 2 })], day(2026, 10, 11), "new");
    const tone = home.sections.find((s) => s.id === "tone");
    expect(tone && "tone" in tone ? tone.tone : null).toBe(2);
    expect(tone?.rows.map((r) => r.slug)).toEqual(["tone-two", "tone-two-b"]);
  });

  it("calls a chant short at two minutes or less", () => {
    const home = chantsHome([newest, row("brief", { shortest: SHORT_SECONDS }), row("long", { shortest: SHORT_SECONDS + 1 })], day(2026, 10, 16), "new");
    expect(home.sections.find((s) => s.id === "short")?.rows.map((r) => r.slug)).toEqual(["brief"]);
  });

  it("offers traditions only with two to choose between, and the full list only with two chants", () => {
    expect(chantsHome([newest], day(2026, 10, 16), "new").traditions).toEqual([]);
    expect(chantsHome([newest], day(2026, 10, 16), "new").all).toBeNull();
    const two = chantsHome([newest, psalm], day(2026, 10, 16), "new");
    expect(two.traditions).toEqual(["greek", "russian"]);
    expect(two.all?.map((r) => r.slug)).toEqual(["newest", "psalm-103"]);
  });

  it("filters by tradition, and lists traditions in the browse order", () => {
    const list = [psalm, newest, row("anthem", { traditions: ["contemporary"] })];
    expect(traditionsIn(list)).toEqual(["greek", "russian", "contemporary"]);
    expect(inTradition(list, "russian").map((r) => r.slug)).toEqual(["psalm-103"]);
    expect(inTradition(list, null)).toHaveLength(3);
  });

  it("has nothing to offer with no chants, and says so by drawing nothing", () => {
    expect(chantsHome([], day(2026, 10, 16), "new")).toEqual({ featured: null, sections: [], traditions: [], all: null });
  });
});
