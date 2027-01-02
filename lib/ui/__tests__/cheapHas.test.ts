import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { dearSelectors } from "@/scripts/lib/dear-selectors.mjs";

/**
 * Tailwind writes `group-has-[x]:y` as `.y:is(:where(.group):has(x) *)`. Its `*` makes the browser count every element of
 * the page as one the rule may speak of, so each small change of a style restyled the whole of it: on a chapter of the
 * Bible one change went from 1.6 to 13.4 ms, and a reading tapped on Today opened in 1.3 s instead of 0.75 on a slowed
 * phone (the gate's motion walk, December 27, 2026; two classes of the bell's panel, which was not even open). Written
 * `[.group:has(x)_&]:y`, the same rule names its own class, and costs nothing.
 */
const ROOT = join(__dirname, "../../..");
const files = (dir: string): string[] =>
  readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const at = `${dir}/${e.name}`;
    if (e.isDirectory()) return e.name === "__tests__" || e.name === "node_modules" ? [] : files(at);
    return /\.(tsx?|css)$/.test(e.name) ? [at] : [];
  });

describe("a rule on what a group holds names its own class", () => {
  it("no group-has-[…] or peer-has-[…] in the app's code", () => {
    const found = ["app", "components", "lib"].flatMap(files).filter((f) => /\b(?:group|peer)-has-/.test(readFileSync(join(ROOT, f), "utf8")));
    expect(found).toEqual([]);
  });

  it("no style asked inside :has() or before a bare last part, and no last part without a name after a :has(), in the app's stylesheets", () => {
    const found = files("app").filter((f) => f.endsWith(".css")).flatMap((f) => dearSelectors(readFileSync(join(ROOT, f), "utf8")));
    expect(found).toEqual([]);
    // The same two in a class of Tailwind's.
    const classes = ["app", "components", "lib"].flatMap(files).filter((f) => /has-\[[^\]\s"'`]*\[style|:has\([^)\s"'`]*\[style/.test(readFileSync(join(ROOT, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")));
    expect(classes).toEqual([]);
  });

  it("no step after a + or a ~ that names nothing, in any stylesheet of the app or of a component", () => {
    const sheets = ["app", "components"].flatMap(files).filter((f) => f.endsWith(".css"));
    expect(sheets.length).toBeGreaterThan(10);
    expect(sheets.flatMap((f) => dearSelectors(readFileSync(join(ROOT, f), "utf8")).filter((d) => d.why === "sibling").map((d) => `${f}: ${d.selector}`))).toEqual([]);
  });

  it("knows the ones that restyled the whole page as one sheet rose over another (January 2, 2027)", () => {
    const why = (selector: string) => dearSelectors(`${selector} { color: red; }`).map((d) => d.why);
    for (const dear of [
      ".face-stack > * + *",
      ".story-words > * + *",
      ".ui-group > :is(ul, ol) > * + * > :is(.ui-words, .flex-1)::before",
      ".ui-group :has(.lib-new-edge) + :has(.lib-new-edge) .lib-new-edge",
      ".a > * ~ :not(:last-child)",
      ".a > * + ::before",
    ])
      expect(why(dear), dear).toEqual(["sibling"]);
    for (const cheap of [
      ".face-stack > :where(:not(:first-child))",
      ".ui-group :has(.lib-new-edge) + :where(li, .ui-row, [data-row]):has(.lib-new-edge) .lib-new-edge",
      ".ui-group :has(.lib-new-edge):has(+ * .lib-new-edge) .lib-new-edge",
      "main:has(.rope-page) ~ [data-app-chrome] [data-site-foot]",
      ".a > li + li",
      ".a:nth-child(2n + 1) > .b",
      '[class~="x"] > .b',
      ".peer\\+x > .b",
    ])
      expect(why(cheap), cheap).toEqual([]);
  });

  it("knows the six that had every button of a page worked out again when anything entered it (January 2, 2027)", () => {
    const why = (selector: string) => dearSelectors(`${selector} { color: red; }`).map((d) => d.why);
    for (const dear of [
      "html:has(.you-hero):not([data-bar-solid]) [data-tab-actions] > button",
      "html:has(.you-hero):not([data-bar-solid]) [data-tab-topbar] h1",
      'html[data-reading-mode="parchment"]:has(.tf) [data-mobile-topbar][data-overlay]:not([data-solid]) :is(a, button)',
      "main:has(.rope-page) ~ [data-app-chrome] footer",
      ".group:has(:focus-visible) .row>button",
      ".hour-time:has(> .hour-field) > :is(.hour-clock, svg)",
    ])
      expect(why(dear), dear).toEqual(["tag"]);
    // A page has one field for many words, or two: nothing to work out.
    expect(why(".learn-field:has(.learn-field-clear) > textarea")).toEqual([]);
    // The same in a class of Tailwind's: `[.group:has(…)_&>button]:…`.
    const classes = ["app", "components", "lib"].flatMap(files).filter((f) => /\[[^\]\s"'`]*:has\([^\s"'`]*\)[_>+~&]*[a-z][a-z0-9]*\]:/.test(readFileSync(join(ROOT, f), "utf8")));
    expect(classes).toEqual([]);
  });

  it("knows the ones that made the bell's sheet lag under the finger (December 28, 2026)", () => {
    const why = (selector: string) => dearSelectors(`${selector} { color: red; }`).map((d) => d.why);
    expect(why('.rule-head:has(> .rule-head-picture[style*="view-transition-name"]) > .rule-head-words')).toEqual(["style"]);
    expect(why("html.is-native .fs-from > div:not(:has(.ob-says)) > :last-child")).toEqual(["nameless"]);
    expect(why(".tw:is(:where(.group):has(:focus-visible) *)")).toEqual(["nameless"]);
    // The patron saint's sheet, the same day: no :has() in it, and every span under a changed style restyled.
    expect(why('html[style*="overflow: hidden"] :is(.mist-hero-mist, .front-turns) > span')).toEqual(["inline"]);
    for (const cheap of [
      ".rule-head:has(> .rule-head-picture[data-carrying]) > .rule-head-words",
      "html.is-native .fs-from > div:not(:has(.ob-says)) > .ob-wf-on",
      "html:has(.you-hero) [data-tab-actions] > [data-bar-button]",
      "html:has(.x) body::before",
      "[data-tab-actions] > button",
      "html[data-look]:has([data-no-room]) body::after",
      ".a:has(.b) :is(.c, [data-d])",
      '.a[style*="x"] > .b',
      'html:not([style*="--week-line"]) [data-w="line"]',
      'span[style*="x"]',
      "html[data-scroll-locked] .front-turns > .front-turn",
    ])
      expect(why(cheap), cheap).toEqual([]);
  });
});
