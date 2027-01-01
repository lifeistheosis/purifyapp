// Android's own Back on the first steps did nothing, and where a step is moved its words passed under the phone's clock with
// no ground behind it (the checker of Android 123, 2027-01-01). The walk in the app's own export is
// docs/plans/update-notes/fixes/walks/line-123.mjs.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { markMoved } from "@/lib/ui/markMoved";

import { firstSteps, stepBefore } from "../firstSteps";

const ROOT = path.resolve(__dirname, "../../..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const steps = read("components/onboarding/first/FirstSteps.tsx");
const welcome = read("components/onboarding/OnboardingFlow.tsx");

describe("the phone's own Back", () => {
  it("is the arrow on the first steps", () => {
    expect(steps).toContain("useAndroidBack(!exiting, back);");
    expect(steps).toMatch(/<button\s+type="button"\s+onClick=\{back\}/);
  });

  it("is the arrow in the welcome too, and does nothing where there is no arrow", () => {
    expect(welcome).toMatch(/useAndroidBack\(!exiting, \(\) => \{\s*if \(canGoBack\) back\(\);\s*\}\);/);
    expect(welcome).toMatch(/onClick=\{back\}\s+disabled=\{!canGoBack\}/);
    expect(welcome).toContain('const canGoBack = index > 0 && step !== "handoff";');
  });

  it("leads from every step of the apps to the one before it, and from the first one nowhere", () => {
    const all = firstSteps({ startAt: "welcome", church: true, clergy: false, role: null, country: null });
    expect(all.map((s) => stepBefore(all, s, false))).toEqual([null, "today", "prayer", "prayer", "account", "background", "church", "intent"]);
  });
});

describe("the phone's clock over a step that is moved", () => {
  const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

  it.each([
    ["the first steps", steps],
    ["the welcome", welcome],
  ])("has a ground in %s, from the first pixel on", (_, src) => {
    expect(src).toContain('onScroll={markMoved}');
    expect(src).toMatch(/<span aria-hidden className=(?:"fs-clock"|\{cn\("fs-clock", step === "today" && "dark-island"\)\}) \/>/);
  });

  it("is told of the move on the box itself, and of the way back to the top", () => {
    const said: unknown[][] = [];
    const box = (scrollTop: number) => ({ currentTarget: { scrollTop, toggleAttribute: (...a: unknown[]) => said.push(a) } }) as never;
    for (const at of [1, 240, 0]) markMoved(box(at));
    expect(said).toEqual([["data-moved", true], ["data-moved", true], ["data-moved", false]]);
  });

  it("stands at the top, over what passes, and is not seen at rest", () => {
    const rule = /\n\.fs-clock \{([^}]*)\}/.exec(css)![1];
    for (const said of ["position: sticky;", "top: 0;", "height: env(safe-area-inset-top, 0px);", "margin-bottom: calc(-1 * env(safe-area-inset-top, 0px));", "background: inherit;", "opacity: 0;", "pointer-events: none;"])
      expect(rule).toContain(said);
    expect(css).toContain("[data-moved] > .fs-clock { opacity: 1; }");
  });
});
