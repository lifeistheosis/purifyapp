import Foundation

// The eight home screen faces (docs/WIDGETS.md), each laid out as Android's
// is, by the same measures (android/.../widget/*WidgetProvider.java): a change
// here is a change there. A face says what it shows in words too, for
// VoiceOver, and where a tap goes.

protocol Face {
    /// What a tap opens (docs/WIDGETS.md, section 3).
    var target: String { get }
    /// Everything the face shows, in words.
    var says: [String] { get }
    /// What lies under the words.
    func picture(_ pen: Pen)
    func words(_ pen: Pen)
}

extension Face {
    func picture(_ pen: Pen) {}

    /// The face as marks, at the pen's own size.
    func drawn(_ pen: Pen) -> [Mark] {
        pen.roomFor(self)
        picture(pen)
        words(pen)
        return pen.marks
    }
}

enum HomeFaces {
    /// The face a family wears in one look at one moment, and a plain line where there is nothing true to show.
    static func face(_ family: PurifyFamily, look: String, at moment: Moment) -> Face {
        let plain = PlainFace(target: "today", line: moment.openToRefresh)
        switch family {
        case .verse:
            return VerseFace(moment, picture: look == "mosaic") ?? plain
        case .today:
            guard let day = moment.day else { return plain }
            if look == "week" { return WeekFace(moment: moment, day: day) }
            if look == "rotating" {
                let turns: [Face?] = [DayFace(moment: moment, day: day), VerseFace(moment, picture: true), ComingFace.church(moment, fast: true)]
                let all = turns.compactMap { $0 }
                return all[(CivilDay.minutesIntoDay(moment.date) / 20) % all.count]
            }
            return DayFace(moment: moment, day: day)
        case .pray:
            return PrayFace(moment)
        case .streak:
            guard let streak = moment.currentStreak else {
                return PlainFace(target: "today", line: moment.words.text("openForStreak", "Open Purify to see your streak"))
            }
            return StreakFace(moment: moment, streak: streak, ring: look == "ring")
        case .countdown:
            let face = look == "update" ? ComingFace.update(moment) : ComingFace.church(moment, fast: look != "feast")
            return face ?? plain
        case .saint:
            guard let patron = moment.patron, let name = patron.name, !name.isEmpty else {
                // It asks the reader to choose a saint, so a tap opens the picker (lib/widget/open.ts).
                return PlainFace(target: WidgetTap.saint(nil), line: moment.words.text("chooseSaint", "Choose your saint in Purify"))
            }
            return SaintFace(moment: moment, patron: patron, name: name)
        case .mosaic:
            return CornerFace.face(moment, look: look)
        case .remember:
            if moment.rememberNone {
                return PlainFace(target: "today", line: moment.words.text("rememberNone", "Save a verse to remember it here."))
            }
            guard let face = moment.remember, let ref = face.ref, !ref.isEmpty else { return plain }
            return RememberFace(moment: moment, face: face, ref: ref)
        }
    }
}

// MARK: - What the faces have in common

extension Pen {
    /// The space inside a card's edge: a tenth of its short side, within reason.
    var pad: CGFloat { max(12, min(20, min(w, h) * 0.1)) }
    /// So small that a face says its one thing and leaves the rest.
    var tiny: Bool { min(w, h) < 132 && !isWide }
    /// Room for a picture beside the words, and not only over them.
    var isWide: Bool { w >= 240 && w > h * 1.25 }
    /// As tall as it is wide, and large.
    var isLarge: Bool { h >= 250 && w >= 240 }
    /// The whole face.
    var all: CGRect { CGRect(x: 0, y: 0, width: w, height: h) }

    func fastTone(_ day: ChurchDay) -> Tone {
        if day.isFast { return .red }
        return day.fastKind == "fast-free" ? .green : .quiet
    }

    /// The fast's words, set and not yet put down, or nil on a day that says nothing of it and where they do not stand whole.
    func fastWords(_ badge: String, width: CGFloat, size: CGFloat, lines: Int = 2) -> Words? {
        if badge.isEmpty { return nil }
        let room = width - size * 0.62 - 7
        let words = fit(badge, size, lines == 1 ? 10 : 11, strong: true, .ink, width: room, height: size * 3, lines: lines)
        if lines == 1 || words.whole { return words }
        // A long fast ("Ayuno de la Natividad, vino y aceite") takes a third line in smaller letters before a word of it is cut.
        let small = fit(badge, 11, 9.5, strong: true, .ink, width: room, height: size * 3.6, lines: 3)
        return small.whole ? small : nil
    }

    /// The fast, in words beside a mark of its color, its foot on `foot`. The words say it whole, so the color never says it alone.
    func fast(_ day: ChurchDay, _ words: Words?, _ start: CGFloat, foot: CGFloat, size: CGFloat) {
        guard let words = words else { return }
        let mark = size * 0.62
        let top = foot - words.height
        let line = words.height / CGFloat(max(1, words.lines))
        block(box(start, top + (line - mark) / 2, mark, mark), mark / 2, fastTone(day))
        put(words, start + mark + 7, top)
    }

    /// A round mark of the accent, with a check (done) or an arrow (go on), its middle at x, y.
    func round(_ x: CGFloat, _ y: CGFloat, _ size: CGFloat, done: Bool) {
        block(CGRect(x: x - size / 2, y: y - size / 2, width: size, height: size), size / 2, .accent)
        if done {
            check(x - size / 2, y - size / 2, size, width: size * 0.066, .on)
        } else {
            arrow(x, y, size * 0.4, width: size * 0.058, .on)
        }
    }

    /// The app's full button as a widget wears it.
    func button(_ says: String, _ start: CGFloat, _ top: CGFloat, height: CGFloat, most: CGFloat) {
        var size = height * 0.4
        let width = min(most, wide(says, size, strong: true) + height)
        let place = box(start, top, width, height)
        block(place, min(14, height * 0.34), .accent)
        while size > 10 && wide(says, size, strong: true) > width - 16 { size -= 0.5 }
        middle(says, size, strong: true, .on, x: place.midX, base: place.midY + size * 0.345)
    }
}

/// One plain line, for a widget with nothing true to show yet: the cross, and what to do.
struct PlainFace: Face {
    let target: String
    let line: String

    var says: [String] { [line] }

    func words(_ pen: Pen) {
        let pad = pen.pad
        let mark = min(34, pen.h * 0.22)
        pen.cross(pen.rtl ? pen.w - pad - mark * 0.37 : pad + mark * 0.37, pad, mark, width: 2.2, .ink)
        let room = pen.h - 2 * pad - mark - 10
        let words = pen.fit(line, 20, 12, strong: true, .ink, width: min(260, pen.w - 2 * pad), height: room, lines: 6)
        pen.put(words, pad, pen.h - pad - words.height)
    }
}

// MARK: - Today in the Church

struct DayFace: Face {
    let moment: Moment
    let day: ChurchDay

    let target = "calendar"
    var says: [String] {
        [moment.weekdayLong(moment.date) + ", " + moment.dayOfMonth(moment.date), saint, day.note ?? "", moment.fastBadge]
    }

    private var saint: String { day.saint ?? "" }
    private var icon: WidgetIcon { WidgetIcon(day.icon, from: day.from) }
    private var number: String { String(CivilDay.dayOfMonth(moment.date)) }

    func words(_ pen: Pen) {
        if pen.isLarge {
            large(pen)
        } else if pen.isWide {
            wide(pen)
        } else {
            small(pen)
        }
    }

    /// The saint's icon in its frame, or the day as a calendar's leaf.
    private func plate(_ pen: Pen, _ box: CGRect) {
        if pen.icon(icon, box, face: 0.3) { return }
        pen.block(box, min(14, box.width * 0.16), .fill)
        let size = min(box.height * 0.46, box.width * 0.62)
        let middle = box.midY + size * 0.35
        pen.middle(number, size, strong: true, .ink, x: box.midX, base: middle)
        pen.middle(moment.weekdayShort(moment.date), max(10, size * 0.25), strong: true, .red, x: box.midX, base: middle - size * 0.92)
    }

    private func wide(_ pen: Pen) {
        let pad = pen.pad
        let tall = pen.h - 2 * pad
        let across = min(tall * 0.8, pen.w * 0.34)
        plate(pen, pen.box(pad, pad, across, tall))
        let start = pad + across + max(14, pad)
        let room = pen.w - start - pad
        var date = self.date(pen, room)
        let foot = pen.h - pad - 1
        var badge = pen.fastWords(moment.fastBadge, width: room, size: 13)
        var fast: CGFloat { badge?.height ?? 0 }
        var top = pad + 1
        top += date.height + 4
        var name = pen.fit(saint, 23, 13, strong: true, .ink, width: room, height: foot - fast - 8 - top, lines: 5)
        if !name.whole { name = pen.fit(saint, 13, 10.5, strong: true, .ink, width: room, height: foot - fast - 3 - top, lines: 5) }
        if !name.whole, let line = pen.fastWords(moment.fastBadge, width: room, size: 12, lines: 1), line.whole {
            badge = line
            name = pen.fit(saint, 15, 10.5, strong: true, .ink, width: room, height: foot - fast - 3 - top, lines: 5)
        }
        // No room for both in words: the fast keeps its mark, beside the date, and the name stands whole.
        if !name.whole && badge != nil {
            badge = nil
            name = pen.fit(saint, 19, 10.5, strong: true, .ink, width: room, height: foot - top, lines: 5)
        }
        if badge == nil && !moment.fastBadge.isEmpty {
            let mark: CGFloat = 8
            date = self.date(pen, room - mark - 7)
            pen.block(pen.box(start + min(date.reach + 7, room - mark), pad + 1 + (date.height - mark) / 2, mark, mark), mark / 2, pen.fastTone(day))
        }
        pen.put(date, start, pad + 1)
        pen.fast(day, badge, start, foot: foot, size: 13)
        pen.put(name, start, top)
        note(pen, 13.5, start, top + name.height + 3, room, foot - fast - 8)
    }

    /// "Sunday · January 3" in one line, the weekday's name shorter where the line has no room, and left out at the last.
    private func date(_ pen: Pen, _ room: CGFloat) -> Pen.Words {
        let date = moment.dayOfMonth(moment.date)
        for name in [moment.weekdayLong(moment.date), moment.weekdayShort(moment.date)] {
            let line = pen.fit(name + " · " + date, 13, 11, .quiet, width: room, height: 20, lines: 1)
            if line.whole { return line }
        }
        return pen.fit(date, 13, 11, .quiet, width: room, height: 20, lines: 1)
    }

    private func small(_ pen: Pen) {
        let pad = pen.pad
        let room = pen.w - 2 * pad
        let foot = pen.h - pad
        var badge = pen.fastWords(moment.fastBadge, width: room, size: 12)
        var fast: CGFloat { badge?.height ?? 0 }
        func name(_ height: CGFloat, least: CGFloat) -> Pen.Words {
            pen.fit(saint, 19, least, strong: true, .ink, width: room, height: height, lines: 6)
        }
        // The head gives a long name its room, and at the least says the day in one line.
        var tall: CGFloat = 24
        var words: Pen.Words?
        for share: CGFloat in pen.tiny ? [] : [0.44, 0.37, 0.3] {
            // The icon takes half the card's width at the most, so that the day's number has the other half.
            tall = min((pen.h - 2 * pad) * share, room * 0.5 / FramedIcon.shape)
            words = name(foot - fast - 5 - (pad + tall + 8), least: 12)
            if words?.whole == true { break }
        }
        let low = words?.whole != true
        if low {
            tall = 24
            if let line = pen.fastWords(moment.fastBadge, width: room, size: 11, lines: 1), line.whole { badge = line }
            words = name(foot - fast - 4 - (pad + tall + 2), least: 10)
            // No room for both in words: the fast keeps its mark, beside the date, and the name stands whole.
            if words?.whole != true {
                badge = nil
                words = name(foot - (pad + tall), least: 9.5)
            }
        }
        pen.fast(day, badge, pad, foot: foot, size: 12)
        let across = tall * FramedIcon.shape
        let weekday = moment.weekdayShort(moment.date)
        if low {
            // One line for the day, so that the name has the rest.
            let figure = pen.set(number, 22, strong: true, .ink, width: room, lines: 1)
            pen.put(figure, pad, pad - 4)
            let start = pad + pen.wide(number, 22, strong: true) + 5
            let when = pen.set(weekday, 13, .quiet, width: room - start + pad, lines: 1)
            let base = pad - 4 + figure.base
            pen.put(when, start, base - when.base)
            if badge == nil {
                let mark: CGFloat = 8
                pen.block(pen.box(pen.w - pad - mark, base - mark - 1, mark, mark), mark / 2, pen.fastTone(day))
            }
        } else {
            let figure = pen.figure(number, tall * 0.72, .ink, width: room - across - 6)
            pen.put(figure, pad, pad - figure.size * 0.11)
            let when = pen.fit(weekday, 13, 10, .quiet, width: room - across - 6, height: 16, lines: 1)
            pen.put(when, pad, pad + tall - when.height)
            if badge == nil && !moment.fastBadge.isEmpty {
                let mark: CGFloat = 8
                pen.block(pen.box(pad + when.reach + 6, pad + tall - (when.height + mark) / 2, mark, mark), mark / 2, pen.fastTone(day))
            }
            if !icon.isNone { plate(pen, pen.box(pen.w - pad - across, pad, across, tall)) }
        }
        if let words = words { pen.put(words, pad, pad + tall + (low ? 2 : 8)) }
    }

    private func large(_ pen: Pen) {
        let pad: CGFloat = 20
        let foot = pen.h - pad
        let badge = pen.fastWords(moment.fastBadge, width: pen.w - 2 * pad, size: 15)
        pen.fast(day, badge, pad, foot: foot, size: 15)
        let fast = badge?.height ?? 0
        // The icon is half the card, and lower where the day's name is long: as low as the day's own words beside it.
        var tall: CGFloat = 0
        var name = pen.fit(saint, 28, 15, strong: true, .ink, width: pen.w - 2 * pad, height: 0, lines: 4)
        for share: CGFloat in [0.5, 0.45, 0.4] {
            tall = min(pen.h * 0.5, max(104, pen.h * share))
            name = pen.fit(saint, 28, share == 0.5 ? 15 : 12, strong: true, .ink, width: pen.w - 2 * pad, height: foot - fast - 10 - (pad + tall + 14), lines: 4)
            if name.whole { break }
        }
        let says = moment.weekdayLong(moment.date) + "\n" + moment.monthLong(moment.date)
        if icon.isNone {
            // Without an icon the day's number takes its place: a calendar's leaf beside it would say the day twice.
            let room = pen.w - 2 * pad
            let when = pen.fit(says, 17, 12, .quiet, width: room, height: 60, lines: 3)
            let figure = pen.figure(number, (tall - when.height) * 0.94, .ink, width: room)
            pen.put(figure, pad, pad - figure.size * 0.11)
            pen.put(when, pad, pad + tall - when.height)
        } else {
            let across = min(tall * 0.8, pen.w * 0.44)
            plate(pen, pen.box(pad, pad, across, tall))
            let start = pad + across + 16
            let room = pen.w - start - pad
            pen.put(pen.figure(number, 72, .ink, width: room), start, pad - 8)
            pen.put(pen.fit(says, 17, 12, .quiet, width: room, height: 60, lines: 3), start, pad + 66)
        }
        let top = pad + tall + 14
        pen.put(name, pad, top)
        note(pen, 15, pad, top + name.height + 4, pen.w - 2 * pad, foot - fast - 10)
    }

    /// Who the saint was, "last of the Twelve", where the card has room for the whole of it.
    private func note(_ pen: Pen, _ size: CGFloat, _ start: CGFloat, _ top: CGFloat, _ room: CGFloat, _ foot: CGFloat) {
        guard let note = day.note, !note.isEmpty, foot - top >= 18 else { return }
        let says = pen.fit(note, size, 12, .quiet, width: room, height: foot - top, lines: 2)
        if says.whole { pen.put(says, start, top) }
    }
}

/// Seven days from today: today filled, a red mark under each fast day, today's saint and fast beneath.
struct WeekFace: Face {
    let moment: Moment
    let day: ChurchDay

    let target = "calendar"
    var says: [String] { [moment.words.text("thisWeek", "This week"), day.saint ?? "", moment.fastBadge] }

    func words(_ pen: Pen) {
        if pen.isLarge {
            list(pen)
            return
        }
        let pad = pen.pad
        let wide = pen.w >= 240
        let side = wide ? pad * 0.7 : pad * 0.6
        let step = (pen.w - 2 * side) / 7
        var number = min(21, step * 0.5)
        let name = min(12, step * 0.3)
        let top = side
        let foot = pen.h - pad
        let mark: CGFloat = wide ? 13 : 12
        let badge = pen.fastWords(moment.fastBadge, width: pen.w - 2 * pad, size: mark)
        let fast = badge?.height ?? 0
        // The strip stands lower where the day's name is long.
        var tall: CGFloat = 0
        var from: CGFloat = 0
        var saint: Pen.Words?
        for share: CGFloat in [0.52, 0.46, 0.4] {
            tall = min(pen.h * share, number * 1.3 + name * 1.3 + 30)
            from = top + tall + (share < 0.5 ? 6 : wide ? 10 : 8)
            let words = pen.fit(day.saint ?? "", 19, share < 0.5 ? 10.5 : 12, strong: true, .ink, width: pen.w - 2 * pad, height: foot - fast - 4 - from, lines: 5)
            saint = words
            if words.stands(foot - fast - from) { break }
        }
        number = min(number, tall * 0.34)
        for (i, that) in moment.week.enumerated() {
            let box = pen.box(side + CGFloat(i) * step, top, step, tall).insetBy(dx: step * 0.05, dy: 0)
            if that.isToday { pen.block(box, min(14, step * 0.34), .accent) }
            let short = moment.weekdayShort(that.date)
            let says = wide && pen.wide(short, name, strong: false) <= step * 0.94 ? short : moment.weekdayLetter(that.date)
            pen.middle(says, wide ? name : min(12, step * 0.5), that.isToday ? .on : .quiet, x: box.midX, base: top + tall * 0.29)
            pen.middle(String(CivilDay.dayOfMonth(that.date)), number, strong: true, that.isToday ? .on : .ink, x: box.midX,
                       base: top + tall * 0.29 + number * (tall < 56 ? 1.12 : 1.25))
            if that.isFast {
                // On today's own filled plate the mark takes that plate's ink; the words beneath say the fast.
                let dot = max(4, min(6, step * 0.16))
                pen.block(CGRect(x: box.midX - dot / 2, y: top + tall * 0.83 - dot / 2, width: dot, height: dot), dot / 2, that.isToday ? .on : .red)
            }
        }
        pen.fast(day, badge, pad, foot: foot, size: mark)
        // The week is what this face is for: where the name has no room whole, the day's fast stands alone.
        if let saint = saint, saint.stands(foot - fast - from) { pen.put(saint, pad, from) }
    }

    /// The large card: a line for each day, its name and the saint of it, a red mark by each fast.
    private func list(_ pen: Pen) {
        let side: CGFloat = 12
        let pad: CGFloat = 20
        let mark: CGFloat = 7
        let all = pen.h - 2 * side
        let week = moment.week
        let step = all / CGFloat(week.count)
        let size = min(24, step * 0.5)
        // As wide as the widest day of the seven, number and name.
        let widest = week.map { pen.wide(String(CivilDay.dayOfMonth($0.date)), size, strong: true) + 7 + pen.wide(moment.weekdayShort($0.date), 12, strong: false) }
        let column = min(max(50, widest.max() ?? 50), pen.w * 0.3)
        let from = pad + column + 10
        let room = pen.w - from - pad - mark - 10
        // A name too long for a seventh of the card takes what shorter ones leave: the Nativity's own has 73 letters.
        var saints: [Pen.Words?] = []
        var tall: [CGFloat] = []
        for most: (CGFloat, CGFloat) in [(16, 12), (16, 10.5), (13, 9.5), (11.5, 9.5), (10.5, 8.5)] {
            let set = week.map { that -> Pen.Words in
                let ink: Tone = that.isToday ? .on : .ink
                let name = pen.fit(that.saint, most.0, min(most.0, 11.5), strong: true, ink, width: room, height: step - 2, lines: 2)
                return name.stands(step) ? name : pen.fit(that.saint, most.1, min(most.1, 9.5), strong: true, ink, width: room, height: 64, lines: 4)
            }
            saints = set
            tall = set.map { max(size * 1.25, $0.whole ? $0.height + 3 : 0) }
            if tall.reduce(0, +) <= all { break }
        }
        // Where not even that stands, the longest is left out, and never today's.
        while tall.reduce(0, +) > all, let longest = tall.indices.dropFirst().max(by: { tall[$0] < tall[$1] }), saints[longest] != nil {
            saints[longest] = nil
            tall[longest] = size * 1.25
        }
        tall = Pen.share(tall, all)
        var top = side
        for (i, that) in week.enumerated() {
            let ink: Tone = that.isToday ? .on : .ink
            if that.isToday { pen.block(pen.box(side, top, pen.w - 2 * side, tall[i]), 14, .accent) }
            let number = String(CivilDay.dayOfMonth(that.date))
            let figure = pen.set(number, size, strong: true, ink, width: column, lines: 1)
            let base = top + tall[i] / 2 + size * 0.35
            pen.put(figure, pad, base - figure.base)
            let start = pad + pen.wide(number, size, strong: true) + 5
            let name = pen.fit(moment.weekdayShort(that.date), 12, 9, that.isToday ? .on : .quiet, width: pad + column - start, height: 18, lines: 1)
            pen.put(name, start, base - name.base)
            if let saint = saints[i], saint.whole { pen.put(saint, from, top + (tall[i] - saint.height) / 2) }
            if that.isFast { pen.block(pen.box(pen.w - pad - mark, top + (tall[i] - mark) / 2, mark, mark), mark / 2, that.isToday ? .on : .red) }
            top += tall[i]
        }
    }
}

// MARK: - Verse of the Day

/// The verse alone, as large as the widget lets it stand, with its place under
/// it; or the open book by the window, and the verse on the ground beside it.
struct VerseFace: Face {
    static let book = "public/art/bible.v2.webp"

    let target: String
    let text: String
    let ref: String
    /// A machine-translated verse's own label (TEMPORARY, lib/today/machineVerse.ts).
    let note: String
    let name: String
    let picture: Bool

    init?(_ moment: Moment, picture: Bool) {
        let text = (moment.verse?.text ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        if text.isEmpty { return nil }
        self.text = text
        ref = moment.verse?.ref ?? ""
        note = moment.verse?.note ?? ""
        name = moment.words.text("verseOfTheDay", "Verse of the Day")
        target = WidgetTap.verse(moment.verse?.href)
        self.picture = picture
    }

    var says: [String] { [name, text, ref, note] }

    /// How much of the face the picture takes: its end side when wide, its head
    /// when not. A long verse takes the room from it, and the longest all of it,
    /// so that the verse always stands whole and can be read.
    private func share(_ pen: Pen) -> CGFloat {
        if !picture { return 0 }
        let shares: [CGFloat] = pen.isWide ? [0.48, 0.42, 0.36] : [0.4, 0.34, 0.28]
        return shares.first { verse(pen, share: $0, least: pen.isWide ? 15 : 12.5).whole } ?? 0
    }

    private func room(_ pen: Pen, _ share: CGFloat) -> CGFloat {
        pen.w - 2 * pen.pad - (pen.isWide ? pen.w * share : 0)
    }

    /// The verse in the room a picture of this share leaves it, never under `least`.
    private func verse(_ pen: Pen, share: CGFloat, least: CGFloat) -> Pen.Words {
        let room = self.room(pen, share)
        let under = note.isEmpty ? 0 : label(pen, room).height + 1
        let foot = pen.h - pen.pad - place(pen, room).height - max(6, pen.pad * 0.5) - under
        return pen.fit(text, pen.isLarge ? 34 : 27, least, strong: true, .ink, width: room, height: foot - top(pen, share), lines: 30)
    }

    private func top(_ pen: Pen, _ share: CGFloat) -> CGFloat {
        if named(pen) { return pen.pad + 25 }
        return pen.isWide ? pen.pad : max(pen.pad, pen.h * share)
    }

    /// The day's line over the verse, where the card is wide and nothing else stands on it.
    private func named(_ pen: Pen) -> Bool {
        pen.isWide && !picture && pen.h >= 140 && text.count < 200
    }

    private func place(_ pen: Pen, _ room: CGFloat) -> Pen.Words {
        pen.stand(ref, 14, 12, strong: true, .quiet, width: room, height: 36, lines: 2)
    }

    private func label(_ pen: Pen, _ room: CGFloat) -> Pen.Words {
        pen.set(note, 11, .quiet, width: room, lines: 1)
    }

    /// The verse's place alone, as large as it goes, where the verse itself has no room to stand whole.
    private func placeAlone(_ pen: Pen) {
        let pad = pen.pad
        let room = pen.w - 2 * pad
        let over = pen.stand(name, 13, 11, .quiet, width: room, height: pen.h * 0.36, lines: 3)
        pen.put(over, pad, pad)
        let big = pen.stand(ref, 40, 12, strong: true, .ink, width: room, height: pen.h - 2 * pad - over.height - 6, lines: 3)
        pen.put(big, pad, pen.h - pad - big.height)
    }

    func picture(_ pen: Pen) {
        let share = self.share(pen)
        if share <= 0 { return }
        if pen.isWide {
            let across = pen.w * min(0.72, share + 0.16)
            pen.drawing(VerseFace.book, pen.box(pen.w - across, 0, across, pen.h), focus: CGPoint(x: pen.rtl ? 0.7 : 0.57, y: 0.5), melt: .start, from: 0, to: 0.55)
        } else {
            let tall = pen.h * min(0.62, share + 0.14)
            pen.drawing(VerseFace.book, CGRect(x: 0, y: 0, width: pen.w, height: tall), focus: CGPoint(x: 0.64, y: 0.5), melt: .foot, from: 0.5, to: 1)
        }
    }

    func words(_ pen: Pen) {
        let pad = pen.pad
        let share = self.share(pen)
        if share <= 0 && !verse(pen, share: 0, least: 10.5).whole {
            placeAlone(pen)
            return
        }
        let room = self.room(pen, share)
        var foot = pen.h - pad
        if !note.isEmpty {
            let says = label(pen, room)
            pen.put(says, pad, foot - says.height)
            foot -= says.height + 1
        }
        let place = self.place(pen, room)
        pen.put(place, pad, foot - place.height)
        foot -= place.height + max(6, pad * 0.5)
        if named(pen) {
            pen.cross(pen.rtl ? pen.w - pad - 5 : pad + 5, pad + 1, 14, width: 1.3, .ink)
            pen.put(pen.set(name, 13, .quiet, width: room - 20, lines: 1), pad + 18, pad)
        }
        let verse = self.verse(pen, share: share, least: 10.5)
        // The verse stands on its place, as a title stands on its line; without a picture over it, it begins at the top.
        pen.put(verse, pad, share > 0 ? foot - verse.height : top(pen, share))
    }
}

// MARK: - Pray now

/// The first screen of Today made small: the drawing of the hour, the
/// prayer's name, its minutes, and Begin. Once it is said today the button
/// gives way to a check, and when the next one is. A reader with a rule of
/// their own sees that, under the same three names.
struct PrayFace: Face {
    let target: String
    let title: String
    let line: String
    let begin: String
    let evening: Bool
    let done: Bool

    init(_ moment: Moment) {
        let words = moment.words
        let prayer = moment.prayer
        let name: String
        let minutes: String
        let next: String
        let mark: String?
        switch prayer {
        case .morning:
            name = words.text("morningPrayers", "Morning prayers")
            minutes = words.text("morningMinutes", "")
            next = words.text("afterMorning", "Midday prayers at 11 am")
            mark = moment.prayed?.morning
        case .midday:
            name = words.text("middayPrayers", "Midday prayers")
            minutes = words.text("middayMinutes", "")
            next = words.text("afterMidday", "Evening prayers at 5 pm")
            mark = moment.prayed?.midday
        case .evening:
            name = words.text("eveningPrayers", "Evening prayers")
            minutes = words.text("eveningMinutes", "")
            next = words.text("afterEvening", "Morning prayers tomorrow")
            mark = moment.prayed?.evening
        }
        done = mark != nil && mark == moment.key
        target = "pray/" + prayer.rawValue
        evening = prayer == .evening
        title = done ? words.text("prayedToday", "Prayed today") : name
        line = done ? next : minutes
        begin = done ? "" : words.text("begin", "Begin")
    }

    var says: [String] { [title, line] }

    /// The drawing Today has at this hour: the monk at first light, turned where the words are on his other side, or the church at night.
    func picture(_ pen: Pen) {
        let path = evening ? "public/today/evening.v2.webp" : pen.rtl ? "public/today/morning-wide.v2.webp" : "public/today/morning-wide-rtl.v2.webp"
        if pen.isWide {
            let across = pen.w * 0.62
            let focus = CGPoint(x: evening ? 0.6 : pen.rtl ? 0.34 : 0.66, y: evening ? 0.47 : 0.42)
            pen.drawing(path, pen.box(pen.w - across, 0, across, pen.h), focus: focus, melt: .start, from: 0, to: 0.5)
        } else {
            let tall = pen.h * (pen.isLarge ? 0.78 : 0.7)
            let focus = CGPoint(x: evening ? 0.62 : pen.rtl ? 0.34 : 0.66, y: evening ? 0.44 : 0.36)
            pen.drawing(path, CGRect(x: 0, y: 0, width: pen.w, height: tall), focus: focus, melt: .foot, from: 0.5, to: 1)
        }
    }

    func words(_ pen: Pen) {
        if pen.isWide { wide(pen) } else { tall(pen) }
    }

    private func wide(_ pen: Pen) {
        let pad = pen.pad
        let room = pen.w * 0.54 - pad
        let button = max(34, min(44, pen.h * 0.26))
        let foot = pen.h - pad
        if done {
            pen.round(pen.rtl ? pen.w - pad - button * 0.45 : pad + button * 0.45, pad + button * 0.45, button * 0.9, done: true)
            let next = pen.fit(line, 14, 11, .quiet, width: room, height: 36, lines: 2)
            pen.put(next, pad, foot - next.height)
            let name = pen.stand(title, 25, 14, strong: true, .ink, width: room, height: pen.h - 2 * pad - button - next.height - 10, lines: 3)
            pen.put(name, pad, foot - next.height - 3 - name.height)
            return
        }
        pen.button(begin, pad, foot - button, height: button, most: room)
        var name = pen.fit(title, 25, 14, strong: true, .ink, width: room, height: foot - button - 30 - pad, lines: 3)
        // A long name takes the line under it too.
        let timed = !line.isEmpty && name.whole
        if !timed { name = pen.stand(title, 25, 14, strong: true, .ink, width: room, height: foot - button - 6 - pad, lines: 3) }
        pen.put(name, pad, pad)
        if timed { pen.put(pen.set(line, 14, .quiet, width: room, lines: 1), pad, pad + name.height + 3) }
    }

    private func tall(_ pen: Pen) {
        let pad = pen.pad
        let large = pen.isLarge
        let mark = large ? 56 : max(32, min(42, pen.w * 0.24))
        let foot = pen.h - pad
        // The smallest card has no room for the arrow beside the words; the whole of it is a button all the same.
        let marked = done || !pen.tiny
        var room = pen.w - 2 * pad - (marked && !pen.tiny ? mark + 8 : 0)
        let x = pen.rtl ? pad + mark / 2 : pen.w - pad - mark / 2
        if marked { pen.round(x, pen.tiny ? pad + mark / 2 : foot - mark / 2, mark, done: done) }
        var under: CGFloat = 0
        if !line.isEmpty {
            let says = pen.fit(line, large ? 17 : 13, 10.5, .quiet, width: room, height: large ? 46 : 30, lines: 2)
            pen.put(says, pad, foot - says.height)
            under = says.height + 1
        }
        let most = pen.h * (pen.tiny ? 0.52 : 0.4)
        var name = pen.fit(title, large ? 30 : 19, 12, strong: true, .ink, width: room, height: most - under, lines: 3)
        if !name.whole {
            // A long word has the card's whole width, above the arrow.
            room = pen.w - 2 * pad
            if marked && !pen.tiny { under = max(under, mark + 4) }
            name = pen.stand(title, large ? 30 : 19, 12, strong: true, .ink, width: room, height: max(most - under, 34), lines: 3)
        }
        pen.put(name, pad, foot - under - name.height)
    }
}

// MARK: - Streak

/// The reader's flame, the count beside it as large as it will go, and the
/// last seven days, each kept day filled and checked; or the flame inside a
/// ring of seven, one part for each of those days.
struct StreakFace: Face {
    let moment: Moment
    let streak: ShownStreak
    let ring: Bool

    let target = "today"
    var says: [String] { [count + " " + label, line] }

    private var count: String { String(streak.count) }
    private var label: String { moment.words.text("dayStreak", "day streak") }
    private var line: String {
        streak.kept ? moment.words.text("keptToday", "Kept today.") : moment.words.text("keepIt", "Pray or read today to keep it.")
    }

    private func flame(_ pen: Pen, left: CGFloat, top: CGFloat, height: CGFloat) {
        guard let flame = Flame(streak.flame) ?? Flame.spark else { return }
        pen.flame(flame, kept: streak.kept, left: left, top: top, height: height)
    }

    func words(_ pen: Pen) {
        if ring { round(pen) } else { number(pen) }
    }

    private func number(_ pen: Pen) {
        let pad = pen.pad
        let wide = pen.isWide
        let large = pen.isLarge
        let room = pen.w - 2 * pad
        var foot = pen.h - pad
        foot -= week(pen, pad, foot, room, named: wide || large) + (wide ? 12 : 9)
        // The flame and the count stand on one line, as tall as what is left lets them.
        let says = pen.stand(label, large ? 24 : wide ? 20 : 17, 12, strong: true, .ink, width: wide ? room * 0.5 : room, height: wide ? 48 : 34, lines: wide ? 2 : 1)
        let tall = wide ? foot - pad : foot - pad - says.height - 2
        let flame = min(tall, wide ? 92 : pen.w * 0.5)
        let across = Pen.flameWidth(flame)
        let top = pad + (tall - flame) / 2
        self.flame(pen, left: pen.rtl ? pen.w - pad - across : pad - across * 0.05, top: top, height: flame)
        let start = pad + across + flame * 0.12
        var size = flame * 0.94
        let most = wide ? room * 0.36 : pen.w - pad - start
        while size > 18 && pen.wide(count, size, strong: true) > most { size -= 1 }
        let number = pen.set(count, size, strong: true, .red, width: pen.wide(count, size, strong: true) + 4, lines: 1)
        // A figure has no tail: it stands on the flame's own foot.
        pen.put(number, start, top + flame * 0.965 - number.base)
        if wide {
            let beside = start + number.width + 12
            let name = pen.stand(label, 20, 12, strong: true, .ink, width: pen.w - pad - beside, height: min(48, tall + 2), lines: 2)
            let keep = pen.fit(line, 14, 11, .quiet, width: pen.w - pad - beside, height: 38, lines: 2)
            let keeps = keep.whole && name.height + 3 + keep.height <= tall + 2
            let both = name.height + (keeps ? 3 + keep.height : 0)
            let from = pad + max(0, (tall - both) / 2)
            pen.put(name, beside, from)
            if keeps { pen.put(keep, beside, from + name.height + 3) }
        } else {
            pen.put(says, pad, foot - says.height)
        }
    }

    /// The last seven days, today last: kept is filled and checked, today not kept yet is a ring. Gives back its height.
    private func week(_ pen: Pen, _ pad: CGFloat, _ foot: CGFloat, _ room: CGFloat, named: Bool) -> CGFloat {
        let step = room / 7
        let size = min(named ? 26 : 20, step * 0.82)
        for i in 0..<7 {
            // The first mark begins where the words do, the last ends where the card's room does.
            let box = pen.box(pad + CGFloat(i) * (room - size) / 6, foot - size, size, size)
            if i < streak.week.count && streak.week[i] {
                pen.block(box, size / 2, .red)
                pen.check(box.minX, box.minY, size, width: size * 0.09, .ground)
            } else if i == 6 {
                pen.edge(box.insetBy(dx: 0.9, dy: 0.9), size / 2, width: 1.8, .red)
            } else {
                pen.block(box, size / 2, .fill)
            }
            if named {
                let day = CivilDay.adding(i - 6, to: moment.date)
                pen.middle(moment.weekdayShort(day), min(12, step * 0.34), i == 6 ? .ink : .quiet, x: box.midX, base: foot - size - 6)
            }
        }
        return size + (named ? 15 : 0)
    }

    private func round(_ pen: Pen) {
        let pad = pen.pad
        let wide = pen.isWide
        let large = pen.isLarge
        let foot = pen.h - pad
        let whole = count + " " + label
        var name = pen.fit(whole, large ? 24 : 17, 11, strong: true, .ink, width: pen.w - 2 * pad, height: 40, lines: 1)
        if !name.whole { name = pen.stand(whole, large ? 24 : 17, 11, strong: true, .ink, width: pen.w - 2 * pad, height: 40, lines: 2) }
        // Beside the words the ring leaves them half the card, and so stands lower than the card where that is nearly square.
        let size = wide ? min(pen.h - 2 * pad, pen.w * 0.48) : min(pen.w - 2 * pad, foot - name.height - 8 - pad)
        let left = wide ? (pen.rtl ? pen.w - pad - size : pad) : (pen.w - size) / 2
        let weight = max(6, size * 0.085)
        let middle = CGPoint(x: left + size / 2, y: (wide ? (pen.h - size) / 2 : pad) + size / 2)
        let gap: CGFloat = 17
        for i in 0..<7 {
            let kept = i < streak.week.count && streak.week[i]
            pen.arc(middle, (size - weight) / 2, from: gap / 2 + CGFloat(i) * 360 / 7, sweep: 360 / 7 - gap, width: weight, kept ? .red : .line)
        }
        let flame = size * 0.5
        self.flame(pen, left: middle.x - Pen.flameWidth(flame) / 2, top: middle.y - flame * 0.53, height: flame)
        if !wide {
            // The words under the ring stand in its middle, as the flame does.
            pen.put(name, (pen.w - name.reach) / 2, foot - name.height)
            return
        }
        let start = pad + size + 18
        let room = pen.w - pad - start
        let number = pen.figure(count, min(64, pen.h * 0.42), .red, width: room)
        let says = pen.stand(label, 19, 12, strong: true, .ink, width: room, height: 44, lines: 2)
        let keep = pen.fit(line, 14, 11, .quiet, width: room, height: 38, lines: 2)
        let keeps = keep.whole && number.height + says.height + 2 + keep.height <= pen.h - 2 * pad + 8
        let all = number.height + says.height + (keeps ? 2 + keep.height : 0)
        let top = max(pad - 4, (pen.h - all) / 2)
        pen.put(number, start, top)
        pen.put(says, start, top + number.height)
        if keeps { pen.put(keep, start, top + number.height + says.height + 2) }
    }
}

// MARK: - What is coming

/// The days to what is coming, as large as the card: the next fast, by the
/// lamp; the next great feast, by its icon or the church; the next Purify
/// update, by the door, with the last thirty days as a line that fills.
struct ComingFace: Face {
    static let lamp = "public/art/rule.v2.webp"

    let target: String
    /// "67", "Today" or "Soon".
    let figure: String
    /// "days", after a number.
    let unit: String
    let name: String
    let under: String
    let icon: WidgetIcon
    let path: String
    let focus: CGPoint
    /// How far the thirty days have run, 0 to 1, or nil for a face without the line.
    let run: CGFloat?

    private init(_ moment: Moment, target: String, days: Int?, name: String, under: String, icon: WidgetIcon, path: String, focus: CGPoint, run: CGFloat?) {
        self.target = target
        if let days = days, days > 0 {
            figure = String(days)
            unit = moment.unit(days)
        } else {
            figure = days == 0 ? moment.words.text("today0", "Today") : moment.words.text("soon", "Soon")
            unit = ""
        }
        self.name = name
        self.under = under
        self.icon = icon
        self.path = path
        self.focus = focus
        self.run = run
    }

    /// The next fast or great feast, from the day's entry in the table, which counts the days.
    static func church(_ moment: Moment, fast: Bool) -> ComingFace? {
        guard let next = fast ? moment.day?.nextFast : moment.day?.nextFeast, let days = next.days, days >= 0 else { return nil }
        return ComingFace(moment, target: "calendar", days: days, name: next.name ?? "", under: moment.dateLine(next.date), icon: WidgetIcon(next.icon, from: next.from),
                          path: fast ? lamp : "public/art/parish.v2.webp", focus: fast ? CGPoint(x: 0.53, y: 0.42) : CGPoint(x: 0.56, y: 0.4), run: nil)
    }

    /// The next Purify update, from what the app handed over.
    static func update(_ moment: Moment) -> ComingFace? {
        guard let update = moment.update else { return nil }
        // A date gone by means the app has newer word than this phone: until it
        // is opened, the update is coming "soon", as when no date is set.
        let days = moment.daysUntil(update.date).flatMap { $0 >= 0 ? $0 : nil }
        let name = update.name ?? ""
        return ComingFace(moment, target: "whats-new", days: days, name: name.isEmpty ? moment.words.text("nextUpdate", "Next update") : name,
                          under: update.version ?? "", icon: .none, path: "public/art/start.v2.webp", focus: CGPoint(x: 0.5, y: 0.5),
                          run: days.map { max(0, min(1, 1 - CGFloat($0) / 30)) })
    }

    var says: [String] { [name, unit.isEmpty ? figure : figure + " " + unit, under] }

    func picture(_ pen: Pen) {
        if !icon.isNone { return }
        if pen.isWide {
            let across = pen.w * 0.58
            pen.drawing(path, pen.box(pen.w - across, 0, across, pen.h), focus: focus, melt: .start, from: 0.12, to: 0.66)
        } else {
            let tall = pen.h * (pen.isLarge ? 0.7 : 0.62)
            pen.drawing(path, CGRect(x: 0, y: 0, width: pen.w, height: tall), focus: focus, melt: .foot, from: 0.36, to: 0.92)
        }
    }

    /// The feast's icon at the card's end, so tall. Gives back its width, or 0 when it could not be read.
    private func icon(_ pen: Pen, _ pad: CGFloat, _ tall: CGFloat) -> CGFloat {
        let across = tall * FramedIcon.shape
        return pen.icon(icon, pen.box(pen.w - pad - across, pad, across, tall), face: 0.42) ? across : 0
    }

    func words(_ pen: Pen) {
        let pad = pen.pad
        let wide = pen.isWide
        let large = pen.isLarge
        let counted = !unit.isEmpty
        var room = pen.w - 2 * pad
        var beside = room
        if !icon.isNone && wide {
            room -= icon(pen, pad, pen.h - 2 * pad) + 16
            beside = room
        } else if wide {
            room = pen.w * 0.58 - pad
            beside = room
        }
        var foot = pen.h - pad
        if let run = run {
            let tall: CGFloat = 5
            pen.block(pen.box(pad, foot - tall, room, tall), tall / 2, .line)
            if run > 0 { pen.block(pen.box(pad, foot - tall, max(tall, room * run), tall), tall / 2, .accent) }
            foot -= tall + (wide || large ? 10 : 7)
        }
        let stands = icon.isNone && !wide
        let most = pen.h * (large ? 0.3 : stands ? 0.25 : 0.34)
        let size = large ? 28 : wide ? min(21, pen.h * 0.15) : 18
        var title = pen.fit(name, size, 11.5, strong: true, .ink, width: room, height: most, lines: large ? 4 : 3)
        // A long name takes its date's room too, and the smallest card has the name alone.
        let dated = !under.isEmpty && title.whole && !pen.tiny
        if !dated { title = pen.fit(name, size, 10.5, strong: true, .ink, width: room, height: most + 17, lines: 4) }
        if !title.whole { title = pen.fit(name, size, 9.5, strong: true, .ink, width: room, height: foot - pad - (wide ? 30 : 24), lines: 6) }
        if dated {
            let says = pen.fit(under, large ? 17 : wide ? 14 : 13, 11, .quiet, width: room, height: 36, lines: 2)
            pen.put(says, pad, foot - says.height)
            foot -= says.height + 2
        }
        pen.put(title, pad, foot - title.height)
        foot -= title.height
        if stands { foot -= large ? 8 : 5 }
        if !icon.isNone && !wide {
            // The icon stands clear above the name, and gives way to it where there is no room for both, and to the figure half the card.
            let tall = min(pen.h * (large ? 0.52 : 0.46), room * 0.5 / FramedIcon.shape, foot - pad - 6)
            if tall >= 34 { beside = room - icon(pen, pad, tall) - 8 }
        }
        figure(pen, pad, foot, beside, stands: stands, counted: counted)
    }

    /// Under a drawing the figure stands on its title; beside one, or by an icon, it takes the card's head.
    private func figure(_ pen: Pen, _ pad: CGFloat, _ foot: CGFloat, _ beside: CGFloat, stands: Bool, counted: Bool) {
        let large = pen.isLarge
        var size = stands ? pen.h * (large ? 0.24 : counted ? 0.3 : 0.2) : min(large ? 120 : 84, (foot - pad) * (counted ? 1.06 : 0.62))
        while size > 14 && pen.wide(figure, size, strong: true) > beside { size -= 1 }
        let across = pen.wide(figure, size, strong: true)
        let big = pen.set(figure, size, strong: true, .ink, width: across + 4, lines: 1)
        // A figure has no tail and little head, so its own height is what stands in the room, and not its line's.
        let cap = size * 0.7
        let base = stands ? foot - (counted ? 0 : size * 0.2) : pad + cap + max(0, (foot - pad - cap) * (counted ? 0.3 : 0.4))
        pen.put(big, pad - size * 0.045, base - big.base)
        if unit.isEmpty { return }
        let start = pad + across + 5
        let small = max(12, min(large ? 20 : 15, size * 0.25))
        let left = pad + beside - start
        if pen.wide(unit, small, strong: false) > left + 2 { return }
        // Over the drawing's foot the quiet color would be too faint.
        let word = pen.set(unit, small, stands ? .ink : .quiet, width: left + 6, lines: 1)
        pen.put(word, start, base - word.base)
    }
}

// MARK: - My saint

/// The reader's own patron saint: the icon as large as the card lets it be,
/// whole in its frame, the name on the ground beside it or under it, and the
/// days to the name day, which says so on the day itself.
struct SaintFace: Face {
    /// Under this height a wide card has room for the name and the count alone.
    private static let low: CGFloat = 132

    let target: String
    let eyebrow: String
    let name: String
    let icon: WidgetIcon
    let line: String
    let date: String
    let today: Bool

    init(moment: Moment, patron: HandedPatron, name: String) {
        // The name day may have gone by with the app not opened since: the app
        // handed over the one after it too, so that is counted to (note 85).
        var on = patron.nameDay
        var days = moment.daysUntil(on)
        if let gone = days, gone < 0, let next = moment.daysUntil(patron.nameDayAfter), next >= 0 {
            on = patron.nameDayAfter
            days = next
        }
        target = WidgetTap.saint(patron.slug ?? "")
        eyebrow = moment.words.text("mySaint", "My saint")
        self.name = name
        icon = WidgetIcon(patron.icon, from: patron.from)
        today = days == 0
        date = (days ?? -1) < 0 ? "" : moment.dateLine(on)
        if let days = days {
            if days < 0 {
                line = moment.openToRefresh
            } else if days == 0 {
                line = moment.words.text("nameDayToday", "Name day today")
            } else {
                let form = moment.words.form("nameDayForms", days) ?? moment.words.text("nameDayIn", days == 1 ? "Name day in {n} day" : "Name day in {n} days")
                line = form.replacingOccurrences(of: "{n}", with: String(days))
            }
        } else {
            line = ""
        }
    }

    var says: [String] { [eyebrow, name, line] }

    func words(_ pen: Pen) {
        let pad = pen.pad
        if pen.isWide {
            let tall = pen.h - 2 * pad
            let across = min(tall * 0.8, pen.w * 0.4)
            let start = pen.icon(icon, pen.box(pad, pad, across, tall), face: 0.28) ? pad + across + max(14, pad) : pad
            let room = pen.w - start - pad
            var top = pad + 1
            if pen.h >= SaintFace.low {
                let over = pen.set(eyebrow, 13, .quiet, width: room, lines: 1)
                pen.put(over, start, top)
                top += over.height + 4
            }
            let foot = pen.h - pad - 1 - day(pen, start, pen.h - pad - 1, room, 14)
            pen.put(pen.stand(name, 26, 13, strong: true, .ink, width: room, height: foot - 6 - top, lines: 5), start, top)
            return
        }
        if pen.tiny {
            // The smallest card is the icon itself, as one hangs on a wall. Its name is heard, and is a tap away.
            let across = min(pen.w - 2 * pad, (pen.h - 2 * pad) * 0.84)
            if pen.icon(icon, pen.box((pen.w - across) / 2, pad, across, pen.h - 2 * pad), face: 0.28) { return }
        }
        let large = pen.isLarge
        let room = pen.w - 2 * pad
        var foot = pen.h - pad
        foot -= day(pen, pad, foot, room, large ? 17 : 13) + 2
        let says = pen.stand(name, large ? 30 : 19, 12, strong: true, .ink, width: room, height: pen.h * (icon.isNone ? 0.6 : 0.27), lines: icon.isNone ? 5 : 2)
        pen.put(says, pad, foot - says.height)
        foot -= says.height + (large ? 16 : 8)
        // The icon stands upright, as icons do, at the end of the card's head; what the card is for stands before it.
        let tall = foot - pad
        let across = min(tall * 0.82, room * 0.62)
        let left = pen.icon(icon, pen.box(pen.w - pad - across, pad, across, tall), face: 0.28) ? room - across - 8 : room
        if left < 30 { return }
        let over = pen.fit(eyebrow, large ? 17 : 13, 9.5, .quiet, width: left, height: tall, lines: 4)
        if over.whole { pen.put(over, pad, pad) }
    }

    /// The name day, its foot on `foot`: the count, or on the day itself the accent's own plate. Gives back its height.
    private func day(_ pen: Pen, _ start: CGFloat, _ foot: CGFloat, _ room: CGFloat, _ size: CGFloat) -> CGFloat {
        if line.isEmpty { return 0 }
        if today {
            let tall = size * 2.1
            var s = size
            while s > 9 && pen.wide(line, s, strong: true) > room - tall { s -= 0.5 }
            let box = pen.box(start, foot - tall, min(room, pen.wide(line, s, strong: true) + tall), tall)
            pen.block(box, tall * 0.34, .accent)
            pen.middle(line, s, strong: true, .on, x: box.midX, base: box.midY + s * 0.345)
            return tall
        }
        let roomy = pen.isWide && pen.h >= SaintFace.low
        let whole = date.isEmpty || !roomy ? line : date + "\n" + line
        var says = pen.fit(whole, size, 10.5, .quiet, width: room, height: size * 3.9, lines: roomy ? 3 : 1)
        // One line of its own if it stands whole so; else as many as it takes.
        if !says.whole { says = pen.stand(whole, size, 10.5, .quiet, width: room, height: size * 3.9, lines: 3) }
        pen.put(says, start, foot - says.height)
        return says.height
    }
}

// MARK: - The prayer corner (its key is still "mosaic", the name it was placed under)

/// Widgets that are there to be looked at: in a season of the Church its icon
/// with the season's greeting, on every other day one of the app's own
/// drawings, a new one each day; or the cross alone; or the lamp, lit.
enum CornerFace {
    /// The app's drawings in the order they turn, and the place in each that is never cut (across and down).
    private static let drawings: [(String, CGFloat, CGFloat)] = [
        ("start", 0.5, 0.52), ("saints", 0.66, 0.45), ("history", 0.55, 0.45), ("reading", 0.6, 0.55), ("walkthroughs", 0.45, 0.45), ("theology", 0.52, 0.3),
        ("parish", 0.56, 0.4), ("chat", 0.55, 0.45), ("chants", 0.5, 0.5), ("calendar", 0.5, 0.45), ("councils", 0.5, 0.55), ("plus", 0.5, 0.5),
    ]

    static func face(_ moment: Moment, look: String) -> Face {
        if look == "cross" { return CrossFace(name: moment.words.text("variant.mosaic.cross", "The cross")) }
        if look == "lampada" {
            return DrawingFace(name: moment.words.text("variant.mosaic.lampada", "The lampada"), path: ComingFace.lamp, focus: CGPoint(x: 0.52, y: 0.5))
        }
        if let season = moment.day?.season, let theme = season.theme, !theme.isEmpty {
            return SeasonFace(
                title: moment.words.text("season." + theme + ".title", season.title ?? ""),
                line: moment.words.text("season." + theme + ".line", season.line ?? ""),
                icon: WidgetIcon(season.icon, from: season.from),
                path: "public/art/" + (theme == "lent" ? "walkthroughs" : "parish") + ".v2.webp"
            )
        }
        let turn = drawings[CivilDay.number(moment.date) % drawings.count]
        return DrawingFace(name: moment.words.text("variant.mosaic.season", "The season"), path: "public/art/" + turn.0 + ".v2.webp", focus: CGPoint(x: turn.1, y: turn.2))
    }

    /// One drawing, edge to edge.
    struct DrawingFace: Face {
        let name: String
        let path: String
        let focus: CGPoint

        let target = "today"
        var says: [String] { [name] }

        func picture(_ pen: Pen) { pen.drawing(path, pen.all, focus: focus) }
        func words(_ pen: Pen) {}
    }

    /// The cross alone, in the look's ink on its ground.
    struct CrossFace: Face {
        let name: String

        let target = "today"
        var says: [String] { [name] }

        func words(_ pen: Pen) {
            let tall = min(pen.h * 0.62, pen.w * 0.8)
            pen.cross(pen.w / 2, (pen.h - tall) / 2, tall, width: tall * 0.062, .ink)
        }
    }

    /// A season of the Church: its icon, and its greeting on the ground beside it or under it.
    struct SeasonFace: Face {
        let title: String
        let line: String
        let icon: WidgetIcon
        /// What stands for a season that has no icon in the app: the road in Lent, the church on the others.
        let path: String

        let target = "today"
        var says: [String] { [title, line] }

        func picture(_ pen: Pen) {
            if !icon.isNone { return }
            let focus = CGPoint(x: 0.45, y: 0.45)
            if pen.isWide {
                let across = pen.w * 0.66
                pen.drawing(path, pen.box(pen.w - across, 0, across, pen.h), focus: focus, melt: .start, from: 0, to: 0.5)
            } else {
                pen.drawing(path, CGRect(x: 0, y: 0, width: pen.w, height: pen.h * 0.74), focus: focus, melt: .foot, from: 0.5, to: 1)
            }
        }

        func words(_ pen: Pen) {
            let pad = pen.pad
            let large = pen.isLarge
            if pen.isWide {
                var start = pad
                var room = pen.w * 0.5 - pad
                if !icon.isNone {
                    let tall = pen.h - 2 * pad
                    if pen.icon(icon, pen.box(pad, pad, tall * 0.84, tall), face: 0.45) { start = pad + tall * 0.84 + max(14, pad) }
                    room = pen.w - start - pad
                }
                let under = pen.stand(line, 15, 11, .quiet, width: room, height: 40, lines: 2)
                let over = pen.stand(title, 30, 14, strong: true, .ink, width: room, height: pen.h - 2 * pad - under.height - 4, lines: 4)
                let top = (pen.h - over.height - 4 - under.height) / 2
                pen.put(over, start, top)
                pen.put(under, start, top + over.height + 4)
                return
            }
            let room = pen.w - 2 * pad
            let under = pen.stand(line, large ? 17 : 13, 11, .quiet, width: room, height: large ? 44 : 30, lines: 2)
            var foot = pen.h - pad
            pen.put(under, pad, foot - under.height)
            foot -= under.height + 1
            let over = pen.stand(title, large ? 32 : 19, 12, strong: true, .ink, width: room, height: pen.h * 0.28, lines: 3)
            pen.put(over, pad, foot - over.height)
            foot -= over.height + (large ? 14 : 8)
            // Smaller than this an icon is a stamp: the words have the card.
            let tall = foot - pad
            if icon.isNone || tall < 32 { return }
            let across = min(tall * 0.82, room * 0.7)
            pen.icon(icon, pen.box(pen.w - pad - across, pad, across, tall), face: 0.42)
            let mark = min(tall * 0.46, large ? 64 : 34)
            pen.cross(pen.rtl ? pen.w - pad - mark * 0.37 : pad + mark * 0.37, pad + 1, mark, width: mark * 0.062, .ink)
        }
    }
}

// MARK: - Remember the verse

/// One of the reader's saved verses a day, at its step, as the card on Today
/// asks it: a covered word is a quiet plate as wide as the word, so the verse
/// keeps its shape, and three marks say which step it is.
struct RememberFace: Face {
    let eyebrow: String
    let ref: String
    let words: String
    let line: String
    let step: Int
    let done: Bool

    let target = "today"

    init(moment: Moment, face: HandedRememberDay, ref: String) {
        eyebrow = moment.words.text("rememberTitle", "Remember the verse")
        self.ref = ref
        words = (face.words ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        line = face.line ?? ""
        step = face.step ?? 0
        done = face.done == true
    }

    var says: [String] {
        [eyebrow, ref, words.replacingOccurrences(of: "_+", with: "…", options: .regularExpression), line]
    }

    func words(_ pen: Pen) {
        let pad = pen.pad
        let wide = pen.w >= 240
        let large = pen.isLarge
        let room = pen.w - 2 * pad
        let shown = !words.isEmpty && fits(pen, room, lined: false)
        // The head: the verse's place, and how far the reader has come with it.
        var marks: CGFloat = 0
        let headSize: CGFloat = large ? 24 : wide ? 18 : 16
        if done {
            marks = headSize * 1.5
            pen.round(pen.rtl ? pad + marks / 2 : pen.w - pad - marks / 2, pad + marks / 2, marks, done: true)
        } else if step > 0 && shown {
            marks = wide ? 60 : 34
            let each = (marks - 8) / 3
            for i in 0..<3 {
                pen.block(pen.box(pen.w - pad - marks + CGFloat(i) * (each + 4), pad + headSize * 0.5, each, 4), 2, i < step ? .accent : .line)
            }
        }
        if !shown {
            fromMemory(pen, pad, room)
            return
        }
        let head = pen.stand(ref, headSize, 11.5, strong: true, .ink, width: room - marks - 8, height: headSize * 2.8, lines: 2)
        pen.put(head, pad, pad)
        let top = pad + head.height + (wide ? 8 : 6)
        let foot = pen.h - pad
        let most: CGFloat = large ? 32 : 26
        if wide && !line.isEmpty && fits(pen, room, lined: true) {
            let says = pen.fit(line, large ? 15 : 13, 11, .quiet, width: room, height: 32, lines: 2)
            let body = pen.fit(words, most, 13, .ink, width: room, height: foot - says.height - 8 - top, lines: 30)
            // The line gives way where it would leave the verse too small to read, or cut.
            if says.whole && body.whole {
                pen.put(says, pad, foot - says.height)
                pen.put(body, pad, top)
                return
            }
        }
        pen.put(pen.stand(words, most, 10.5, .ink, width: room, height: foot - top, lines: 30), pad, top)
    }

    /// Whether the verse has room to stand whole, at letters that can be read.
    private func fits(_ pen: Pen, _ room: CGFloat, lined: Bool) -> Bool {
        let taken = (lined ? 58 : pen.w >= 240 ? 33 : 27) + 2 * pen.pad
        return pen.fit(words, 11, 10.5, .ink, width: room, height: pen.h - taken, lines: 30).whole
    }

    /// No words to show, or no room for them: the verse's place alone, as large as it goes, and what to do.
    private func fromMemory(_ pen: Pen, _ pad: CGFloat, _ room: CGFloat) {
        let over = pen.stand(eyebrow, 13, 11, .quiet, width: room, height: 34, lines: 2)
        pen.put(over, pad, pad)
        var foot = pen.h - pad
        let says = pen.fit(line, pen.isLarge ? 17 : 14, 11, .quiet, width: room, height: pen.h * 0.3, lines: 3)
        // The line asks for what the card shows: with the words left out for want of room it would ask for nothing.
        if words.isEmpty && says.whole {
            pen.put(says, pad, foot - says.height)
            foot -= says.height + 4
        }
        let place = pen.stand(ref, 44, 14, strong: true, .ink, width: room, height: foot - pad - over.height - 6, lines: 3)
        pen.put(place, pad, foot - place.height)
    }
}
