// Every frame a member may wear is drawn, large and small: a kind that lost its drawing would leave a bare picture with
// no word of it (the lilies stand in two places until a priest has read their source: art/frames.ts, DRAW).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AvatarFrame } from "@/components/community/profile/AvatarFrame";
import { DECORATIONS, SEASONAL_DECORATIONS } from "../cosmetics";

describe("the frames", () => {
  it.each([...DECORATIONS, ...SEASONAL_DECORATIONS])("%s is drawn at 40 and at 96", (decoration) => {
    for (const size of [40, 96]) {
      const art = renderToStaticMarkup(createElement(AvatarFrame, { decoration, size })).replace(/^<svg[^>]*><defs>.*?<\/defs>/, "");
      expect(art.match(/<(?:path|circle|use|polygon|g)\b/g)?.length ?? 0, `${decoration} at ${size}`).toBeGreaterThan(2);
      expect(art).not.toContain("§");
    }
  });

  // His small find of 2026-12-31 (N44): round a small picture the martyrs' crown stood open at its top by an eighth of the
  // ring, and read as cut. The gold reaches over the brow now, and meets there.
  it("the laurel is closed over the brow, as it is at the bow", () => {
    for (const size of [40, 96]) {
      const art = renderToStaticMarkup(createElement(AvatarFrame, { decoration: "laurel", size }));
      const round = new Set<number>();
      for (const d of art.matchAll(/ d="([^"]+)"/g)) {
        for (const m of d[1].matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)) {
          const x = Number(m[1]) - 60;
          const y = Number(m[2]) - 60;
          const r = Math.hypot(x, y);
          if (r > 44 && r < 62) round.add(Math.round((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
        }
      }
      const at = [...round].sort((a, b) => a - b);
      const gaps = at.map((a, i) => ((at[(i + 1) % at.length] - a + 360) % 360));
      expect(Math.max(...gaps), `the widest break in the ring at ${size}`).toBeLessThan(13);
    }
  });
});
