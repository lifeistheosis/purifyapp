# The last build of 2.1: where the work stands

The order is `../with-everything.md`. This page says how far it is, so that a fresh chat could take over at any hour.
Kept by Updates' builder. Times are UTC.

| Step | State |
|---|---|
| 1. The gate's first run, without the bar (52159678100, on `27856a31f`) | Running since 19:27, December 27 |
| 1. The bottom bar | Built, and seen by eye on every kind of page. What was seen: `../suggestions/notes/65-bottom-bar/README.md`, "As built". The shop's bars and the tour's are seen on the export; `scripts/herald-walk.mjs` walks clean |
| 2. Google's points | Point 2 is in (the keep rule for `EdgeToEdge`, held by `androidOptimization.test.ts`). Read `mapping` and `r8.json` in build 120: the class keeps its name, the three numbers are over 25. Point 3 is not in this build |
| What readers are told | The four reasons in `2.1.json` say `few`. The note's one new line waits for his typed yes. In `../after.md` the gift's crossed-out line is struck, and of Today's two hours the night's half: by day it still offers the morning prayers until 17:00 |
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
