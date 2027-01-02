/**
 * A chant's icon whole, four wide by five high (2.2, N15 and N49): what Chants
 * opens on, what stands on its wall, and the head of a chant's own page and of
 * the player. His note of 2026-12-31 was of a small square with its shadow on
 * Play, and of a name lying over the face in it: a square cut from an icon
 * keeps a face and loses the icon.
 *
 * Two copies of one cut. The tile's, 540 wide, is in the apps' own files. The
 * whole one, as wide as a phone's page on a sharp screen, is among the covers
 * the apps ask the website for (lib/media/streamed.ts), a megabyte less in a
 * store build: there the tile stands first and with no signal, and the whole
 * one comes in over it (components/chants/ChantIcon.tsx). Their cuts and their
 * rights stand in docs/licensing/audio-provenance.md, "The chants' covers";
 * lib/chants/__tests__/cover.test.ts holds every chant to both.
 *
 * No imports: the server and the client read it.
 */
export const WHOLE_ICONS = "/covers/chants/";
export const ICON_TILES = "/audio/art/tile/";

/** The small copy beside a whole icon. */
export function iconTile(whole: string): string {
  return whole.replace(WHOLE_ICONS, ICON_TILES);
}
