@_exported import Foundation
import SwiftUI
public typealias CFURL = NSURL; public typealias CFDictionary = NSDictionary
public typealias CFString = NSString
public class CGImageSource {}
public let kCGImagePropertyPixelWidth: CFString = "w", kCGImagePropertyPixelHeight: CFString = "h", kCGImageSourceCreateThumbnailFromImageAlways: CFString = "a", kCGImageSourceCreateThumbnailWithTransform: CFString = "b", kCGImageSourceThumbnailMaxPixelSize: CFString = "c"
public func CGImageSourceCreateWithURL(_ u: CFURL, _ o: CFDictionary?) -> CGImageSource? { nil }
public func CGImageSourceCopyPropertiesAtIndex(_ s: CGImageSource, _ i: Int, _ o: CFDictionary?) -> CFDictionary? { nil }
public func CGImageSourceCreateThumbnailAtIndex(_ s: CGImageSource, _ i: Int, _ o: CFDictionary?) -> CGImage? { nil }
public class CGColorSpace { public static let sRGB = "x" as NSString; public init?(name: CFString) {} ; init(x: Int) {} }
public func CGColorSpaceCreateDeviceRGB() -> CGColorSpace { CGColorSpace(x: 1) }
public enum CGImageAlphaInfo: UInt32 { case premultipliedLast = 1 }
public enum CGInterpolationQuality { case high }
public class CGContext { public init?(data: UnsafeMutableRawPointer?, width: Int, height: Int, bitsPerComponent: Int, bytesPerRow: Int, space: CGColorSpace, bitmapInfo: UInt32) {}; public var data: UnsafeMutableRawPointer? { nil }; public var width: Int { 1 }; public var height: Int { 1 }; public var bytesPerRow: Int { 1 }; public func makeImage() -> CGImage? { nil }; public var interpolationQuality: CGInterpolationQuality { get { .high } set {} }; public func draw(_ i: CGImage, in r: CGRect) {} }
