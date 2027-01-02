import { join } from "node:path";

import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BANNER_ICONS } from "../banner";
import { LIVING_KINDS, publicCampaign, type CampaignKind } from "../model";

/**
 * The icon a request for prayers stands under (2.1, N46), on its row and whole on its page. What would go wrong if this
 * broke: a row with an empty frame, an icon squeezed out of its own shape, the icon its asker chose put aside for ours, or
 * the pairings of needs and icons in readers' hands before a priest has read them.
 */

const state = vi.hoisted(() => ({ testBuild: true }));
vi.mock("@/lib/build/testBuild", () => ({
  get TEST_BUILD() {
    return state.testBuild;
  },
}));
// The real sheet stands on the page's body, which a render to a string has none of: what is in it is what is tried here.
vi.mock("@/components/ui/Sheet", () => ({ Sheet: ({ children }: { children: ReactNode }) => createElement("div", null, children) }));

const load = (testBuild: boolean) => {
  state.testBuild = testBuild;
  return import("../need");
};
const pixels = async (src: string) => {
  const { width, height } = await sharp(join(process.cwd(), "public", src)).metadata();
  return { width, height };
};
const KINDS: CampaignKind[] = [...LIVING_KINDS, "departed"];

beforeEach(() => vi.resetModules());

describe("the icons themselves", () => {
  it("are there, whole and cut for a row, each in the pixels it says it has", async () => {
    const { NEED_ICONS, needRow, needWhole } = await load(true);
    for (const icon of NEED_ICONS) {
      const { src, ...says } = needWhole(icon);
      expect(says, src).toEqual(await pixels(src));
      // The row's is one size for all (components/community/pray/PersonRow.tsx).
      expect(await pixels(needRow(icon)), icon).toEqual({ width: 168, height: 210 });
    }
  });

  it("are every one that an asker may choose, so that no choice opens on nothing", async () => {
    const { NEED_ICONS } = await load(true);
    expect(NEED_ICONS).toEqual(expect.arrayContaining([...BANNER_ICONS]));
  });
});

describe("which icon", () => {
  it("is the need's own in a test build, and the Resurrection for the reposed whatever else is said of them", async () => {
    const { ICON_OF_NEED, NEEDS_HERE, needIcon } = await load(true);
    expect(NEEDS_HERE).toBe(true);
    for (const kind of LIVING_KINDS) expect(needIcon({ forWhom: "living", kind }), kind).toBe(ICON_OF_NEED[kind]);
    for (const kind of KINDS) expect(needIcon({ forWhom: "departed", kind }), kind).toBe("anastasis");
    // His Yes of 2026-12-26: an illness, under the Theotokos of Vladimir.
    expect(needIcon({ forWhom: "living", kind: "healing" })).toBe("theotokos-of-vladimir");
    // A name kept on a phone before its need was kept beside it.
    for (const kind of [null, undefined, "departed"] as const) expect(needIcon({ forWhom: "living", kind })).toBe("christ-pantocrator");
  });

  it("is one of today's two everywhere else, until a priest has read the list", async () => {
    const { NEEDS_HERE, needIcon } = await load(false);
    expect(NEEDS_HERE).toBe(false);
    for (const kind of LIVING_KINDS) expect(needIcon({ forWhom: "living", kind }), kind).toBe("christ-pantocrator");
    expect(needIcon({ forWhom: "departed", kind: "departed" })).toBe("anastasis");
  });

  it("is the one its asker chose, over any of ours, and never a name that is no icon of the app's", async () => {
    for (const testBuild of [true, false]) {
      vi.resetModules();
      const { iconOfNeed, needIcon } = await load(testBuild);
      for (const banner of BANNER_ICONS) {
        expect(needIcon({ forWhom: "living", kind: "healing", banner })).toBe(banner);
        expect(needIcon({ forWhom: "departed", kind: "departed", banner })).toBe(banner);
      }
      for (const banner of [null, undefined, "", "trinity", "../x", "toString"]) {
        expect(needIcon({ forWhom: "living", kind: "healing", banner }), String(banner)).toBe(iconOfNeed({ forWhom: "living", kind: "healing" }));
      }
    }
  });

  it("is marked in the sheet where its asker changes it, whatever they asked for, so that they can come back to it", async () => {
    for (const testBuild of [true, false]) {
      vi.resetModules();
      await load(testBuild);
      const { CampaignChangeSheet } = await import("@/components/campaigns/CampaignChangeSheet");
      const { MessagesProvider } = await import("@/components/i18n/MessagesProvider");
      const { getMessages } = await import("@/lib/i18n");
      const nothing = () => {};
      for (const kind of KINDS) {
        const campaign = publicCampaign({ id: "c1", title: "For Maria", subject_name: "Maria", intention: kind, for_whom: kind === "departed" ? "departed" : "living", status: "active", days: 7 });
        const sheet = createElement(CampaignChangeSheet, { open: true, campaign, onClose: nothing, onDone: nothing, onLate: nothing });
        const html = renderToStaticMarkup(createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0], sheet));
        expect(html.match(/aria-checked="true"/g) ?? [], `${kind}, ${testBuild ? "a test build" : "every other"}`).toHaveLength(1);
      }
    }
  });
});
