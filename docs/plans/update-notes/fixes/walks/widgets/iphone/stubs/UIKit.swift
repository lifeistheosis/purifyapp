@_exported import Foundation
import SwiftUI
public class CTFont {}
open class UIFont: NSObject { public struct Weight { public static let regular = Weight(), semibold = Weight() }; public init?(name: String, size: CGFloat) {}; public static func systemFont(ofSize: CGFloat, weight: Weight) -> UIFont { fatalError() }; public var ascender: CGFloat { 0 }; public var descender: CGFloat { 0 } }
extension NSAttributedString.Key { public static let font = NSAttributedString.Key("NSFont") }
