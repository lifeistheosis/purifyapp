// A profile is drawn whole when it comes (N47). What a reader would notice if this broke: the verse's words fall in a moment
// after the rest and push what is under them down.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { VerseCard } from "@/components/community/profile/ProfileCard";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { apiFetch } from "@/lib/api/client";
import { getMessages } from "@/lib/i18n";
import { fetchProfile } from "@/lib/profile/client";

vi.mock("@/lib/api/client", () => ({ apiFetch: vi.fn() }));

const VERSE = { ref: "john/1/5", label: "John 1:5", href: "/bible/john/1#v5" };
const WORDS = "And the light shineth in darkness; and the darkness comprehended it not.";
type ProviderProps = Parameters<typeof MessagesProvider>[0];
const card = (text?: string | null) =>
  renderToStaticMarkup(
    createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as ProviderProps, createElement(VerseCard, { verse: { ...VERSE, text } })),
  );

describe("the favorite verse on a profile", () => {
  it("stands there from the first frame where the profile brought its words, and does not fade in by itself", () => {
    const html = card(WORDS);
    expect(html).toContain(WORDS);
    expect(html).not.toContain("pf-verse-held");
    expect(/<p dir="auto" class="([^"]*)"/.exec(html)?.[1]).not.toContain("pf-fade");
  });

  it("keeps its lines' place where they are still asked for: a profile from a website of before", () => {
    for (const text of [undefined, null]) {
      const html = card(text);
      expect(html).toContain("pf-verse-held");
      expect(html).toContain("John 1:5");
    }
  });
});

describe("the profile as it is fetched", () => {
  const ask = vi.mocked(apiFetch);
  const json = (body: unknown) => ({ ok: true, json: async () => body }) as Response;
  /** The website: a profile with this verse, and the Bible's own address. */
  const website = (verse: object | null, words: () => Promise<Response>) =>
    ask.mockImplementation(async (url) => (String(url).startsWith("/api/bible/verse") ? words() : json({ profile: { handle: "herman", badges: [], favoriteVerse: verse } })));
  const asked = () => ask.mock.calls.map(([url]) => String(url)).filter((u) => u.startsWith("/api/bible/verse"));
  const verseOf = async () => {
    const r = await fetchProfile("herman");
    return r.ok ? r.profile.favoriteVerse : "failed";
  };
  afterEach(() => {
    ask.mockReset();
    vi.useRealTimers();
  });

  it("asks for nothing more where the words came with it, where the Bible has no such verse, and where there is no verse", async () => {
    for (const verse of [{ ...VERSE, text: WORDS }, { ...VERSE, text: null }, null]) {
      website(verse, async () => json({ verses: [{ text: "asked for" }] }));
      expect(await verseOf()).toEqual(verse);
    }
    expect(asked()).toEqual([]);
  });

  it("from a website of before is completed before it is shown, and one visit asks once", async () => {
    website({ ...VERSE, ref: "john/1/6" }, async () => json({ verses: [{ text: WORDS }] }));
    expect(await verseOf()).toMatchObject({ ref: "john/1/6", text: WORDS });
    expect(await verseOf()).toMatchObject({ text: WORDS });
    expect(asked()).toEqual(["/api/bible/verse?book=john&chapter=1&verse=6"]);
  });

  it("never waits long for them, and opens without them where they cannot be had", async () => {
    vi.useFakeTimers();
    website({ ...VERSE, ref: "john/1/7" }, () => new Promise(() => {}));
    const slow = verseOf();
    await vi.advanceTimersByTimeAsync(500);
    expect(await slow).toEqual({ ...VERSE, ref: "john/1/7" });
    website({ ...VERSE, ref: "john/1/8" }, async () => {
      throw new Error("no signal");
    });
    expect(await verseOf()).toEqual({ ...VERSE, ref: "john/1/8" });
  });
});
