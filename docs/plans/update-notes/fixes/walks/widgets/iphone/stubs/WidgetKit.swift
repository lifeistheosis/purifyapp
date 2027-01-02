@_exported import Foundation
import SwiftUI
public enum WidgetFamily { case systemSmall, systemMedium, systemLarge, systemExtraLarge, accessoryCircular, accessoryRectangular, accessoryInline }
public struct WidgetRenderingMode: Equatable { let n: Int; public static let fullColor = WidgetRenderingMode(n: 0), accented = WidgetRenderingMode(n: 1), vibrant = WidgetRenderingMode(n: 2) }
public struct WidgetAccentedRenderingMode { public static let fullColor = WidgetAccentedRenderingMode() }
extension Image { public func widgetAccentedRenderingMode(_ m: WidgetAccentedRenderingMode?) -> some View { self } }
extension EnvironmentValues { public var widgetFamily: WidgetFamily { .systemSmall }; public var widgetRenderingMode: WidgetRenderingMode { .fullColor }; public var showsWidgetContainerBackground: Bool { true } }
public struct ContainerBackgroundPlacement { public static let widget = ContainerBackgroundPlacement() }
extension View { public func containerBackground<V: View>(for: ContainerBackgroundPlacement, @ViewBuilder content: () -> V) -> some View { self }; public func widgetURL(_ u: URL?) -> some View { self } }
public struct AccessoryWidgetBackground: View { public init() {}; public var body: some View { EmptyView() } }
public protocol TimelineEntry { var date: Date { get } }
public struct TimelineProviderContext { public let family: WidgetFamily; public let displaySize: CGSize }
public struct TimelineReloadPolicy { public static let atEnd = TimelineReloadPolicy(); public static func after(_ d: Date) -> TimelineReloadPolicy { .atEnd } }
public struct Timeline<E: TimelineEntry> { public init(entries: [E], policy: TimelineReloadPolicy) {} }
public protocol TimelineProvider { associatedtype Entry: TimelineEntry; typealias Context = TimelineProviderContext; func placeholder(in: Context) -> Entry; func getSnapshot(in: Context, completion: @escaping (Entry) -> Void); func getTimeline(in: Context, completion: @escaping (Timeline<Entry>) -> Void) }
