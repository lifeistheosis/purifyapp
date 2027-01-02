import Capacitor
import StoreKit
import UIKit

/// The App Store's own rating window (2.1, N73): ask().
///
/// Purify says only that now would be a good moment (lib/review/rules.ts
/// says when that is, and how seldom). Whether the window comes up is the
/// system's to decide, three times in a year at the most, and it tells
/// nobody what was answered. A build from TestFlight never shows it.
///
/// Registered by PurifyBridgeViewController, as the widgets' bridge is.
@objc(StoreReviewPlugin)
public class StoreReviewPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "StoreReviewPlugin"
    public let jsName = "StoreReview"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "ask", returnType: CAPPluginReturnPromise)
    ]

    @objc func ask(_ call: CAPPluginCall) {
        Task { @MainActor [weak self] in
            guard let scene = self?.bridge?.viewController?.view.window?.windowScene,
                  scene.activationState == .foregroundActive else {
                call.reject("Purify is not in front.")
                return
            }
            if #available(iOS 16.0, *) {
                AppStore.requestReview(in: scene)
            } else {
                SKStoreReviewController.requestReview(in: scene)
            }
            call.resolve()
        }
    }
}
