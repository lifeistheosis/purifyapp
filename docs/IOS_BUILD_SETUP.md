# iOS builds

Purify's iOS app is built and signed entirely on a GitHub macOS runner. There is
no Mac in this project, and none is needed: the one step that normally requires
Keychain Access, generating the certificate signing request, is done below with
the `openssl` that ships in Git Bash.

The workflow is **Actions → "iOS build (signed)" → Run workflow**. It builds the
same local-first bundle the Android app ships (the static export plus the content
package, so the app opens with no signal), signs it with the distribution
certificate, and uploads it to App Store Connect for TestFlight.

> The old "iOS build (unsigned)" workflow is gone. It produced an `.ipa` that
> needed AltStore or Sideloadly to install, expired after 7 days, could not do
> push (the unsigned build stripped the entitlement), and, more seriously,
> wrapped the remote website rather than bundling the app, which is the shape
> the App Store rejects under guideline 4.2. It is in git history if the free
> sideload path is ever wanted again.

---

## One-time setup

### 1. App Store Connect

Create the app record for bundle id `net.purifyapp.purify`. Note the **Adam ID**
(the numeric id in the App Store URL). It goes into `iosStoreUrl` in
`lib/appUpdate/release.ts`, which currently carries a zeroed placeholder;
`release.test.ts` fails the build if `iosBuildNumber` is raised while that
placeholder is still in place.

For Purify Plus, also complete the **Paid Apps agreement** including banking and
tax, then create the subscription group and the `plus` / `pro` products. This is
the slowest item in the whole launch and nothing about it is technical: start it
first.

### 2. The distribution certificate, without a Mac

```bash
openssl genrsa -out purify_dist.key 2048
openssl req -new -key purify_dist.key -out purify_dist.csr \
  -subj "/emailAddress=lifeistheosis@gmail.com/CN=Purify Distribution/C=US"
```

Upload `purify_dist.csr` at developer.apple.com → Certificates → **Apple
Distribution**, download the resulting `distribution.cer`, then:

```bash
openssl x509 -inform DER -in distribution.cer -out distribution.pem

# Confirm Apple issued this certificate against THIS key before going further.
# The two MD5s must match; if they do not, the .cer belongs to a different CSR.
openssl x509 -noout -modulus -in distribution.pem | openssl md5
openssl rsa  -noout -modulus -in purify_dist.key  | openssl md5

# The default export (AES-256-CBC with PBKDF2) is what macOS 15 wants. Apple's
# DTS has confirmed macOS 15 was updated to read modern PKCS#12 crypto, where
# macOS 14 could only read the legacy shape, so -legacy is the flag for OLD
# runners, not a general requirement. The workflow no longer depends on either
# answer: it re-wraps the bundle into both shapes on the runner and imports
# whichever one the Security framework there accepts.
#
# Type the password, or paste it from somewhere you can see every character.
# See the warning below about what a stray control character does here.
openssl pkcs12 -export -inkey purify_dist.key -in distribution.pem \
  -name "Apple Distribution: Edgar Augustin" \
  -out purify_dist.p12 -passout pass:CHOOSE_A_PASSWORD
base64 -w0 purify_dist.p12 > purify_dist.p12.b64
```

Reading a `-legacy` bundle back also needs the flag
(`openssl pkcs12 -legacy -in purify_dist.p12 ...`). Without it OpenSSL 3 reports
`Algorithm (RC2-40-CBC) unsupported`, which looks like a corrupt file and is not.

> **The password must contain no whitespace or control characters, and you must
> be able to see all of it.** The first certificate generated here was exported
> with a password ending in a carriage return, picked up from a file. Nothing
> displays that: not the terminal, not the text file it was stored in, not the
> GitHub secret form. Every human-readable copy of the password was the 32
> visible characters, and those 32 characters do not open the bundle. Three
> runs of the workflow failed on it, each reporting only
> `security: SecKeychainItemImport: The user name or passphrase you entered is
> not correct`, which was true and gave nothing to act on. `security` says that
> sentence for a wrong password, a truncated secret, and a cipher it does not
> implement alike. The workflow now checks the password with `openssl` first,
> which distinguishes the three, and tolerates the trailing carriage return with
> a loud warning so a build is never blocked by it again.

**Done for Purify on 2026-08-06, replaced 2026-08-07.** Certificate
`Apple Distribution: Edgar Augustin (KFBT4D3T4L)`, valid until **2027-08-07**,
verified to match the private key. The certificate and key never changed; only
the bundle around them did. `purify_dist_modern.p12` in
`C:\Users\Leona\purify-keys` is the replacement: same leaf (SHA-256 fingerprint
`99:C1:D0:20:…:9B:99`), same private key, wrapped as AES-256-CBC/PBKDF2 with a
SHA-256 MAC, and opened by the 32 visible characters with nothing appended.
`purify_dist_modern.p12.b64` next to it is what `IOS_DIST_CERT_P12_BASE64`
should hold. The original `purify_dist.p12` is kept only as the record of what
went wrong.

That folder is the one irreplaceable thing here: without `purify_dist.key` the
certificate is useless and you would revoke and start over.

Keep `purify_dist.key` somewhere safe. Losing it means revoking the certificate
and starting over, and Apple caps distribution certificates per team. The root
`.gitignore` already ignores `*.p12`, `*.cer`, and `*.mobileprovision`, but none
of these files should be in the repo at all.

### 3. App Store Connect API key

App Store Connect → **Users and Access → Integrations → App Store Connect API →
Team Keys** → generate a key with the **App Manager** role.

The `.p8` downloads **once**. If it is lost, revoke it and make a new one.

This is used instead of an Apple ID plus app-specific password because that
approach is 2FA-fragile, ties CI to one person's account, and cannot create or
update provisioning profiles, which the build needs to do whenever the app's
capabilities change.

### 4. Repository secrets

Settings → Secrets and variables → Actions:

| Secret | Where it comes from |
|---|---|
| `APPLE_TEAM_ID` | developer.apple.com → Membership details |
| `IOS_DIST_CERT_P12_BASE64` | `purify_dist_modern.p12.b64` from step 2 |
| `IOS_DIST_CERT_PASSWORD` | the password chosen in step 2, visible characters only |
| `APPSTORE_API_KEY_ID` | the 10-character Key ID from step 3 |
| `APPSTORE_API_ISSUER_ID` | the UUID above the key list on that page |
| `APPSTORE_API_PRIVATE_KEY_BASE64` | base64 of `AuthKey_XXXXXXXXXX.p8` |
| `NEXT_PUBLIC_REVENUECAT_IOS_KEY` | RevenueCat → iOS app → public SDK key (`appl_…`) |
| `NEXT_PUBLIC_GOOGLE_IOS_CLIENT_ID` | Google Cloud → Credentials → OAuth client → iOS |
| `GOOGLE_REVERSED_CLIENT_ID` | the same id reversed (`com.googleusercontent.apps.…`) |

The rest (`NEXT_PUBLIC_SUPABASE_*`, `NEXT_PUBLIC_SITE_URL`, and so on) are the
same secrets the Android workflow already uses.

### 5. Sign in with Apple

Required by App Store review guideline 4.8, because Purify offers Google
sign-in. All of this is dashboard work:

1. developer.apple.com → App ID `net.purifyapp.purify` → enable **Sign in with
   Apple**.
2. Create a **Services ID** (e.g. `net.purifyapp.purify.web`) with domain
   `purifyapp.net` and return URL
   `https://<supabase-ref>.supabase.co/auth/v1/callback`. This is the web half.
3. Create a **Sign in with Apple key** (`.p8`); note the Key ID and Team ID.
4. Supabase → Authentication → Providers → **Apple**. The Client IDs field must
   contain **both** the Services ID (for web) **and** the bundle ID
   `net.purifyapp.purify` (native ID tokens carry the bundle id as their
   audience). Paste the `.p8`, Key ID, and Team ID.

The entitlement itself is already in `ios/App/App/App.entitlements`, and
automatic signing enables the capability on the App ID from there.

### 6. Google sign-in on iOS

Easy to miss, and it fails in a way that reads like a code bug: Supabase →
Authentication → Providers → **Google** → add the **iOS client ID** to the
authorised client IDs.

Android's native token carries the *web* client id as its audience; iOS carries
the *iOS* client id. Supabase verifies the audience against that list, so
without this every iPhone sign-in fails with "Unacceptable audience in
id_token".

### 7. Home screen widgets

The widgets (`docs/WIDGETS.md`) are a second, small app inside the app: the
extension `ios/App/PurifyWidgets`, with a bundle id of its own,
`net.purifyapp.purify.widgets`, and an **App Group**,
`group.net.purifyapp.purify`, through which the app hands the widgets what only
it knows (the reader's calendar, streak, patron saint and words). Apple has to
know about both before either can be signed. Nothing in this repository can do
that part. It is done once, by hand, at developer.apple.com → **Certificates,
Identifiers & Profiles → Identifiers**.

**Do it before the next iOS build.** From the commit that added the extension,
every run of the workflow stops at "Create the widgets provisioning profile"
until it is done, and the error names the step that is missing.

1. **Register the App Group.** Identifiers → **+** → **App Groups** →
   Continue. Description `Purify`, identifier `group.net.purifyapp.purify` →
   Continue → Register.
2. **Give the app the group.** Identifiers → `net.purifyapp.purify` → tick
   **App Groups** → **Configure** → tick `group.net.purifyapp.purify` →
   Continue → **Save**. Apple warns that this invalidates the app's
   provisioning profiles. That is expected: the workflow makes a fresh one on
   every run.
3. **Register the widgets' App ID.** Identifiers → **+** → **App IDs** →
   **App** → Continue. Description `Purify Widgets`, **Explicit** Bundle ID
   `net.purifyapp.purify.widgets`. Under Capabilities tick **App Groups** and
   nothing else → Continue → Register.
4. **Give the widgets the group.** Open `net.purifyapp.purify.widgets` → App
   Groups → **Configure** → tick `group.net.purifyapp.purify` → Continue →
   **Save**.
5. **Nothing else.** There is no provisioning profile to make and no new
   GitHub secret. The workflow mints the widgets' App Store profile,
   `Purify Widgets App Store (CI)`, from the App Store Connect API key it
   already holds, exactly as it mints the app's (see "Signing settings live in
   exactly one place" below). A profile pasted in as a secret would be a
   snapshot of the App ID that goes stale the next time a capability changes;
   a minted one cannot. App Store Connect needs no record for the widgets
   either: they ship inside the app.
6. **Check it.** Run the workflow; unchecking upload is enough. The profile
   steps print "Both profiles grant the App Group group.net.purifyapp.purify",
   and "Check the signed entitlements" prints "Widgets: embedded, in the App
   Group, at the app's versions."

How the build puts the widgets together:

- **The extension** is Swift and SwiftUI for iOS 16 and newer; the app itself
  stays at 15.0, where it simply has no widgets. A family's looks are picked in
  Edit Widget from iOS 17; iOS 16 shows each family's first look.
- **The day table.** `npm run build:ios` writes `public/widget-day-table.json`
  (`scripts/emit-widget-data.mjs`), `npx cap sync ios` copies the web bundle,
  table included, into `ios/App/App/public`, and the extension's build phase
  **Copy the day table** copies that same file into `PurifyWidgets.appex`. The
  phase only warns when the file is missing, so a quick build of the shell
  still works, but the workflow refuses a local-first archive whose widgets
  lack it.
- **The pictures.** `node scripts/ios-widget-assets.mjs` copies the Mosaic
  pictures Android ships (`android/app/src/main/res/drawable-nodpi/mosaic_*.webp`)
  into data sets in `ios/App/PurifyWidgets/Assets.xcassets`. The copies are
  git-ignored, so the Android folder stays the one place they live. The
  workflow runs it after the sync and stops if a picture is missing. On a Mac,
  run it once before opening Xcode.
- **The app's side.** `WidgetBridge`, a Capacitor plugin that lives in the app
  (`ios/App/App/WidgetBridgePlugin.swift`), stores the six keys of
  `docs/WIDGETS.md` in the App Group and asks every widget to redraw.
  Capacitor registers only packaged plugins by itself, so
  `PurifyBridgeViewController` registers this one; `Main.storyboard` names
  that class.
- **Taps** open `net.purifyapp.purify://widget/...`, which reaches
  `AppDelegate` and goes on to the web layer as `appUrlOpen`, the same road as
  the icon shortcuts. The scheme stays unregistered, for the reason in
  `lib/shortcuts/shortcuts.ts`; WidgetKit opens a widget's own app with its
  address either way.
- **Signing.** The PurifyWidgets target's Release configuration names its
  profile (`PROVISIONING_PROFILE_SPECIFIER = "Purify Widgets App Store (CI)"`)
  for the same reason the App target names its own, and the export is told
  both bundle ids.
- **Versions.** An extension must carry its app's version and build number.
  `MARKETING_VERSION` is set on the PurifyWidgets target beside the app's, so
  `project.pbxproj` now holds it four times; `node scripts/release.mjs` bumps
  every copy and `release.test.ts` holds them equal. The build number reaches
  both targets from the workflow's command line.

---

## Running a build

**Actions → "iOS build (signed)" → Run workflow.**

| Input | Meaning |
|---|---|
| `local_first` | Leave checked. Unchecking builds the remote-wrapper shape the App Store rejects under 4.2. |
| `upload` | Uncheck to build and sign without delivering to App Store Connect. |
| `build_number` | Leave empty. Only needed to recover from a duplicate-build-number rejection. |

`CFBundleVersion` is the workflow run number, mirroring how Android derives its
`versionCode`. Note that **renaming or recreating the workflow file resets that
counter**, and App Store Connect then rejects the upload as a duplicate; the
`build_number` input is the way out.

The IPA is also published to the rolling `ios-release` GitHub Release, so the
exact artifact sent to Apple can be re-downloaded and inspected.

### After the build is live

Set `iosBuildNumber` in `lib/appUpdate/release.ts` to the number that is
**actually on TestFlight or the App Store**, and fill in the real Adam ID in
`iosStoreUrl`. Do this *after*, never before: a number ahead of the live build
prompts every reader to fetch something that does not exist. `0` means "prompt
nobody" and is the correct resting state.

---

## What the workflow checks for you

Five assertions exist because each failure is invisible until it is expensive:

- **The certificate secrets are diagnosed before they are used.** `openssl`
  opens the bundle first, so the log says which of "wrong password", "truncated
  paste", and "cipher this runner will not read" actually happened, instead of
  `security`'s single sentence for all three. The bundle is then re-wrapped into
  both the modern and the legacy shape and imported until one is accepted, and
  the log names the one that worked. Apple's WWDR G3 intermediate is installed
  in the same step, because the .p12 carries only the leaf and
  `find-identity -v` lists nothing without the issuer, which reads like a
  missing certificate rather than a missing chain.

- **`Package.swift` has no backslashes and declares at least 16 packages.** The
  Capacitor CLI writes that file's dependency paths with `path.relative()`,
  which emits Windows separators when the sync runs on this laptop. Those are
  invalid escape sequences inside Swift string literals. The committed file was
  unparseable for 432 commits and nobody noticed, because nothing ever tried to
  build it. It is untracked now and generated on the runner.
- **The archive carries the Sign in with Apple entitlement.** Without it the
  button compiles, ships, and fails at the tap.
- **The exported IPA carries `aps-environment: production`.** The checked-in
  entitlement says `development`, and `-exportArchive` is supposed to rewrite it.
  When that does not happen, push works perfectly in TestFlight and silently
  never arrives for anyone on the App Store.
- **The widgets are really there.** Both minted profiles must grant the App
  Group before the archive starts; afterwards `PurifyWidgets.appex` must sit
  in `App.app/PlugIns`, signed into the group on both sides, at the app's own
  versions, with the day table aboard, and the exported IPA must still carry
  the group. Any of these missing builds and installs cleanly, and the widgets
  then only ever say to open Purify.

## Signing settings live in exactly one place

`App.xcodeproj` uses `CODE_SIGN_STYLE = Automatic` on the target, and the
project-level configurations used to *also* pin `CODE_SIGN_IDENTITY` ("Apple
Development" for Debug, "Apple Distribution" for Release). Those two settings
contradict each other, and the archive refused to start:

```
App has conflicting provisioning settings. App is automatically signed for
development, but a conflicting code signing identity Apple Distribution has
been manually specified.
```

The manual identities are gone from the project. Removing them was necessary and
not sufficient, because the next run showed what automatic signing actually
does:

```
Communication with Apple failed: Your team has no devices from which to
generate a provisioning profile.
No profiles for 'net.purifyapp.purify' were found: Xcode couldn't find any
iOS App Development provisioning profiles matching 'net.purifyapp.purify'.
```

**Automatic signing archives against a *development* profile**, not a
distribution one. It signs the archive for development and expects
`-exportArchive` to re-sign for distribution afterwards. Development profiles
require at least one registered device, and this team has none, wants none, and
has no reason to have any: nothing here is ever installed by cable. So the
automatic path cannot work for this project at all, and the error says so only
if you already know that development profiles need devices.

The archive therefore signs **manually** against an App Store profile, which
carries no device list. The profile is not a pasted secret. The workflow mints
it on every run from the App Store Connect API key it already holds, using
`scripts/ios-provisioning-profile.py`, which:

- finds the App ID and every Apple Distribution certificate on the team,
- deletes any previous profile named `Purify App Store (CI)` and issues a fresh
  one, because a profile is a frozen snapshot of the App ID's capabilities at
  the moment it was issued, and reusing one is how a build quietly loses an
  entitlement it is supposed to carry,
- prints whether the new profile actually grants `aps-environment` and
  `com.apple.developer.applesignin`, so a capability turned off in the portal
  shows up here rather than as push that never arrives.

`CODE_SIGN_STYLE=Manual`, `CODE_SIGN_IDENTITY`, and
`PROVISIONING_PROFILE_SPECIFIER` are passed on the `xcodebuild` command line,
not written back into the project, so opening the project in Xcode still shows
automatic signing and nothing about the repository has to know about CI.

Do not put `CODE_SIGN_IDENTITY` back into `project.pbxproj`: paired with the
automatic style still declared there, it is the first failure above.

## RevenueCat on iOS, and the two .p8 files that are not the same file

Checked 2026-08-07: the RevenueCat project (`Purify: Orthodox Hub`, `2ed00c93`)
has **no App Store app**. Its only store app is Android, alongside a Web Billing
app and a Test Store. So `NEXT_PUBLIC_REVENUECAT_IOS_KEY` is not a secret
somebody forgot to paste; the key has never existed.

Creating the app cannot be finished without an **In-App Purchase key**, which
RevenueCat validates as mandatory even though the form's Save button enables
without it:

```
The following fields have errors: In-App Purchase Key ID and In-App Purchase Issuer ID
```

**That key is not the one in `C:\Users\Leona\purify-keys`.** Two different Apple
keys, both `.p8`, both from Users and Access → Integrations, different tabs:

| | Tab | File name | Used by |
|---|---|---|---|
| App Store Connect API key | **App Store Connect API** | `AuthKey_XXXXXXXXXX.p8` | this workflow, for provisioning and upload |
| In-App Purchase key | **In-App Purchase** | `SubscriptionKey_XXXXXXXXXX.p8` | RevenueCat, for StoreKit 2 transactions |

Uploading the App Store Connect API key where the In-App Purchase key belongs
fails, and RevenueCat's own hint (the `SubscriptionKey_` filename format) is the
only thing on screen that says so.

Order of operations:

1. App Store Connect → Users and Access → Integrations → **In-App Purchase** →
   generate a key. **The `.p8` downloads once.** Note its Key ID; the Issuer ID
   is the same team issuer already recorded in `asc_issuer_id.txt`.
2. RevenueCat → Apps → **+ Add app → App Store**. Bundle ID
   `net.purifyapp.purify`. Upload the `.p8`, paste Key ID and Issuer ID, save.
3. Copy the generated `appl_…` public key into the GitHub Actions secret
   `NEXT_PUBLIC_REVENUECAT_IOS_KEY`.
4. Create the subscription products. App Store Connect currently has **zero
   subscription groups and zero in-app purchases**, so there is nothing for
   RevenueCat to sell yet. Once they exist, import them into the Product Catalog
   and attach them to the offerings the app already reads: the **current**
   offering is Plus, and Pro is looked up as `pro` / `purify_pro` /
   `default_pro`. Entitlement identifiers are `plus` and `pro`.

Steps 1 to 3 are safe to do before step 4. `PlusPaywall` sets its phase from
`plus.monthly || plus.yearly || pro.monthly || pro.yearly`, so a build with the
key but no products renders the same "unavailable" state as a build with no key
at all. Nobody is shown a purchase button that cannot work.

## The runner has to be macos-26

Apple requires the iOS 26 SDK for anything uploaded to App Store Connect. The
`macos-15` image tops out at Xcode 16.4, which carries iOS 18.5, and the
rejection arrives at the very end:

```
Validation failed (409) SDK version issue. This app was built with the iOS 18.5
SDK. All iOS and iPadOS apps must be built with the iOS 26 SDK or later,
included in Xcode 26 or later.
```

Ten minutes of clean archive, export and signature, refused at the last step.
The job runs on `macos-26` (Xcode 26.6 by default) and the toolchain step now
fails in three seconds if the selected Xcode is older than 26 while the upload
input is checked. Unchecking upload relaxes that, since a signing-only run on an
older Xcode is still a useful check of the certificate path.

## Related

- `docs/NATIVE_PUSH_SETUP.md`: APNs keys and the delivery cron. iOS talks to
  APNs directly, not through Firebase, so no `GoogleService-Info.plist` is
  needed.
- `AGENTS.md`: the release ritual, including the six version identifiers.

## By April 2027: build with Xcode 27 (noted 2026-11-20)

**What it asks, step by step: `docs/plans/update-notes/fixes/xcode-27.md`** (2027-01-01). An app built with Xcode 27 does not open until its start is changed too, so the two go together.

Apple's notice on build 39 of 1.9 (ITMS-90725, an email of 2026-11-20; the delivery itself succeeded): the app was built with the iOS 26.5 SDK, and from April 2027 iOS and iPadOS apps must be built with the iOS 27 SDK or later, in Xcode 27 or later, to be uploaded to App Store Connect or submitted. His word the same day: "for when we built v2.0 keep this in mind". So before 2.0's first iOS build, `.github/workflows/ios-release.yml` moves to a runner that carries Xcode 27 (it runs on `macos-26` today), and the signed build is walked on a phone after the move.

One thing follows from it. Apple's screenshot page (read 2026-11-20) says iPhone Duo screenshots are required from April 2027 for any app using the iOS 27.1 SDK or later: 1398 x 2034 for the outer display and 2007 x 2853 for the inner. The store pictures' script (`docs/plans/v1.9/store/make.mjs`) has no such device yet.
