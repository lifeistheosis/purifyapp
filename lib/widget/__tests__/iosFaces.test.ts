// The iPhone's home screen widgets, drawn anew on Android's faces (note 71, "revamped home screen widgets").
//
// Their files are compiled and looked at on any machine (docs/WIDGETS.md, section 7); only the part that shows
// them needs a Mac. What is held here is what neither of those would notice: a file the project does not build,
// letters or a picture that are not in the app, and the two phones growing apart.

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const at = (p: string) => join(process.cwd(), p);
const read = (p: string) => readFileSync(at(p), "utf8");
const IOS = "ios/App/PurifyWidgets/";
const JAVA = "android/app/src/main/java/net/purifyapp/purify/widget/";

const project = read("ios/App/App.xcodeproj/project.pbxproj");
const plist = read(`${IOS}Info.plist`);
const views = read(`${IOS}HomeViews.swift`);
const faces = read(`${IOS}HomeFaces.swift`);
const pen = read(`${IOS}WidgetPen.swift`);
const java = readdirSync(at(JAVA)).filter((f) => f.endsWith(".java")).map((f) => read(JAVA + f)).join("\n");

/** The files of one build phase of the extension, by its id. */
function phase(id: string): string {
  const from = project.search(new RegExp(`\\t\\t${id} /\\* \\w+ \\*/ = `));
  return project.slice(from, project.indexOf("};", from));
}

describe("the extension", () => {
  it("builds every Swift file of its folder", () => {
    const sources = phase("6910D770D2781CE376E5D7E3");
    const files = readdirSync(at(IOS)).filter((f) => f.endsWith(".swift"));
    expect(files.length).toBeGreaterThan(8);
    for (const f of files) expect(sources, f).toContain(`/* ${f} in Sources */`);
  });

  it("carries the app's own letters, the same files as Android's, and tells the phone of them", () => {
    const resources = phase("4BD3D6A85AC1BD1D7CAD5E0D");
    for (const [ios, android, name] of [["DMSans-Regular.ttf", "dm_sans_regular.ttf", "DMSans-Regular"], ["DMSans-SemiBold.ttf", "dm_sans_semibold.ttf", "DMSans-SemiBold"]]) {
      expect(readFileSync(at(IOS + ios)).equals(readFileSync(at(`android/app/src/main/res/font/${android}`))), ios).toBe(true);
      expect(resources).toContain(`/* ${ios} in Resources */`);
      expect(plist.slice(plist.indexOf("<key>UIAppFonts</key>"))).toContain(`<string>${ios}</string>`);
      expect(views).toContain(`"${name}"`);
    }
  });

  it("offers every family small, medium and large, before iOS 17 and after", () => {
    const sizes = [...read(`${IOS}PurifyWidgets.swift`).matchAll(/\.supportedFamilies\(\[([^\]]*)\]\)/g)].map((m) => m[1]);
    expect(sizes).toHaveLength(16);
    for (const s of sizes) expect(s).toMatch(/^\.systemSmall, \.systemMedium, \.systemLarge/);
  });
});

describe("the two phones' faces", () => {
  it("ask for the same words", () => {
    const android = new Set([...java.matchAll(/\blabel\((?:context|c), "([\w.]+)"/g)].map((m) => m[1]));
    const iphone = new Set([...(faces + views + read(`${IOS}WidgetMoment.swift`)).matchAll(/\btext\("([\w.]+)"/g)].map((m) => m[1]));
    expect(android.size).toBeGreaterThan(20);
    for (const key of android) expect([...iphone], key).toContain(key);
  });

  it("draw the same pictures, and each is in the app", () => {
    const named = (src: string) => [...new Set([...src.matchAll(/"(public\/[\w/-]+(?:\.v\d+)?\.webp)"/g)].map((m) => m[1]))].sort();
    expect(named(faces)).toEqual(named(java));
    for (const p of named(faces)) expect(existsSync(at(p)), p).toBe(true);
    const turns = (src: string) => [...src.matchAll(/"([a-z]+)"/g)].map((m) => m[1]).filter((n) => existsSync(at(`public/art/${n}.v2.webp`)));
    const season = read(`${JAVA}MosaicWidgetProvider.java`);
    expect(new Set(turns(faces.slice(faces.indexOf("enum CornerFace"))))).toEqual(new Set(turns(season)));
  });

  it("wear the look and nothing of their own: no color is written in a face", () => {
    expect(faces).not.toMatch(/0x[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{6}|Color\(/);
    expect(views).not.toMatch(/Color\.(?!white\b)[a-z]+|design: \.serif/);
  });
});

describe("what the phone shows of a face", () => {
  it("is each line at its own size, whole: nothing shrinks it, wraps it or ends it in dots", () => {
    expect(views).toContain(".fixedSize()");
    expect(views).not.toMatch(/minimumScaleFactor|truncationMode|\.lineLimit\([2-9]/);
  });

  // A reader, 2026-11-29: "the photo of my patron saint, it's super stretched".
  it("is an icon cut to its frame with the face in it, never stretched and never toned", () => {
    expect(views).toContain("let cover = max(CGFloat(width) / CGFloat(full.width), CGFloat(height) / (CGFloat(full.height) - top))");
    expect(views).toContain("focus: CGPoint(x: 0.5, y: icon.face), headroom: icon.headroom, scale: scale * fit)");
    expect(views).toContain("self.widgetAccentedRenderingMode(.fullColor)");
    expect(pen).toMatch(/var inside: CGRect \{\s*frame\.insetBy/);
  });

  // WidgetKit draws nothing at all of a widget whose picture holds more pixels than the widget does.
  it("is no picture as large as the widget's own pixels", () => {
    const fit = [...views.matchAll(/static let \w*[fF]it: CGFloat = ([\d.]+)/g)].map((m) => Number(m[1]));
    expect(fit).toHaveLength(2);
    for (const f of fit) expect(f).toBeLessThanOrEqual(0.9);
    expect(views.match(/scale: scale \* (fit|drawingFit)\)/g)).toHaveLength(2);
  });

  // Photographed on a Mac, 2027-01-02: where the phone tints its widgets, the three marks of "Remember the verse" stood all
  // full in the small one, so it said three of three at the first.
  it("tells how far a bar has come where the phone tints it, as it does in the look's own colors", () => {
    expect(views).toMatch(/if dot \{ return line\(tone\) \}/);
    expect(views).toMatch(/case \.line, \.fill, \.card: return Color\.white\.opacity\(0\.24\)\s*default: return words\(tone\)/);
    // A bar is a mark by itself however long it is: both bars of the faces are five points high at the most.
    expect(views).toContain("min(box.width, box.height) <= 5)");
    expect(faces).toMatch(/headSize \* 0\.5, each, 4\), 2, i < step \? \.accent : \.line\)/);
  });

  it("keeps its ink readable where the phone takes the ground away", () => {
    expect(views).toContain("look: onGround ? look : Palette(nil)");
  });
});
