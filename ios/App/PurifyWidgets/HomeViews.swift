import CoreText
import ImageIO
import SwiftUI
import UIKit
import WidgetKit

// The home screen faces on the phone: what HomeFaces.swift lays out, shown
// mark by mark at the place the pen gave it. Nothing here decides where a
// thing stands or how large it is. What is here is what only the phone knows:
// its letters, its pictures, its tint, and the ground the system draws.

/// Every Purify widget: the family and look it was placed with, at the size
/// the phone draws it.
struct PurifyWidgetView: View {
    let entry: PurifyEntry
    @Environment(\.widgetFamily) var size

    var body: some View {
        let face = HomeFaces.face(entry.family, look: entry.look, at: entry.moment)
        switch size {
        case .accessoryCircular, .accessoryRectangular, .accessoryInline:
            LockFace(entry: entry, size: size)
                .lockGround(size)
                .widgetURL(WidgetTap.url(face.target))
        default:
            HomeFace(entry: entry, face: face)
                .widgetURL(WidgetTap.url(face.target))
        }
    }
}

// MARK: - A face

struct HomeFace: View {
    let entry: PurifyEntry
    let face: Face

    var body: some View {
        // From iOS 17 the system may take the ground away (StandBy, an iPad's
        // lock screen) and set the face on black. A light look's ink would be
        // lost there, so the face wears Dark as long as it stands so.
        if #available(iOS 17.0, *) {
            FaceOnGround(entry: entry, face: face)
        } else {
            let look = Palette(entry.moment.look)
            FaceMarks(entry: entry, face: face, look: look)
                .background { Color(rgb: look[.ground]) }
        }
    }
}

@available(iOS 17.0, *)
struct FaceOnGround: View {
    let entry: PurifyEntry
    let face: Face
    @Environment(\.showsWidgetContainerBackground) var onGround

    var body: some View {
        let look = Palette(entry.moment.look)
        FaceMarks(entry: entry, face: face, look: onGround ? look : Palette(nil))
            .containerBackground(for: .widget) { Color(rgb: look[.ground]) }
    }
}

/// The face's marks, each at its own place from the top left corner. The pen
/// has already turned a face that runs from the right, so the phone must not
/// turn it again.
struct FaceMarks: View {
    let entry: PurifyEntry
    let face: Face
    let look: Palette
    @Environment(\.displayScale) var scale
    @Environment(\.dynamicTypeSize) var typeSize
    @Environment(\.widgetRenderingMode) var mode

    var body: some View {
        GeometryReader { room in
            let pen = Pen(
                phone: .this,
                look: look,
                size: room.size,
                language: entry.moment.words.text("language", "en"),
                letters: typeSize.letters
            )
            let marks = face.drawn(pen)
            let paint = Paint(look: look, plain: mode == .fullColor)
            ZStack(alignment: .topLeading) {
                ForEach(marks.indices, id: \.self) { at in
                    MarkView(mark: marks[at], paint: paint, fromRight: pen.rtl, scale: scale)
                        .frame(width: room.size.width, height: room.size.height, alignment: .topLeading)
                }
            }
            .frame(width: room.size.width, height: room.size.height, alignment: .topLeading)
            // One face gives way to the next by a fade, whole: its words
            // never slide into the next one's places.
            .id(entry.date)
            .transition(.opacity)
        }
        .environment(\.layoutDirection, .leftToRight)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(verbatim: face.says.filter { !$0.isEmpty }.joined(separator: ", ")))
    }
}

// MARK: - Color

extension Color {
    init(rgb: UInt32) {
        self.init(red: Double(rgb >> 16 & 0xFF) / 255, green: Double(rgb >> 8 & 0xFF) / 255, blue: Double(rgb & 0xFF) / 255)
    }
}

/// The look's colors. Where the phone tints its widgets (iOS 18 and newer) it
/// keeps nothing of a color but how much of it there is, so there each part
/// is white, as strong as its job asks.
struct Paint {
    let look: Palette
    /// Whether the phone shows the look as it is.
    let plain: Bool

    func words(_ tone: Tone) -> Color {
        if plain { return Color(rgb: look[tone]) }
        return Color.white.opacity(tone == .quiet ? 0.7 : 1)
    }

    /// A plate lies under words, so it is faint where all is white; a dot or a bar says something by itself, and the part of
    /// it that is not filled yet stands back, as a line does.
    func plate(_ tone: Tone, dot: Bool) -> Color {
        if plain { return Color(rgb: look[tone]) }
        if dot { return line(tone) }
        switch tone {
        case .ink, .accent, .red, .green: return Color.white.opacity(0.3)
        case .line: return Color.white.opacity(0.2)
        default: return Color.white.opacity(0.14)
        }
    }

    func line(_ tone: Tone) -> Color {
        if plain { return Color(rgb: look[tone]) }
        switch tone {
        case .line, .fill, .card: return Color.white.opacity(0.24)
        default: return words(tone)
        }
    }

    func fire(_ color: UInt32) -> Color {
        plain ? Color(rgb: color) : Color.white.opacity(0.3 + 0.7 * Paint.light(color))
    }

    static func light(_ color: UInt32) -> Double {
        (0.299 * Double(color >> 16 & 0xFF) + 0.587 * Double(color >> 8 & 0xFF) + 0.114 * Double(color & 0xFF)) / 255
    }
}

// MARK: - One mark

struct MarkView: View {
    let mark: Mark
    let paint: Paint
    /// Whether the face begins at its right edge.
    let fromRight: Bool
    let scale: CGFloat

    var body: some View {
        switch mark {
        case .letters(let line):
            LineOfWords(line: line, color: paint.words(line.tone))
        case .block(let box, let corner, let tone):
            RoundedRectangle(cornerRadius: min(corner, box.width / 2, box.height / 2), style: .continuous)
                .fill(paint.plate(tone, dot: max(box.width, box.height) <= 12 || min(box.width, box.height) <= 5))
                .standing(in: box)
        case .edge(let box, let corner, let width, let tone):
            RoundedRectangle(cornerRadius: corner, style: .continuous)
                .stroke(paint.line(tone), lineWidth: width)
                .standing(in: box)
        case .stroke(let steps, let width, let tone):
            Path(steps: steps)
                .stroke(paint.line(tone), style: StrokeStyle(lineWidth: width, lineCap: .round, lineJoin: .round))
        case .shape(let steps, let tone):
            Path(steps: steps)
                .fill(paint.words(tone))
        case .fire(let steps, let stops, let box):
            Path(steps: steps)
                .fill(LinearGradient(
                    stops: stops.map { Gradient.Stop(color: paint.fire($0.color), location: $0.at) },
                    startPoint: UnitPoint(x: 0.5, y: 0),
                    endPoint: UnitPoint(x: 0.5, y: 1)
                ).inBox(box))
        case .drawing(let drawing):
            if let picture = AppPicture.printed(drawing, look: paint.plain ? paint.look : nil, fromRight: fromRight, scale: scale) {
                Image(decorative: picture, scale: 1)
                    .resizable()
                    .standing(in: drawing.box)
            }
        case .icon(let icon):
            if let picture = AppPicture.icon(icon, scale: scale) {
                Image(decorative: picture, scale: 1)
                    .resizable()
                    .asItIs()
                    .clipShape(RoundedRectangle(cornerRadius: icon.insideCorner, style: .continuous))
                    .standing(in: icon.inside)
            }
        }
    }
}

extension View {
    func standing(in box: CGRect) -> some View {
        frame(width: max(0, box.width), height: max(0, box.height))
            .offset(x: box.minX, y: box.minY)
    }
}

extension Image {
    /// An icon is never toned: where the phone tints its widgets it is told to leave this one alone.
    @ViewBuilder
    func asItIs() -> some View {
        if #available(iOS 18.0, *) {
            self.widgetAccentedRenderingMode(.fullColor)
        } else {
            self
        }
    }
}

extension LinearGradient {
    /// The gradient over `box` whatever the shape it fills: a path's own
    /// frame is the whole face, so its foot would be the face's foot.
    func inBox(_ box: CGRect) -> AnyShapeStyle {
        AnyShapeStyle(self.in(box))
    }
}

extension Path {
    init(steps: [Step]) {
        self.init()
        for step in steps {
            switch step {
            case .move(let to): move(to: to)
            case .line(let to): addLine(to: to)
            case .curve(let one, let two, let to): addCurve(to: to, control1: one, control2: two)
            case .close: closeSubpath()
            }
        }
    }
}

// MARK: - Words

/// A line at exactly its size, its baseline at its `y`.
struct LineOfWords: View {
    let line: Letters
    let color: Color

    var body: some View {
        Text(verbatim: text)
            .font(font)
            .tracking(line.spacing)
            .foregroundColor(color)
            .lineLimit(1)
            .fixedSize()
            .alignmentGuide(.leading) { size in
                switch line.hold {
                case .left: return -line.x
                case .middle: return size.width / 2 - line.x
                case .right: return size.width - line.x
                }
            }
            .alignmentGuide(.top) { size in size[.firstTextBaseline] - line.y }
    }

    private var font: Font {
        if line.own { return Font.custom(PhoneLetters.name(line.strong), fixedSize: line.size) }
        return Font.system(size: line.size, weight: line.strong ? .semibold : .regular)
    }

    /// The face itself does not turn, so a line that runs from the right says so itself.
    private var text: String {
        line.fromRight ? "\u{2067}" + line.text + "\u{2069}" : line.text
    }
}

enum PhoneLetters {
    /// The app's own letters, carried in the extension (Info.plist, UIAppFonts).
    static func name(_ strong: Bool) -> String {
        strong ? "DMSans-SemiBold" : "DMSans-Regular"
    }

    static func font(_ size: CGFloat, strong: Bool) -> UIFont? {
        UIFont(name: name(strong), size: size)
    }

    /// Whether the app's own font has every letter of a line. One that has
    /// not is set whole in the phone's, never half and half.
    static func has(_ text: String, _ font: UIFont) -> Bool {
        let letters = Array(text.utf16)
        var glyphs = [CGGlyph](repeating: 0, count: letters.count)
        return CTFontGetGlyphsForCharacters(font as CTFont, letters, &glyphs, letters.count)
    }

    static func measured(_ text: String, _ size: CGFloat, _ strong: Bool) -> Measured {
        let ours = font(size, strong: strong)
        let own = ours.map { has(text, $0) } ?? false
        let font = own ? ours! : UIFont.systemFont(ofSize: size, weight: strong ? .semibold : .regular)
        let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: [.font: font]))
        var rise: CGFloat = 0
        var fall: CGFloat = 0
        let width = CGFloat(CTLineGetTypographicBounds(line, &rise, &fall, nil))
        return Measured(width: width, rise: max(rise, font.ascender), fall: max(fall, -font.descender), own: own)
    }
}

extension Phone {
    /// This phone. A face asks for the same word many times as it looks for its size, so an answer is kept.
    static var this: Phone {
        var known: [String: Measured] = [:]
        var shapes: [String: CGFloat] = [:]
        return Phone(
            measure: { text, size, strong in
                let key = "\(size) \(strong) \(text)"
                if let found = known[key] { return found }
                let found = PhoneLetters.measured(text, size, strong)
                known[key] = found
                return found
            },
            has: { AppPicture.address($0).map { FileManager.default.fileExists(atPath: $0.path) } ?? false },
            shape: { path in
                if let found = shapes[path] { return found }
                guard let size = AppPicture.size(path) else { return nil }
                shapes[path] = size.width / size.height
                return size.width / size.height
            }
        )
    }
}

extension DynamicTypeSize {
    /// The phone's letter size, as far as a widget of a fixed size can follow it (Pen.letters).
    var letters: CGFloat {
        switch self {
        case .xSmall: return 0.9
        case .small: return 0.94
        case .medium: return 0.97
        case .large: return 1
        case .xLarge: return 1.08
        case .xxLarge: return 1.16
        case .xxxLarge: return 1.24
        default: return 1.3
        }
    }
}

// MARK: - Pictures

/// The app's own pictures and icons, read from the app the extension lies in.
///
/// WidgetKit refuses a widget whose picture holds more pixels than the widget
/// does, and the whole widget goes blank. So each is read at about the size it
/// is drawn at, cut to its box here, and made a little under the box's own
/// pixels (`fit`), never handed over as the file has it.
enum AppPicture {
    static let fit: CGFloat = 0.9
    /// A drawing is soft by nature, and the card that turns carries one in each of its turns.
    static let drawingFit: CGFloat = 0.75
    private static let cache = NSCache<NSString, CGImage>()

    /// "public/art/bible.v2.webp" in App.app, which PurifyWidgets.appex lies in under PlugIns.
    static func address(_ path: String) -> URL? {
        guard path.hasPrefix("public/"), !path.contains("..") else { return nil }
        return Bundle.main.bundleURL.deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent(path)
    }

    /// How wide and how high a picture is, by its file's own head, and nil where the app has none.
    static func size(_ path: String) -> CGSize? {
        guard let url = address(path),
              let source = CGImageSourceCreateWithURL(url as CFURL, nil),
              let about = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any],
              let wide = (about[kCGImagePropertyPixelWidth] as? NSNumber)?.doubleValue,
              let high = (about[kCGImagePropertyPixelHeight] as? NSNumber)?.doubleValue,
              wide > 0, high > 0
        else { return nil }
        return CGSize(width: wide, height: high)
    }

    /// An icon, as it is: cut to its frame with the face in it, and never stretched.
    static func icon(_ icon: FramedIcon, scale: CGFloat) -> CGImage? {
        let box = icon.inside
        let key = "\(icon.path) \(box.width)x\(box.height) \(icon.face) \(icon.headroom) \(scale)" as NSString
        if let found = cache.object(forKey: key) { return found }
        guard let canvas = cut(icon.path, to: box.size, focus: CGPoint(x: 0.5, y: icon.face), headroom: icon.headroom, scale: scale * fit),
              let picture = canvas.makeImage()
        else { return nil }
        cache.setObject(picture, forKey: key)
        return picture
    }

    /// A drawing in the look's two colors, falling away where the words
    /// stand, as Android prints it (WidgetArt.java, print). With no look it
    /// is white alone, as strong as the drawing is light there.
    static func printed(_ drawing: Drawing, look: Palette?, fromRight: Bool, scale: CGFloat) -> CGImage? {
        let box = drawing.box
        let colors = look.map { "\($0.light) \($0[.ink]) \($0[.ground])" } ?? "white"
        let key = "\(drawing.path) \(box.width)x\(box.height) \(drawing.focus) \(drawing.melt) \(drawing.from) \(drawing.to) \(fromRight) \(colors) \(scale)" as NSString
        if let found = cache.object(forKey: key) { return found }
        guard let canvas = cut(drawing.path, to: box.size, focus: drawing.focus, headroom: 0, scale: scale * drawingFit), let data = canvas.data else { return nil }

        let width = canvas.width
        let height = canvas.height
        let light = look?.light ?? false
        let dark = parts(look.map { light ? $0[.ink] : $0[.ground] } ?? 0xFFFFFF)
        let lit = parts(look.map { light ? $0[.ground] : $0[.ink] } ?? 0xFFFFFF)
        let gain: Float = light ? 1.9 : 0.94
        let lift: Float = light ? 0.1 : 0
        let across = (0..<width).map { at -> Float in
            guard drawing.melt == .start else { return 1 }
            let part = (CGFloat(at) + 0.5) / CGFloat(width)
            return melted((fromRight ? 1 - part : part), from: drawing.from, to: drawing.to)
        }
        for row in 0..<height {
            // The canvas' first row is the picture's head.
            let down: Float = drawing.melt == .foot ? melted((CGFloat(row) + 0.5) / CGFloat(height), from: drawing.to, to: drawing.from) : 1
            let line = data.advanced(by: row * canvas.bytesPerRow).assumingMemoryBound(to: UInt8.self)
            for column in 0..<width {
                let pixel = line.advanced(by: column * 4)
                let shine = (0.299 * Float(pixel[0]) + 0.587 * Float(pixel[1]) + 0.114 * Float(pixel[2])) / 255
                let share = min(1, max(0, shine * gain + lift))
                // The canvas keeps a color already weighed by how much of it there is.
                let there = down * across[column] * (look == nil ? share : 1)
                for part in 0..<3 {
                    pixel[part] = UInt8(min(255, max(0, (dark[part] + (lit[part] - dark[part]) * share) * there)))
                }
                pixel[3] = UInt8(min(255, max(0, 255 * there)))
            }
        }
        guard let picture = canvas.makeImage() else { return nil }
        cache.setObject(picture, forKey: key)
        return picture
    }

    private static func parts(_ color: UInt32) -> [Float] {
        [Float(color >> 16 & 0xFF), Float(color >> 8 & 0xFF), Float(color & 0xFF)]
    }

    /// How much of the drawing is left at `at`: none at `from`, all at `to`, and no hard line on the way.
    private static func melted(_ at: CGFloat, from: CGFloat, to: CGFloat) -> Float {
        let stops: [(CGFloat, CGFloat)] = [(0, 0), (0.2, 0.11), (0.52, 0.55), (0.8, 0.9), (1, 1)]
        let way = to == from ? 1 : min(1, max(0, (at - from) / (to - from)))
        for (one, next) in zip(stops, stops.dropFirst()) where way <= next.0 {
            return Float(one.1 + (next.1 - one.1) * (way - one.0) / (next.0 - one.0))
        }
        return 1
    }

    /// The file cut to the box's shape with `focus` as near its middle as the picture allows, on a canvas a little under the box's pixels.
    private static func cut(_ path: String, to box: CGSize, focus: CGPoint, headroom: CGFloat, scale: CGFloat) -> CGContext? {
        let width = Int((box.width * scale).rounded())
        let height = Int((box.height * scale).rounded())
        guard width > 0, height > 0,
              let url = address(path),
              let file = size(path),
              let source = CGImageSourceCreateWithURL(url as CFURL, nil)
        else { return nil }
        let wide = Double(file.width)
        let high = Double(file.height)

        // Read at about the size it is drawn at, and never past the file's own.
        let shown = high * Double(1 - headroom)
        let need = max(Double(width) / wide, Double(height) / shown)
        let options: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceThumbnailMaxPixelSize: max(1, Int((max(wide, high) * min(1, need)).rounded(.up))),
        ]
        guard let full = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary),
              let canvas = CGContext(
                  data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0,
                  space: CGColorSpace(name: CGColorSpace.sRGB) ?? CGColorSpaceCreateDeviceRGB(),
                  bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
              )
        else { return nil }

        let top = CGFloat(full.height) * headroom
        let cover = max(CGFloat(width) / CGFloat(full.width), CGFloat(height) / (CGFloat(full.height) - top))
        let drawn = CGSize(width: CGFloat(full.width) * cover, height: CGFloat(full.height) * cover)
        let head = top * cover
        // How far the picture's corner lies before the box's, held so that no edge of the picture comes into it.
        let left = min(max(drawn.width * focus.x - CGFloat(width) / 2, 0), drawn.width - CGFloat(width))
        let above = head + min(max((drawn.height - head) * focus.y - CGFloat(height) / 2, 0), drawn.height - head - CGFloat(height))
        canvas.interpolationQuality = .high
        // CoreGraphics counts up from the foot.
        canvas.draw(full, in: CGRect(x: -left, y: CGFloat(height) - drawn.height + above, width: drawn.width, height: drawn.height))
        return canvas
    }
}
