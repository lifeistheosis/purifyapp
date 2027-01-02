// The profile's editor, left with something unsaved, let it go without a word (the check of Android 128, find 6). What a
// reader would notice if this broke: what they wrote is gone when they come back, or stands on somebody else's card; or
// their card wears something they never chose, or cannot be opened at all.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ProfileDraft } from "../leftUnsaved";

const SAVED: ProfileDraft = {
  name: "Anna", handle: "anna", status: "", bio: "", patronSaint: "", verseBook: "john", verseChapter: "3", verseVerse: "16", parish: "",
  private: false, hidePosts: false, hideJoined: false, showNowReading: false, links: [], pushCommunity: false,
  bannerColor: "#7d1d27", picture: false, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null, hiddenBadges: [],
};
const DAY = 86_400_000;
const NOW = Date.UTC(2027, 0, 2, 7);

let store: Map<string, string>;
/** The app as it is opened: nothing in hand but what the device holds. */
const opened = async () => {
  vi.resetModules();
  return import("../leftUnsaved");
};
type Api = Awaited<ReturnType<typeof opened>>;
const leave = (api: Api, more: Partial<ProfileDraft>, o: { uid?: string; tried?: (keyof ProfileDraft)[]; part?: string; tool?: string; saved?: ProfileDraft; now?: number } = {}) =>
  api.keepLeft({ uid: o.uid ?? "u1", part: o.part ?? "words", tool: o.tool ?? "banner", saved: o.saved ?? SAVED, draft: { ...(o.saved ?? SAVED), ...more }, tried: o.tried ?? [] }, o.now ?? NOW);

beforeEach(() => {
  store = new Map();
  vi.stubGlobal("window", {
    localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("what was left unsaved in the editor", () => {
  it("is on the card again when they come back, where they stood, though the app was closed meanwhile", async () => {
    leave(await opened(), { bio: "A few words.", bannerColor: "#1f3a6b" }, { part: "look", tool: "theme" });
    const api = await opened();
    const left = api.leftBy("u1", NOW + DAY);
    expect(left).toMatchObject({ part: "look", tool: "theme" });
    expect(api.withLeft(SAVED, left)).toEqual({ ...SAVED, bio: "A few words.", bannerColor: "#1f3a6b" });
  });

  it("waits no more once it is saved, or put back", async () => {
    const api = await opened();
    leave(api, { bio: "A few words." });
    leave(api, {});
    expect(api.leftBy("u1", NOW)).toBeNull();
    expect(store.size).toBe(0);
  });

  it("is nobody else's: another who signs in on the phone has their own card as it is", async () => {
    const api = await opened();
    leave(api, { bio: "A few words." });
    expect(api.leftBy("u2", NOW)).toBeNull();
    expect(api.leftBy(null, NOW)).toBeNull();
    expect((await opened()).leftBy("u2", NOW)).toBeNull();
  });

  it("waits a week, and no longer", async () => {
    leave(await opened(), { bio: "A few words." });
    const api = await opened();
    expect(api.leftBy("u1", NOW + 6 * DAY)).not.toBeNull();
    expect(api.leftBy("u1", NOW + 7 * DAY)).toBeNull();
  });

  it("lets what was saved from another device meanwhile stand, and never makes a third thing of two", async () => {
    const api = await opened();
    leave(api, { bio: "A few words.", verseVerse: "17" });
    const now = { ...SAVED, status: "Said elsewhere.", verseBook: "psalms", verseChapter: "22", verseVerse: "1" };
    expect(api.withLeft(now, api.leftBy("u1", NOW))).toEqual({ ...SAVED, status: "Said elsewhere.", bio: "A few words.", verseVerse: "17" });
  });

  it("keeps what was only tried on while the app is open, and not for days: it would look like theirs", async () => {
    const api = await opened();
    leave(api, { decoration: "halo", status: "Mine." }, { tried: ["decoration"] });
    expect(api.withLeft(SAVED, api.leftBy("u1", NOW))).toMatchObject({ decoration: "halo", status: "Mine." });
    const later = await opened();
    expect(later.withLeft(SAVED, later.leftBy("u1", NOW))).toEqual({ ...SAVED, status: "Mine." });
    leave(later, { decoration: "halo" }, { tried: ["decoration"] });
    expect(store.size).toBe(0);
  });

  it("never comes back to a picture that was taken off meanwhile", async () => {
    const api = await opened();
    const withPicture = { ...SAVED, picture: true };
    leave(api, { picture: false, bannerColor: "#1f3a6b" }, { saved: withPicture });
    expect(api.withLeft(withPicture, api.leftBy("u1", NOW))).toMatchObject({ picture: false, bannerColor: "#1f3a6b" });
    leave(api, { bio: "A few words." }, { saved: withPicture });
    expect(api.withLeft(SAVED, api.leftBy("u1", NOW))).toMatchObject({ picture: false, bio: "A few words." });
  });

  it("puts nothing on the card that is not a choice of the editor's, whatever the device holds", async () => {
    const put = (changes: unknown) => store.set("purify:profile.left", JSON.stringify({ uid: "u1", at: NOW, part: "words", tool: "banner", changes }));
    const api = await opened();
    put({ decoration: "a-crown", effect: 7, nameColor: "url(x)", bannerMotion: {}, bannerColor: "red", themePrimary: [], private: "yes", name: 3, links: [{ k: "nowhere", v: "x" }], hiddenBadges: ["none"], stranger: 1, bio: "Mine." });
    expect(api.withLeft(SAVED, api.leftBy("u1", NOW))).toEqual({ ...SAVED, bio: "Mine." });
    for (const raw of ["", "{", "null", "7", '{"uid":"u1"}', '{"uid":"u1","at":"now","changes":{}}', `{"uid":"u1","at":${NOW},"changes":null}`]) {
      store.set("purify:profile.left", raw);
      expect(api.leftBy("u1", NOW), raw).toBeNull();
    }
  });

  it("is one object until something is left again, as what React reads on every drawing has to be", async () => {
    leave(await opened(), { bio: "A few words." });
    const api = await opened();
    expect(api.leftBy("u1", NOW)).toBe(api.leftBy("u1", NOW));
  });

  it("keeps to this device what a private window will not hold", async () => {
    vi.stubGlobal("window", { localStorage: { getItem: () => null, setItem: () => { throw new Error("full"); }, removeItem: () => {} } });
    const api = await opened();
    leave(api, { bio: "A few words." });
    expect(api.withLeft(SAVED, api.leftBy("u1", NOW)).bio).toBe("A few words.");
  });
});

describe("the editor", () => {
  const src = readFileSync(join(process.cwd(), "components/community/profile/ProfileEditor.tsx"), "utf8");

  it("keeps it by every way out: another page, another app, and a phone that closes this one behind it", () => {
    expect(src).toMatch(/document\.addEventListener\("visibilitychange", hidden\);\s*window\.addEventListener\("pagehide", keep\);/);
    expect(src).toMatch(/window\.removeEventListener\("pagehide", keep\);\s*keep\(\);/);
    // Nothing is known before the profile has come: leaving then takes nothing away that waits.
    expect(src).toContain("if (open.current) keepLeft(open.current);");
    expect(src).toContain("setDraft(withLeft(fresh, waited));");
  });

  it("gives a link's address the whole line, the network and Remove over it", () => {
    const row = src.slice(src.indexOf("draft.links.map((l, i) => ("), src.indexOf('t("profile.linkAdd")'));
    expect(row.indexOf("<PlatformChooser")).toBeLessThan(row.indexOf('t("profile.linkRemove")'));
    expect(row.indexOf('t("profile.linkRemove")')).toBeLessThan(row.indexOf("<input"));
    expect(row).not.toMatch(/grid-cols/);
  });
});
