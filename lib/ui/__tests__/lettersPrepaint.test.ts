// A phone's larger letters, on <html> before the first paint (lib/ui/lettersPrepaint.ts). No browser here, so a page is
// stood in: Android gives back a size already multiplied.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LETTERS_PREPAINT } from "../lettersPrepaint";
import { followPhoneTextSize } from "../phoneTextSize";

afterEach(() => vi.unstubAllGlobals());

function lettersOn(factor: number): string | undefined {
  const set: Record<string, string> = {};
  const kept: unknown[] = [];
  const html = {
    style: { setProperty: (name: string, value: string) => void (set[name] = value) },
    appendChild: (e: unknown) => kept.push(e),
    removeChild: () => kept.pop(),
  };
  const document = { documentElement: html, createElement: () => ({ style: { fontSize: "" } }) };
  const computed = (e: { style: { fontSize: string } }) => ({ fontSize: `${parseFloat(e.style.fontSize) * factor}px` });
  new Function("document", "getComputedStyle", LETTERS_PREPAINT)(document, computed);
  expect(kept).toEqual([]);
  return set["--letters"];
}

describe("a phone's larger letters, before the first paint", () => {
  it("are said on the page where they are larger, and nowhere else", () => {
    expect(lettersOn(1)).toBeUndefined();
    expect(lettersOn(0.85)).toBeUndefined();
    expect(lettersOn(1.3)).toBe("1.3");
  });

  it("are read in the apps alone", () => {
    const layout = readFileSync(join(process.cwd(), "app/layout.tsx"), "utf8");
    expect(layout.replace(/\s+/g, " ")).toContain("{IS_STATIC_EXPORT ? ( <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: LETTERS_PREPAINT }} /> ) : null}");
  });

  it("follow an iPhone's own size, and its change while the app was away", () => {
    const set = new Map<string, string>();
    let body = 23;
    let back = () => {};
    const probe = { setAttribute() {}, style: { cssText: "", fontSize: "" }, remove() {} };
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("document", {
      documentElement: { style: { setProperty: (n: string, v: string) => set.set(n, v), getPropertyValue: (n: string) => set.get(n) ?? "", removeProperty: (n: string) => set.delete(n) }, dataset: {} },
      body: { appendChild() {} },
      createElement: () => probe,
      visibilityState: "visible",
      addEventListener: (_: string, f: () => void) => void (back = f),
      removeEventListener() {},
    });
    // The word at 100px is drawn by the page's own scale.
    vi.stubGlobal("getComputedStyle", () => ({ fontSize: `${probe.style.fontSize ? parseFloat(set.get("-webkit-text-size-adjust") ?? "100") : body}px` }));
    followPhoneTextSize();
    expect(set.get("--letters")).toBe("1.35");
    expect(set.get("-webkit-text-size-adjust")).toBe("135%");
    body = 17;
    back();
    expect(set.has("--letters")).toBe(false);
  });
});
