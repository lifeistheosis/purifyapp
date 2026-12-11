import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ProfileDoors } from "@/components/community/profile/ProfileDoors";

/**
 * A profile's closed doors keep no room past what the card shows (2.1; his
 * word, 2026-12-11, on a reader's profile card on a computer: "you are allowed
 * to scroll down and theres nothing bug").
 *
 * What would go wrong if this broke: a reader with many posts makes About as
 * tall as their posts, and the card, at its full height already, scrolls on
 * into nothing. Or, held too short, the card changes height when a door is
 * chosen, the jump the owner asked to be rid of on 2026-10-02.
 */

const src = fs.readFileSync(path.join(process.cwd(), "components/community/profile/ProfileDoors.tsx"), "utf8");

describe("a profile's doors", () => {
  it("measure the room left under them in the box that scrolls, the card's body or the page", () => {
    expect(src).toMatch(/function scrollingBox\(from: HTMLElement\): HTMLElement \{/);
    expect(src).toContain('if (y === "auto" || y === "scroll") return el;');
    // What the box shows, less where the panels begin and what stands under them.
    expect(src).toContain("const next = Math.max(0, Math.round(seen - top - below));");
    expect(src).toContain("new ResizeObserver(measure)");
  });

  it("hold every closed panel to that room, and never the open one", () => {
    expect(src).toContain("style={door !== open && room !== null ? { maxHeight: room } : undefined}");
    const html = renderToStaticMarkup(
      createElement(ProfileDoors, {
        doors: ["about", "badges", "posts"],
        label: "Sections",
        initial: "about",
        panels: { about: createElement("p", null, "About"), badges: createElement("p", null, "Badges"), posts: createElement("p", null, "Posts") },
      }),
    );
    const panels = [...html.matchAll(/<div([^>]*role="tabpanel"[^>]*)>/g)].map((m) => ({
      id: /id="([^"]+)"/.exec(m[1])?.[1] ?? "",
      cls: (/class="([^"]*)"/.exec(m[1])?.[1] ?? "").split(/\s+/),
    }));
    expect(panels.map((p) => p.id)).toEqual(["profile-panel-about", "profile-panel-badges", "profile-panel-posts"]);
    for (const p of panels) {
      // Still one cell, so a card that fits keeps its height whichever door is open.
      expect(p.cls).toEqual(expect.arrayContaining(["col-start-1", "row-start-1"]));
      if (p.id === "profile-panel-about") expect(p.cls).not.toContain("overflow-hidden");
      else expect(p.cls).toContain("overflow-hidden");
    }
  });
});
