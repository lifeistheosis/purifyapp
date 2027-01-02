import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Facts } from "@/components/community/feed/Facts";

const words = (...of: Parameters<typeof Facts>[0]["of"]) =>
  renderToStaticMarkup(createElement(Facts, { of }))
    .replace(/<[^>]+>/g, "")
    .trim();

describe("facts on one line, parted by middle dots", () => {
  it("parts what is there and passes over what is not", () => {
    expect(words("3h", null, "edited", false, undefined, "")).toBe("3h · edited");
    expect(words("3h")).toBe("3h");
    expect(words(null)).toBe("");
  });

  it("keeps each whole, its dot behind it, so no line begins with a dot", () => {
    const html = renderToStaticMarkup(createElement(Facts, { of: ["Announcement", "11 replies"] }));
    const pieces = [...html.matchAll(/<span class="inline-block">(.*?)<\/span>(?= |$)/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));
    expect(pieces).toEqual(["Announcement ·", "11 replies"]);
  });
});
