import SwiftUI
import WidgetKit

// What the lock screen's widgets stand on, and the cross they carry. The home
// screen's look is WidgetPen.swift's: its colors are the app's own, as the
// reader wears them (lib/looks/roles.json).

extension View {
    /// A lock screen widget's ground: the system's own glass, and nothing
    /// behind a line of text.
    @ViewBuilder
    func lockGround(_ size: WidgetFamily) -> some View {
        if #available(iOS 17.0, *) {
            if size == .accessoryInline {
                self.containerBackground(for: .widget) {
                    Color.clear
                }
            } else {
                self.containerBackground(for: .widget) {
                    AccessoryWidgetBackground()
                }
            }
        } else {
            if size == .accessoryInline {
                self
            } else {
                ZStack {
                    AccessoryWidgetBackground()
                    self
                }
            }
        }
    }
}

/// The three-bar cross of Purify's mark, on its 24-point grid.
struct CrossShape: Shape {
    func path(in rect: CGRect) -> Path {
        let unit = min(rect.width, rect.height) / 24
        let left = rect.midX - 12 * unit
        let top = rect.midY - 12 * unit
        func point(_ x: CGFloat, _ y: CGFloat) -> CGPoint {
            CGPoint(x: left + x * unit, y: top + y * unit)
        }
        var path = Path()
        path.move(to: point(12, 2.5))
        path.addLine(to: point(12, 21.5))
        path.move(to: point(8.5, 6))
        path.addLine(to: point(15.5, 6))
        path.move(to: point(5.5, 9.5))
        path.addLine(to: point(18.5, 9.5))
        path.move(to: point(8, 14))
        path.addLine(to: point(16, 16.5))
        return path
    }
}

/// The cross mark, drawn in the current foreground style.
struct Cross: View {
    var size: CGFloat = 14
    /// Stroke width on the 24-point grid; the mark uses 2.
    var weight: CGFloat = 2

    var body: some View {
        CrossShape()
            .stroke(style: StrokeStyle(lineWidth: weight * size / 24, lineCap: .round, lineJoin: .round))
            .frame(width: size, height: size)
    }
}
