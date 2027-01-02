// The shelf of scenes behind the saints' stories (N33). What a reader would notice if this broke: a card whose picture never
// comes, or a picture on a card that we may not show.

import fs from "node:fs";

import { describe, expect, it } from "vitest";

import { HERITAGE_PICTURES } from "@/lib/marketing/heritagePictures";
import { isStreamedMedia } from "@/lib/media/streamed";
import { DAY_ICONS } from "@/lib/today/firstScreen";
import { SCENES, type Scene } from "@/lib/today/stories/scenes";
import type { SaintStory } from "@/lib/today/stories/words";

const scenes = Object.entries(SCENES) as [string, Scene][];
const TOLD = "lib/today/stories/told";
const stories = fs.readdirSync(TOLD);

describe("the scenes behind a saint's story", () => {
  it("are on the website with their lighter copy, streamed, and nothing else stands in their folder", () => {
    for (const [word, s] of scenes) {
      expect(s.file, word).toMatch(new RegExp(`^/covers/scenes/${word}\\.v\\d+\\.jpg$`));
      expect(isStreamedMedia(s.file), word).toBe(true);
      for (const f of [s.file, s.file.replace(/\.jpg$/, ".avif")]) expect(fs.existsSync(`public${f}`), f).toBe(true);
    }
    const named = scenes.flatMap(([, s]) => [s.file, s.file.replace(/\.jpg$/, ".avif")]).sort();
    expect(fs.readdirSync("public/covers/scenes").map((f) => `/covers/scenes/${f}`).sort()).toEqual(named);
  });

  it("are free to show, each with the page that says so and a row in the record", () => {
    const record = fs.readFileSync("docs/licensing/STORY_SCENES.md", "utf8");
    for (const [word, s] of scenes) {
      expect(["No known restrictions on publication", "Public domain"], word).toContain(s.rights);
      expect(s.record, word).toMatch(/^https:\/\/(www\.loc\.gov\/pictures\/item\/\d+\/|commons\.wikimedia\.org\/wiki\/File:)/);
      expect(record, word).toContain(s.record);
      expect(JSON.stringify(HERITAGE_PICTURES), word).not.toContain(s.file);
      expect(s.line.length, `${word}: its line is one line on a small phone`).toBeLessThan(52);
    }
  });

  it("leave him an icon that the app itself carries, for a story opened with no connection", () => {
    const icons = fs.readdirSync("public/saints/icons");
    for (const f of stories) {
      // A day of several saints has an icon of its own (DAY_ICONS).
      const day = Object.values(DAY_ICONS).find((d) => `${d.story}.json` === f);
      const icon = day?.src ?? `/saints/icons/${icons.find((i) => i.startsWith(f.replace(/json$/, "")))}`;
      expect(fs.existsSync(`public${icon}`), `${f}: ${icon}`).toBe(true);
      expect(isStreamedMedia(icon), f).toBe(false);
    }
  });

  it("are asked for by words that the shelf has", () => {
    for (const f of stories) {
      const story = JSON.parse(fs.readFileSync(`${TOLD}/${f}`, "utf8")) as SaintStory;
      const last = story.cards.length - 1;
      story.cards.forEach((c, i) => {
        if (c.scene) expect(Object.keys(SCENES), `${f}, card ${i + 1}`).toContain(c.scene);
        // His icon stands whole on the first card and the last, and a quotation alone stands alone.
        if (i === 0 || i === last || /^“[^”]*”$/.test(c.text)) expect(c.scene, `${f}, card ${i + 1}`).toBeUndefined();
      });
    }
  });
});
