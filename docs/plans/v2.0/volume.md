# The volume on a computer (2.0, for his yes)

His word, 2026-11-29, on Agni Parthene's page at purifyapp.net, with a screenshot of the dock: "no volume button?"

There was none anywhere: the shared player could set a level (`setVolume` in `lib/prayers/persistentAudioStore.ts`), but no control called it.

Pictures: `volume-dock.jpg` (the dock playing at about a third, then muted) and `volume-page.jpg` (the whole page at 1440 by 900). Both are the real page from the dev server, not a drawing.

## What it is, and why each choice

- **A speaker and a short line, at the right end of the play row.** This is where a computer's players keep the volume (Spotify, Apple Music, YouTube Music), so a reader finds it without looking. The play buttons stay centred.
- **On a computer only.** It is drawn where a mouse points, on a screen 768 wide or more. A phone has its own side buttons. An iPhone or an iPad lets no page set the level at all, so it is never drawn there: a control that changes nothing is what the pre-build gate fails. A CSS rule decides this (`.volume-here`, `app/globals.css`), so the control stands in the first frame like the dock's other controls (his note 61) and never pops in after.
- **The dock a little wider on a computer** (448 to 512 pixels), to make room without crowding the play buttons. On a phone the dock is unchanged.
- **The speaker mutes and brings the level back.** One tap off, one tap back to the level it had, never full volume when the reader had turned it down. It shows one wave below half, two from half, and a cross when off.
- **The level is kept on the device,** as a computer's players keep it, so a reader who turned it down is not met at full volume the next time.
- **Keys:** the arrow keys move it a twentieth at a time; Home and End go to silent and full.
- **The look:** the app's own slider (Now Playing's line), a speaker drawn from the set's own Sound icon (`components/ui/icons/Volume.tsx`), 44 pixel targets, the palette's own colours. checkMock passes on the dock.
- **Words:** "Volume" is the house's existing word in 21 languages (`prayers.audio.volume`). "Mute" is new (`player.mute`), written as a sound word in each language: Community's "Mute" reads "Ignore" in Romanian, so it is not borrowed.

## Checked

`lib/player/__tests__/volume.test.ts` (fails on the code before it), `lib/chants/__tests__/chantPage.test.ts`. Walked on the dev server: the line set the recording to 0.35, mute to 0 and back to 0.35, the arrow key to 0.40, the level was kept across a reload and the recording took it, nothing was drawn on a phone, and there were no errors.

## Open, for his word

The level carries to everything the player plays. Now Playing, the full player that the bar at the foot of every page opens, has no volume yet. The same control can stand there on a computer, drawn first for his yes.

## How it reaches readers

On his yes: the website, in silence. The apps with their batch (only an Android app on a computer-sized screen with a mouse would draw it). The 1.9 store builds are not touched.
