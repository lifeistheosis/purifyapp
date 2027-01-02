// The head of a study and of a step of Theology's path (2.1). Its subject's icon stands whole on the page, and nothing lies on
// it: what it is part of, its name, its line and its button stand under it.
//
// Before, a picture filled the top of both pages under a clear bar. The check of Android 123 found the bar's round buttons on
// St. Basil's brow and St. Gregory's, a Father's words on his own mouth, and, on a tablet, a crown cut by the frame.

import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { headSize } from "@/lib/prayers/headIcon";
import { NO_PROGRESS, studyPlace } from "@/lib/theology/path";
import { THEOLOGY_SUBJECTS } from "@/lib/theology/subjects";
import { subjectOf } from "@/lib/theology/subjectsFilled";
import { THEOLOGY_TOPICS } from "@/lib/theology/topics";

const code = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const PAGES = ["app/(app)/theology/[topic]/page.tsx", "app/(app)/theology/path/[subject]/page.tsx"];

describe("the head of a study and of a step", () => {
  it("is one head, with the icon alone on its stage and the words under it", () => {
    const head = code("components/theology/TheologyHead.tsx");
    expect(head).toMatch(/<div className="prayer-stage">\s*<StageIcon icon=\{picture\} data-carry-into=\{picture\.src\} \/>\s*<\/div>\s*<div className="prayer-two-words">\s*\{over\}\s*<h1 /);
    expect(code("components/theology/TopicReader.tsx")).toContain("<TheologyHead");
    expect(code(PAGES[1])).toContain("<TheologyHead");
  });

  it("is under a bar with its own ground: no button of it lies on a face", () => {
    for (const page of PAGES) {
      const bar = /<MobileTopBar\b[\s\S]*?\/>/.exec(code(page))?.[0] ?? "";
      expect(bar, page).toContain("revealTitleOn=");
      expect(bar, page).not.toMatch(/\boverlay\b|solidFrom/);
      expect(code(page), page).toContain('className="prayer-page prayer-page-long"');
    }
  });

  it("knows each icon's own pixels, so it is drawn whole and its place is kept", async () => {
    for (const { id, picture } of THEOLOGY_SUBJECTS) {
      const { width, height } = await sharp(path.join(process.cwd(), "public", picture.src)).metadata();
      expect({ width: picture.width, height: picture.height }, id).toEqual({ width, height });
      expect(headSize(picture).h, id).toBeGreaterThan(200);
    }
  });

  it("has an icon of its own subject for every study there is", () => {
    for (const { slug } of THEOLOGY_TOPICS.filter((t) => !t.planned)) expect(subjectOf("studies", slug), slug).toBeTruthy();
  });
});

describe("where a study stands for a reader", () => {
  const at = (read: string[], part?: number) => studyPlace({ ...NO_PROGRESS, read, parts: part ? { theosis: part } : {} }, "theosis", 4);

  it("begins at its first part, goes on at the part that was reached, and begins again once it is read", () => {
    expect(at([])).toMatchObject({ begun: false, finished: false, resume: 1 });
    expect(at([], 3)).toMatchObject({ begun: true, finished: false, resume: 3 });
    expect(at(["s:theosis"], 4)).toMatchObject({ begun: false, finished: true, resume: 1 });
  });
});
