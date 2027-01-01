import type { SupabaseClient } from "@supabase/supabase-js";

import { censorName } from "@/lib/moderation/server";
import { cardColors, type CardColors } from "@/lib/profile/cosmetics";
import { tidyNames } from "@/lib/profile/readerNameServer";
import { isColumnAbsent } from "@/lib/supabase/columnAbsent";

/**
 * The writers in a feed or a thread as their public profiles give them now,
 * by @handle: each one's status line, the name they go by and the colours of
 * their card. None for a private profile, the rule of buildProfile
 * (lib/profile/server.ts). The feed hands them to the profile card a name opens
 * (ProfileSeed), so the card draws them from its first frame.
 *
 *   - The status line: arriving with the profile, it pushed everything under
 *     it down at once (Updates 25's walk, the profile card's jumps).
 *   - The name: a post keeps the name its writer had when posting
 *     (author_name), and the card shows the profile's name now. So a writer
 *     who has changed theirs had the card's heading change under the finger
 *     when the profile came: ivan.rizevski's "IvanTheHumbleSinner" moved 62px
 *     sideways (Updates 30's walk, 2026-11-13). The arbiter's call that day:
 *     the feed shows the writer's current name wherever the profile is
 *     readable, and a private profile keeps the post's own.
 *   - The colours: the card opened grey, and the whole of it changed to the
 *     member's own a moment later (2.1, his note 47; the measures:
 *     docs/plans/update-notes/community/lag/README.md).
 *
 * The name is the profile's display_name, which a change of name writes with
 * the account's (components/profile/ProfileHero.tsx), with a listed word
 * masked and cut to 80 as identity() gives it to the card. A profile with no
 * name of its own leaves the post's. A reader who chose none goes by their
 * handle, on every post of theirs (lib/profile/readerNameServer.ts).
 *
 * One read of profiles for the whole list; a name its writer may never have
 * chosen is asked about besides (lib/profile/readerNameServer.ts). Before the profile columns exist,
 * or on any error, nobody has either: the post's own name stands, and the
 * card draws the line when the profile comes, as it did.
 */
export type AuthorsNow = {
  statuses: ReadonlyMap<string, string>;
  names: ReadonlyMap<string, string>;
  /** As they were saved; colorsOf says what of them is shown. */
  colors: ReadonlyMap<string, CardColors>;
};

/** Nobody's profile read: every post keeps its own name and draws no status. */
export const NO_AUTHORS: AuthorsNow = { statuses: new Map(), names: new Map(), colors: new Map() };

/** What is read of each writer's profile. All of it came with the handle itself (20261001000000_profiles_badges.sql). */
const AUTHOR_COLS = "handle, display_name, status_text, banner_color, theme_primary, theme_accent";

export async function authorsNow(admin: SupabaseClient, rows: readonly Record<string, unknown>[]): Promise<AuthorsNow> {
  const handles = [...new Set(rows.map((r) => r.author_handle).filter((h): h is string => typeof h === "string" && h.length > 0))];
  const statuses = new Map<string, string>();
  const names = new Map<string, string>();
  const colors = new Map<string, CardColors>();
  if (handles.length === 0) {
    await tidyNames(admin, rows, { name: "author_name" });
    return { statuses, names, colors };
  }
  const read = (cols: string) => admin.from("profiles").select(cols).in("handle", handles);
  let { data, error } = await read(`${AUTHOR_COLS}, profile_private`);
  // Before profile_private, every profile is public (buildProfile reads it the same way).
  if (error && isColumnAbsent(error)) ({ data, error } = await read(AUTHOR_COLS));
  const profiles = (error || !data ? [] : data) as unknown as { handle?: unknown; display_name?: unknown; status_text?: unknown; banner_color?: string | null; theme_primary?: string | null; theme_accent?: string | null; profile_private?: unknown }[];
  // The name kept on each row and the one in its writer's profile, asked about together.
  const kept = [
    ...rows.map((of) => ({ of, column: "author_name", name: of.author_name, handle: of.author_handle })),
    ...profiles.map((of) => ({ of: of as Record<string, unknown>, column: "display_name", name: of.display_name, handle: of.handle })),
  ];
  await tidyNames(admin, kept, { name: "name", handle: "handle" });
  for (const k of kept) if (typeof k.name === "string") (k.of as Record<string, unknown>)[k.column] = k.name;
  for (const row of profiles) {
    if (row.profile_private === true || typeof row.handle !== "string") continue;
    if (typeof row.status_text === "string" && row.status_text) statuses.set(row.handle, row.status_text);
    if (row.banner_color || row.theme_primary) colors.set(row.handle, { bannerColor: row.banner_color ?? null, themePrimary: row.theme_primary ?? null, themeAccent: row.theme_accent ?? null });
    const name = typeof row.display_name === "string" ? row.display_name.trim() : "";
    // The mask's list is read once and kept (lib/moderation/server.ts), so this is no read per writer.
    if (name) names.set(row.handle, (await censorName(admin, name)).slice(0, 80));
  }
  return { statuses, names, colors };
}

/** A row's writer's status line, or null. */
export function statusOf(row: Record<string, unknown>, authors: AuthorsNow): string | null {
  return typeof row.author_handle === "string" ? (authors.statuses.get(row.author_handle) ?? null) : null;
}

/** The colours a row's writer's card opens in, or null. `subscribed`: their mark is live on this row (lib/profile/cosmetics.ts, cardColors). */
export function colorsOf(row: Record<string, unknown>, authors: AuthorsNow, subscribed: boolean): CardColors | null {
  const saved = typeof row.author_handle === "string" ? authors.colors.get(row.author_handle) : undefined;
  return saved ? cardColors(saved, subscribed) : null;
}

/** The name a row's writer goes by now, where their profile is readable; else the row's own. */
export function nameOf(row: Record<string, unknown>, authors: AuthorsNow): unknown {
  return (typeof row.author_handle === "string" && authors.names.get(row.author_handle)) || row.author_name;
}
