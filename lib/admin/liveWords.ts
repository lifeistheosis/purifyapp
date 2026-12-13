/**
 * Live's words (his word, 2026-12-13, on Traffic's Live: "lets revamp this systems design"): each reader in plain
 * words, each fact said once. Pure, so the list, the map and the tests read the same lines.
 */

export type LiveReader = {
  id: string;
  city: string | null;
  region: string | null;
  country: string | null;
  countryCode: string | null;
  path: string | null;
  /** The page's own name, when the server could name it. */
  title?: string | null;
  lastSeen: string;
  firstSeen?: string;
  trail?: { path: string; at: string; title?: string | null }[];
  from?: string;
  on?: string;
};

const SMALL = new Set(["a", "an", "and", "at", "by", "for", "in", "of", "on", "or", "the", "to", "with"]);

function titleCase(words: string): string {
  return words
    .split(" ")
    .filter(Boolean)
    .map((w, i) => (i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

/**
 * A page in words: its own name when the server gave one, else its address made readable, the most particular part
 * first ("On the Creation of the World · Victorinus of Pettau"), a Bible chapter as it is said ("John 3").
 */
export function pageName(path: string | null | undefined, title?: string | null): string {
  if (title && title.trim()) return title.trim();
  if (!path || path === "/") return "The front page";
  const parts = path
    .split(/[?#]/)[0]!
    .split("/")
    .filter(Boolean)
    .map((p) => {
      try {
        return decodeURIComponent(p).replace(/[-_]+/g, " ").trim();
      } catch {
        return p.replace(/[-_]+/g, " ").trim();
      }
    })
    .filter(Boolean);
  if (parts.length === 0) return "The front page";
  if (parts[0]!.toLowerCase() === "bible" && parts.length >= 3 && /^\d+$/.test(parts[2]!)) {
    return `${titleCase(parts[1]!)} ${parts[2]}`;
  }
  if (parts.length === 1) return titleCase(parts[0]!);
  return `${titleCase(parts[parts.length - 1]!)} · ${titleCase(parts[parts.length - 2]!)}`;
}

/** Where a reader is, short for the row: a city and its state in the United States, a city and its country elsewhere. */
export function placeShort(r: Pick<LiveReader, "city" | "region" | "country" | "countryCode">): string {
  const us = r.countryCode?.toUpperCase() === "US";
  const wider = us ? (r.region ?? r.country) : (r.country ?? r.region);
  const parts = [r.city, wider && wider !== r.city ? wider : null].filter(Boolean);
  return parts.length ? parts.join(", ") : "Somewhere not told";
}

/** Where a reader is, in full, for the opened row: said only when it adds to the short one. */
export function placeFull(r: Pick<LiveReader, "city" | "region" | "country">): string {
  return [r.city, r.region && r.region !== r.city ? r.region : null, r.country].filter(Boolean).join(", ");
}

/** How long a reader has been here, said as such: "just arrived", "for 12 min", "for 1 h 12 min", "for 2 days". */
export function forWords(firstSeen: string | undefined, now: number): string {
  if (!firstSeen) return "";
  const m = Math.floor((now - Date.parse(firstSeen)) / 60_000);
  if (!Number.isFinite(m)) return "";
  if (m < 1) return "just arrived";
  if (m < 60) return `for ${m} min`;
  if (m < 24 * 60) return `for ${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;
  const days = Math.floor(m / (24 * 60));
  return `for ${days} day${days === 1 ? "" : "s"}`;
}

/** How a reader came: "Came straight in" for a typed address or a bookmark, "Opened the app", "Came from Google". */
export function cameWords(from: string | undefined): string | null {
  if (!from) return null;
  if (from === "Opened the app") return "Opened the app";
  if (from === "Direct") return "Came straight in";
  return `Came from ${from}`;
}

/** A clock time, as the admin writes it: "12:46 PM". */
export function clockWords(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** Newest arrival first, so a row stays where it is while its reader reads (the last ping moved them every 20 s). */
export function byArrival<T extends Pick<LiveReader, "id" | "firstSeen" | "lastSeen">>(readers: readonly T[]): T[] {
  const at = (r: T) => Date.parse(r.firstSeen ?? r.lastSeen) || 0;
  return [...readers].sort((a, b) => at(b) - at(a) || a.id.localeCompare(b.id));
}

/**
 * Where everyone is, in one line: "United States 2 · Italy 1 · South Africa 1", most first, and the readers no
 * place was told for, so the line adds up to the count (they had no point on the map and no mention anywhere).
 */
export function countryLine(readers: readonly Pick<LiveReader, "country">[]): string {
  const counts = new Map<string, number>();
  let nowhere = 0;
  for (const r of readers) {
    if (r.country) counts.set(r.country, (counts.get(r.country) ?? 0) + 1);
    else nowhere += 1;
  }
  const line = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, n]) => `${name} ${n}`);
  if (nowhere) line.push(`${nowhere} with no place`);
  return line.join(" · ");
}
