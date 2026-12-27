// The names in the computer's month grid: without the title in front, every word whole wherever it fits its square, a
// wider one parted with a hyphen, and a name too long for its square cut where it reads right (lib/calendar/cellName.ts).

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { cellName, nameInSquare, syllables, type NameRoom } from "@/lib/calendar/cellName";
import { monthGrid } from "@/lib/calendar/orthodox";
import { emWidth } from "@/lib/reading/coverText";

const SOFT = "\u00AD";

/** Every day of three years, on both calendars, by the name its square shows. */
const DAYS = (() => {
  const today = new Date("2027-01-01T12:00:00Z");
  const names: string[] = [];
  for (const style of ["new", "old"] as const)
    for (const year of [2026, 2027, 2028])
      for (let month = 0; month < 12; month++)
        for (const cell of monthGrid(year, month, today, style)) if (cell.headlineName) names.push(cell.headlineName);
  return names;
})();
const NAMES = [...new Set(DAYS)];

/** A square's room, with the house's own measure of the app's sans in the browser's place. */
const width = (line: string) => emWidth(line, "sans") * 13;
const room = (px: number): NameRoom => ({ px, width });
/** The narrowest square and the widest, and each pixel between. */
const ROOMS = Array.from({ length: 18 }, (_, i) => 62 + i);
const shown = (name: string, px: number) => nameInSquare(name, room(px)).text.replaceAll(SOFT, "-");

/** The lines a browser makes of a text: each as full as it goes, broken after a space or a hyphen, or at a soft hyphen, which it then draws. */
function linesOf(text: string, px: number): string[] {
  const lines: string[] = [];
  let from = 0;
  while (from < text.length) {
    let end = -1;
    let line = "";
    for (let at = from + 1; at <= text.length; at++) {
      const last = at === text.length;
      if (!last && !" -".includes(text[at - 1]) && text[at - 1] !== SOFT) continue;
      const seen = text.slice(from, at).replaceAll(SOFT, "").trim() + (!last && text[at - 1] === SOFT ? "-" : "");
      if (width(seen) > px) continue;
      end = at;
      line = seen;
    }
    if (end < 0) throw new Error(`nothing of "${text.slice(from)}" fits ${px}px`);
    lines.push(line);
    from = end;
  }
  return lines;
}

describe("a day's name in the month grid", () => {
  it("stands without its title, whether the title has one part or two", () => {
    expect(cellName("Great-martyr and Healer Panteleimon")).toBe("Panteleimon");
    expect(cellName("Apostle and Evangelist Luke")).toBe("Luke");
    expect(cellName("Holy and Glorious Apostle Thomas")).toBe("Thomas");
    expect(cellName("Hieromartyr Blaise of Sebaste")).toBe("Blaise of Sebaste");
    expect(cellName("Synaxis of the Archangel Gabriel")).toBe("Archangel Gabriel");
    expect(cellName("Translation of Relics of Great-martyr Theodore Stratelates")).toBe("Theodore Stratelates");
    expect(cellName("Hieromartyr Cyprian and Virgin-martyr Justina")).toBe("Cyprian and Justina");
    expect(cellName("The Annunciation of the Most Holy Theotokos")).toBe("The Annunciation of the Most Holy Theotokos");
  });

  it("begins as a name does on every day of three years, on both calendars", () => {
    expect(DAYS.length).toBeGreaterThan(2000);
    expect(NAMES.filter((name) => !/^\p{Lu}|^\d/u.test(cellName(name)))).toEqual([]);
  });
});

describe("a name laid out for its square", () => {
  it("parts no word that fits its square whole, and every word that does not", () => {
    for (const px of ROOMS)
      for (const name of NAMES)
        for (const word of nameInSquare(name, room(px)).text.split(/ |(?<=-)/)) {
          const wide = width(word.replaceAll(SOFT, "")) > px;
          expect(word.includes(SOFT), `${word.replaceAll(SOFT, "-")} in "${name}" at ${px}px`).toBe(wide);
        }
  });

  it("is three lines at most, none wider than the square", () => {
    for (const px of ROOMS)
      for (const name of NAMES) {
        const lines = linesOf(nameInSquare(name, room(px)).text, px);
        expect(lines.length, `${lines.join(" / ")} at ${px}px`).toBeLessThanOrEqual(3);
        for (const line of lines) expect(line, `${lines.join(" / ")} at ${px}px`).toMatch(/[\p{L}\d].*[\p{L}\d]/u);
      }
  });

  it("is cut only when it has no room, and then where it reads right", () => {
    for (const px of ROOMS)
      for (const name of NAMES) {
        const { text, whole } = nameInSquare(name, room(px));
        const full = cellName(name);
        const plain = text.replaceAll(SOFT, "");
        if (whole) {
          expect(plain).toBe(full);
          continue;
        }
        const all = full.split(/(?<=[ -])/).map((word) => (width(word.trim()) > px ? syllables(word).join(SOFT) : word)).join("");
        expect(linesOf(all, px).length, `"${full}" fits ${px}px and is cut`).toBeGreaterThan(3);
        const kept = plain.slice(0, -1);
        expect(full.startsWith(kept), plain).toBe(true);
        expect(plain, "no hyphen, comma or space before the dots").toMatch(/[\p{L}\d)']…$/u);
        // A word is cut to three letters or more, and one with a hyphen of its own is never left at it.
        const rest = full.slice(kept.length);
        if (/^\p{L}/u.test(rest)) expect(kept, plain).toMatch(/\p{L}{3}$/u);
        if (rest.startsWith("-")) expect(kept, plain).toMatch(/-(?:to|the)$/);
      }
  });

  it("keeps whole the names that were broken though they fit (the ten saints' checker, 2026-12-27)", () => {
    for (const name of ["Mary Magdalene", "Marina (Margaret) of Antioch", "Dumitru Stăniloae", "Dionysius the Areopagite", "Gregory the Theologian"])
      expect(shown(name, 78.75)).toBe(name);
    expect(shown("Holy Apostles Silas, Silvanus, Crescens, and Andronicus", 78.75)).toBe("Apostles Silas, Silvanus…");
    // Its last word goes on after its own hyphen, and is cut in the word, never at "the God".
    expect(shown("Righteous Symeon the God-Receiver", 78.75)).toBe("Righteous Symeon the God-Recei…");
    expect(shown("Righteous Symeon the God-Receiver", 70)).toBe("Righteous Symeon the…");
  });

  it("parts a word too wide at its syllables", () => {
    expect(shown("Hieromartyr Charalampus", 78.75)).toBe("Cha-ra-lam-pus");
    expect(shown("St. Titus the Wonderworker", 78.75)).toBe("Titus the Wonder-worker");
    expect(shown("Hieromartyr Blaise of Sebaste", 62.39)).toBe("Blaise of Sebaste");
  });

  it("sends a last \"us\" on alone only where the name then stands whole", () => {
    const parted = (name: string, px: number) => ({ text: shown(name, px), whole: nameInSquare(name, room(px)).whole });
    expect(parted("St. Porphyrius, Bishop of Gaza", 65)).toEqual({ text: "Por-phy-ri-us, Bishop of Gaza", whole: true });
    expect(linesOf(nameInSquare("St. Gerasimus of the Jordan", room(65)).text, 65)).toEqual(["Gerasim-", "us of the", "Jordan"]);
    // Roomier, the word stands whole; and where the name is cut all the same, no "us" stands alone.
    expect(shown("St. Porphyrius, Bishop of Gaza", 79)).toBe("Porphyrius, Bishop of Gaza");
    for (const px of ROOMS)
      for (const name of NAMES) {
        const { text, whole } = nameInSquare(name, room(px));
        if (!whole) expect(text, `at ${px}px`).not.toContain(`${SOFT}us`);
      }
  });

  it("is the name as it is until its room is known", () => {
    expect(nameInSquare("Hieromartyr Charalampus", null)).toEqual({ text: "Charalampus", whole: true });
  });
});

describe("a word in its syllables", () => {
  const parted = (word: string) => syllables(word).join("-");

  it("parts where a reader would", () => {
    expect(parted("Panteleimon")).toBe("Pan-te-lei-mon");
    expect(parted("Metrophanes,")).toBe("Metro-pha-nes,");
    expect(parted("Constantinople")).toBe("Con-stan-ti-no-ple");
    expect(parted("Archbishop")).toBe("Arch-bishop");
    expect(parted("Transfiguration")).toBe("Trans-figu-ra-tion");
    expect(parted("Beheading")).toBe("Behead-ing");
    expect(parted("(Ecclesiastical")).toBe("(Eccle-sias-ti-cal");
    expect(parted("Blaise")).toBe("Blaise");
  });

  it("has a place to part every word wider than the narrowest square", () => {
    const words = new Set(NAMES.flatMap((name) => cellName(name).split(/ |(?<=-)/)));
    expect([...words].filter((word) => width(word) > 62 && syllables(word).length < 2)).toEqual([]);
  });

  it("changes no letter, and leaves three or more on each line", () => {
    expect(syllables("Eleutherius,", true).join("-")).toBe("Eleu-the-ri-us,");
    expect(syllables("Nicephorus", true).join("-")).toBe("Nice-pho-r-us");
    for (const word of new Set(NAMES.flatMap((name) => cellName(name).split(/ |(?<=-)/)))) {
      const pieces = syllables(word);
      expect(pieces.join("")).toBe(word);
      if (pieces.length > 1) for (const piece of [pieces[0], pieces.at(-1)!]) expect(piece.match(/\p{L}/gu)!.length, parted(word)).toBeGreaterThan(2);
    }
  });
});

describe("the month grid draws it so", () => {
  const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");

  it("in English on a page of any language, with no hyphen but ours, and a cut name said whole", () => {
    const cell = read("components/calendar/CalendarCell.tsx");
    expect(cell).toMatch(/const label = cell\.headlineName \? nameInSquare\(cell\.headlineName, room\) : null;/);
    expect(cell).toMatch(/<span\s+data-day-name\s+lang="en"\s+dir="ltr"\s+className=\{cn\(\s*"mt-auto [^"]*rtl:text-end",\s*"\[overflow-wrap:anywhere\] hyphens-manual"/);
    expect(cell).toMatch(/<span aria-hidden>\{label\.text\}<\/span>\s*<span className="sr-only">\{cellName\(cell\.headlineName!\)\}<\/span>/);
  });

  it("by the room the squares have, asked before the month is first painted", () => {
    const grid = read("components/calendar/CalendarGrid.tsx");
    expect(grid).toContain("const room = useNameRoom(days);");
    expect(grid).toMatch(/<div ref=\{days\}[^>]*grid-cols-7/);
    expect(grid).toContain("room={room}");
    expect(read("components/calendar/useNameRoom.ts")).toContain("useLayoutEffect(");
  });
});
