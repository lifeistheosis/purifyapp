import Foundation

// The hand every home screen face is drawn with, as Android's is
// (android/.../widget/WidgetPen.java, WidgetArt.java): it sets the words in
// the app's own letters, as large as the widget's own size allows and always
// whole, and puts down blocks, lines, drawings and icons. What it leaves
// behind is a list of marks, each at its place in points, which HomeViews.swift
// shows. Nothing in this file or in HomeFaces.swift knows SwiftUI, so both are
// compiled and looked at without a Mac
// (docs/plans/update-notes/fixes/walks/widgets/iphone/).

// MARK: - The look

/// A color by its one job, as on every screen (lib/looks/roles.json).
enum Tone: String, CaseIterable {
    case page, card, fill, line, ink, quiet, accent, on, red, green
    /// What a widget stands on: the page in Dark, True black and Candlelight, the card in every other look.
    case ground
}

/// The look the reader wears in the app, as the app hands it over under "look".
struct HandedLook: Decodable {
    let family: String?
    let ground: String?
    let page: String?
    let card: String?
    let fill: String?
    let line: String?
    let ink: String?
    let quiet: String?
    let accent: String?
    let on: String?
    let red: String?
    let green: String?
}

/// Its colors, each 0xRRGGBB. Until the app has handed a look over, a widget
/// wears Dark, the app's own first look.
struct Palette {
    let light: Bool
    private let colors: [Tone: UInt32]

    static let dark: [Tone: UInt32] = [
        .page: 0x101013, .card: 0x1D1D20, .fill: 0x2A2A2E, .line: 0x36363A, .ink: 0xFFFFFF,
        .quiet: 0xA8A8AC, .accent: 0xFFFFFF, .on: 0x101013, .red: 0xED695E, .green: 0x5ABB87,
    ]

    init(_ look: HandedLook?) {
        light = look?.family == "light"
        let given: [(Tone, String?)] = [
            (.page, look?.page), (.card, look?.card), (.fill, look?.fill), (.line, look?.line), (.ink, look?.ink),
            (.quiet, look?.quiet), (.accent, look?.accent), (.on, look?.on), (.red, look?.red), (.green, look?.green),
        ]
        var found = Palette.dark
        for (tone, hex) in given {
            if let color = Palette.color(hex) { found[tone] = color }
        }
        found[.ground] = look?.ground == "card" ? found[.card] : found[.page]
        colors = found
    }

    subscript(_ tone: Tone) -> UInt32 {
        colors[tone] ?? 0xFFFFFF
    }

    /// "#101013" as 0x101013, or nil for anything else.
    static func color(_ hex: String?) -> UInt32? {
        guard let hex = hex, hex.count == 7, hex.hasPrefix("#") else { return nil }
        return UInt32(hex.dropFirst(), radix: 16)
    }
}

// MARK: - What is put down

/// A step of a shape: to a point, straight, or bent by two others.
enum Step {
    case move(CGPoint)
    case line(CGPoint)
    case curve(CGPoint, CGPoint, CGPoint)
    case close
}

/// Where a drawing falls away into the ground, so that words can stand there.
enum Melt: String {
    case none, start, foot
}

/// A line of words at one size, its baseline at `y`.
struct Letters {
    enum Hold: String {
        /// `x` is the line's left end, its middle or its right end.
        case left, middle, right
    }

    let text: String
    let x: CGFloat
    let y: CGFloat
    let hold: Hold
    let size: CGFloat
    let strong: Bool
    /// Points between two letters more than the font gives.
    let spacing: CGFloat
    let tone: Tone
    /// Whether the line runs from the right.
    let fromRight: Bool
    /// Whether the app's own font has every letter of it.
    let own: Bool
}

/// A drawing of the app, printed in the look's two colors.
struct Drawing {
    let path: String
    let box: CGRect
    /// The place of the drawing (0 to 1, across and down) that stays in the middle where it must be cut.
    let focus: CGPoint
    let melt: Melt
    /// How far across or down the melting begins and ends, 0 to 1.
    let from: CGFloat
    let to: CGFloat
}

/// An icon whole in its frame, as it is: never toned, nothing written on it.
struct FramedIcon {
    let path: String
    /// How much of the file's height is an empty headroom to leave out.
    let headroom: CGFloat
    let frame: CGRect
    let corner: CGFloat
    /// Where the face is, 0 to 1 down, when the frame's shape cuts the picture.
    let face: CGFloat

    static let line: CGFloat = 1.5
    static let breath: CGFloat = 3
    /// A frame's width for its height, at the least: four to five, which holds the face in every icon the app has of one saint.
    static let shape: CGFloat = 0.8

    /// The frame in its room. An icon keeps its upper part, where the face is,
    /// and never loses its sides, where a face can stand too: in a room too
    /// narrow for its height the frame is lower. A picture wider than it is
    /// tall is of several saints side by side, and keeps its whole width.
    static func frame(in room: CGRect, picture: CGFloat) -> CGRect {
        let around = 2 * (line + breath)
        let tall = picture > 1.1 ? (room.width - around) / picture + around : room.width / shape
        return CGRect(x: room.minX, y: room.minY, width: room.width, height: min(room.height, tall))
    }

    var inside: CGRect {
        frame.insetBy(dx: FramedIcon.line + FramedIcon.breath, dy: FramedIcon.line + FramedIcon.breath)
    }

    var insideCorner: CGFloat {
        max(4, corner - FramedIcon.line - FramedIcon.breath + 1)
    }
}

enum Mark {
    case letters(Letters)
    case block(CGRect, corner: CGFloat, Tone)
    case edge(CGRect, corner: CGFloat, width: CGFloat, Tone)
    /// A line drawn with a round pen: the check, the arrow, the cross, the ring.
    case stroke([Step], width: CGFloat, Tone)
    case shape([Step], Tone)
    /// One fire of the flame: its colors from the head of `box` to its foot.
    case fire([Step], stops: [FlameStop], box: CGRect)
    case drawing(Drawing)
    case icon(FramedIcon)
}

// MARK: - The pen

/// How wide a run of words is at a size, how high it stands over its baseline
/// and how deep it hangs, and whether the app's own font has all its letters.
struct Measured {
    let width: CGFloat
    let rise: CGFloat
    let fall: CGFloat
    let own: Bool
}

/// What the pen asks of the phone: the letters' measure, whether the app carries a picture, and how wide one is for its height.
struct Phone {
    let measure: (_ text: String, _ size: CGFloat, _ strong: Bool) -> Measured
    let has: (_ path: String) -> Bool
    let shape: (_ path: String) -> CGFloat?
}

final class Pen {
    let phone: Phone
    let look: Palette
    /// The face's size in points.
    let w: CGFloat
    let h: CGFloat
    /// Whether the app's language runs from the right: a face then begins at the right edge.
    let rtl: Bool
    /// The phone's own letter size, as far as a widget can follow it, and no further than this card has room for (roomFor).
    private(set) var letters: CGFloat
    private(set) var marks: [Mark] = []
    private let language: String
    /// The words put down, and the smallest size of each.
    private var said: [String: CGFloat] = [:]

    init(phone: Phone, look: Palette, size: CGSize, language: String, letters: CGFloat) {
        self.phone = phone
        self.look = look
        w = size.width
        h = size.height
        rtl = ["ar", "ur", "he", "fa"].contains(String(language.prefix(2)))
        self.language = language
        self.letters = max(0.9, min(1.3, letters))
    }

    /// Let the words follow the phone's letters as far as this card has room:
    /// as far as nothing on it gets smaller, or has to go, for the rest to
    /// grow. A widget's size is fixed, so a fast said in larger letters once
    /// took its room from the saint's name.
    func roomFor(_ face: Face) {
        if letters <= 1 { return }
        func tried(_ letters: CGFloat) -> [String: CGFloat] {
            let pen = Pen(phone: phone, look: look, size: CGSize(width: w, height: h), language: language, letters: letters)
            face.words(pen)
            return pen.said
        }
        let plain = tried(1)
        var size = letters
        while size > 1.01 {
            let larger = tried(size)
            if plain.allSatisfy({ (larger[$0.key] ?? 0) >= $0.value - 0.01 }) {
                letters = size
                return
            }
            size -= 0.05
        }
        letters = 1
    }

    private func say(_ text: String, _ size: CGFloat) {
        said[text] = min(said[text] ?? size, size)
    }

    // MARK: Words

    /// A word, or a covered word of Remember the verse: a plate as wide as its letters, with the letter the step leaves.
    fileprivate struct Word {
        struct Piece {
            let text: String
            let width: CGFloat
            let plate: Bool
        }

        let pieces: [Piece]
        let width: CGFloat
        let covered: Bool
    }

    /// Words set at one size in one width, ready to be put down.
    struct Words {
        fileprivate let rows: [[Word]]
        fileprivate let space: CGFloat
        fileprivate let rise: CGFloat
        fileprivate let step: CGFloat
        fileprivate let fromRight: Bool
        fileprivate let tone: Tone
        fileprivate let strong: Bool
        fileprivate let spacing: CGFloat
        fileprivate let own: Bool
        let size: CGFloat
        let width: CGFloat
        let height: CGFloat
        /// The widest line.
        let reach: CGFloat
        /// A word wider than the room, which no size between the two could hold.
        fileprivate(set) var broken: Bool
        /// Whether the last line ends in dots.
        let cut: Bool

        var lines: Int { rows.count }
        /// From the words' top to their first baseline.
        var base: CGFloat { rise }
        /// Whether every word is there and in one piece.
        var whole: Bool { !broken && !cut }

        /// Whether the words are all there and no taller than the room they were given.
        func stands(_ room: CGFloat) -> Bool {
            whole && height <= room + 1
        }
    }

    /// A title's letters stand a hair closer, and never where the letters join. In parts of the size.
    private func spacing(_ size: CGFloat, _ strong: Bool) -> CGFloat {
        if rtl || !strong || size < 15 { return 0 }
        return size >= 30 ? -0.03 : -0.012
    }

    func wide(_ text: String, _ size: CGFloat, strong: Bool) -> CGFloat {
        phone.measure(text, size, strong).width + spacing(size, strong) * size * CGFloat(text.count)
    }

    /// Rows of even height that fill `all` together; one that needs more than its share keeps what it needs.
    static func share(_ rows: [CGFloat], _ all: CGFloat) -> [CGFloat] {
        var even = all / CGFloat(max(1, rows.count))
        for _ in rows {
            let free = rows.filter { $0 <= even }.count
            if free == 0 { break }
            let next = (all - rows.filter { $0 > even }.reduce(0, +)) / CGFloat(free)
            if next >= even - 0.01 { break }
            even = next
        }
        return rows.map { max($0, even) }
    }

    /// A covered word is a run of "_", with the letter before it that the second step leaves.
    private static let covered = try? NSRegularExpression(pattern: "(\\p{L}\\p{M}*)?_+")

    private func word(_ text: String, _ size: CGFloat, strong: Bool) -> Word {
        guard text.contains("_"), let covered = Pen.covered else {
            let width = wide(text, size, strong: strong)
            return Word(pieces: [Word.Piece(text: text, width: width, plate: false)], width: width, covered: false)
        }
        var pieces: [Word.Piece] = []
        let all = text as NSString
        var at = 0
        func plain(to end: Int) {
            guard end > at else { return }
            let part = all.substring(with: NSRange(location: at, length: end - at))
            pieces.append(Word.Piece(text: part, width: wide(part, size, strong: strong), plate: false))
        }
        for match in covered.matches(in: text, options: [], range: NSRange(location: 0, length: all.length)) {
            plain(to: match.range.location)
            let part = all.substring(with: match.range)
            pieces.append(Word.Piece(text: part.replacingOccurrences(of: "_", with: ""), width: max(2, CGFloat(part.count) * size * 0.52), plate: true))
            at = match.range.location + match.range.length
        }
        plain(to: all.length)
        return Word(pieces: pieces, width: pieces.reduce(0) { $0 + $1.width }, covered: true)
    }

    /// The first letter that says which way it runs decides the line's way, as the phone's own text does.
    static func runsFromRight(_ text: String) -> Bool {
        for letter in text.unicodeScalars where letter.properties.isAlphabetic {
            switch letter.value {
            case 0x0590...0x08FF, 0xFB1D...0xFDFF, 0xFE70...0xFEFF: return true
            default: return false
            }
        }
        return false
    }

    /// Words at one size in at most so many lines, the lines as even as they can be; only past that do they end in dots.
    func set(_ text: String, _ size: CGFloat, strong: Bool = false, _ tone: Tone, width: CGFloat, lines most: Int = .max) -> Words {
        let measured = phone.measure(text, size, strong)
        let spacing = self.spacing(size, strong) * size
        let space = phone.measure(" ", size, strong).width + spacing
        let room = max(1, width)
        var rows: [[Word]] = []
        for part in text.components(separatedBy: "\n") {
            let words = part.split(separator: " ", omittingEmptySubsequences: true).map { word(String($0), size, strong: strong) }
            if words.isEmpty { continue }
            rows += Pen.even(words, space: space, room: room)
        }
        var cut = false
        if rows.count > most {
            cut = true
            var last = rows[most - 1]
            var dots = word("…", size, strong: strong)
            while let end = last.popLast() {
                let joined = end.covered ? "…" : (end.pieces.first?.text ?? "") + "…"
                dots = word(joined, size, strong: strong)
                if Pen.reach(last, space) + (last.isEmpty ? 0 : space) + dots.width <= room { break }
            }
            rows = Array(rows.prefix(most - 1)) + [last + [dots]]
        }
        let line = measured.rise + measured.fall
        // A large title's lines stand closer.
        let step = line * (size >= 30 ? 0.86 : size >= 20 ? 0.94 : 1)
        return Words(
            rows: rows, space: space, rise: measured.rise, step: step, fromRight: Pen.runsFromRight(text), tone: tone, strong: strong,
            spacing: spacing, own: measured.own, size: size, width: room,
            height: rows.isEmpty ? 0 : line + step * CGFloat(rows.count - 1),
            reach: rows.map { Pen.reach($0, space) }.max() ?? 0, broken: false, cut: cut
        )
    }

    private static func reach(_ row: [Word], _ space: CGFloat) -> CGFloat {
        row.reduce(0) { $0 + $1.width } + space * CGFloat(max(0, row.count - 1))
    }

    /// Words into lines no wider than the room: as few as it takes, then as even as those can be.
    private static func even(_ words: [Word], space: CGFloat, room: CGFloat) -> [[Word]] {
        func broken(at limit: CGFloat) -> [[Word]] {
            var rows: [[Word]] = []
            var row: [Word] = []
            var reach: CGFloat = 0
            for word in words {
                if !row.isEmpty, reach + space + word.width > limit {
                    rows.append(row)
                    row = []
                }
                reach = row.isEmpty ? word.width : reach + space + word.width
                row.append(word)
            }
            rows.append(row)
            return rows
        }
        let greedy = broken(at: room + 0.01)
        if greedy.count < 2 { return greedy }
        var low = words.map { $0.width }.max() ?? 0
        var high = room
        var best = greedy
        for _ in 0..<10 where high > low {
            let limit = (low + high) / 2
            let rows = broken(at: limit + 0.01)
            if rows.count <= greedy.count {
                best = rows
                high = limit
            } else {
                low = limit
            }
        }
        return best
    }

    /// The longest word's width at a size, so a size that would break it is never tried.
    private func longest(_ text: String, _ size: CGFloat, strong: Bool) -> CGFloat {
        text.split(whereSeparator: { $0 == " " || $0 == "\n" }).map { word(String($0), size, strong: strong).width }.max() ?? 0
    }

    /// The largest size between two at which the words stand whole in the room, no word broken.
    func fit(_ text: String, _ largest: CGFloat, _ smallest: CGFloat, strong: Bool = false, _ tone: Tone, width: CGFloat, height: CGFloat, lines: Int) -> Words {
        // Measured once at one size, and again only where the letters' spacing changes.
        var unit: CGFloat = 0
        var spaced: CGFloat = .nan
        // The same steps at every letter size, so that a word is either as large as before or larger.
        var size = largest + (largest * (letters - 1) * 2).rounded(.down) / 2
        while size > smallest {
            let now = spacing(size, strong)
            if now != spaced {
                spaced = now
                unit = longest(text, size, strong: strong) / size
            }
            if unit * size <= width {
                let words = set(text, size, strong: strong, tone, width: width)
                if words.height <= height && words.lines <= lines { return words }
            }
            size -= 0.5
        }
        var least = set(text, smallest, strong: strong, tone, width: width)
        if least.height > height || least.lines > lines {
            let line = least.height / CGFloat(max(1, least.lines))
            let most = max(1, min(lines, Int(((height + 0.5) / line).rounded(.down))))
            least = set(text, smallest, strong: strong, tone, width: width, lines: most)
        }
        least.broken = longest(text, smallest, strong: strong) > width + 0.5
        return least
    }

    /// Words the card is for, when nothing else on it is left to give way: smaller before a word is cut or broken.
    func stand(_ text: String, _ largest: CGFloat, _ smallest: CGFloat, strong: Bool = false, _ tone: Tone, width: CGFloat, height: CGFloat, lines: Int) -> Words {
        let words = fit(text, largest, smallest, strong: strong, tone, width: width, height: height, lines: lines)
        return words.whole ? words : fit(text, smallest, 8.5, strong: strong, tone, width: width, height: height, lines: lines + 1)
    }

    /// A number in one line, as large as its room lets it stand: a number is never cut, and never ends in dots.
    func figure(_ number: String, _ largest: CGFloat, _ tone: Tone, width: CGFloat) -> Words {
        var size = largest
        while size > 9 && wide(number, size, strong: true) > width { size -= 0.5 }
        return set(number, size, strong: true, tone, width: width, lines: 1)
    }

    /// Put words down with their start edge `start` in from the side the language begins at.
    func put(_ words: Words, _ start: CGFloat, _ top: CGFloat) {
        say(words.rows.flatMap { $0 }.map { $0.pieces.map { $0.text }.joined() }.joined(separator: " "), words.size)
        var base = top + words.rise
        for row in words.rows {
            let reach = Pen.reach(row, words.space)
            let left = rtl ? w - start - reach : start
            line(row, words, left: left, reach: reach, base: base)
            base += words.step
        }
    }

    private func line(_ row: [Word], _ words: Words, left: CGFloat, reach: CGFloat, base: CGFloat) {
        func letters(_ text: String, _ x: CGFloat, _ hold: Letters.Hold) {
            marks.append(.letters(Letters(text: text, x: x, y: base, hold: hold, size: words.size, strong: words.strong,
                                          spacing: words.spacing, tone: words.tone, fromRight: words.fromRight, own: words.own)))
        }
        if !row.contains(where: { $0.covered }) {
            let text = row.map { $0.pieces.map { $0.text }.joined() }.joined(separator: " ")
            letters(text, rtl ? left + reach : left, rtl ? .right : .left)
            return
        }
        // A line with covered words is put down word by word, in the way it is read.
        let right = words.fromRight
        var at = right ? left + reach : left
        for word in row {
            for piece in word.pieces {
                let from = right ? at - piece.width : at
                if piece.plate {
                    let size = words.size
                    let plate = CGRect(x: from + size * 0.03, y: base - size * 0.86, width: piece.width - size * 0.06, height: size * 1.06)
                    block(plate, size * 0.24, .fill)
                    if !piece.text.isEmpty {
                        letters(piece.text, right ? plate.maxX - size * 0.2 : plate.minX + size * 0.2, right ? .right : .left)
                    }
                } else {
                    letters(piece.text, right ? at : from, right ? .right : .left)
                }
                at += right ? -piece.width : piece.width
            }
            at += right ? -words.space : words.space
        }
    }

    /// One line whose middle stands at `x`, measured from the left, its baseline at `base`.
    func middle(_ text: String, _ size: CGFloat, strong: Bool = false, _ tone: Tone, x: CGFloat, base: CGFloat) {
        say(text, size)
        marks.append(.letters(Letters(text: text, x: x, y: base, hold: .middle, size: size, strong: strong, spacing: spacing(size, strong) * size,
                                      tone: tone, fromRight: Pen.runsFromRight(text), own: phone.measure(text, size, strong).own)))
    }

    // MARK: Shapes

    /// A box given by its start edge, in the language's own direction.
    func box(_ start: CGFloat, _ top: CGFloat, _ width: CGFloat, _ height: CGFloat) -> CGRect {
        CGRect(x: rtl ? w - start - width : start, y: top, width: width, height: height)
    }

    func block(_ box: CGRect, _ corner: CGFloat, _ tone: Tone) {
        marks.append(.block(box, corner: corner, tone))
    }

    func edge(_ box: CGRect, _ corner: CGFloat, width: CGFloat, _ tone: Tone) {
        marks.append(.edge(box, corner: corner, width: width, tone))
    }

    func stroke(_ steps: [Step], width: CGFloat, _ tone: Tone) {
        marks.append(.stroke(steps, width: width, tone))
    }

    /// A check in a box of `size`, its corner at left and top.
    func check(_ left: CGFloat, _ top: CGFloat, _ size: CGFloat, width: CGFloat, _ tone: Tone) {
        stroke([
            .move(CGPoint(x: left + size * 0.27, y: top + size * 0.53)),
            .line(CGPoint(x: left + size * 0.43, y: top + size * 0.68)),
            .line(CGPoint(x: left + size * 0.74, y: top + size * 0.35)),
        ], width: width, tone)
    }

    /// An arrow onward, in the language's own direction.
    func arrow(_ x: CGFloat, _ y: CGFloat, _ size: CGFloat, width: CGFloat, _ tone: Tone) {
        let s: CGFloat = rtl ? -1 : 1
        stroke([
            .move(CGPoint(x: x - s * size / 2, y: y)),
            .line(CGPoint(x: x + s * size / 2, y: y)),
            .move(CGPoint(x: x + s * size * 0.08, y: y - size * 0.42)),
            .line(CGPoint(x: x + s * size / 2, y: y)),
            .line(CGPoint(x: x + s * size * 0.08, y: y + size * 0.42)),
        ], width: width, tone)
    }

    /// The Orthodox cross, whole, its foot bar slanting one way in every language (components/ui/icons/tab/OrthodoxCross.tsx).
    func cross(_ x: CGFloat, _ top: CGFloat, _ height: CGFloat, width: CGFloat, _ tone: Tone) {
        let u = height / 17.2
        stroke([
            .move(CGPoint(x: x, y: top)), .line(CGPoint(x: x, y: top + height)),
            .move(CGPoint(x: x - 2.7 * u, y: top + 3.7 * u)), .line(CGPoint(x: x + 2.7 * u, y: top + 3.7 * u)),
            .move(CGPoint(x: x - 6.2 * u, y: top + 7.4 * u)), .line(CGPoint(x: x + 6.2 * u, y: top + 7.4 * u)),
            .move(CGPoint(x: x - 3.4 * u, y: top + 12.1 * u)), .line(CGPoint(x: x + 3.4 * u, y: top + 14.3 * u)),
        ], width: width, tone)
    }

    /// A part of a ring, in degrees from its top, the way a clock runs, or the other way where the language does.
    func arc(_ middle: CGPoint, _ radius: CGFloat, from: CGFloat, sweep: CGFloat, width: CGFloat, _ tone: Tone) {
        let way: CGFloat = rtl ? -1 : 1
        func at(_ degrees: CGFloat) -> CGPoint {
            let turn = (degrees * way - 90) * .pi / 180
            return CGPoint(x: middle.x + radius * cos(turn), y: middle.y + radius * sin(turn))
        }
        let parts = max(4, Int(sweep / 4))
        var steps: [Step] = [.move(at(from))]
        for i in 1...parts { steps.append(.line(at(from + sweep * CGFloat(i) / CGFloat(parts)))) }
        stroke(steps, width: width, tone)
    }

    // MARK: Pictures

    func drawing(_ path: String, _ box: CGRect, focus: CGPoint, melt: Melt = .none, from: CGFloat = 0, to: CGFloat = 1) {
        guard phone.has(path) else { return }
        marks.append(.drawing(Drawing(path: path, box: box, focus: focus, melt: melt, from: from, to: to)))
    }

    /// An icon in its frame, which fills the room or is lower than it (FramedIcon.frame). False when the app has no such file.
    @discardableResult
    func icon(_ icon: WidgetIcon, _ room: CGRect, face: CGFloat) -> Bool {
        guard let path = icon.path, let shape = phone.shape(path) else { return false }
        let frame = FramedIcon.frame(in: room, picture: shape / (1 - icon.headroom))
        let corner = min(14, frame.width * 0.16)
        edge(frame.insetBy(dx: FramedIcon.line / 2, dy: FramedIcon.line / 2), corner, width: FramedIcon.line, .ink)
        marks.append(.icon(FramedIcon(path: path, headroom: icon.headroom, frame: frame, corner: corner, face: face)))
        return true
    }

    /// The reader's flame, as the app draws it. Kept today it burns whole. Not
    /// kept yet, its shape stands empty in the flame's own line with a small
    /// fire low in it, which says what is missing and that it can be had.
    func flame(_ flame: Flame, kept: Bool, left: CGFloat, top: CGFloat, height: CGFloat) {
        let scale = height / Flame.high
        func placed(_ steps: [Step], by more: CGFloat = 1) -> [Step] {
            let foot = CGPoint(x: Flame.foot.x, y: Flame.foot.y - 1.2)
            return steps.map { step in
                step.moved { point in
                    let small = CGPoint(x: foot.x + (point.x - foot.x) * more, y: foot.y + (point.y - foot.y) * more)
                    return CGPoint(x: left + small.x * scale, y: top + small.y * scale)
                }
            }
        }
        if !kept {
            let shape = placed(flame.shape)
            marks.append(.shape(shape, .fill))
            stroke(shape, width: 1.4 * scale, .red)
        }
        for fire in flame.fires {
            let steps = placed(fire.steps, by: kept ? 1 : 0.5)
            marks.append(.fire(steps, stops: fire.stops, box: Step.bounds(steps)))
        }
    }

    static func flameWidth(_ height: CGFloat) -> CGFloat {
        height * Flame.wide / Flame.high
    }
}

// MARK: - Shapes written as the web writes them

extension Step {
    func moved(_ by: (CGPoint) -> CGPoint) -> Step {
        switch self {
        case .move(let p): return .move(by(p))
        case .line(let p): return .line(by(p))
        case .curve(let a, let b, let p): return .curve(by(a), by(b), by(p))
        case .close: return .close
        }
    }

    /// The box round every point a shape names.
    static func bounds(_ steps: [Step]) -> CGRect {
        var points: [CGPoint] = []
        for step in steps {
            switch step {
            case .move(let p), .line(let p): points.append(p)
            case .curve(let a, let b, let p): points += [a, b, p]
            case .close: break
            }
        }
        guard let first = points.first else { return .zero }
        var box = CGRect(origin: first, size: .zero)
        for point in points { box = box.union(CGRect(origin: point, size: .zero)) }
        return box
    }

    /// "M16 1.5C17.4 7.4 21.6 10.9 24.9 15.2Z": what the flames are written with, and nothing else. Anything else reads as no shape.
    static func read(_ path: String) -> [Step] {
        var steps: [Step] = []
        var letter: Character = " "
        var numbers: [CGFloat] = []
        var digits = ""

        func number() -> Bool {
            if digits.isEmpty { return true }
            guard let value = Double(digits) else { return false }
            numbers.append(CGFloat(value))
            digits = ""
            return true
        }
        func command() -> Bool {
            switch letter {
            case " ":
                return numbers.isEmpty
            case "M", "L":
                guard !numbers.isEmpty, numbers.count % 2 == 0 else { return false }
                for i in stride(from: 0, to: numbers.count, by: 2) {
                    let point = CGPoint(x: numbers[i], y: numbers[i + 1])
                    steps.append(letter == "M" && i == 0 ? .move(point) : .line(point))
                }
            case "C":
                guard !numbers.isEmpty, numbers.count % 6 == 0 else { return false }
                for i in stride(from: 0, to: numbers.count, by: 6) {
                    steps.append(.curve(CGPoint(x: numbers[i], y: numbers[i + 1]), CGPoint(x: numbers[i + 2], y: numbers[i + 3]),
                                        CGPoint(x: numbers[i + 4], y: numbers[i + 5])))
                }
            case "Z":
                guard numbers.isEmpty else { return false }
                steps.append(.close)
            default:
                return false
            }
            numbers = []
            return true
        }

        for character in path {
            if character.isLetter {
                guard number(), command() else { return [] }
                letter = character
            } else if character == " " || character == "," {
                guard number() else { return [] }
            } else if character == "-", !digits.isEmpty {
                guard number() else { return [] }
                digits = "-"
            } else {
                digits.append(character)
            }
        }
        guard number(), command() else { return [] }
        return steps
    }
}

// MARK: - The flame (lib/streak/flames.ts)

/// A color of a fire and where it stands, 0 at the head and 1 at the foot: written [0.55, "#e8322b"].
struct FlameStop: Decodable {
    let at: CGFloat
    let color: UInt32

    init(at: CGFloat, color: UInt32) {
        self.at = at
        self.color = color
    }

    init(from decoder: Decoder) throws {
        var list = try decoder.unkeyedContainer()
        at = CGFloat(try list.decode(Double.self))
        color = Palette.color(try list.decode(String.self)) ?? 0xE8322B
    }
}

/// The flame the app handed over.
struct HandedFlame: Decodable {
    struct Mid: Decodable {
        let scale: Double?
        let stops: [FlameStop]?
    }

    struct Core: Decodable {
        let d: String?
        let scale: Double?
        let footY: Double?
        let stops: [FlameStop]?
    }

    let outer: String?
    let outerStops: [FlameStop]?
    let mid: Mid?
    let core: Core?
}

/// A flame ready to be drawn, on its own sheet of 32 by 40.
struct Flame {
    struct Fire {
        let steps: [Step]
        let stops: [FlameStop]
    }

    static let wide: CGFloat = 32
    static let high: CGFloat = 40
    static let foot = CGPoint(x: 16, y: 38.4)

    let shape: [Step]
    let fires: [Fire]

    init?(_ handed: HandedFlame?) {
        guard let handed = handed, let outer = handed.outer, let stops = handed.outerStops, !stops.isEmpty else { return nil }
        let shape = Step.read(outer)
        if shape.isEmpty { return nil }
        func fire(_ steps: [Step], _ stops: [FlameStop], scale: Double?, foot: Double?) -> Fire {
            let by = CGFloat(scale ?? 1)
            let y = CGFloat(foot ?? Double(Flame.foot.y))
            return Fire(steps: steps.map { step in
                step.moved { CGPoint(x: Flame.foot.x + ($0.x - Flame.foot.x) * by, y: y + ($0.y - y) * by) }
            }, stops: stops)
        }
        var fires = [Fire(steps: shape, stops: stops)]
        if let mid = handed.mid, let stops = mid.stops, !stops.isEmpty {
            fires.append(fire(shape, stops, scale: mid.scale, foot: nil))
        }
        if let core = handed.core, let d = core.d, let stops = core.stops, !stops.isEmpty {
            let steps = Step.read(d)
            if !steps.isEmpty { fires.append(fire(steps, stops, scale: core.scale, foot: core.footY)) }
        }
        self.shape = shape
        self.fires = fires
    }

    /// The first flame, for a phone the app has not handed the reader's own to yet.
    static let spark: Flame? = {
        let written = """
        {"outer":"M16 1.5C17.4 7.4 21.6 10.9 24.9 15.2C27.9 19.1 29.5 22.6 29.5 26.6C29.5 34.1 23.5 39 16 39C8.5 39 2.5 34.1 2.5 26.6C2.5 21.9 4.4 18.3 7.6 15.3C7.9 18.5 9.4 20.6 11.8 21.9C11 14.7 12.6 7.6 16 1.5Z",\
        "outerStops":[[0,"#ff6a4d"],[0.55,"#e8322b"],[1,"#a3161d"]],\
        "core":{"d":"M16.6 17.5C17.5 21 20.8 23.1 20.8 27.6C20.8 31.2 18.6 33.6 16 33.6C13.4 33.6 11.2 31.4 11.2 28.2C11.2 25.8 12.4 24.2 13.9 22.8C14.1 24.3 14.8 25.3 15.9 25.8C15.4 22.9 15.6 20.1 16.6 17.5Z","stops":[[0,"#ffe1d6"],[1,"#ff7a66"]]}}
        """
        return Flame(try? JSONDecoder().decode(HandedFlame.self, from: Data(written.utf8)))
    }()
}

// MARK: - Icons

/// An icon the app hands over or the day table names: its file in the app's
/// bundle, and how much of the file's height is an empty headroom to leave out
/// (lib/widget/pictures.ts). The app names one only where its rights are
/// recorded, so a face that has one may show it.
struct WidgetIcon {
    let path: String?
    let headroom: CGFloat

    init(_ path: String?, from: Double?) {
        let fine = path.map { $0.hasPrefix("public/") && !$0.contains("..") } ?? false
        self.path = fine ? path : nil
        let from = CGFloat(from ?? 0)
        headroom = from > 0 && from < 0.5 ? from : 0
    }

    static let none = WidgetIcon(nil, from: nil)
    var isNone: Bool { path == nil }
}
