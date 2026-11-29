/**
 * The volume on a computer (2.0; his word of 2026-11-29 on a chant's page: "no
 * volume button?"). components/player/VolumeControl.tsx draws it; the shared
 * player sets it (lib/prayers/persistentAudioStore.ts, setVolume).
 *
 * The level is kept on the device, as a computer's players keep it, and so is
 * the level a mute brings back, so a reader who turned it down is never met at
 * full volume the next time. Both are read and written in try, since a private
 * window may refuse storage; without storage the level is full.
 */
const LEVEL = "purify:volume";
const BEFORE = "purify:volume-before";

const clamp = (v: number) => Math.max(0, Math.min(1, v));

function read(key: string): number | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    const v = Number(raw);
    return Number.isFinite(v) ? clamp(v) : null;
  } catch {
    return null;
  }
}

function write(key: string, v: number): void {
  try {
    window.localStorage.setItem(key, String(clamp(v)));
  } catch {
    // Storage refused (a private window): the level holds until the page closes.
  }
}

/** The level kept on this device, or full when none is. */
export function keptLevel(): number {
  return read(LEVEL) ?? 1;
}

export function keepLevel(v: number): void {
  write(LEVEL, v);
}

/**
 * The speaker's tap: off keeps the level it had, and on brings that level
 * back (full when none was kept, or when the one kept was off itself).
 */
export function afterMuteTap(volume: number, before: number | null = read(BEFORE)): number {
  if (volume > 0) {
    write(BEFORE, volume);
    return 0;
  }
  return before && before > 0 ? before : 1;
}

/** The speaker's drawing for a level: off, low (under half) or high. */
export function speakerFor(volume: number): "off" | "low" | "high" {
  return volume <= 0 ? "off" : volume < 0.5 ? "low" : "high";
}
