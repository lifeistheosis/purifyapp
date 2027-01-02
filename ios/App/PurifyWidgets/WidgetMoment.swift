import Foundation

// What one widget shows at one moment, read from the day table and from what
// the app handed over. Nothing here knows WidgetKit, so the faces can be
// compiled and looked at without a Mac.

/// The families of docs/WIDGETS.md: the seven of 1.6, and Remember the verse
/// from 1.9. Each is one entry in the widget gallery; its looks are chosen in
/// Edit Widget on iOS 17 and newer, and iOS 16 shows each family's first look.
enum PurifyFamily: String {
    case verse, today, pray, streak, countdown, saint, mosaic, remember

    var kind: String { "net.purifyapp.purify.widget." + rawValue }

    /// The look a widget wears until the reader picks another, the first in
    /// the family's list, as on Android (WidgetVariants).
    var firstLook: String {
        switch self {
        case .verse: return "minimal"
        case .today: return "day"
        case .streak: return "number"
        case .countdown: return "fast"
        case .mosaic: return "season"
        case .pray, .saint, .remember: return "default"
        }
    }
}

/// Everything the widgets know at one moment, read from the day table and
/// from what the app handed over.
struct Moment {
    let date: Date
    /// The civil day `date` falls on, here: the table's key.
    let key: String
    let words: Words
    /// The day in the reader's own reckoning, or nil when the table has none.
    let day: ChurchDay?
    let verse: DayVerse?
    /// Seven civil days from today, for the week face and the lock screen.
    let week: [WeekDay]
    let streak: HandedStreak?
    let prayed: HandedPrayed?
    let patron: HandedPatron?
    let update: HandedUpdate?
    /// The look the reader wears in the app.
    let look: HandedLook?
    /// Remember the verse's face for this civil day (1.9), when the app
    /// handed one over for it.
    let remember: HandedRememberDay?
    /// The reader has saved no verse to remember.
    let rememberNone: Bool

    static func at(_ date: Date) -> Moment {
        let table = DayTableFile.read()
        let handed = Handed.read()
        let key = CivilDay.key(date)

        var week: [WeekDay] = []
        for offset in 0..<7 {
            let when = CivilDay.adding(offset, to: date)
            let whenKey = CivilDay.key(when)
            let entry = table?.days[whenKey]
            let day = entry?.side(handed.calendarStyle)
            week.append(WeekDay(id: whenKey, date: when, saint: day?.saint ?? "", isFast: day?.isFast ?? false, isToday: offset == 0))
        }

        let entry = table?.days[key]
        return Moment(
            date: date,
            key: key,
            words: handed.words,
            day: entry?.side(handed.calendarStyle),
            // In the app's language when the table carries the verse in it
            // (TEMPORARY, lib/today/machineVerse.ts), else the English.
            verse: entry?.verse?.shown(in: handed.words.table["language"]),
            week: week,
            streak: handed.streak,
            prayed: handed.prayed,
            patron: handed.patron,
            update: handed.update,
            look: handed.look,
            remember: handed.remember?.days?[key],
            rememberNone: handed.remember?.none == true
        )
    }
}

struct WeekDay: Identifiable {
    let id: String
    let date: Date
    let saint: String
    let isFast: Bool
    let isToday: Bool
}

/// The streak as a widget may show it. Only the app keeps the streak, so a
/// widget repeats the app's last word and never works one out: the count it
/// wrote today, or yesterday's when yesterday was kept (it still stands until
/// tonight). Anything older is too stale to repeat.
struct ShownStreak {
    let count: Int
    let kept: Bool
    /// The last seven days, oldest first, today last.
    let week: [Bool]
    /// The reader's own flame, or nil until the app has said it.
    let flame: HandedFlame?

    var keptThisWeek: Int {
        week.prefix(7).filter { $0 }.count
    }
}

extension Moment {
    var currentStreak: ShownStreak? {
        guard let streak = streak, let count = streak.count, let on = streak.on else { return nil }
        // The last seven the app sent, set against the end: today is last.
        let sent = (streak.week ?? []).suffix(7)
        let week = Array(repeating: false, count: 7 - sent.count) + sent
        if on == key {
            return ShownStreak(count: count, kept: streak.keptToday ?? false, week: week, flame: streak.flame)
        }
        let yesterday = CivilDay.key(CivilDay.adding(-1, to: date))
        if on == yesterday && streak.keptToday == true {
            // The week moves on a day, as on Android: yesterday's seven, the
            // oldest dropped, and today not kept yet as the last dash.
            let moved = Array(week.dropFirst()) + [false]
            return ShownStreak(count: count, kept: false, week: moved, flame: streak.flame)
        }
        return nil
    }

    /// The fast's badge in the reader's language, falling back to the
    /// table's English.
    var fastBadge: String {
        guard let day = day else { return "" }
        let english = day.fastLabel ?? ""
        guard let rule = day.fastRule, !rule.isEmpty else { return english }
        return words.text("fast." + rule, english)
    }

    func weekdayShort(_ when: Date) -> String {
        words.listItem("weekdaysShort", CivilDay.weekdayIndex(when), CivilDay.calendar.shortWeekdaySymbols)
    }

    /// "W", the language's own shortest name for the day: in Arabic every longer one begins with the same letter.
    func weekdayLetter(_ when: Date) -> String {
        let own = words.listItem("weekdaysNarrow", CivilDay.weekdayIndex(when), [])
        return own.isEmpty ? String(weekdayShort(when).prefix(1)) : own
    }

    /// "Wednesday", in the app's language.
    func weekdayLong(_ when: Date) -> String {
        words.listItem("weekdaysLong", CivilDay.weekdayIndex(when), CivilDay.calendar.weekdaySymbols)
    }

    func monthLong(_ when: Date) -> String {
        words.listItem("monthsLong", CivilDay.monthIndex(when), CivilDay.calendar.monthSymbols)
    }

    /// "October 17" as the app's language writes a day of a month: its own order, and its own form of the month's name.
    func dayOfMonth(_ when: Date) -> String {
        let number = String(CivilDay.dayOfMonth(when))
        let pattern = words.listItem("monthDays", CivilDay.monthIndex(when), [])
        return pattern.contains("{d}") ? pattern.replacingOccurrences(of: "{d}", with: number) : monthLong(when) + " " + number
    }

    /// "November 15" for a YYYY-MM-DD key, or "" when there is none.
    func dateLine(_ key: String?) -> String {
        guard let when = CivilDay.date(key) else { return "" }
        return dayOfMonth(when)
    }

    /// Civil days from this moment to a YYYY-MM-DD key.
    func daysUntil(_ key: String?) -> Int? {
        guard let when = CivilDay.date(key) else { return nil }
        return CivilDay.days(from: date, to: when)
    }

    /// The unit after a count, in the form the number takes. What an app from
    /// before the forms handed over has "day" for one and "days" for the rest.
    func unit(_ count: Int) -> String {
        if let form = words.form("daysForms", count) { return form }
        let days = words.text("days", "days")
        if count != 1 { return days }
        return words.text("day", days == "days" ? "day" : days)
    }

    var openToRefresh: String {
        words.text("openToRefresh", "Open Purify to refresh")
    }

    /// The prayer this moment calls for. What an app from before the midday
    /// prayers handed over has no word for them, and stays on the phone after
    /// an update until the app is opened once: until then the morning stands
    /// until the evening, as it did, and the card keeps the reader's language.
    var prayer: DayPrayer {
        let prayer = CivilDay.prayer(at: date)
        let handed = !words.text("morningPrayers", "").isEmpty
        if prayer == .midday && handed && words.text("middayPrayers", "").isEmpty {
            return .morning
        }
        return prayer
    }
}
