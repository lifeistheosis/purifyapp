// The profile's editor, left with something not saved (the builds' checker on Android 128): all of it was gone without a word
// when the reader came back, what they had written about themselves too.
import { readFileSync } from "node:fs";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { KEPT_MS, keepUnsaved, withUnsaved } from "../unsaved";

const store = new Map<string, string>();
vi.stubGlobal("window", {
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
});
const SAVED = { name: "Reader", about: "", links: [] as { k: string; v: string }[] };

describe("a profile left unsaved", () => {
  beforeEach(() => store.clear());

  it("stands as it was left when it is opened again", () => {
    const draft = { ...SAVED, about: "At the parish of the Nativity", links: [{ k: "website", v: "" }] };
    keepUnsaved("a", draft, SAVED, 1000);
    expect(withUnsaved("a", SAVED, 2000)).toEqual(draft);
    // What was changed on another phone meanwhile, and not here, is as it is saved now.
    expect(withUnsaved("a", { ...SAVED, name: "New name" }, 2000)).toEqual({ ...draft, name: "New name" });
  });

  it("keeps nothing once it is saved, put back, or a day old", () => {
    keepUnsaved("a", { ...SAVED, about: "x" }, SAVED, 1000);
    expect(withUnsaved("a", SAVED, 1001 + KEPT_MS)).toBe(SAVED);
    expect(store.size).toBe(0);
    keepUnsaved("a", { ...SAVED, about: "x" }, SAVED, 1000);
    keepUnsaved("a", { ...SAVED }, SAVED, 1000);
    expect(store.size).toBe(0);
  });

  it("is never another account's, nor something this build does not know", () => {
    keepUnsaved("a", { ...SAVED, about: "x", gone: 1 }, { ...SAVED, gone: 0 }, 1000);
    expect(withUnsaved("a", SAVED, 2000)).toEqual({ ...SAVED, about: "x" });
    expect(withUnsaved("b", SAVED, 2000)).toBe(SAVED);
    expect(store.size).toBe(0);
  });

  it("is what the editor opens with, and keeps as it changes", () => {
    const src = readFileSync("components/community/profile/ProfileEditor.tsx", "utf8");
    expect(src).toContain("setDraft(withUnsaved(res.profile.handle, draftFrom(res.profile)));");
    expect(src).toContain("if (draft && saved) keepUnsaved(saved.handle, draft, saved);");
  });
});
