# The share sheet: its first word whole

**Finished by its builder, read by the Overseer, and on the branch since December 27, 2026, 07:50 UTC, for 2.1's final build.** For the website it stands last in `round-2.json`. `share-sheet.patch`, laid on last: `git apply --3way`.

**What was wrong:** on most phones the first layout's name was cut inside the word, "Portrai / t" at 390 wide. Beside its little picture a word had 34 to 45 px. "Portrait" wants 48, and Georgian's word 76.

**What is done:** the picture stands over the name, in the same three tiles. The picture is a quarter smaller and keeps its shape, so that the row stays 58 px tall. One file, `components/share/PictureSheet.tsx`. Beside the picture there was no room for Georgian on any phone. `before-after.jpg` shows both languages.

## Checked

- **The words, measured as drawn:** 21 languages at 320, 360, 375, 390, 393, 402 and 430, with this machine's letters and with Android's. None is broken or cut, and none leaves its tile.
- **With a phone's letters set 30% larger,** the same: whole, but for Georgian at 320 and 360, where its word still breaks. From 375 it is whole. The row grows a little then, all three tiles alike.
- **Nothing else moves:** at 390, in English and in Georgian, the sheet, its picture, its tabs, the row and the looks under it stand to the tenth of a pixel where they did.
- **The test** `tests/smoke/share-tiles.spec.ts` measures all this in a browser at the usual size, in all 21 languages. On the old code it fails 21 times of 21, on the new it passes 21 of 21. It runs with `npm run test:e2e`, not with the unit tests.
- **Laid last on round 2** in a copy of its file: types 0 errors, lint 0 errors, 2,054 tests near it pass. The website was built and walked on round 2 as it stood some hours before.
- **`checkMock` with pixels** on the seven palettes, English and Georgian: passes.

## Not checked

- The apps' export, a real phone, Safari.
- "Both text sizes" was read as a phone's own letters, at their usual size and larger.

`kept/tiles.mjs` measures and photographs the tiles; its head says how.

**The risk:** small, one row of one sheet. **On a computer** the tiles look the same as on a phone now: the sheet is narrow there too. **The way back** is the patch in reverse.
