# Build 119: 2.1 for Android, the one for the store

Cut on December 27, 2026, after the gate's yes, by Edgar's "Yes, push both" (typed in the Overseer's chat, 12:16 UTC).

## What it is

**2.1, build 119**, Android. GitHub Actions "Android build" run 52144077140 (run 119), local-first, the main web, publish
on, from branch `build/119` at `b52827f4b51475594da4a7c45e13504e364b840a`, 2.1's named commit. Started 17:19 UTC, published
to the android-release download at 17:27 UTC on 2026-12-27: `app-release.apk` for his phone, `app-release.aab` for Google
Play. Nobody is told of it by the app before a store serves 2.1 (`ANDROID_VERSION_CODE` on the website's host stays as it is).

## Read before he was told

The APK is whole (unzip finds no errors) and signed: net.purifyapp.purify, **version 2.1, build 119** (versionCode 119),
92.0 MB. It talks to the main web and its database alone. In its files: the two new prayers, the picture over "Join Plus",
2.1's own banner.

**Not done on this file:** nobody has started it, on a phone or here. The gate walked the export of the same commit whole
(`gate-final.md`), and this file is a second build of that commit by GitHub.

## The gate

Yes, December 27, 17:14 UTC: run 52132440526, 84 of 84 at the first try, and both apps' exports by hand (`gate-final.md`).

## His steps

1. If Purify on the phone came from Google Play, uninstall it first: the store's copy has another signature, and what was
   kept on the phone alone, without an account, goes with it. A test build before it (118) can stay: 119 goes over it.
2. Install `app-release.apk` from https://github.com/lifeistheosis/purifyapp/releases/tag/android-release. The phone's own
   Settings, Apps, Purify says 2.1. Inside the app nothing tells of 2.1 before January 1; that is right.
3. The seven things at the top of `docs/PHONE-WALK.md`, then the whole walk. Only the no's are told.
4. His words are written down: `node scripts/drop.mjs phone android --words "..." --build 119`.

## Next

The iPhone's build 41 from the same branch, at his typed yes, since it sends itself to App Store Connect. Then December 29:
`december-29.md`, from step 5.
