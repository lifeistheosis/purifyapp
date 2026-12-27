import Capacitor
import Compression
import Foundation

/// Finds the file for an address of the app's pages, and opens the ones that ship packed.
///
/// An iPhone keeps an app's files open on its disk, and most of Purify is text, so the build packs the texts
/// (scripts/ios-pack.mjs): `john.json` ships as `john.json.br`. This stands in for Capacitor's own router
/// (PurifyBridgeViewController, `router()`), asks it for the path, and gives that path back when the file is there.
/// Only when it is not, and its packed form is, the text is opened into one scratch file and that path is given.
///
/// One scratch file is enough. WebKit asks for every address on the main thread, and Capacitor's WebViewAssetHandler
/// calls `route(for:)` and reads the whole file in the same call, before the next address can be asked for. It takes
/// the file's type from the address, not from this path.
///
/// Anything that goes wrong gives the plain path back, so a page fails the way a missing file always did, and a
/// bundle that was never packed works as it did before this existed.
struct PackedRouter: Router {
    var basePath: String = ""

    /// Where a packed text is opened. The system empties this folder by itself when the app is not running.
    private let scratch = URL(fileURLWithPath: NSTemporaryDirectory()).appendingPathComponent("purify-open-text")

    func route(for path: String) -> String {
        var own = CapacitorRouter()
        own.basePath = basePath
        let file = own.route(for: path)
        if FileManager.default.fileExists(atPath: file) { return file }
        guard let text = PackedRouter.text(of: file + ".br"), written(text) else { return file }
        return scratch.path
    }

    /// The text is in the app's own bundle already, so it needs no lock of its own: a page can be asked for while
    /// the phone is locked, as when a chapter is read aloud. A phone with no room left gets a second try, with the
    /// last text's room given back first.
    private func written(_ text: Data) -> Bool {
        if (try? text.write(to: scratch, options: .noFileProtection)) != nil { return true }
        try? FileManager.default.removeItem(at: scratch)
        return (try? text.write(to: scratch, options: .noFileProtection)) != nil
    }

    /// Opens a packed text: four bytes with its open size, the small end first, then Brotli.
    static func text(of packed: String) -> Data? {
        guard let bytes = FileManager.default.contents(atPath: packed), bytes.count > 4 else { return nil }
        let size = bytes.prefix(4).reversed().reduce(0) { $0 << 8 | Int($1) }
        guard size > 0, size < 1 << 28 else { return nil }
        // One byte more than the text needs, so a text longer than it says is caught rather than cut.
        var text = Data(count: size + 1)
        let got = text.withUnsafeMutableBytes { (to: UnsafeMutableRawBufferPointer) -> Int in
            bytes.withUnsafeBytes { (from: UnsafeRawBufferPointer) -> Int in
                guard let into = to.bindMemory(to: UInt8.self).baseAddress,
                      let source = from.bindMemory(to: UInt8.self).baseAddress else { return 0 }
                return compression_decode_buffer(into, size + 1, source + 4, bytes.count - 4, nil, COMPRESSION_BROTLI)
            }
        }
        guard got == size else { return nil }
        text.removeLast()
        return text
    }
}
