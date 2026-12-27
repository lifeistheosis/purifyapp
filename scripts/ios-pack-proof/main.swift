// The proof of a packed iPhone bundle, first half: the app's own PackedRouter is asked for every file.
// Built and run by files.sh, on a Mac, together with Capacitor's own Router.swift. The second half is simulator.sh.
import Capacitor
import Foundation

let plain = CommandLine.arguments[1]
let packed = CommandLine.arguments[2]

/// Every file under a folder, as an address of the app's pages ("/bible/john/1/index.txt").
func addresses(_ folder: String) -> [String] {
    let all = FileManager.default.enumerator(atPath: folder)?.allObjects as? [String] ?? []
    return all.filter { rel in
        var isFolder: ObjCBool = false
        return FileManager.default.fileExists(atPath: folder + "/" + rel, isDirectory: &isFolder) && !isFolder.boolValue
    }.map { "/" + $0 }.sorted()
}

/// Read the way Capacitor's WebViewAssetHandler reads the path it is given.
func read(_ path: String) -> Data? { try? Data(contentsOf: URL(fileURLWithPath: path)) }

var ours = PackedRouter()
ours.basePath = packed
var own = CapacitorRouter()
own.basePath = plain

var wrong: [String] = []
var opened = 0
var openBytes = 0
var slowest = (0.0, "")
var time = 0.0
let asked = addresses(plain)
for address in asked {
    let start = DispatchTime.now().uptimeNanoseconds
    let path = ours.route(for: address)
    let got = read(path)
    let took = Double(DispatchTime.now().uptimeNanoseconds - start) / 1e6
    guard let want = read(own.route(for: address)), let got = got, got == want else {
        wrong.append(address)
        continue
    }
    // A Range asks for the size first (WebViewAssetHandler), so the size has to be this text's too.
    if (try? URL(fileURLWithPath: path).resourceValues(forKeys: [.fileSizeKey]).fileSize) != want.count { wrong.append(address + " (size)") }
    if !path.hasPrefix(packed) {
        opened += 1
        openBytes += got.count
        time += took
        if took > slowest.0 { slowest = (took, address) }
    }
}
let texts = addresses(packed).filter { $0.hasSuffix(".br") }.count
print("Asked for \(asked.count) files, each compared with the plain bundle: \(wrong.count) differ.")
print("Opened \(opened) of \(texts) packed texts, \(openBytes / 1_000_000) MB; \(String(format: "%.2f", time / Double(max(opened, 1)))) ms each, the slowest \(String(format: "%.1f", slowest.0)) ms (\(slowest.1)).")

/// What must give the plain path back: the page then fails as a missing file always did.
var held: [(String, Bool)] = []
let missing = "/nothing/here.txt"
held.append(("a file in neither bundle", ours.route(for: missing) == packed + missing))
held.append(("an address with no ending", ours.route(for: "/bible/john/1") == packed + "/index.html"))
held.append(("the front door", ours.route(for: "") == packed + "/index.html"))
let torn = FileManager.default.temporaryDirectory.appendingPathComponent("purify-torn")
try? FileManager.default.removeItem(at: torn)
try FileManager.default.createDirectory(at: torn, withIntermediateDirectories: true)
if let whole = addresses(packed).first(where: { $0.hasSuffix(".br") }), let bytes = read(packed + whole) {
    var bad = PackedRouter()
    bad.basePath = torn.path
    try bytes.prefix(bytes.count / 2).write(to: torn.appendingPathComponent("half.txt.br"))
    var lying = bytes
    lying[0] ^= 1
    try lying.write(to: torn.appendingPathComponent("lying.txt.br"))
    try Data([1, 0]).write(to: torn.appendingPathComponent("short.txt.br"))
    for name in ["/half.txt", "/lying.txt", "/short.txt"] { held.append(("a torn text, \(name)", bad.route(for: name) == torn.path + name)) }
    try bytes.write(to: torn.appendingPathComponent("whole.txt.br"))
    held.append(("the same text whole", bad.route(for: "/whole.txt") != torn.path + "/whole.txt"))
} else {
    held.append(("a packed text to tear", false))
}
for (what, good) in held { print("\(good ? "ok " : "BAD") \(what)") }

if !wrong.isEmpty || opened != texts || texts == 0 || held.contains(where: { !$0.1 }) {
    for w in wrong.prefix(20) { print("differs: \(w)") }
    exit(1)
}
