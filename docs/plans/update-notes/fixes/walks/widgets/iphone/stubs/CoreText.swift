import Foundation
import UIKit
public typealias CGGlyph = UInt16
public final class CTLine {}
public func CTLineCreateWithAttributedString(_ s: NSAttributedString) -> CTLine { CTLine() }
public func CTLineGetTypographicBounds(_ l: CTLine, _ a: UnsafeMutablePointer<CGFloat>?, _ d: UnsafeMutablePointer<CGFloat>?, _ g: UnsafeMutablePointer<CGFloat>?) -> Double { 0 }
public func CTFontGetGlyphsForCharacters(_ f: UIFont, _ c: UnsafePointer<UInt16>, _ g: UnsafeMutablePointer<CGGlyph>, _ n: Int) -> Bool { true }
