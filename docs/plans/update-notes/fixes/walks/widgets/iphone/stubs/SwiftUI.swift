@_exported import Foundation
public typealias CGImageStub = AnyObject
public protocol View { associatedtype Body: View; @ViewBuilder @MainActor var body: Body { get } }
extension Never: View { public var body: Never { fatalError() } }
public protocol Prim: View where Body == Never {}
extension Prim { public var body: Never { fatalError() } }
public struct EmptyView: Prim { public init() {} }
public struct Tup<T>: Prim { }
public struct Cond<A: View, B: View>: Prim { }
extension Optional: View where Wrapped: View { public var body: Never { fatalError() } }
public struct AnyV: Prim { }
@resultBuilder public struct ViewBuilder {
 public static func buildBlock() -> EmptyView { EmptyView() }
 public static func buildBlock<A: View>(_ a: A) -> A { a }
 public static func buildBlock<each A: View>(_ a: repeat each A) -> Tup<(repeat each A)> { Tup() }
 public static func buildExpression<A: View>(_ a: A) -> A { a }
 public static func buildIf<A: View>(_ a: A?) -> A? { a }
 public static func buildEither<A: View, B: View>(first: A) -> Cond<A, B> { Cond() }
 public static func buildEither<A: View, B: View>(second: B) -> Cond<A, B> { Cond() }
 public static func buildLimitedAvailability<A: View>(_ a: A) -> AnyV { AnyV() }
}
public struct EnvironmentValues { public var displayScale: CGFloat = 1; public var dynamicTypeSize: DynamicTypeSize = .large; public var layoutDirection: LayoutDirection = .leftToRight }
@propertyWrapper public struct Environment<V> { public init(_ k: KeyPath<EnvironmentValues, V>) {}; public var wrappedValue: V { fatalError() } }
public enum LayoutDirection { case leftToRight, rightToLeft }
public enum DynamicTypeSize { case xSmall, small, medium, large, xLarge, xxLarge, xxxLarge, accessibility1, accessibility2 }
public protocol ShapeStyle { }
public struct AnyShapeStyle: ShapeStyle { public init<S: ShapeStyle>(_ s: S) {} }
public struct InRect: ShapeStyle {}
extension ShapeStyle { public func `in`(_ r: CGRect) -> some ShapeStyle { InRect() } }
public struct Color: ShapeStyle, Prim, Hashable { public init(red: Double, green: Double, blue: Double) {}; public init(_ s: String) {}; public static let white = Color("w"), black = Color("b"), clear = Color("c"); public func opacity(_ d: Double) -> Color { self } }
public struct UnitPoint { public init(x: CGFloat, y: CGFloat) {}; public static let top = UnitPoint(x: 0, y: 0), bottom = top, leading = top, trailing = top }
public struct Gradient { public struct Stop { public init(color: Color, location: CGFloat) {} }; public init(stops: [Stop]) {} }
public struct LinearGradient: ShapeStyle, Prim { public init(stops: [Gradient.Stop], startPoint: UnitPoint, endPoint: UnitPoint) {} ; public init(gradient: Gradient, startPoint: UnitPoint, endPoint: UnitPoint) {} }
public enum CGLineCap { case round, butt }; public enum CGLineJoin { case round, miter }
public struct StrokeStyle { public init(lineWidth: CGFloat = 1, lineCap: CGLineCap = .butt, lineJoin: CGLineJoin = .miter) {} }
public struct Path: Shape { public init() {}; public func path(in rect: CGRect) -> Path { self }; public mutating func move(to: CGPoint) {}; public mutating func addLine(to: CGPoint) {}; public mutating func addCurve(to: CGPoint, control1: CGPoint, control2: CGPoint) {}; public mutating func closeSubpath() {} }
public protocol Shape: View { func path(in rect: CGRect) -> Path }
extension Shape { public var body: AnyV { AnyV() }; public func fill<S: ShapeStyle>(_ s: S) -> some View { AnyV() }; public func stroke<S: ShapeStyle>(_ s: S, lineWidth: CGFloat = 1) -> some View { AnyV() }; public func stroke<S: ShapeStyle>(_ s: S, style: StrokeStyle) -> some View { AnyV() }; public func stroke(style: StrokeStyle) -> some Shape { self }; public func trim(from: CGFloat, to: CGFloat) -> some Shape { self } }
public enum RoundedCornerStyle { case continuous, circular }
public struct RoundedRectangle: Shape { public init(cornerRadius: CGFloat, style: RoundedCornerStyle = .circular) {}; public func path(in rect: CGRect) -> Path { Path() } }
public struct Capsule: Shape { public init() {}; public func path(in rect: CGRect) -> Path { Path() } }
public struct Circle: Shape { public init() {}; public func path(in rect: CGRect) -> Path { Path() } }
public struct Font { public enum Weight { case regular, medium, semibold, bold }; public static func system(size: CGFloat, weight: Weight = .regular) -> Font { Font() }; public static func custom(_ n: String, fixedSize: CGFloat) -> Font { Font() }; public func monospacedDigit() -> Font { self } }
public struct Text: Prim { public init(verbatim: String) {}; public init(_ s: String) {}; public func font(_ f: Font?) -> Text { self }; public func tracking(_ t: CGFloat) -> Text { self }; public func foregroundColor(_ c: Color?) -> Text { self }; public enum Case { case uppercase } }
public struct Image: Prim { public init(decorative: CGImage, scale: CGFloat) {}; public init(systemName: String) {}; public func resizable() -> Image { self } }
open class CGImage { public init() {} ; public var width: Int { 1 }; public var height: Int { 1 } }
public struct Alignment { public static let topLeading = Alignment(), center = Alignment(), leading = Alignment() }
public struct HorizontalAlignment { public static let leading = HorizontalAlignment(), center = HorizontalAlignment() }
public struct VerticalAlignment { public static let top = VerticalAlignment(), center = VerticalAlignment(), firstTextBaseline = VerticalAlignment() }
public struct ViewDimensions { public var width: CGFloat, height: CGFloat; public subscript(_ g: VerticalAlignment) -> CGFloat { 0 }; public subscript(_ g: HorizontalAlignment) -> CGFloat { 0 } }
public struct ZStack<C: View>: Prim { public init(alignment: Alignment = .center, @ViewBuilder content: () -> C) {} }
public struct HStack<C: View>: Prim { public init(alignment: VerticalAlignment = .center, spacing: CGFloat? = nil, @ViewBuilder content: () -> C) {} }
public struct VStack<C: View>: Prim { public init(alignment: HorizontalAlignment = .center, spacing: CGFloat? = nil, @ViewBuilder content: () -> C) {} }
public struct ForEach<D: RandomAccessCollection, I: Hashable, C: View>: Prim { public init(_ d: D, id: KeyPath<D.Element, I>, @ViewBuilder content: @escaping (D.Element) -> C) {}; public init(_ d: D, @ViewBuilder content: @escaping (D.Element) -> C) where D.Element: Identifiable, I == D.Element.ID {} }
public struct GeometryProxy { public var size: CGSize }
public struct GeometryReader<C: View>: Prim { public init(@ViewBuilder content: @escaping (GeometryProxy) -> C) {} }
public struct AnyTransition { public static let opacity = AnyTransition() }
public struct Angle { public static func degrees(_ d: Double) -> Angle { Angle() } }
public struct Edge { public struct Set: OptionSet { public let rawValue: Int; public init(rawValue: Int) { self.rawValue = rawValue }; public static let top = Set(rawValue: 1), horizontal = Set(rawValue: 2), vertical = Set(rawValue: 4) } }
public enum AccessibilityChildBehavior { case ignore, combine }
extension View {
 public func frame(width: CGFloat? = nil, height: CGFloat? = nil, alignment: Alignment = .center) -> some View { AnyV() }
 public func frame(maxWidth: CGFloat? = nil, maxHeight: CGFloat? = nil, alignment: Alignment = .center) -> some View { AnyV() }
 public func offset(x: CGFloat = 0, y: CGFloat = 0) -> some View { AnyV() }
 public func clipShape<S: Shape>(_ s: S) -> some View { AnyV() }
 public func background<V: View>(@ViewBuilder content: () -> V) -> some View { AnyV() }
 public func overlay<V: View>(@ViewBuilder content: () -> V) -> some View { AnyV() }
 public func environment<V>(_ k: WritableKeyPath<EnvironmentValues, V>, _ v: V) -> some View { AnyV() }
 public func accessibilityElement(children: AccessibilityChildBehavior) -> some View { AnyV() }
 public func accessibilityLabel(_ t: Text) -> some View { AnyV() }
 public func id<I: Hashable>(_ i: I) -> some View { AnyV() }
 public func transition(_ t: AnyTransition) -> some View { AnyV() }
 public func lineLimit(_ n: Int?) -> some View { AnyV() }
 public func fixedSize() -> some View { AnyV() }
 public func font(_ f: Font?) -> some View { AnyV() }
 public func textCase(_ c: Text.Case?) -> some View { AnyV() }
 public func opacity(_ d: Double) -> some View { AnyV() }
 public func minimumScaleFactor(_ d: CGFloat) -> some View { AnyV() }
 public func padding(_ d: CGFloat) -> some View { AnyV() }
 public func padding(_ e: Edge.Set, _ d: CGFloat) -> some View { AnyV() }
 public func rotationEffect(_ a: Angle) -> some View { AnyV() }
 public func alignmentGuide(_ g: HorizontalAlignment, computeValue: @escaping (ViewDimensions) -> CGFloat) -> some View { AnyV() }
 public func alignmentGuide(_ g: VerticalAlignment, computeValue: @escaping (ViewDimensions) -> CGFloat) -> some View { AnyV() }
}
