# The move to Xcode 27 (N9)

Written down January 1, 2027. Nothing is moved yet: the move is a piece of work of its own, with his yes, and **it has to be in readers' hands before April 2027**.

**What Apple says,** read that day on [Submitting to the App Store](https://developer.apple.com/app-store/submitting/): from April 2027 an iPhone or iPad app uploaded to App Store Connect "must be built with the iOS & iPadOS 27 SDK or later, and target iOS 15 or later". It names no day. It is the same thing as warning 90725 on build 43, which was made with the iOS 26.5 SDK. An app already in the store stays there; what stops is the next upload, a mend for a fault among them. That is the risk of waiting.

**The one thing that bites.** An app built with Xcode 27 that keeps the old way of starting does not open at all ("UIScene life cycle is required for apps built with this SDK"). Ours keeps the old way. An app built with Xcode 26, as all of ours are, goes on opening on iOS 27. So the day the build machine moves and the day the app's start is changed are one day.

## What it asks, in order

| | What | Where | How hard |
|---|---|---|---|
| 1 | Capacitor from 8.4.3 to the last of 8 (8.7.2 on January 1). 8.5 brought the new way of starting, for the iPhone alone. 9 is out since November 30 and is not needed for this | `package.json`, and the three patches in `patches/` tried again on what comes with it | Small, and it touches Android's shell too, so both apps are walked |
| 2 | The new start: a `SceneDelegate.swift`, the scene's entry in `Info.plist`, one method in `AppDelegate.swift`, the file named in the Xcode project | `ios/App/`, by [Capacitor's own page](https://capacitorjs.com/docs/updating/8-5), **by hand**: its tool (`npx cap migrate`) is for apps that still look like the template | Small to write, and the riskiest part |
| 3 | The build machine from `macos-26` to `xcode-27`, GitHub's label for it since October 15, 2026 (there is no `macos-27`), and the step that refuses an Xcode under 26 refuses one under 27 | `.github/workflows/ios-release.yml`, twice `runs-on` and "Show the toolchain" | Small |
| 4 | A signed build for TestFlight, and a walk on a real iPhone | His yes, and his phone | The longest |

## What is ours in the app's start, and would be lost without a word

Capacitor's sample makes its own first screen and forwards links. Four things of ours stand in the old start:

- **The first screen is `PurifyBridgeViewController`**, named in `Main.storyboard`. Under the new start the storyboard is not asked, so `SceneDelegate` has to make that class and not Capacitor's. With Capacitor's the app opens, and its packed pages, the widget's bridge, the read-aloud voice and the download notices are gone.
- **The icon's shortcuts** (`performActionFor`) move to the scene, `windowScene(_:performActionFor:completionHandler:)`. And a shortcut that starts the app comes another way, in the connection's options (`shortcutItem`), which the sample does not read.
- **A tap on a widget** opens an address. It arrives in `openURLContexts` while the app runs, and in the connection's options when it starts it.
- **A link from outside** (a universal link, the way back from a sign-in) arrives in `scene(_:continue:)`.

What stays as it is: the removal of 1.5's old store, and the two answers about notifications. The other methods of `AppDelegate` are empty.

## What to walk on the iPhone, after it

1. The app opens, cold and warm, and comes back where it was after a minute away.
2. Each shortcut of the icon, with the app closed and with it open. Each widget, the same two ways.
3. A link to a saint from Messages, closed and open.
4. Sign in with Apple and with Google, and the way back from each. Buy and restore Plus in the sandbox.
5. A notification, tapped, closed and open.
6. Read aloud and a chant with the screen locked, and the lock screen's own buttons.
7. The opening picture, the top bar, the keyboard (N1, N2, N8 again), and a turn of the iPad.

## Two things beside it

- **iPhone Duo's pictures.** Apple asks for them from April 2027 for an app built with the iOS 27.1 SDK or later: 1398 by 2034 and 2007 by 2853 (`docs/IOS_BUILD_SETUP.md`). Which 27 the machine carries on the day decides it.
- **The lowest iPhone stays.** Apple asks for iOS 15 or later; the app says 15.0 and the widgets 16.0.

**Recommended:** in February, once the pair in hand (Android 123, iPhone 44) is in the stores, and never in the same build as anything else, so that a fault on the iPhone has one cause. The risk of March is that a review or a fault takes the last weeks.

Not checked: nothing here was built. What the other parts we carry (RevenueCat, the sign-in, the media controls) say about Xcode 27 is to be read at step 1.
