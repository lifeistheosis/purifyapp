// A study's page, held to what the pre-build gate's first run found on
// /theology/comma-johanneum/ (2026-11-11, docs/1.9-build/notes/gate-run-1.md):
// the step's link at its head was 26px tall, the quiet label over the related
// studies ("Doctrine") read 2.31:1 on every palette, and the part line inside
// the Begin button ("Part 1 of 4") read 3.97:1 on Dark, Candlelight and
// Monastery. The page's head was made anew in 2.1 (./heads.test.ts), and the
// three still hold: scripts/mock-check.mjs measures them on the export.
//
// What a reader would notice if this broke: a link too small to hit at the
// head of every study, and two lines too faint to read.

import fs from "node:fs";

import { describe, expect, it } from "vitest";

const page = fs.readFileSync("components/theology/TopicReader.tsx", "utf8");
const css = fs.readFileSync("components/theology/study.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

describe("a study's page", () => {
  it("the step's link at its head is 44 tall in its own box", () => {
    const link = /data-study-step="" className="([^"]+)"/.exec(page)?.[1] ?? "";
    expect(link).toContain("study-step");
    // Not a small box with a larger place to tap laid over it: the gate measures the box.
    expect(link).not.toContain("hit-44");
    expect(css).toMatch(/\n\.study-step \{\s*display: inline-flex;[^}]*min-height: 44px;\s*align-items: center;/);
  });

  it("every part has the one heading of the design, and what a row is stands in the quiet of the look", () => {
    const headings = [...page.matchAll(/<h2 [^>]*className="([^"]+)"|<h2 className="([^"]+)"/g)].map((m) => m[1] ?? m[2]);
    expect(headings).toEqual(["ui-heading", "ui-heading"]);
    expect(fs.readFileSync("components/theology/StudyContents.tsx", "utf8")).toMatch(/<h2 id="study-contents" className="ui-heading">/);
    expect(page).toContain("<small>{children}</small>");
  });

  it("the part the reader goes on at is written in the button's own ink", () => {
    const begin = fs.readFileSync("components/theology/StudyBegin.tsx", "utf8");
    expect(begin).toContain('className="ui-full tap-press prayer-begin"');
    expect(begin).not.toMatch(/opacity|text-quiet/);
  });
});
