// The fifty, 9 (his yes of 2026-12-14): every screen grows with the phone's own text size. Android's
// WebView scales text by the phone's font size; iOS's did not, so the iPhone and iPad apps now read the
// size the reader chose (WebKit's -apple-system-body) and scale the app's text by it.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { onPhoneLetters, phoneLetters } from "../phoneLetters";
import { IOS_BODY_PX, MOST_TEXT_SCALE, followPhoneTextSize, textScaleFor } from "../phoneTextSize";

afterEach(() => vi.unstubAllGlobals());

/** An iPhone's page: whatever stands on it is drawn by the root's scale, unless it says its own. An iPad's heeds neither. */
function iphone(px: number, heeds = true) {
  const phone = { px };
  const css = new Map<string, string>();
  const root = { dataset: {} as Record<string, string>, style: { setProperty: (k: string, v: string) => void css.set(k, v), getPropertyValue: (k: string) => css.get(k) ?? "", removeProperty: (k: string) => css.delete(k) } };
  const page = new EventTarget();
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("document", Object.assign(page, { visibilityState: "visible", documentElement: root, body: { appendChild() {} }, createElement: () => ({ style: { cssText: "" }, setAttribute() {}, remove() {} }) }));
  vi.stubGlobal("getComputedStyle", (el: { style: { cssText?: string; fontSize?: string } }) => {
    const own = /text-size-adjust: *([\d.]+)%/.exec(el.style.cssText ?? "")?.[1] ?? parseFloat(css.get("-webkit-text-size-adjust") ?? "100");
    return { fontSize: `${((parseFloat(el.style.fontSize ?? "") || phone.px) * (heeds ? Number(own) : 100)) / 100}px` };
  });
  return { root, says: () => css.has("--letters"), letters: () => Number(css.get("--letters") ?? 1), scale: () => css.get("-webkit-text-size-adjust"), back: (to = phone.px) => { phone.px = to; page.dispatchEvent(new Event("visibilitychange")); } };
}

describe("the phone's own text size on iOS", () => {
  it("is one number for the page's scale, for --letters and for whoever measures, before, between and after", () => {
    const app = iphone(23);
    const word = { style: { fontSize: "" } } as unknown as HTMLElement;
    const heard: number[][] = [];
    const all = () => [parseFloat(app.scale() ?? "100") / 100, app.letters(), phoneLetters(word)];
    const alike = (n: number[]) => n.forEach((x) => expect(x).toBeCloseTo(n[0], 9));
    alike(all()); // Measured before the scale is set: the app's own size, by all three.
    const deaf = onPhoneLetters(() => heard.push(all()));
    const stop = followPhoneTextSize();
    for (const px of [19, 25.5, 60, 17, 14, 21]) {
      app.back(px);
      expect(all()[1]).toBeCloseTo(textScaleFor(px), 2);
      alike(all());
    }
    expect(heard.length).toBe(5); // 135, 112, 150, 100, 124: the same number again is not said.
    heard.forEach(alike);
    stop();
    deaf();
  });

  it.each([[17, "100%"], [19, "112%"], [23, "135%"]])("chosen at %s px it is %s, and stays so on every return", (px, scale) => {
    const app = iphone(px);
    const stop = followPhoneTextSize();
    expect(app.scale()).toBe(scale);
    for (let i = 0; i < 4; i++) {
      app.back();
      expect(app.scale()).toBe(scale);
    }
    stop();
  });

  it("says nothing on an iPad, whose page leaves the letters as they are: every size stays as at 1", () => {
    const pad = iphone(23, false);
    let said = 0;
    const deaf = onPhoneLetters(() => said++);
    const stop = followPhoneTextSize();
    for (const px of [23, 25.5, 17, 19]) {
      pad.back(px);
      expect([pad.says(), said, phoneLetters({ style: { fontSize: "" } } as unknown as HTMLElement)]).toEqual([false, 0, 1]);
    }
    stop();
    deaf();
  });

  it("follows a size changed in Settings, up, down and back to the app's own, and says so once each time", () => {
    const app = iphone(17);
    let said = 0;
    const deaf = onPhoneLetters(() => said++);
    const stop = followPhoneTextSize();
    expect(said).toBe(0);
    for (const [px, scale, times] of [[23, "135%", 1], [23, "135%", 1], [19, "112%", 2], [40, "150%", 3], [17, "100%", 4], [17, "100%", 4]] as const) {
      app.back(px);
      expect([app.scale(), said]).toEqual([scale, times]);
    }
    deaf();
    app.back(23);
    expect(said).toBe(4);
    stop();
    app.back(17);
    expect(app.scale()).toBe("135%");
  });

  it("scales by the size chosen over iOS's default, from the app's own size to half again", () => {
    expect(IOS_BODY_PX).toBe(17);
    expect(textScaleFor(17)).toBe(1);
    expect(textScaleFor(19)).toBeCloseTo(19 / 17);
    expect(textScaleFor(23)).toBeCloseTo(23 / 17);
    expect(textScaleFor(53)).toBe(MOST_TEXT_SCALE);
    expect(MOST_TEXT_SCALE).toBe(1.5);
  });

  it("never draws the app smaller than its own size, so the 13px floor stands", () => {
    expect(textScaleFor(14)).toBe(1);
    expect(textScaleFor(0)).toBe(1);
    expect(textScaleFor(Number.NaN)).toBe(1);
  });

  it("is followed in the iPhone and iPad apps alone, from the start and on each return", () => {
    const bridge = readFileSync(join(process.cwd(), "components/native/NativeBridge.tsx"), "utf8");
    expect(bridge).toMatch(/if \(nativePlatform\(\) !== "ios"\) return;\s*return followPhoneTextSize\(\);/);
    const lib = readFileSync(join(process.cwd(), "lib/ui/phoneTextSize.ts"), "utf8");
    expect(lib).toContain('probe.style.cssText = "font: -apple-system-body; -webkit-text-size-adjust: 100%;');
    expect(lib).toContain('document.addEventListener("visibilitychange", back);');
  });
});
