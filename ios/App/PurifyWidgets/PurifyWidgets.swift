import SwiftUI
import WidgetKit

/// Purify's home screen and lock screen widgets: the seven families of
/// docs/WIDGETS.md, each one entry in the widget gallery, in the Night look of
/// the approved mock. The lock screen widgets (iOS 16 and newer) belong to
/// the families they show: the streak ring to Streak, the verse to Verse, the
/// days to the next fast to Countdown, the saint and the fast to Today.
@main
struct PurifyWidgetBundle: WidgetBundle {
    var body: some Widget {
        VerseWidget()
        TodayWidget()
        PrayNowWidget()
        StreakWidget()
        CountdownWidget()
        MySaintWidget()
        MosaicWidget()
        RememberWidget()
    }
}

// A family's looks are picked in Edit Widget on iOS 17 and newer, through an
// App Intent configuration (LookIntents.swift). iOS 16 has nothing of the
// kind for these widgets, so there each wears its first look. Returning a
// different configuration under `if #available` is Swift's own provision for
// exactly this case (SE-0360), and both carry the same kind, so a widget
// placed on iOS 16 keeps its place after the phone moves to iOS 17.
//
// contentMarginsDisabled: from iOS 17 the system pads every widget by itself.
// A face keeps its own space inside its edge (Pen.pad), so it looks the same
// on every iOS.

struct VerseWidget: Widget {
    var body: some WidgetConfiguration {
        if #available(iOS 17.0, *) {
            return AppIntentConfiguration(
                kind: PurifyFamily.verse.kind,
                intent: VerseLookIntent.self,
                provider: VerseLookProvider()
            ) { entry in
                PurifyWidgetView(entry: entry)
            }
            .configurationDisplayName("Verse of the Day")
            .description("The day's verse, alone or with a picture.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular])
            .contentMarginsDisabled()
        }
        return StaticConfiguration(
            kind: PurifyFamily.verse.kind,
            provider: LookProvider(family: .verse, look: PurifyFamily.verse.firstLook)
        ) { entry in
            PurifyWidgetView(entry: entry)
        }
        .configurationDisplayName("Verse of the Day")
        .description("The day's verse, alone or with a picture.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular])
    }
}

struct TodayWidget: Widget {
    var body: some WidgetConfiguration {
        if #available(iOS 17.0, *) {
            return AppIntentConfiguration(
                kind: PurifyFamily.today.kind,
                intent: TodayLookIntent.self,
                provider: TodayLookProvider()
            ) { entry in
                PurifyWidgetView(entry: entry)
            }
            .configurationDisplayName("Today in the Church")
            .description("The saint and the fast of the day, the week, or a card that turns by itself.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular, .accessoryInline])
            .contentMarginsDisabled()
        }
        return StaticConfiguration(
            kind: PurifyFamily.today.kind,
            provider: LookProvider(family: .today, look: PurifyFamily.today.firstLook)
        ) { entry in
            PurifyWidgetView(entry: entry)
        }
        .configurationDisplayName("Today in the Church")
        .description("The saint and the fast of the day, the week, or a card that turns by itself.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular, .accessoryInline])
    }
}

struct PrayNowWidget: Widget {
    var body: some WidgetConfiguration {
        if #available(iOS 17.0, *) {
            return StaticConfiguration(
                kind: PurifyFamily.pray.kind,
                provider: LookProvider(family: .pray, look: PurifyFamily.pray.firstLook)
            ) { entry in
                PurifyWidgetView(entry: entry)
            }
            .configurationDisplayName("Pray now")
            .description("The prayers of this hour, one tap to begin.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
            .contentMarginsDisabled()
        }
        return StaticConfiguration(
            kind: PurifyFamily.pray.kind,
            provider: LookProvider(family: .pray, look: PurifyFamily.pray.firstLook)
        ) { entry in
            PurifyWidgetView(entry: entry)
        }
        .configurationDisplayName("Pray now")
        .description("The prayers of this hour, one tap to begin.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

struct StreakWidget: Widget {
    var body: some WidgetConfiguration {
        if #available(iOS 17.0, *) {
            return AppIntentConfiguration(
                kind: PurifyFamily.streak.kind,
                intent: StreakLookIntent.self,
                provider: StreakLookProvider()
            ) { entry in
                PurifyWidgetView(entry: entry)
            }
            .configurationDisplayName("Streak")
            .description("Your streak and the week, as a number or a ring.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular])
            .contentMarginsDisabled()
        }
        return StaticConfiguration(
            kind: PurifyFamily.streak.kind,
            provider: LookProvider(family: .streak, look: PurifyFamily.streak.firstLook)
        ) { entry in
            PurifyWidgetView(entry: entry)
        }
        .configurationDisplayName("Streak")
        .description("Your streak and the week, as a number or a ring.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular])
    }
}

struct CountdownWidget: Widget {
    var body: some WidgetConfiguration {
        if #available(iOS 17.0, *) {
            return AppIntentConfiguration(
                kind: PurifyFamily.countdown.kind,
                intent: CountdownLookIntent.self,
                provider: CountdownLookProvider()
            ) { entry in
                PurifyWidgetView(entry: entry)
            }
            .configurationDisplayName("Countdown")
            .description("Days to the next fast, the next great feast, or the next Purify update.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular])
            .contentMarginsDisabled()
        }
        return StaticConfiguration(
            kind: PurifyFamily.countdown.kind,
            provider: LookProvider(family: .countdown, look: PurifyFamily.countdown.firstLook)
        ) { entry in
            PurifyWidgetView(entry: entry)
        }
        .configurationDisplayName("Countdown")
        .description("Days to the next fast, the next great feast, or the next Purify update.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular])
    }
}

struct MySaintWidget: Widget {
    var body: some WidgetConfiguration {
        if #available(iOS 17.0, *) {
            return StaticConfiguration(
                kind: PurifyFamily.saint.kind,
                provider: LookProvider(family: .saint, look: PurifyFamily.saint.firstLook)
            ) { entry in
                PurifyWidgetView(entry: entry)
            }
            .configurationDisplayName("My saint")
            .description("Your patron saint and the days to your name day.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
            .contentMarginsDisabled()
        }
        return StaticConfiguration(
            kind: PurifyFamily.saint.kind,
            provider: LookProvider(family: .saint, look: PurifyFamily.saint.firstLook)
        ) { entry in
            PurifyWidgetView(entry: entry)
        }
        .configurationDisplayName("My saint")
        .description("Your patron saint and the days to your name day.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

struct MosaicWidget: Widget {
    var body: some WidgetConfiguration {
        if #available(iOS 17.0, *) {
            return AppIntentConfiguration(
                kind: PurifyFamily.mosaic.kind,
                intent: MosaicLookIntent.self,
                provider: MosaicLookProvider()
            ) { entry in
                PurifyWidgetView(entry: entry)
            }
            .configurationDisplayName("Prayer corner")
            .description("The season, the cross, or the lampada.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
            .contentMarginsDisabled()
        }
        return StaticConfiguration(
            kind: PurifyFamily.mosaic.kind,
            provider: LookProvider(family: .mosaic, look: PurifyFamily.mosaic.firstLook)
        ) { entry in
            PurifyWidgetView(entry: entry)
        }
        .configurationDisplayName("Prayer corner")
        .description("The season, the cross, or the lampada.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

/// Remember the verse (1.9): one of the reader's saved verses a day, at its
/// step, as the card on Today asks it. One look, so a static configuration on
/// every iOS, as Pray now and My saint have.
struct RememberWidget: Widget {
    var body: some WidgetConfiguration {
        if #available(iOS 17.0, *) {
            return StaticConfiguration(
                kind: PurifyFamily.remember.kind,
                provider: LookProvider(family: .remember, look: PurifyFamily.remember.firstLook)
            ) { entry in
                PurifyWidgetView(entry: entry)
            }
            .configurationDisplayName("Remember the verse")
            .description("A verse you saved, to say from memory.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular])
            .contentMarginsDisabled()
        }
        return StaticConfiguration(
            kind: PurifyFamily.remember.kind,
            provider: LookProvider(family: .remember, look: PurifyFamily.remember.firstLook)
        ) { entry in
            PurifyWidgetView(entry: entry)
        }
        .configurationDisplayName("Remember the verse")
        .description("A verse you saved, to say from memory.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular])
    }
}
