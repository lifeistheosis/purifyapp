/**
 * Live's words (his word, 2026-12-13, on Traffic's Live: "lets revamp this systems design", then "keep the ui in the
 * same areas. but you can change the specific design of the things within those areas"): the map above, the list
 * under it and the reader's card stay where they were; what each says is said plainly, and each fact once. Pure, so
 * the list, the card and the tests read the same lines.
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

/**
 * Where a reader is, for the row beside its country's mark: the city and its region, without the country the mark
 * already says ("Miami, Florida" beside "US"); the country's name only when nothing nearer was told.
 */
export function placeNear(r: Pick<LiveReader, "city" | "region" | "country">): string {
  const near = [r.city, r.region && r.region !== r.city ? r.region : null].filter(Boolean).join(", ");
  return near || r.country || "Somewhere not told";
}

/** Where a reader is, in full, for the card's heading: "Miami, Florida, United States". */
export function placeFull(r: Pick<LiveReader, "city" | "region" | "country">): string {
  return [r.city, r.region && r.region !== r.city ? r.region : null, r.country].filter(Boolean).join(", ") || "Somewhere not told";
}

/** How long a reader has been here, as a length: "just arrived", "12 min", "1 h 12 min", "2 days". */
export function stayWords(firstSeen: string | undefined, now: number): string {
  if (!firstSeen) return "";
  const m = Math.floor((now - Date.parse(firstSeen)) / 60_000);
  if (!Number.isFinite(m)) return "";
  if (m < 1) return "just arrived";
  if (m < 60) return `${m} min`;
  if (m < 24 * 60) return `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;
  const days = Math.floor(m / (24 * 60));
  return `${days} day${days === 1 ? "" : "s"}`;
}

/** The same, said as a stay where it stands alone (a row's right edge): "for 12 min", "just arrived". */
export function forWords(firstSeen: string | undefined, now: number): string {
  const stay = stayWords(firstSeen, now);
  return !stay || stay === "just arrived" ? stay : `for ${stay}`;
}

/** How a reader came, inside a line: "came straight in" for a typed address or a bookmark, "opened the app", "from Google". */
export function cameWords(from: string | undefined): string {
  if (!from) return "";
  if (from === "Opened the app") return "opened the app";
  if (from === "Direct") return "came straight in";
  return `from ${from}`;
}

/** How a reader came, as a value under "How they came", on the card and the map's: "Straight in", "Opened the app", "From Google". */
export function cameValue(from: string | undefined): string {
  if (!from) return "Not told";
  if (from === "Opened the app") return "Opened the app";
  if (from === "Direct") return "Straight in";
  return `From ${from}`;
}

/**
 * A page's own address on this site, to open it from the reader's card (his word, 2026-12-13: "Make it so that the
 * page that they're on in their previous pages can be selected on"); null for anything that would leave the site.
 * The address comes from the visit tracker, which anyone can send to: it holds a path to "/", but a backslash
 * passes it, and "/\evil.com" opens as "//evil.com". So the address is resolved on this site's own origin and kept
 * only if it stays there; the admin's own pages are never named by the tracker, so none is opened from here.
 */
export function pageHref(path: string | null | undefined, origin: string): string | null {
  if (!path || !path.startsWith("/")) return null;
  try {
    const home = new URL(origin);
    const u = new URL(path, home);
    if (u.origin !== home.origin || u.pathname === "/admin" || u.pathname.startsWith("/admin/")) return null;
    return `${u.pathname}${u.search}`;
  } catch {
    return null;
  }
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
