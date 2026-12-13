import { describe, expect, it } from "vitest";

import { byArrival, cameValue, cameWords, forWords, pageHref, pageName, placeFull, placeNear, stayWords } from "../liveWords";

/**
 * Live's words (his word, 2026-12-13, with screenshots of Traffic's Live: "lets revamp this systems design", then
 * "keep the ui in the same areas. but you can change the specific design of the things within those areas"). The
 * screenshots showed a page as its address split into words ("Saints / victorinus of pettau / ..."), a bare
 * "30 min" beside a count of readers here now, a country code beside the country, and rows that moved on every ping.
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
  it("beside its country's mark, says the city and region without the country again", () => {
    expect(placeNear({ city: "Chicago", region: "Illinois", country: "United States" })).toBe("Chicago, Illinois");
    expect(placeNear({ city: "Berlin", region: "Berlin", country: "Germany" })).toBe("Berlin");
    // The country only when nothing nearer was told.
    expect(placeNear({ city: null, region: null, country: "Greece" })).toBe("Greece");
    expect(placeNear({ city: null, region: null, country: null })).toBe("Somewhere not told");
  });

  it("says the full place on the card", () => {
    expect(placeFull({ city: "Athens", region: "Attica", country: "Greece" })).toBe("Athens, Attica, Greece");
    expect(placeFull({ city: null, region: null, country: null })).toBe("Somewhere not told");
  });
});

describe("how long a reader has been here", () => {
  const now = Date.parse("2026-12-13T12:46:00Z");
  const ago = (min: number) => new Date(now - min * 60_000).toISOString();
  it("is a length on the card", () => {
    expect(stayWords(ago(0.5), now)).toBe("just arrived");
    expect(stayWords(ago(30), now)).toBe("30 min");
    expect(stayWords(ago(72), now)).toBe("1 h 12 min");
    expect(stayWords(ago(120), now)).toBe("2 h");
    expect(stayWords(ago(24 * 60 + 5), now)).toBe("1 day");
    // An app left open for days read "52 h 3 min".
    expect(stayWords(ago(52 * 60 + 3), now)).toBe("2 days");
    expect(stayWords(undefined, now)).toBe("");
  });

  it("is said as a stay at a row's edge, never a bare number", () => {
    expect(forWords(ago(30), now)).toBe("for 30 min");
    expect(forWords(ago(0.5), now)).toBe("just arrived");
  });
});

describe("how a reader came", () => {
  it("is said in plain words inside a row", () => {
    expect(cameWords("Direct")).toBe("came straight in");
    expect(cameWords("Opened the app")).toBe("opened the app");
    expect(cameWords("Google")).toBe("from Google");
    expect(cameWords(undefined)).toBe("");
  });

  it("is the value under How they came, on the card and the map's", () => {
    expect(cameValue("Direct")).toBe("Straight in");
    expect(cameValue("Opened the app")).toBe("Opened the app");
    expect(cameValue("Google")).toBe("From Google");
    expect(cameValue(undefined)).toBe("Not told");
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

describe("a page opened from the reader's card", () => {
  const site = "https://purifyapp.net";
  it("opens the reader's own page on this site", () => {
    expect(pageHref("/bible/john/3", site)).toBe("/bible/john/3");
    expect(pageHref("/", site)).toBe("/");
    expect(pageHref("/saints/victorinus-of-pettau", site)).toBe("/saints/victorinus-of-pettau");
  });

  it("never opens an address that would leave the site, or the admin", () => {
    // The tracker holds a path to "/", not "//", no "..": a backslash still passed it, and opens elsewhere.
    expect(pageHref("/\\evil.example", site)).toBeNull();
    expect(pageHref("//evil.example/x", site)).toBeNull();
    expect(pageHref("javascript:alert(1)", site)).toBeNull();
    expect(pageHref("https://evil.example/", site)).toBeNull();
    expect(pageHref("/admin", site)).toBeNull();
    expect(pageHref("/admin/live-preview", site)).toBeNull();
    expect(pageHref(null, site)).toBeNull();
  });
});
