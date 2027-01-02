import { AMBIENCE_TRACKS, getAmbienceTrack, type AmbienceTrack } from "./ambience";
import { getAmbienceSnapshot } from "./player";
import { restingSounds } from "./stage";

/**
 * The sheet's pictures, loaded and decoded before it first rises (build 97
 * note 10, Updates 63; from 2.1 the paintings of N36): every sound's small one,
 * and the large one the stage will stand on. Measured on the export at 390x844
 * with the CPU slowed four times: on the sheet's first opening every picture
 * had its bytes but none was decoded, so they faded in as the sheet rose and
 * after it stood.
 *
 * Once a picture has loaded in the page, the browser lists it as available,
 * and an image made later with the same address is whole the moment it is
 * made (the HTML standard's "list of available images"): the sheet's own
 * lib/ui/useArrivingImage.ts then marks it arrived before the first paint, so
 * the sheet rises with every picture in place. Ten of 320 by 240 and one
 * large, kept for the session.
 */
let kept: Map<string, HTMLImageElement> | null = null;
let ready: Promise<void> = Promise.resolve();
/** The large one asked for last, held until the next is: the stage needs it a moment from now. */
let asked: HTMLImageElement | null = null;

function load(src: string): HTMLImageElement {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  return img;
}

const decoded = (img: HTMLImageElement) => (typeof img.decode === "function" ? img.decode().catch(() => undefined) : undefined);

/** Load and decode every sound's picture, once a session. Safe to call again. */
export function warmAmbiencePhotos(): Promise<void> {
  if (kept || typeof Image === "undefined") return ready;
  const resting = restingSounds(getAmbienceSnapshot().chosen, new Date().getHours(), AMBIENCE_TRACKS.map((t) => t.id));
  const wanted = [...AMBIENCE_TRACKS.map((t) => t.picture.small), ...resting.flatMap((id) => getAmbienceTrack(id)?.picture.src ?? [])];
  kept = new Map(wanted.map((src) => [src, load(src)]));
  ready = Promise.all([...kept.values()].map(decoded)).then(() => undefined);
  return ready;
}

/** A finger is down on a sound: its large picture starts now, a moment before the stage needs it. */
export function warmForStage(track: AmbienceTrack): void {
  if (typeof Image === "undefined" || kept?.has(track.picture.src)) return;
  asked = load(track.picture.src);
  void decoded(asked);
}

/** How long after the screen is drawn the warm waits, so it never competes with a page arriving. */
const SETTLE_MS = 1200;
/** How long it may wait for an idle moment after that. */
const IDLE_LIMIT_MS = 3000;

/**
 * Warm the pictures once the app is idle, from the sheet's host (mounted
 * once in the root frame, on every screen). Returns the undo for an unmount.
 */
export function warmAmbiencePhotosWhenIdle(): () => void {
  if (kept || typeof window === "undefined") return () => {};
  let idle: number | null = null;
  const settle = window.setTimeout(() => {
    if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(() => void warmAmbiencePhotos(), { timeout: IDLE_LIMIT_MS });
    else void warmAmbiencePhotos();
  }, SETTLE_MS);
  return () => {
    window.clearTimeout(settle);
    if (idle !== null && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
  };
}

/** For tests: forget what was warmed. */
export function resetWarmAmbiencePhotos(): void {
  kept = null;
  asked = null;
  ready = Promise.resolve();
}
