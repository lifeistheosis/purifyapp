// What's new's release card, redrawn for 2.0 (his word of 2026-11-29: "lets have a redesign
// for the patch notes and also allow us to upload before and after images. and also ensure the
// design of each update looks clean"; docs/plans/v2.0/whats-new-2.md).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ReleaseDetails } from "@/components/whats-new/ReleaseDetails";
import type { Entry } from "@/lib/whatsNew/entries";
import { UPDATE_CATEGORIES } from "@/lib/whatsNew/updateHierarchy";

const pic = (n: string) => ({ src: `/x/${n}.jpg`, alt: `the screen ${n}` });
const entry = (items: Entry["items"]): Entry =>
  ({ version: "9.9", name: "", date: "January 1, 2027", kind: "Update", blurb: "A summary of the whole release, in one sentence that runs long enough to be cut.", items }) as unknown as Entry;
const html = (e: Entry) => renderToStaticMarkup(createElement(ReleaseDetails, { entry: e }));
const summaryOf = (out: string) => out.slice(out.indexOf("<summary"), out.indexOf("</summary>"));

describe("a release, shut", () => {
  it("is one line, its number, kind and date, and never a cut sentence", () => {
    const out = html(entry(["One line."]));
    const shut = summaryOf(out);
    expect(shut).toContain("9.9");
    expect(shut).toContain("Update");
    expect(shut).not.toContain("A summary of the whole release");
    expect(shut).not.toContain("line-clamp");
    // The summary is read whole once the release is open.
    expect(out.slice(out.indexOf("</summary>"))).toContain("A summary of the whole release, in one sentence that runs long enough to be cut.");
  });
});

describe("a release, open", () => {
  const lines = Array.from({ length: 7 }, (_, i) => ({ category: "library" as const, text: `Library line ${i + 1}.` }));

  it("heads each category with the house's own icon, never an emoji, and its count", () => {
    const out = html(entry(lines));
    const head = out.slice(out.indexOf("<h4"), out.indexOf("</h4>"));
    expect(head).toContain("<svg");
    expect(head).toContain("Library Experience");
    expect(head).toContain(">7<");
    for (const c of UPDATE_CATEGORIES) expect(out, c.id).not.toContain(c.emoji);
  });

  it("shows a category's first five lines, and the rest behind All n, every line still in the page", () => {
    const out = html(entry(lines));
    const more = out.indexOf("All 7");
    expect(more).toBeGreaterThan(-1);
    for (let i = 1; i <= 7; i++) {
      const at = out.indexOf(`Library line ${i}.`);
      expect(at, `line ${i}`).toBeGreaterThan(-1);
      if (i <= 5) expect(at, `line ${i} before All`).toBeLessThan(more);
      else expect(at, `line ${i} after All`).toBeGreaterThan(more);
    }
    // Five or fewer: no All.
    expect(html(entry(lines.slice(0, 5)))).not.toContain("All 5");
  });

  it("gives All n a finger's room, 44 by 44 at the least (gate 20: 'All 6' was 43.3px wide)", () => {
    const out = html(entry(lines));
    const more = out.slice(out.indexOf('<details class="group/more'));
    const toggle = more.slice(more.indexOf("<summary"), more.indexOf(">", more.indexOf("<summary")));
    expect(toggle).toContain("min-h-11");
    expect(toggle).toContain("min-w-11");
  });

  it("draws a line's before and after in one frame, only when it has both", () => {
    const both = html(entry([{ category: "fixes", text: "A fix seen.", before: pic("before"), after: pic("after") }]));
    expect(both.match(/data-before-after=""/g)).toHaveLength(1);
    expect(both).toContain('alt="the screen before"');
    expect(both).toContain('alt="the screen after"');
    expect(both).toMatch(/role="slider"[^>]*aria-label="Before and after"/);
    const one = html(entry([{ category: "fixes", text: "Half a pair.", before: pic("before") }]));
    expect(one).not.toContain("data-before-after");
  });

  it("keeps a release written before the hierarchy a list of its lines, without a category's head", () => {
    const out = html(entry(["Plain one.", "Plain two."]));
    expect(out).not.toContain("<h4");
    expect(out).toContain("Plain one.");
    expect(out).toContain("Plain two.");
  });
});
