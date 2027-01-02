import Capacitor
import UIKit

/// The app's web view as Capacitor makes it, plus the plugins written inside
/// this app. Main.storyboard names this class in place of
/// CAPBridgeViewController.
///
/// Capacitor registers packaged plugins by itself, from the class list
/// `npx cap sync` writes into capacitor.config.json. A plugin that lives in
/// the app is not on that list, so it is registered here, in
/// capacitorDidLoad, which runs before the page loads: a plugin registered
/// later would be missing from the page's first run.
class PurifyBridgeViewController: CAPBridgeViewController {
    /// The texts of the bundle ship packed, and this opens each as it is asked for (PackedRouter.swift).
    override open func router() -> Router {
        return PackedRouter()
    }

    override open func capacitorDidLoad() {
        // Home screen widgets: docs/WIDGETS.md, section 2.
        bridge?.registerPluginInstance(WidgetBridgePlugin())
        // The phone's own voices for the player (1.9, build 95 note 25).
        bridge?.registerPluginInstance(PurifySpeechPlugin())
        // A download's end as a notification (1.9, build 95 note 23).
        bridge?.registerPluginInstance(DownloadNoticePlugin())
        // The App Store's own rating window (2.1, N73).
        bridge?.registerPluginInstance(StoreReviewPlugin())
        // No scroll indicator at the screen's edge (the owner, 2026-10-30):
        // the app shows where a reader is with its own marks. The page's own
        // bars are hidden in app/globals.css.
        webView?.scrollView.showsVerticalScrollIndicator = false
        webView?.scrollView.showsHorizontalScrollIndicator = false
    }
}
