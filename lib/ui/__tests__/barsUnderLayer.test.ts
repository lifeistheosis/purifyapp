// The page's bars stay under a layer that stands over the page while something inside that layer
// moves (build 106 note 1, his word of 2026-12-05 on two screenshots of Now Playing's words, Agni
// Parthene: "found a bug switching the transliterations flashes the bottom ui"). Filmed on build
// 106's export: from 222 to 572ms after a tap on Ελληνικά, the mini player and the tab bar stood over
// the player's own controls, because a part pictured apart is drawn over the whole picture of the
// page and the full player is in that picture. Every test here fails on build 106's code.

import { afterEach, describe, expect, it } from "vitest";

import { OVER_THE_PAGE, PAGE_BARS, movePage } from "../inPageMove";
import { resetRouteMotionForTests } from "../routeMotion";

type Bar = { names: Map<string, string>; style: { getPropertyValue: (k: string) => string; setProperty: (k: string, v: string) => void; removeProperty: (k: string) => void } };

function bar(name?: string): Bar {
  const names = new Map<string, string>();
  if (name) names.set("view-transition-name", name);
  return {
    names,
    style: {
      getPropertyValue: (k) => names.get(k) ?? "",
      setProperty: (k, v) => void names.set(k, v),
      removeProperty: (k) => void names.delete(k),
    },
  };
}

/** A phone's page: the tab bar named on itself, the mini player named by the stylesheet, and maybe a layer over them. */
function stubPage(layerUp: boolean) {
  const tabBar = bar("tab-bar");
  const mini = bar();
  let finish: () => void = () => {};
  const finished = new Promise<void>((resolve) => (finish = resolve));
  const attrs = new Map<string, string>();
  const atPicture: string[] = [];
  (globalThis as { document?: unknown }).document = {
    documentElement: { dataset: { motion: "full" }, setAttribute: (k: string, v: string) => void attrs.set(k, v), removeAttribute: (k: string) => void attrs.delete(k) },
    querySelector: (selector: string) => (selector === OVER_THE_PAGE && layerUp ? {} : null),
    querySelectorAll: (selector: string) => (selector === PAGE_BARS ? [tabBar, mini] : []),
    startViewTransition: (update: () => unknown) => {
      // What the browser pictures: the bars as they stand when the change is asked for.
      atPicture.push(tabBar.names.get("view-transition-name") ?? "", mini.names.get("view-transition-name") ?? "");
      update();
      return { finished, ready: Promise.resolve(), skipTransition: () => {} };
    },
  };
  return { tabBar, mini, finish, finished, atPicture };
}

afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
  resetRouteMotionForTests();
});

describe("a change inside a layer that stands over the page", () => {
  it("pictures the tab bar and the mini player with the page, under the layer, and gives them back their names after", async () => {
    const { tabBar, mini, finish, finished, atPicture } = stubPage(true);
    let changed = false;
    movePage(() => {
      changed = true;
    });
    expect(changed).toBe(true);
    expect(atPicture).toEqual(["none", "none"]);
    finish();
    await finished;
    await Promise.resolve();
    expect(tabBar.names.get("view-transition-name")).toBe("tab-bar");
    expect(mini.names.has("view-transition-name")).toBe(false);
  });

  it("leaves them pictured apart when nothing stands over the page, so they stand still as it changes", () => {
    const { atPicture } = stubPage(false);
    movePage(() => {});
    expect(atPicture).toEqual(["tab-bar", ""]);
  });

  it("knows the bars and the layers by the marks they already wear", () => {
    expect(PAGE_BARS).toBe("[data-tab-bar], .mini-player, .reader-dock");
    expect(OVER_THE_PAGE).toBe('[aria-modal="true"]');
  });
});
