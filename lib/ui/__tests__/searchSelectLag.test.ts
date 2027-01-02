// Build 103 note 1, the owner, 2026-12-05, on the Community profile's Favorite
// verse with its book list open on his phone: "caught one issue. this specific
// part is super unoptimized and laggy". Measured on the export at a phone's
// speed: each scroll of the page and each step of the keyboard measured the
// sheet, which stood where it stood, and drew all 79 rows again; a finger
// moving on the list lit the row under it at every move, drawing the rows again
// and asking the list to scroll to it while the finger scrolled it; and with
// the keyboard down the sheet was laid 8px off the page's foot, under the
// phone's gesture bar. Under it all, the editor ran its 58 moving previews
// (falling snow, embers, the moving banners) the whole time, off screen,
// and lost up to a frame in four doing it. The mend is in
// components/ui/SearchSelect.tsx, lib/ui/listbox.ts, lib/ui/stillWhileAway.ts
// and app/globals.css. Each test here fails on the code of build 103.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import * as listbox from "../listbox";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const phone = { width: 390, height: 844 };

describe("the book list's sheet on a phone", () => {
  it("keeps where it stands when a measure moves nothing, so the list is not drawn again", () => {
    const { samePlace } = listbox as Partial<typeof listbox>;
    expect(samePlace, "samePlace").toBeTypeOf("function");
    const a = listbox.placeSheet({ viewport: phone });
    expect(samePlace!(a, { ...a })).toBe(true);
    expect(samePlace!(a, listbox.placeSheet({ viewport: phone, keyboard: 300 }))).toBe(false);
    const menu = listbox.placeMenu({ trigger: { top: 200, bottom: 244, left: 16, width: 220 }, viewport: phone, want: 360 });
    expect(samePlace!(menu, { ...menu })).toBe(true);
    expect(samePlace!(menu, { ...menu, top: menu.top! + 1 })).toBe(false);
  });
});

describe("the list (components/ui/SearchSelect.tsx)", () => {
  const list = read("components/ui/SearchSelect.tsx");

  it("keeps its place when it stands where it stood", () => {
    expect(list).toContain("setPlace((prev) => (prev && samePlace(prev, next) ? prev : next));");
    expect(list).not.toMatch(/setPlace\(\s*asSheet/);
  });

  it("stands above the gesture bar while the keyboard is down, and on the keyboard while it is up", () => {
    expect(list).toContain('data-list-sheet={place.sheet ? "" : undefined}');
    const css = read("app/globals.css");
    expect(css).toMatch(/\n\[data-list-sheet\] \{\s*margin-bottom: var\(--inset-bottom, env\(safe-area-inset-bottom, 0px\)\);\s*\}/);
    expect(css).toMatch(/\nhtml\[data-keyboard="up"\] \[data-list-sheet\] \{\s*margin-bottom: 0;\s*\}/);
  });

  it("draws each row on its own, again only when its own marks change", () => {
    expect(list).toMatch(/const Row = memo\(function Row\(/);
    expect(list).toMatch(/<Row\s+key=\{o\.value\}[\s\S]*?onPick=\{choose\}\s+onHover=\{setActive\}/);
    // What a row is handed stays the same from drawing to drawing while the list stands.
    expect(list).toMatch(/const choose = useCallback\(/);
    expect(list).toMatch(/const close = useCallback\(/);
  });

  it("lights a row in passing only under a mouse, never under a finger scrolling the list", () => {
    const moves = [...list.matchAll(/onPointerMove=\{([\s\S]*?)\}\s*\n\s*onClick/g)].map((m) => m[1]);
    expect(moves.length).toBe(1);
    expect(moves[0]).toContain('e.pointerType === "mouse"');
  });
});

describe("the page around it holds its moving previews still while they are off screen", () => {
  type Seen = { isIntersecting: boolean; target: { attrs: Set<string> } };
  /** A part of the page, as much of one as the helper touches. */
  const part = () => {
    const attrs = new Set<string>();
    return { attrs, setAttribute: (n: string) => attrs.add(n), removeAttribute: (n: string) => attrs.delete(n) };
  };
  let looks: ((entries: Seen[]) => void)[] = [];
  /** How far from the screen each one begins to move. */
  let margins: (string | undefined)[] = [];
  let stopped = 0;
  afterEach(() => {
    vi.unstubAllGlobals();
    looks = [];
    margins = [];
    stopped = 0;
  });
  const observer = () =>
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: (entries: Seen[]) => void, { rootMargin }: { rootMargin?: string } = {}) {
          looks.push(cb);
          margins.push(rootMargin);
        }
        observe() {}
        disconnect() {
          stopped++;
        }
      },
    );

  it("marks a part away while it is out of view, and lets it move again as it comes back", async () => {
    observer();
    const still = (await import("../stillWhileAway")) as Partial<typeof import("../stillWhileAway")>;
    expect(still.stillWhileAway, "stillWhileAway").toBeTypeOf("function");
    const el = part();
    const stop = still.stillWhileAway!(el as unknown as Element);
    looks[0]([{ isIntersecting: false, target: el }]);
    expect(el.attrs.has("data-away")).toBe(true);
    looks[0]([{ isIntersecting: true, target: el }]);
    expect(el.attrs.has("data-away")).toBe(false);
    looks[0]([{ isIntersecting: false, target: el }]);
    stop();
    expect(stopped).toBe(1);
    expect(el.attrs.has("data-away")).toBe(false);
    expect(still.holdStillAway!(null)).toBeUndefined();
  });

  // 2.1, his note 42: five screens of tiles were one part, and all of them moved while the first was near.
  it("and each of the editor's tiles by itself, as soon as no part of it is seen", async () => {
    observer();
    const { holdStillUnseen } = (await import("../stillWhileAway")) as Partial<typeof import("../stillWhileAway")>;
    expect(holdStillUnseen, "holdStillUnseen").toBeTypeOf("function");
    const tile = part();
    const stop = holdStillUnseen!(tile as unknown as Element);
    expect(margins).toEqual(["0px"]);
    looks[0]([{ isIntersecting: false, target: tile }]);
    expect(tile.attrs.has("data-away")).toBe(true);
    stop!();
    expect(tile.attrs.has("data-away")).toBe(false);
    expect(holdStillUnseen!(null)).toBeUndefined();
    expect(read("components/community/profile/PieceTile.tsx")).toMatch(/<button\s+ref=\{holdStillUnseen\}/);
  });

  it("holds everything inside a part marked away still", () => {
    expect(read("app/globals.css")).toMatch(
      /\n\[data-away\] \*,\s*\[data-away\] \*::before,\s*\[data-away\] \*::after \{\s*animation-play-state: paused !important;\s*\}/,
    );
  });

  // Since N41 and N47 the editor has nothing to hold: its tiles are drawn at rest, and what plays on its card plays once.
  it("is not needed in the profile editor, where nothing plays for ever", () => {
    for (const part of ["ProfileEditor.tsx", "EditorLook.tsx", "editor.css", "profile.css"]) {
      const code = read(`components/community/profile/${part}`);
      expect(code, part).not.toMatch(/\binfinite\b/);
      expect(code, part).not.toContain("holdStillAway");
    }
    expect(read("components/community/profile/EditorLook.tsx")).toMatch(/<ProfileBand [^>]*still/);
  });
});
