import Foundation

// The iPhone's home screen faces, laid out on this machine by the very files
// the widget is built from, and written out as marks for look.mjs to draw. It
// asks look.mjs how wide words are, a line at a time, so what is measured and
// what is drawn are the same letters.

/// This machine's JSON knows Double and not CGFloat.
func plain(_ value: Any) -> Any {
    if let number = value as? CGFloat { return Double(number) }
    if let list = value as? [Any] { return list.map(plain) }
    if let table = value as? [String: Any] { return table.mapValues(plain) }
    return value
}

func ask(_ what: [String: Any]) -> [String: Any] {
    print(String(data: try! JSONSerialization.data(withJSONObject: plain(what)), encoding: .utf8)!)
    guard let line = readLine() else { exit(0) }
    return (try! JSONSerialization.jsonObject(with: Data(line.utf8))) as! [String: Any]
}

func number(_ value: Any?) -> CGFloat { CGFloat((value as? NSNumber)?.doubleValue ?? 0) }

func point(_ p: CGPoint) -> [CGFloat] { [p.x, p.y] }
func box(_ r: CGRect) -> [CGFloat] { [r.minX, r.minY, r.width, r.height] }
func steps(_ all: [Step]) -> [[Any]] {
    all.map {
        switch $0 {
        case .move(let p): return ["M"] + point(p)
        case .line(let p): return ["L"] + point(p)
        case .curve(let a, let b, let p): return ["C"] + point(a) + point(b) + point(p)
        case .close: return ["Z"]
        }
    }
}

func written(_ mark: Mark, _ look: Palette) -> [String: Any] {
    func color(_ tone: Tone) -> String { "#" + String(look[tone] | 0x1000000, radix: 16).dropFirst() }
    func color(_ rgb: UInt32) -> String { "#" + String(rgb | 0x1000000, radix: 16).dropFirst() }
    switch mark {
    case .letters(let l):
        return ["kind": "letters", "text": l.text, "x": l.x, "y": l.y, "hold": l.hold.rawValue, "size": l.size, "strong": l.strong,
                "spacing": l.spacing, "color": color(l.tone), "rtl": l.fromRight, "own": l.own]
    case .block(let r, let corner, let tone): return ["kind": "block", "box": box(r), "corner": corner, "color": color(tone)]
    case .edge(let r, let corner, let width, let tone): return ["kind": "edge", "box": box(r), "corner": corner, "width": width, "color": color(tone)]
    case .stroke(let all, let width, let tone): return ["kind": "stroke", "steps": steps(all), "width": width, "color": color(tone)]
    case .shape(let all, let tone): return ["kind": "shape", "steps": steps(all), "color": color(tone)]
    case .fire(let all, let stops, let r):
        return ["kind": "fire", "steps": steps(all), "box": box(r), "stops": stops.map { [$0.at, color($0.color)] as [Any] }]
    case .drawing(let d):
        return ["kind": "drawing", "path": d.path, "box": box(d.box), "focus": point(d.focus), "melt": d.melt.rawValue, "from": d.from, "to": d.to]
    case .icon(let i):
        return ["kind": "icon", "path": i.path, "headroom": i.headroom, "box": box(i.inside), "corner": i.insideCorner, "face": i.face]
    }
}

@main
struct Look {
    static func main() {
        setvbuf(stdout, nil, _IOLBF, 0)
        var known: [String: Measured] = [:]
        var there: [String: Bool] = [:]
        var shapes: [String: CGFloat] = [:]
        let phone = Phone(
            measure: { text, size, strong in
                let key = "\(size)\(strong)\(text)"
                if let found = known[key] { return found }
                let m = ask(["measure": text, "size": size, "strong": strong])
                let found = Measured(width: number(m["width"]), rise: number(m["rise"]), fall: number(m["fall"]), own: m["own"] as? Bool ?? true)
                known[key] = found
                return found
            },
            has: { path in
                if let found = there[path] { return found }
                let found = ask(["has": path])["has"] as? Bool ?? false
                there[path] = found
                return found
            },
            shape: { path in
                if let found = shapes[path] { return found }
                let found = number(ask(["shape": path])["shape"])
                shapes[path] = found
                return found > 0 ? found : nil
            }
        )
        var job = ask(["ready": true])
        while let family = job["family"] as? String {
            // What the app hands over, through the same door, and the day table of the repository.
            let shared = UserDefaults(suiteName: purifyAppGroup)!
            for key in ["calendarStyle", "labels", "streak", "prayed", "patron", "update", "remember", "look"] { shared.removeObject(forKey: key) }
            for (key, value) in job["handed"] as? [String: String] ?? [:] { shared.set(value, forKey: key) }
            if !DayTableFile.loaded {
                DayTableFile.table = DayTableFile.decode(URL(fileURLWithPath: job["table"] as! String))
                DayTableFile.loaded = true
            }
            let moment = Moment.at(Date(timeIntervalSince1970: Double(number(job["at"]))))
            let look = Palette(moment.look)
            let size = CGSize(width: number(job["w"]), height: number(job["h"]))
            let pen = Pen(phone: phone, look: look, size: size, language: moment.words.text("language", "en"), letters: number(job["letters"]))
            let face = HomeFaces.face(PurifyFamily(rawValue: family)!, look: job["look"] as! String, at: moment)
            let marks = face.drawn(pen).map { written($0, look) }
            job = ask(["marks": marks, "ground": "#" + String(look[.ground] | 0x1000000, radix: 16).dropFirst(), "ink": "#" + String(look[.ink] | 0x1000000, radix: 16).dropFirst(),
                       "light": look.light, "rtl": pen.rtl, "target": face.target, "says": face.says])
        }
    }
}
