// The patron saint's icon on the iPhone's widgets, cut to its frame as Android cuts it (a reader,
// 2026-11-29: "the photo of my patron saint, it's super stretched"). The icons are portraits (3:4); the
// small widget's frame is a band 134 by 84 points. Handed over at its own shape, the icon was filled into
// the band by SwiftUI from a picture decoded smaller than the band and blown up: a blurred strip across
// the saint's chest. Now it is cut in the widget's own code to the frame's shape, the face in it, and
// drawn at exactly the frame's size.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the patron's icon on an iPhone's widget", () => {
  const look = read("ios/App/PurifyWidgets/WidgetLook.swift");
  const views = read("ios/App/PurifyWidgets/HomeViews.swift");
  const icon = look.slice(look.indexOf("enum SaintIcon {"), look.indexOf("cache.setObject(picture, forKey: key)", look.indexOf("enum SaintIcon {")));

  it("is cut to its frame's shape, decoded at the size the cut needs, under the widget's pixels", () => {
    expect(icon).toContain("let fit: CGFloat = 0.9");
    expect(icon).toContain("let need = max(CGFloat(width) / sourceWidth, CGFloat(height) / sourceHeight)");
    expect(icon).toContain("kCGImageSourceThumbnailMaxPixelSize: max(1, Int(longest.rounded(.up))),");
    expect(icon).toContain("let cover = max(CGFloat(width) / fullWidth, CGFloat(height) / fullHeight)");
    expect(icon).toContain("UIImage(cgImage: cut, scale: scale * fit, orientation: .up)");
  });

  it("holds the face in the frame where Android holds it", () => {
    expect(icon).toContain("static let faceAt: CGFloat = 0.18");
    expect(icon).toContain("let below = (drawHeight - CGFloat(height)) * (1 - faceAt)");
    expect(read("android/app/src/main/java/net/purifyapp/purify/widget/WidgetPieces.java")).toContain("int y = Math.round((h - cutH) * 0.18f);");
  });

  it("is drawn at exactly its frame's size in both of the saint's widgets", () => {
    expect(views.match(/\.frame\(width: box\.width, height: box\.height\)/g)).toHaveLength(2);
    expect(views).toContain("var box: CGSize { CGSize(width: max(0, entry.size.width - 24), height: 84) }");
    expect(views).toContain("var box: CGSize { CGSize(width: 96, height: max(0, entry.size.height - 24)) }");
    const saint = views.slice(views.indexOf("struct SaintSmall"), views.indexOf("var chip: String"));
    expect(saint).not.toContain(".scaledToFill()");
  });
});
