// A held link does not come off the page (2.1, N20). His words: "holding on a
// section/button creates a floating link (android) (maybe iOS)".
//
// A phone lets a finger pick a link or a picture up and carry it to another
// app. Held on a card of the app, which is a link, the phone drew the link's
// words and its address floating under the thumb. Reading them as unselectable
// and turning the callout off does not stop that: it is a drag, and only
// -webkit-user-drag says no to it.
//
// What a reader would notice if this broke: a grey chip with "localhost" in it
// under the thumb whenever they rest on a card.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const css = fs.readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
/** Everything said of a selector, in every place it is said. */
const rule = (selector: string) =>
  css
    .split(`\n${selector} {`)
    .slice(1)
    .map((after) => after.slice(0, after.indexOf("}")))
    .join("\n");

describe("nothing is lifted out of the page in the apps", () => {
  it("no link and no picture can be picked up", () => {
    expect(rule("html.is-native :is(a, img)")).toMatch(/-webkit-user-drag:\s*none/);
  });

  it("and the phone's own callout and selection stay off, as they were", () => {
    expect(rule("html.is-native body")).toMatch(/-webkit-touch-callout:\s*none/);
    expect(rule("html.is-native body")).toMatch(/[^-]user-select:\s*none/);
  });

  it("a browser keeps its own: on the website a link can still be carried", () => {
    for (const [, selector] of css.matchAll(/([^{}]+)\{[^}]*-webkit-user-drag:\s*none/g)) {
      expect(selector.trim()).toMatch(/^(html\.is-native |\[data-door-list\])/);
    }
  });
});
