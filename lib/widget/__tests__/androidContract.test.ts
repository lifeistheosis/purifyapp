import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

import { WIDGET_KEYS } from "../bridge";
import { buildDayTable } from "../dayTable";
import { rememberEntry, rememberFaces } from "../remember";
import { lookEntry, patronEntry, patronFacts, prayedEntry, streakEntry } from "../state";
import { widgetTarget, widgetUrl } from "../open";
import roles from "@/lib/looks/roles.json";
import { PATRON_HOME } from "@/lib/profile/patronEvent";
import { FLAMES } from "@/lib/streak/flames";

/**
 * The contract between the emitter, the app and the Android widgets
 * (docs/WIDGETS.md).
 *
 * ── Why this reads Java source ──────────────────────────────────────────
 *
 * The widgets are plain Java, and nothing in `npm run test:unit` compiles
 * them. The Gradle build does (tools/android/build-test-app.mjs), but a
 * compiler cannot tell that a widget asks for a JSON key the emitter stopped
 * writing: org.json answers a missing key with nothing, and the widget draws an
 * empty card on somebody's home screen. Nothing crashes, no log is read, and a
 * widget is a surface nobody inspects once it works.
 *
 * So these hold the two sides to one shape, which is the part most likely to
 * drift: every key the Java reads exists in the table or in what the app hands
 * over, every family is both declared and redrawn, and no widget layout uses
 * a view the launcher refuses to draw.
 */

const ROOT = process.cwd();
const MAIN = path.join(ROOT, "android/app/src/main");
const JAVA_DIR = path.join(MAIN, "java/net/purifyapp/purify");
const MANIFEST = path.join(MAIN, "AndroidManifest.xml");
const LAYOUTS = path.join(MAIN, "res/layout");

/** Every widget Java file: the widget package and the Today family's provider. */
function widgetJava(): { file: string; src: string }[] {
  const dir = path.join(JAVA_DIR, "widget");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".java")).map((f) => path.join(dir, f));
  files.push(path.join(JAVA_DIR, "DayWidgetProvider.java"));
  return files.map((file) => ({ file, src: fs.readFileSync(file, "utf8") }));
}
const allJava = () => widgetJava().map((j) => j.src).join("\n");
const read = (file: string) => fs.readFileSync(file, "utf8");
/** A Java file's code without its comments, so that prose is not taken for it. */
const code = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const widget = (name: string) => read(path.join(JAVA_DIR, `widget/${name}.java`));

describe("android widgets: the contract", () => {
  it("reads the asset the emitter actually writes", () => {
    // scripts/emit-widget-data.mjs writes public/widget-day-table.json, and
    // cap sync copies public/ into assets/public/. If either side is renamed
    // alone, every widget shows its fallback line forever.
    expect(read(path.join(JAVA_DIR, "widget/WidgetData.java"))).toContain('"public/widget-day-table.json"');
    expect(read(path.join(ROOT, "scripts/emit-widget-data.mjs"))).toContain('"widget-day-table.json"');
  });

  it("asks the table only for keys a version 3 table carries", () => {
    const table = buildDayTable(new Date(Date.UTC(2026, 9, 13, 12)), 400, {
      "2026-10-13": {
        text: "x",
        ref: "John 1:1",
        href: "/bible/john/1#v1",
        // TEMPORARY (lib/today/machineVerse.ts): the verse in a language with no Bible of its own.
        machine: { tr: { text: "y", ref: "YUHANNA 1:1", note: "Makine çevirisi" } },
      },
    });
    const entries = Object.values(table.days);
    // Every key any object in the table has, at any depth.
    const known = new Set<string>(["days", "new", "old", "verse", "version", "from"]);
    const walk = (v: unknown) => {
      if (!v || typeof v !== "object") return;
      for (const [k, child] of Object.entries(v)) {
        known.add(k);
        walk(child);
      }
    };
    entries.forEach(walk);
    // And what the app hands over (docs/WIDGETS.md, section 2): the patron's
    // fields as lib/widget/state.ts writes them, and the rest as listed.
    const patron = patronEntry(patronFacts({ kind: "saint", slug: "arsenius-the-great" }, "2026-10-14", "new"));
    const patronKeys = Object.keys(JSON.parse(patron!));
    expect(patronKeys).toEqual(["slug", "name", "nameDay", "nameDayAfter", "icon"]);
    for (const k of patronKeys) known.add(k);
    for (const k of [...WIDGET_KEYS, "version", "date"]) known.add(k);
    walk(JSON.parse(prayedEntry({ morning: [], midday: [], evening: [] }, "2026-10-14")));
    walk(JSON.parse(lookEntry("default")));
    // The streak with each flame the app can draw, since only the higher ones have a fire within.
    for (const current of [1, 3000]) {
      walk(JSON.parse(streakEntry({ ready: true, current, keptToday: true, strip: [] }, "2026-10-14")!));
    }
    // Remember the verse (1.9): its faces as lib/widget/remember.ts writes them.
    const verse = { key: "john/3/16", book: "john", chapter: 3, verse: 16, label: "John 3:16", addedAt: 1 };
    const t = (k: string) => k;
    const due = rememberFaces({ saved: [verse], store: { entries: {}, texts: { "john/3/16": "For God so loved the world" }, items: {} }, today: "2026-11-09", t });
    const done = rememberFaces({
      saved: [verse],
      store: { entries: { "john/3/16": { box: 1, due: "2026-11-10", at: 1 } }, answeredOn: "2026-11-09", answeredKey: "john/3/16", texts: {}, items: {} },
      today: "2026-11-09",
      t,
    });
    walk(JSON.parse(rememberEntry(due)!));
    walk(JSON.parse(rememberEntry(done)!));
    walk(JSON.parse(rememberEntry({ none: true })!));

    const java = allJava();
    const asked = new Set<string>();
    for (const re of [/WidgetData\.text\([^,]+,\s*"([a-zA-Z]+)"\)/g, /opt(?:JSONObject|JSONArray|Int|Boolean|String|Long)\("([a-zA-Z]+)"/g]) {
      for (const m of java.matchAll(re)) asked.add(m[1]);
    }
    const missing = [...asked].filter((k) => !known.has(k));
    expect(missing, `the widgets read ${missing.join(", ")}, which nothing writes`).toEqual([]);
    // It must actually read something, or this passes vacuously.
    expect(asked.size).toBeGreaterThan(5);
  });

  it("counts to the patron's next name day by itself once the one handed over has gone by (note 85)", () => {
    // Without this, the morning after a name day read "Open Purify to
    // refresh" until the app was opened. The date is the app's; the widget
    // only picks the first of the two that has not gone by.
    const java = read(path.join(JAVA_DIR, "widget/MySaintWidgetProvider.java"));
    expect(java).toContain('WidgetData.text(patron, "nameDayAfter")');
  });

  it("opens the patron picker when My saint asks for a saint, on both phones (build 89, note 17)", () => {
    // "When you click on it, it directs you to the app but there's no setting
    // for it in the app": the tap opened Today. It opens the picker now.
    const java = read(path.join(JAVA_DIR, "widget/MySaintWidgetProvider.java"));
    expect(java).toMatch(/new PlainFace\("patron", WidgetData\.label\(context, "chooseSaint", "Choose your saint in Purify"\)\)/);
    const base = widget("PurifyWidgetProvider");
    expect(base).toMatch(/PlainFace\(String target, String line\) \{\s*super\(target, line\);/);
    expect(base).toContain("WidgetOpen.tap(context, id, face.target)");
    const swift = read(path.join(ROOT, "ios/App/PurifyWidgets/WidgetStore.swift"));
    expect(swift).toContain('guard let slug = slug else { return "patron" }');
    // And the app knows the address the two phones send.
    expect(widgetTarget(widgetUrl("patron"))).toBe(PATRON_HOME);
  });

  it("stores exactly the keys the app may hand over, the same on both phones", () => {
    const plugin = read(path.join(JAVA_DIR, "widget/WidgetBridgePlugin.java"));
    const listed = plugin.match(/Arrays\.asList\(([\s\S]*?)\)\)/)?.[1] ?? "";
    const keys = [...listed.matchAll(/"([a-zA-Z]+)"/g)].map((m) => m[1]).sort();
    expect(keys).toEqual(["calendarStyle", "labels", "look", "patron", "prayed", "remember", "streak", "update"]);
    expect(keys).toEqual([...WIDGET_KEYS].sort());
    // The iPhone's plugin keeps the same eight (ios/App/App/WidgetBridgePlugin.swift).
    const swift = read(path.join(ROOT, "ios/App/App/WidgetBridgePlugin.swift"));
    const swiftListed = swift.match(/static let keys: Set<String> = \[([^\]]*)\]/)?.[1] ?? "";
    expect([...swiftListed.matchAll(/"([a-zA-Z]+)"/g)].map((m) => m[1]).sort()).toEqual(keys);
    expect(plugin).toContain('@CapacitorPlugin(name = "WidgetBridge")');
    expect(read(path.join(JAVA_DIR, "MainActivity.java"))).toContain("registerPlugin(WidgetBridgePlugin.class)");
  });

  it("declares every family it redraws, exported, with its info file", () => {
    const refresh = read(path.join(JAVA_DIR, "widget/WidgetRefresh.java"));
    const families = [...(refresh.match(/FAMILIES = \{([\s\S]*?)\};/)?.[1] ?? "").matchAll(/(\w+)\.class/g)].map((m) => m[1]);
    expect(families).toContain("DayWidgetProvider");
    const manifest = read(MANIFEST);
    for (const family of families) {
      const receiver = manifest.match(new RegExp(`<receiver[^>]*android:name="\\.(?:widget\\.)?${family}"[\\s\\S]*?</receiver>`))?.[0];
      expect(receiver, `${family} is redrawn but not declared`).toBeTruthy();
      // The launcher is another process, so a receiver that is not exported
      // never hears APPWIDGET_UPDATE and the widget silently never draws.
      expect(receiver).toContain('android:exported="true"');
      expect(receiver).toContain("android.appwidget.action.APPWIDGET_UPDATE");
      const info = receiver!.match(/android:resource="@xml\/([a-z_]+)"/)?.[1];
      expect(info && fs.existsSync(path.join(MAIN, `res/xml/${info}.xml`)), `${family}'s info file`).toBe(true);
    }
    // And the reverse: no widget is declared and then forgotten by the redraw.
    const declared = [...manifest.matchAll(/<receiver[^>]*android:name="\.(?:widget\.)?(\w+WidgetProvider)"/g)].map((m) => m[1]);
    expect(declared.sort()).toEqual([...families].sort());
  });

  it("shows every family in the picker as it is drawn", () => {
    // The picker is where a reader decides whether to place a widget at all.
    // The picture is the widget itself, drawn by its own code; a layout to
    // preview would show an empty card, since every face is drawn when placed.
    const infos = [...read(MANIFEST).matchAll(/android:resource="@xml\/(\w+_widget_info)"/g)].map((m) => m[1]);
    expect(infos.length).toBe(8);
    for (const info of infos) {
      const xml = read(path.join(MAIN, `res/xml/${info}.xml`));
      const image = xml.match(/android:previewImage="@drawable\/(\w+)"/)?.[1];
      expect(image, `${info} has no previewImage`).toBeTruthy();
      expect(fs.existsSync(path.join(MAIN, `res/drawable-nodpi/${image}.webp`)), `${image}.webp`).toBe(true);
      expect(xml, info).not.toContain("previewLayout");
      expect(xml, info).toContain('android:initialLayout="@layout/widget_face"');
    }
  });

  it("names only pictures the app carries, in its faces and in the table", () => {
    // A picture missing from the bundle is a face without one, and nothing
    // would say so. The faces name the app's own drawings; the table the
    // icons of its days, its feasts and its seasons.
    const java = code(allJava());
    const named = new Set([...java.matchAll(/"(public\/[\w/.-]+\.webp)"/g)].map((m) => m[1]));
    for (const name of java.match(/DRAWINGS = \{([^}]*)\}/)![1].matchAll(/"(\w+)"/g)) named.add(`public/art/${name[1]}.v2.webp`);
    for (const name of ["walkthroughs", "parish"]) expect(java).toContain(`"${name}"`);
    expect(named.size).toBeGreaterThan(14);
    const table = buildDayTable(new Date(Date.UTC(2026, 9, 13, 12)), 400);
    const themes = new Set<string>();
    for (const entry of Object.values(table.days)) {
      for (const day of [entry.new, entry.old, entry.west]) {
        if (day?.season) themes.add(day.season.theme);
        for (const o of [day, day?.season, day?.nextFeast]) if (o?.icon) named.add(o.icon);
      }
    }
    // Every season has its icon or a drawing that stands for it (MosaicWidgetProvider).
    expect([...themes].sort()).toEqual(["dormition", "lent", "nativity", "pascha", "theophany"]);
    for (const file of named) expect(fs.existsSync(path.join(ROOT, file)), file).toBe(true);
  });

  it("takes every color from the reader's look, and knows Dark's by heart until the app has said", () => {
    const look = code(widget("WidgetLook"));
    const dark = roles.default as Record<string, string>;
    for (const role of ["page", "card", "fill", "line", "ink", "quiet", "accent", "on", "red", "green"]) {
      expect(look, role).toContain(`color(o, "${role}", 0xFF${dark[role].slice(1).toUpperCase()})`);
    }
    // No other file writes a color: a role from the look, or nothing. The
    // flame is the app's own drawing, and a melt is a shade of nothing.
    for (const { file, src } of widgetJava()) {
      if (file.endsWith("WidgetLook.java")) continue;
      const bare = code(src).replace(/SPARK =[\s\S]*?;\n/, "").replace(/int\[\] shades = \{[^}]*\};/, "");
      expect(bare, file).not.toMatch(/0x[0-9a-fA-F]{8}|"#[0-9a-fA-F]{6}"|Color\.(?:WHITE|BLACK|RED)/);
    }
  });

  it("draws the first flame as the app does, for a phone the app has not handed one to", () => {
    const spark = code(widget("WidgetArt")).match(/SPARK = ((?:"(?:[^"\\]|\\.)*"\s*\+?\s*)+);/)![1];
    const text = [...spark.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`)).join("");
    expect(JSON.parse(text)).toEqual(JSON.parse(JSON.stringify(FLAMES[1])));
  });

  it("sets its words in the app's own letters, whole", () => {
    // A text view in a widget cannot wear the app's font and ends in dots
    // what does not fit, so no widget has one: a face is drawn (WidgetPen).
    for (const font of ["dm_sans_regular", "dm_sans_semibold"]) {
      expect(fs.existsSync(path.join(MAIN, `res/font/${font}.ttf`)), font).toBe(true);
      expect(widget("WidgetPen")).toContain(`R.font.${font}`);
    }
    for (const file of fs.readdirSync(LAYOUTS).filter((f) => f.startsWith("widget_"))) {
      expect(read(path.join(LAYOUTS, file)).replace(/<!--[\s\S]*?-->/g, ""), file).not.toContain("<TextView");
    }
    // What is drawn is heard: each face says itself to a screen reader.
    expect(widget("PurifyWidgetProvider")).toContain("views.setContentDescription(root, face.says);");
  });

  // The builds' checker, on 126: from the 10th of a month on, a small card taller than wide showed "…" for the day's number.
  it("never cuts a number: one that has a room of its own is measured for it", () => {
    const today = code(widget("TodayWidgetProvider"));
    expect(today).toContain("pen.figure(number, tall * 0.72f, pen.look.ink, room - across - 6)");
    // The icon beside it leaves it half the card.
    expect(today).toContain("tall = Math.min((pen.h - 2 * pad) * share, room * 0.5f / WidgetArt.SHAPE);");
    expect(code(widget("WidgetPen"))).toMatch(/Words figure\([^)]*\) \{[^}]*while \(size > 9f && wide\(number, size, STRONG\) > Math\.floor\(width\) - 0\.5f\) size -= 0\.5f;/);
    // On a day without an icon the large card says its number once, in the icon's place, and draws no leaf beside it.
    const large = today.slice(today.indexOf("void large("), today.indexOf("void note("));
    expect(large).toMatch(/if \(icon\.none\(\)\) \{[^}]*pen\.figure\(number, \(tall - when\.height\(\)\) \* 0\.94f, pen\.look\.ink, room\)[^}]*\} else \{[^}]*plate\(pen,/);
    expect(large.match(/plate\(/g)).toHaveLength(1);
    // The streak's ring leaves its count half the card too.
    expect(code(widget("StreakWidgetProvider"))).toContain("Math.min(pen.h - 2 * pad, pen.w * 0.48f)");
    expect(code(widget("StreakWidgetProvider"))).toContain("pen.figure(count, big, pen.look.red, room)");
    // A number set by itself is as wide as it was measured, or one of the two small ones with room for three of them.
    const set = [...code(allJava()).matchAll(/pen\.set\((?:number|count|figure|String\.valueOf\([^;]*?\)), ([^;]*)\);/g)].map((m) => m[1]);
    const unmeasured = set.filter((args) => !args.includes("pen.wide("));
    expect(unmeasured).toEqual(["22, WidgetPen.STRONG, pen.look.ink, room, 1", "size, WidgetPen.STRONG, ink, column, 1"]);
  });

  // The same check: in a narrow tall card the frame of My saint grew with the card and cut St. Nicholas' face in half.
  it("never makes a frame narrower than an icon's face needs, whatever the card's shape", () => {
    const art = code(widget("WidgetArt"));
    expect(art).toContain("static final float SHAPE = 0.8f;");
    expect(art).toContain("RectF frame = framed(room, file.getWidth() / (file.getHeight() * (1f - icon.from)));");
    expect(art).toMatch(/float tall = room\.width\(\) \/ SHAPE;/);
    // Nothing draws an icon but that one way.
    expect(code(allJava()).match(/drawBitmap\(file, cut\(file, inside/g)).toHaveLength(1);
  });

  // Seen beside it: below 340 wide the week's list had no name on December 25, for the Nativity's own has 73 letters.
  it("gives a long name of the week the room that shorter ones leave", () => {
    const today = code(widget("TodayWidgetProvider"));
    expect(today).toContain("WidgetFaces.share(tall, all);");
    expect(today).toMatch(/pen\.fit\(saint, most\[1\], Math\.min\(most\[1\], 9\.5f\), WidgetPen\.STRONG, ink, room, 64, 4\)/);
    expect(code(widget("WidgetFaces"))).toContain("for (int i = 0; i < rows.length; i++) rows[i] = Math.max(rows[i], even);");
  });

  it("turns a line after a hyphen where a word is wider than the card, and breaks no word", () => {
    const pen = code(widget("WidgetPen"));
    expect(pen).toContain("if (!words.broken || parts.length() == text.length()) return words;");
    expect(pen).toMatch(/text\.toString\(\)\.replace\("-", "-" \+ TURN\)/);
  });

  // Found beside it: where a countdown to a feast is a tall column, its number stood on the icon itself.
  it("stands an icon over the words where the card is a column, and never under them", () => {
    for (const name of ["CountdownWidgetProvider", "MySaintWidgetProvider", "MosaicWidgetProvider"]) {
      expect(code(widget(name)), name).toContain("WidgetFaces.slim(pen)");
    }
    expect(code(widget("CountdownWidgetProvider"))).toContain("foot - pad - size * 0.72f - 12), true);");
  });

  // The same check: with the phone's larger letters the quiet lines grew and the name and the number got smaller.
  it("lets larger letters make nothing on a card smaller", () => {
    expect(code(widget("PurifyWidgetProvider"))).toMatch(/pen\.roomFor\(face\);\s*face\.words\(pen\);/);
    const pen = code(widget("WidgetPen"));
    expect(pen).toContain("if (size == null || size < words.getValue() - 0.01f) return false;");
    // Every word put down is counted, and none is drawn while a face is only tried.
    expect(pen).toMatch(/void put\([^)]*\) \{\s*if \(only\(words\.layout\.getText\(\), words\.size\)\) return;/);
    expect(pen).toMatch(/void middle\([^)]*\) \{\s*if \(only\(text, size\)\) return;/);
  });

  it("looks up the form of a word that follows its number, and keeps no rule for it", () => {
    expect(code(widget("WidgetPieces"))).toContain('String form = form(context, "daysForms", count);');
    expect(code(widget("MySaintWidgetProvider"))).toContain('WidgetPieces.form(context, "nameDayForms", days)');
  });

  it("keeps the first widget's name, so a placed widget survives the update", () => {
    expect(read(MANIFEST)).toContain('android:name=".DayWidgetProvider"');
    expect(fs.existsSync(path.join(JAVA_DIR, "DayWidgetProvider.java"))).toBe(true);
  });

  it("does no date arithmetic about the Church's calendar", () => {
    // The table carries both reckonings precisely so no Julian offset lives in
    // Java. If one appears here it will drift from lib/calendar/orthodox.ts,
    // which is what oneReckoning.test.ts exists to prevent on the web side.
    const java = code(allJava());
    expect(java).not.toMatch(/(?:plusDays|add|minusDays)\([^)]*\b13\b/);
    expect(java).not.toMatch(/julian|pascha|easter/i);
  });

  it("never lets a missing table crash the launcher", () => {
    // A widget that throws takes the launcher's surface down with it, so the
    // asset read is total and every face is drawn inside a catch.
    const data = read(path.join(JAVA_DIR, "widget/WidgetData.java"));
    expect(data).toMatch(/catch\s*\(\s*Exception/);
    const base = read(path.join(JAVA_DIR, "widget/PurifyWidgetProvider.java"));
    expect(base).toMatch(/catch\s*\(\s*Exception/);
  });

  it("draws only views a launcher will draw", () => {
    // RemoteViews refuses any other class and the widget shows "Problem
    // loading widget". A plain <View> divider is the usual way in.
    const allowed = new Set([
      "FrameLayout", "LinearLayout", "RelativeLayout", "GridLayout", "AnalogClock", "Button",
      "Chronometer", "ImageButton", "ImageView", "ProgressBar", "TextView", "ViewFlipper",
      "ListView", "GridView", "StackView", "AdapterViewFlipper", "include", "merge",
    ]);
    const layouts = fs.readdirSync(LAYOUTS).filter((f) => f.startsWith("widget_"));
    expect(layouts.sort()).toEqual(["widget_face.xml", "widget_turn.xml", "widget_turning.xml"]);
    for (const file of layouts) {
      const xml = read(path.join(LAYOUTS, file)).replace(/<!--[\s\S]*?-->/g, "");
      for (const m of xml.matchAll(/<([A-Za-z][\w.]*)[\s/>]/g)) {
        if (m[1] === "?xml") continue;
        expect(allowed.has(m[1]), `${file} uses <${m[1]}>`).toBe(true);
      }
    }
  });
});
