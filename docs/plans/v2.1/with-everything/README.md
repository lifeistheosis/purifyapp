# The last build of 2.1: where the work stands

The order is `../with-everything.md`. This page says how far it is, so that a fresh chat could take over at any hour.
Kept by Updates' builder. Times are UTC.

| Step | State |
|---|---|
| 1. The gate's first run, without the bar (52159678100, on `27856a31f`) | Running since 19:27, December 27 |
| 1. The bottom bar | Not begun |
| 2. Google's points | Not begun |
| 3. The iPhone's packing | Built, its proof is started at GitHub (below) |
| 4. The named commit | None yet |

## The iPhone's packing

- `scripts/ios-pack.mjs` packs the bundle's texts after `npx cap sync ios`; `ios/App/App/PackedRouter.swift` opens each
  as it is asked for. The switch: `pack` in `ios-release.yml`, off until the proof is whole.
- **The proof** is the same workflow with `proof` on: no build, nothing signed, sent or published, and the file on the
  ios-release page (build 41, the safety net) stays as it is.
  `gh api -X POST repos/lifeistheosis/purifyapp/actions/workflows/ios-release.yml/dispatches -f ref=ccr-07896cf2-bo0afd -F 'inputs[proof]=true' -F 'inputs[upload]=false'`
- It asks two things. `files.sh`: our own Swift is asked for every file and each answer compared with the plain bundle.
  `simulator.sh`: the app in Apple's simulator, whose web view asks for every file, 48 at a time (that no second request
  can come between a text's opening and its reading), and then four pictures.
- **Build 42's number:** each run of the workflow takes a number, the proof's too. The real build is started with
  `inputs[build_number]=42`.
