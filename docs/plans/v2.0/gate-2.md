# Gate 2.0-2: the pre-build gate for 2.0's second test build (103)

Gate 2.0-1 (`gate-1.md`) walked the export that test build 102 was cut from and was stopped after its light looks, so that nothing more of the gate would read code that had already been mended. This gate walks the whole chain again on one export of the branch's head.

## The export

`node scripts/gate/export.mjs` from `c2d77f465`, 06:23 to 06:26 UTC on 2026-12-05, exit 0. The switches are the store workflow's, as in Gate 2.0-1. The main web's public anon key was read into the command's own environment, its role checked as anon, and it was not printed or saved. The release-day switches are as the tree holds them: CAMPAIGNS_OPENING "testers", PICTURES_IN_STORE_BUILDS false, CAMPAIGN_NOTICES true, JULY_GROUPS_GO true, CARE_NOTE_SEND true. The store's own NEXT_PUBLIC_EIKON_BOX_ENABLED cannot be read here, so the gate's export runs with it unset. 225.3 MB on disk in 7,613 files, 82.4 MB packed, under the ceiling of 240 MB on disk and 85 MB packed. The mends of Gate 2.0-1 are in it: for example, What's new's Expand all and Collapse all are read from the export's own script, set inside the in-page move (`8a79b292`).

## The chain

`docs/handoffs/gate-21-walks/chain21.sh` was started at 06:26 UTC, detached and alone on the machine, because a walk that runs beside other work can report motion that a phone would not show (Gate 2.0-1, chunks 4 and 6). It covers 132 screens in eight chunks, at 390 by 844, as a new reader, online. The order is: the four tools' self-tests; the export's own walk with no network; part 3 (`scripts/gate/gate-tests.txt`); part 5 (`notes-old21.sh`: 1.9's mended faults on `6700c2e65`, and build 102's notes and Gate 2.0-1's mends on `14cff528`, the commit build 102 was cut from); part 1, the tap walk in English; part 2 (checkMock on five palettes in English and Arabic, the motion walk with motion on, the light looks, the motion walk reduced, the loaded walks); part 1 again in Arabic. The tablet and computer sizes are not walked for a phone build. This is named to the owner before he walks the build.

Gate 2.0-1 left these to be checked again here, with nothing else running: chunk 4's arrival on Apollinarianism, Prayers and /plan/ blank for a moment, and chunk 6's piece link to itself in "Complete the prayer corner".

## Results so far

The results are written here as each step lands.
