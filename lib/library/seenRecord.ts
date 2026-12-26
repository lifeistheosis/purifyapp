import { compareVersions } from "@/lib/whatsNew/version";

/**
 * What a reader has already seen of what is new, small enough to go with their account (2.1; his word, 2026-12-25:
 * "whenever you view one of the highlighted red new items, it goes away forever until you see it again in the next
 * update in a different area ... I want it to be one time, one done"). Pure: the device's side is ./newMarks.ts, the
 * account's ./seenSync.ts.
 *
 * WHAT IT HOLDS. For each release, the new things seen, or "*" when all of them are, and the last release whose
 * notes the reader has opened (`told`, which is what lights the bell). Never which device, never when.
 *
 * WHY IT IS THIS SMALL. It is kept in the account's own record (user_metadata), which rides in every signed-in
 * request, so a thing is a name of three letters made from its address and not the address: thirty saints are ninety
 * letters, and one star once all are seen.
 *
 * WHY BY RELEASE. The website takes each version as it is done and the apps take several together, so one account is
 * read by builds of different ages. A build drops what is older than the last store build, which no build marks any
 * more, and leaves a release newer than itself as it found it.
 */

/** The record's name in user_metadata. */
export const SEEN_META = "purify_seen";

const ALL = "*";
type Release = typeof ALL | ReadonlySet<string>;

export type SeenRecord = {
  by: Readonly<Record<string, Release>>;
  /** The last release whose notes this reader opened, on any of their devices. */
  told: string | null;
};

export const NOTHING_SEEN: SeenRecord = { by: {}, told: null };

/** As it is stored: { s: { "2.1": "abcdef" }, n: "2.1" }. */
export type StoredSeen = { s?: Record<string, string>; n?: string };

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const VERSION = /^\d{1,3}(\.\d{1,3}){1,2}$/;
/** More than any release adds. A record past it is somebody else's writing, not ours. */
const MOST = 400;

/** A thing's address (or a door's) as three letters: 18 bits of FNV-1a, the same in every build. */
export function nameOf(what: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < what.length; i++) {
    h ^= what.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h = (h ^ (h >>> 16)) >>> 0;
  return LETTERS[h & 63] + LETTERS[(h >>> 6) & 63] + LETTERS[(h >>> 12) & 63];
}

const later = (a: string | null, b: string | null): string | null => {
  if (!a || !b) return a ?? b;
  return (compareVersions(a, b) ?? 0) < 0 ? b : a;
};

export function has(record: SeenRecord, release: string, name: string): boolean {
  const seen = record.by[release];
  return seen === ALL || (seen !== undefined && seen.has(name));
}

export function withSeen(record: SeenRecord, release: string, names: Iterable<string>): SeenRecord {
  const before = record.by[release];
  if (before === ALL) return record;
  const seen = new Set(before);
  for (const n of names) seen.add(n);
  return seen.size === (before?.size ?? 0) ? record : { ...record, by: { ...record.by, [release]: seen } };
}

export function withTold(record: SeenRecord, version: string | null): SeenRecord {
  const told = later(record.told, version);
  return told === record.told ? record : { ...record, told };
}

/** Two devices' records as one: seen on either is seen. */
export function joinSeen(a: SeenRecord, b: SeenRecord): SeenRecord {
  let out = withTold(a, b.told);
  for (const [release, seen] of Object.entries(b.by)) {
    if (seen === ALL) {
      if (out.by[release] !== ALL) out = { ...out, by: { ...out.by, [release]: ALL } };
    } else out = withSeen(out, release, seen);
  }
  return out;
}

/**
 * The record at its smallest: a release all of whose things are seen is a star, and one no newer than the last store
 * build (`since`) is gone. `things` is what this build knows, by release; another release's entry is left alone.
 */
export function tidySeen(record: SeenRecord, things: Readonly<Record<string, readonly string[]>>, since: string): SeenRecord {
  const by: Record<string, Release> = {};
  for (const [release, seen] of Object.entries(record.by)) {
    if ((compareVersions(release, since) ?? 1) <= 0) continue;
    const known = things[release];
    by[release] = seen !== ALL && known?.length && known.every((n) => seen.has(n)) ? ALL : seen;
  }
  return { ...record, by };
}

/** Nothing trusted: a reader can write their own record, and a later build may write what this one does not know. */
export function readSeen(raw: unknown): SeenRecord {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return NOTHING_SEEN;
  const { s, n } = raw as { s?: unknown; n?: unknown };
  const by: Record<string, Release> = {};
  if (s && typeof s === "object" && !Array.isArray(s)) {
    for (const [release, names] of Object.entries(s as Record<string, unknown>).slice(0, 12)) {
      if (!VERSION.test(release) || typeof names !== "string") continue;
      if (names === ALL) by[release] = ALL;
      else if (/^(?:[\w-]{3})+$/.test(names)) by[release] = new Set((names.match(/.{3}/g) ?? []).slice(0, MOST));
    }
  }
  return { by, told: typeof n === "string" && VERSION.test(n) ? n : null };
}

/** The record as it is stored, or null when it says nothing. The same record is always the same letters. */
export function storeSeen(record: SeenRecord): StoredSeen | null {
  const s: Record<string, string> = {};
  for (const release of Object.keys(record.by).sort()) {
    const seen = record.by[release];
    const names = seen === ALL ? ALL : [...seen].sort().join("");
    if (names) s[release] = names;
  }
  const out: StoredSeen = { ...(Object.keys(s).length ? { s } : {}), ...(record.told ? { n: record.told } : {}) };
  return Object.keys(out).length ? out : null;
}

export const sameSeen = (a: SeenRecord, b: SeenRecord): boolean => JSON.stringify(storeSeen(a)) === JSON.stringify(storeSeen(b));
