// Whose gesture it is at the end of a page. What a reader would notice if this broke: the books sheet scrolled, or a
// word typed in its search, and the next chapter open behind it with the sheet gone (found 2026-12-27, and true of the
// website and of the apps until then); or a pull that no longer turns the page.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { panelsOpen, scrollsOn, takenByPanel } from "../pullFrom";

/** An element that stands in others: each is written as the selector's own words for it. */
const on = (...around: string[]) =>
  ({ closest: (selector: string) => (selector.split(/,\s*/).some((s) => around.includes(s)) ? {} : null) }) as unknown as EventTarget;
const SHEET = '[role="dialog"]';
const root = { style: { overflow: "" } };
let standing = 0;

beforeEach(() => {
  root.style.overflow = "";
  standing = 0;
  vi.stubGlobal("document", { documentElement: root, querySelectorAll: () => ({ length: standing }) });
});
afterEach(() => vi.unstubAllGlobals());

const key = (k: string, target: EventTarget | null = on(), more: { shiftKey?: boolean; defaultPrevented?: boolean } = {}) =>
  scrollsOn({ key: k, target, shiftKey: false, defaultPrevented: false, ...more });

describe("a finger or a wheel", () => {
  it("is the page's on the page", () => {
    expect(takenByPanel(on())).toBe(false);
    expect(takenByPanel(null)).toBe(false);
  });

  it("is not the page's in a sheet, a menu or a list", () => {
    for (const panel of [SHEET, '[role="menu"]', '[role="listbox"]', '[role="alertdialog"]']) expect(takenByPanel(on(panel)), panel).toBe(true);
  });

  it("is not the page's anywhere while a sheet holds the page still", () => {
    root.style.overflow = "hidden";
    expect(takenByPanel(on())).toBe(true);
    expect(key("ArrowDown")).toBe(false);
  });
});

describe("a key", () => {
  it("is a pull when it scrolls the page down", () => {
    for (const k of ["ArrowDown", "PageDown", "End", " "]) expect(key(k), k).toBe(true);
  });

  it("is none when it scrolls nothing, or up", () => {
    for (const k of ["Tab", "Escape", "Enter", "a", "c", "Shift", "Control", "ArrowLeft", "ArrowRight", "ArrowUp", "PageUp", "Home", "Unidentified"]) expect(key(k), k).toBe(false);
    expect(key(" ", on(), { shiftKey: true })).toBe(false);
  });

  it("is none in a field, in a sheet, or where the page has answered it", () => {
    expect(key(" ", on("input"))).toBe(false);
    expect(key("ArrowDown", on("textarea"))).toBe(false);
    expect(key("PageDown", on(SHEET))).toBe(false);
    expect(key("ArrowDown", on(), { defaultPrevented: true })).toBe(false);
  });

  it("is none on the button of a list that stands open (the languages at the website's foot)", () => {
    expect(key("ArrowDown", on('[aria-haspopup][aria-expanded="true"]'))).toBe(false);
  });

  it("is none where Space presses a button, though the arrow there still scrolls", () => {
    expect(key(" ", on("button"))).toBe(false);
    expect(key("ArrowDown", on("button"))).toBe(true);
  });
});

it("counts what stands open, so a sheet that opens while the end is held keeps the page", () => {
  standing = 2;
  expect(panelsOpen()).toBe(2);
});
