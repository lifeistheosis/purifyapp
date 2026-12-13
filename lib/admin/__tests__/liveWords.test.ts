import { describe, expect, it } from "vitest";

import { byArrival, cameWords, countryLine, forWords, pageName, placeFull, placeShort } from "../liveWords";

/**
 * Live's words (his word, 2026-12-13, with screenshots of Traffic's Live: "lets revamp this systems design"). The
 * screenshots showed a page as its address split into words ("Saints / victorinus of pettau / ..."), a bare "30 min"
 * beside a count of readers here now, a country code beside the country, and rows that moved on every ping.
 */
describe("a page in words", () => {
  it("takes the page's own name when the server gave one", () => {
    expect(pageName("/prayers/personal/morning", "Your own rule · Morning")).toBe("Your own rule · Morning");
  });

  it("reads an address with the most particular part first, never as a raw path", () => {
    expect(pageName("/saints/victorinus-of-pettau/on-the-creation-of-the-world")).toBe(
      "On the Creation of the World · Victorinus of Pettau",
    );
    expect(pageName("/prayers/personal/morning")).toBe("Morning · Personal");
    expect(pageName("/saints")).toBe("Saints");
    expect(pageName("/saints?q=nicholas#top")).toBe("Saints");
  });

  it("says a Bible chapter as it is said, and the front page by name", () => {
    expect(pageName("/bible/john/3")).toBe("John 3");
    expect(pageName("/")).toBe("The front page");
    expect(pageName(null)).toBe("The front page");
  });
});

describe("where a reader is", () => {
  it("says a city and its state in the United States, a city and its country elsewhere", () => {
    expect(placeShort({ city: "Chicago", region: "Illinois", country: "United States", countryCode: "US" })).toBe("Chicago, Illinois");
    expect(placeShort({ city: "Athens", region: "Attica", country: "Greece", countryCode: "GR" })).toBe("Athens, Greece");
    expect(placeShort({ city: null, region: null, country: null, countryCode: null })).toBe("Somewhere not told");
  });

  it("keeps the full place for the opened row", () => {
    expect(placeFull({ city: "Athens", region: "Attica", country: "Greece" })).toBe("Athens, Attica, Greece");
    expect(placeFull({ city: "Berlin", region: "Berlin", country: "Germany" })).toBe("Berlin, Germany");
  });
});

describe("how long a reader has been here, said as such", () => {
  const now = Date.parse("2026-12-13T12:46:00Z");
  const ago = (min: number) => new Date(now - min * 60_000).toISOString();
  it("names the time as a stay, never a bare number", () => {
    expect(forWords(ago(0.5), now)).toBe("just arrived");
    expect(forWords(ago(30), now)).toBe("for 30 min");
    expect(forWords(ago(72), now)).toBe("for 1 h 12 min");
    expect(forWords(ago(120), now)).toBe("for 2 h");
    expect(forWords(ago(24 * 60 + 5), now)).toBe("for 1 day");
    expect(forWords(ago(52 * 60 + 3), now)).toBe("for 2 days");
    expect(forWords(undefined, now)).toBe("");
  });
});

describe("how a reader came", () => {
  it("is said in plain words", () => {
    expect(cameWords("Direct")).toBe("Came straight in");
    expect(cameWords("Opened the app")).toBe("Opened the app");
    expect(cameWords("Google")).toBe("Came from Google");
    expect(cameWords(undefined)).toBeNull();
  });
});

describe("the list's order", () => {
  it("is newest arrival first, so a row stays put while its reader reads", () => {
    const rows = [
      { id: "a", firstSeen: "2026-12-13T12:00:00Z", lastSeen: "2026-12-13T12:46:00Z" },
      { id: "b", firstSeen: "2026-12-13T12:40:00Z", lastSeen: "2026-12-13T12:41:00Z" },
      { id: "c", firstSeen: "2026-12-13T12:20:00Z", lastSeen: "2026-12-13T12:45:59Z" },
    ];
    expect(byArrival(rows).map((r) => r.id)).toEqual(["b", "c", "a"]);
    // A newer ping changes nothing.
    rows[0]!.lastSeen = "2026-12-13T12:47:00Z";
    expect(byArrival(rows).map((r) => r.id)).toEqual(["b", "c", "a"]);
  });
});

describe("where everyone is, in one line", () => {
  it("counts each country once, most first, and the readers with no place, so it adds up", () => {
    const line = countryLine([
      { country: "Greece" },
      { country: "United States" },
      { country: "Australia" },
      { country: "United States" },
      { country: null },
    ]);
    expect(line).toBe("United States 2 · Australia 1 · Greece 1 · 1 with no place");
  });
});
