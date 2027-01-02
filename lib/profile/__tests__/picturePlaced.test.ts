import { readFileSync } from "node:fs";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => k, locale: "en" }) }));
vi.mock("@/components/ui/Sheet", () => ({ Sheet: ({ open, title, children }: { open: boolean; title: string; children: unknown }) => (open ? createElement("section", { "aria-label": title }, children as never) : null) }));

const { ImageCropSheet } = await import("@/components/profile/ImageCropSheet");

const read = (p: string) => readFileSync(new URL(`../../../${p}`, import.meta.url), "utf8");
const editor = read("components/community/profile/ProfileEditor.tsx");
const styles = read("components/community/profile/editor.css");

const file = new File(["x"], "me.jpg", { type: "image/jpeg" });
const sheet = (shape: "avatar" | "banner", place?: (frame: unknown) => unknown) =>
  renderToStaticMarkup(createElement(ImageCropSheet, { open: true, file, shape, place: place as never, onCancel: () => {}, onConfirm: () => {} }));

// "show the user what it's changing in realtime" (N41): a picture is chosen on the card too.
describe("a picture being placed", () => {
  it("moves a banner on the card it is for: the frame first, and over it the hem and the face, which take no touch", () => {
    const html = sheet("banner", (frame) => createElement("div", { className: "pe-placing" }, frame as never, createElement("div", { "aria-hidden": true }, "the card")));
    expect(html).toMatch(/class="pe-placing"><div data-sheet-nodrag="true" data-crop-frame="banner"[^>]*class="[^"]*absolute inset-x-0 top-0/);
    expect(html.indexOf("data-crop-frame")).toBeLessThan(html.indexOf("the card"));
    expect(html).toMatch(/data-crop-frame="banner"[^>]*aspect-ratio:3/);
    expect(editor).toMatch(/place=\{crop\?\.shape === "banner" \? \(frame\) => <OnTheCard profile=\{preview\}>\{frame\}<\/OnTheCard> : undefined\}/);
    expect(styles).toMatch(/\.pe-placing > \[aria-hidden\] \{\s*position: relative;\s*pointer-events: none;/);
    // The cloth's room is the frame's own three to one, on the smallest phone and in the widest window.
    expect(styles).toMatch(/\.pe-placing \.pf-cloth \{\s*min-height: 0;\s*max-height: none;\s*visibility: hidden;/);
  });

  it("marks a photo's round, and dims what it leaves out", () => {
    const html = sheet("avatar");
    expect(html).toContain('data-crop-frame="avatar"');
    expect(html).toMatch(/rounded-full" style="box-shadow:0 0 0 999px/);
    expect(sheet("banner")).not.toContain("rounded-full\" style");
  });

  it("has one full button, and the sheet's own to close it", () => {
    for (const shape of ["avatar", "banner"] as const) {
      const html = sheet(shape);
      expect(html.match(/ui-full/g)).toHaveLength(1);
      expect(html).not.toContain("common.cancel");
      expect(html).toContain(shape === "avatar" ? "profile.cropUsePhoto" : "profile.cropUseBanner");
    }
  });
});

describe("a picture just placed", () => {
  const sent = (name: string) => editor.slice(editor.indexOf(`async function ${name}(`), editor.indexOf("\n  }\n", editor.indexOf(`async function ${name}(`)));

  it("stands on the card at once, from the device, while the website takes it in", () => {
    for (const [name, shape, up] of [["changePhoto", "avatar", "uploadAvatar"], ["changeBanner", "banner", "uploadBanner"]] as const) {
      const code = sent(name);
      expect(code).toContain(`setComing({ shape: "${shape}", url: here });`);
      expect(code.indexOf("setComing({")).toBeLessThan(code.indexOf(`await ${up}(file)`));
      // The website's own is loaded before it takes the place, and the one from the device is let go whatever became of it.
      expect(code.indexOf("await inHand(")).toBeLessThan(code.indexOf("setComing(null);"));
      expect(code).toContain("URL.revokeObjectURL(here);");
    }
    expect(editor).toContain("avatar: comingFace ?? profile.avatar,");
    expect(editor).toContain("{ ...cosmeticsOf(draft), bannerUrl: comingBanner }");
  });

  it("is never remembered by the device's own address, which is gone with the page", () => {
    for (const name of ["changePhoto", "changeBanner"]) expect(sent(name)).not.toMatch(/(rememberMyCard|announcePicture)\([^)]*here/);
  });
});
