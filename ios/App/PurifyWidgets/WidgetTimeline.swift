import Foundation
import WidgetKit

/// One moment of one widget: what it shows from `date` until the next entry.
struct PurifyEntry: TimelineEntry {
    let date: Date
    let family: PurifyFamily
    let look: String
    let moment: Moment
}

// MARK: - Timelines

/// When each widget turns over. Every widget gets an entry for now and one
/// for the next local midnight, so the new day's saint is there the moment
/// the day begins even if the phone asks late for the next timeline. Pray
/// now adds the hours the prayer turns at, today's still to come and the next
/// day's, so a late phone never leaves the evening standing in the morning.
/// The rotating Today face adds a step every twenty minutes: iOS does not let
/// a widget animate on its own, so it turns as its entries change.
enum Timelines {
    static let rotationStep: TimeInterval = 20 * 60

    static func entry(_ family: PurifyFamily, look: String, at date: Date, in context: TimelineProviderContext) -> PurifyEntry {
        PurifyEntry(date: date, family: family, look: look, moment: Moment.at(date))
    }

    static func timeline(_ family: PurifyFamily, look: String, in context: TimelineProviderContext) -> Timeline<PurifyEntry> {
        let now = Date()
        let midnight = CivilDay.nextMidnight(after: now)
        var dates: [Date] = [now]
        var policy: TimelineReloadPolicy = .atEnd

        if family == .pray {
            dates += CivilDay.turns(of: now).filter { $0 > now }
        }

        let homeScreen = context.family == .systemSmall || context.family == .systemMedium || context.family == .systemLarge
        if family == .today && look == "rotating" && homeScreen {
            let start = (now.timeIntervalSinceReferenceDate / rotationStep).rounded(.down) * rotationStep + rotationStep
            var next = Date(timeIntervalSinceReferenceDate: start)
            var added = 0
            while next < midnight && added < 36 {
                dates.append(next)
                next = next.addingTimeInterval(rotationStep)
                added += 1
            }
            // Twelve hours of steps at most; past them, ask for a fresh
            // timeline rather than standing still until midnight.
            if next < midnight {
                policy = .after(next)
            }
        }

        dates.append(midnight)
        if family == .pray {
            dates += CivilDay.turns(of: midnight)
            // A fresh timeline at midnight all the same: these are for a phone that is late to ask.
            policy = .after(midnight)
        }
        let entries = dates.map { date in Timelines.entry(family, look: look, at: date, in: context) }
        return Timeline(entries: entries, policy: policy)
    }
}

/// The provider for every widget without a chosen look: the families with
/// one look on every iOS, and every family on iOS 16, where Edit Widget has
/// no looks to offer. iOS 17 and newer use LookIntents.swift.
struct LookProvider: TimelineProvider {
    let family: PurifyFamily
    let look: String

    func placeholder(in context: Context) -> PurifyEntry {
        Timelines.entry(family, look: look, at: Date(), in: context)
    }

    func getSnapshot(in context: Context, completion: @escaping (PurifyEntry) -> Void) {
        completion(Timelines.entry(family, look: look, at: Date(), in: context))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<PurifyEntry>) -> Void) {
        completion(Timelines.timeline(family, look: look, in: context))
    }
}
