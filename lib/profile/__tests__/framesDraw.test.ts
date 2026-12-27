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
});
