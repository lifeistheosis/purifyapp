// The apps carry one document, the front door's, and the phone hands it over for every address (lib/nav/entry.ts). So
// what stands in the frame of every page may say another address in its first drawing, and may not have another shape:
// one piece more or less, and React throws the whole drawing away and makes it again (error 418). Community did that
// through the test builds of 2.1, because a post's address gave it a second mark.

import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const at = vi.hoisted(() => ({ path: "/", search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => at.path,
  useSearchParams: () => new URLSearchParams(at.search),
}));

// Next brings a React of its own that has this; the one the tests run on does not. It draws nothing of its own.
vi.mock("react", async (real) => ({ ...(await real<typeof import("react")>()), ViewTransition: (p: { children?: unknown }) => p.children }));

import { RouteTransition } from "@/components/nav/RouteTransition";

/** The mark's first drawing at an address, without the address it says. */
function drawnAt(path: string, search = ""): string {
  at.path = path;
  at.search = search;
  return renderToString(createElement(RouteTransition)).replace(/data-route-mark="[^"]*"/g, "data-route-mark");
}

describe("the page's mark in the app's first drawing", () => {
  beforeEach(() => {
    at.path = "/";
    at.search = "";
  });

  it("has one shape, whatever address the app is opened at", () => {
    const door = drawnAt("/");
    expect(door.match(/data-route-mark/g)).toHaveLength(1);
    expect(drawnAt("/bible/")).toBe(door);
    expect(drawnAt("/community/")).toBe(door);
    expect(drawnAt("/community/", "post=1")).toBe(door);
    expect(drawnAt("/shop/icons/detail/", "slug=a")).toBe(door);
  });
});
