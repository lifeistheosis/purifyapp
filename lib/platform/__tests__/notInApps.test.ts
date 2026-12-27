// The computer's half of a page is the website's alone (2.1's reoptimization): the apps never show it, at any width, and
// drew it hidden each time the page opened, 276 of the 518 elements of Prayers. The record: docs/plans/v2.1/smooth.md.
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");

describe("what the apps never show", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("is the website's, and is nothing in either app's export", async () => {
    for (const [target, shown] of [[undefined, "the computer's"], ["android", null], ["ios", null]] as const) {
      vi.resetModules();
      if (target) vi.stubEnv("BUILD_TARGET", target);
      else vi.stubEnv("BUILD_TARGET", "");
      const { NotInApps } = await import("@/components/platform/NotInApps");
      expect(NotInApps({ children: "the computer's" }), String(target)).toBe(shown);
    }
  });

  it("holds the computer's half of every page that has one", () => {
    for (const [page, half] of [
      ["app/(app)/prayers/page.tsx", "<PrayersDesktop"],
      ["app/(app)/discover/page.tsx", "<DoorTiles wide"],
      ["app/(app)/bible/page.tsx", "<StartHereStrip />"],
      ["app/(app)/account/(you)/page.tsx", "<UnsignedAccount />"],
      ["app/(app)/account/(signed)/data/page.tsx", "<ProfileSettings />"],
    ]) {
      const src = read(page);
      const inside = src.slice(src.indexOf("<NotInApps>"), src.indexOf("</NotInApps>"));
      expect(inside, page).toContain(half);
      // No child of the page of its own size is left hidden from the apps by the stylesheet alone.
      const rest = src.replace(inside, "");
      expect(rest, page).not.toMatch(/<(div|section) className=[^>]*native-md-hidden/);
    }
  });

  it("nor is the account's left column, nor the computer's half of Profile: client components, so they ask the phone and not the build", () => {
    expect(read("components/account/useColumn.ts")).toContain("!isNativeClient() && window.matchMedia(WIDE).matches");
    for (const [file, half] of [
      ["components/account/AccountFrame.tsx", "<AccountTabs />"],
      ["components/profile/ProfileTabClient.tsx", "<YourLife />"],
    ]) {
      const src = read(file);
      expect(src, file).toContain("const wide = useColumn();");
      const inside = src.slice(src.lastIndexOf("{wide ? ("), src.lastIndexOf(") : null}"));
      expect(inside, file).toContain(half);
      expect(src.replace(inside, ""), file).not.toContain("native-md-hidden");
    }
  });

  it("nor is a chapter's: its list of chapters, its toolbar, and two marks on every verse", () => {
    const screen = read("components/bible/ChapterScreen.tsx");
    const web = [...screen.matchAll(/<WebOnly>([\s\S]*?)<\/WebOnly>/g)].map((m) => m[1]);
    expect(web.some((w) => w.includes("<BookChapterSidebar"))).toBe(true);
    expect(web.some((w) => w.includes('<div className="hidden md:block native-md-hidden" data-reader-chrome>'))).toBe(true);
    const verse = read("components/bible/VerseRow.tsx");
    expect(verse).toContain("const inApp = useIsNative();");
    expect(verse.match(/\{inApp \? null : \(\s*<a\s+href=\{`#rail-v\$\{verse\.n\}`\}/g)).toHaveLength(2);
  });
});
