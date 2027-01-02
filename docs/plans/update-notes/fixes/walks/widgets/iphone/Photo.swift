import SwiftUI
import UIKit
import WidgetKit

// The iPhone's home screen faces photographed by the iPhone itself: the
// widget's own files in a small app of their own, in Apple's simulator, drawn
// by SwiftUI with the phone's letters and the app's pictures (photo.sh).

struct Shot: Decodable {
    let name: String
    let family: String
    let look: String
    let w: CGFloat
    let h: CGFloat
    let letters: CGFloat
    let tint: Bool
    let handed: [String: String]
    let at: Double
}

@main
struct PhotoApp: App {
    var body: some Scene {
        WindowGroup {
            Color.black.task {
                Photo.all()
                exit(0)
            }
        }
    }
}

@MainActor
enum Photo {
    static func all() {
        let out = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        let list = Bundle.main.url(forResource: "shots", withExtension: "json")!
        let shots = try! JSONDecoder().decode([Shot].self, from: Data(contentsOf: list))
        let shared = UserDefaults(suiteName: purifyAppGroup)!
        var said: [String] = ["letters: " + ["DMSans-Regular", "DMSans-SemiBold"].map { UIFont(name: $0, size: 12)?.fontName ?? "MISSING " + $0 }.joined(separator: ", ")]
        for shot in shots {
            // Should the app stop on a face, the last name here is that face's (photo.sh).
            try? (said + [shot.name + " ..."]).joined(separator: "\n").write(to: out.appendingPathComponent("so-far.txt"), atomically: true, encoding: .utf8)
            for key in ["calendarStyle", "labels", "streak", "prayed", "patron", "update", "remember", "look"] { shared.removeObject(forKey: key) }
            for (key, value) in shot.handed { shared.set(value, forKey: key) }
            let moment = Moment.at(Date(timeIntervalSince1970: shot.at))
            let family = PurifyFamily(rawValue: shot.family)!
            let face = HomeFaces.face(family, look: shot.look, at: moment)
            let look = Palette(moment.look)
            let entry = PurifyEntry(date: moment.date, family: family, look: shot.look, moment: moment)
            let view = FaceMarks(entry: entry, face: face, look: look)
                .environment(\.widgetRenderingMode, shot.tint ? .accented : .fullColor)
                .environment(\.dynamicTypeSize, shot.letters > 1.2 ? .accessibility1 : .large)
                .environment(\.displayScale, 3)
                .frame(width: shot.w, height: shot.h)
                // The phone's own tint is laid on by the home screen, so here the white parts stand on a wallpaper's color.
                .background(shot.tint ? Color(red: 0.27, green: 0.22, blue: 0.36) : Color(rgb: look[.ground]))
                .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))
            // How long the widget itself takes to lay the face out: a phone gives a widget little time. The rest is the camera's.
            let from = CFAbsoluteTimeGetCurrent()
            _ = face.drawn(Pen(phone: .this, look: look, size: CGSize(width: shot.w, height: shot.h), language: moment.words.text("language", "en"), letters: shot.letters > 1.2 ? DynamicTypeSize.accessibility1.letters : 1))
            let laid = (CFAbsoluteTimeGetCurrent() - from) * 1000
            let camera = ImageRenderer(content: view)
            camera.scale = 3
            guard let png = camera.uiImage?.pngData() else {
                said.append("NO PICTURE " + shot.name)
                continue
            }
            let to = out.appendingPathComponent(shot.name + ".png")
            try! FileManager.default.createDirectory(at: to.deletingLastPathComponent(), withIntermediateDirectories: true)
            try! png.write(to: to)
            said.append(shot.name + " -> " + face.target + String(format: " LAID %.1f OF %.0f ms", laid, (CFAbsoluteTimeGetCurrent() - from) * 1000))
        }
        try! said.joined(separator: "\n").write(to: out.appendingPathComponent("said.txt"), atomically: true, encoding: .utf8)
    }
}
