// The fifty, 9 (his yes of 2026-12-14): every screen grows with the phone's own text size. Android's
// WebView scales text by the phone's font size; iOS's did not, so the iPhone and iPad apps now read the
// size the reader chose (WebKit's -apple-system-body) and scale the app's text by it.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { IOS_BODY_PX, MOST_TEXT_SCALE, textScaleFor } from "../phoneTextSize";

describe("the phone's own text size on iOS", () => {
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
    expect(lib).toContain('probe.style.cssText = "font: -apple-system-body;');
    expect(lib).toContain('document.addEventListener("visibilitychange", back);');
  });
});
