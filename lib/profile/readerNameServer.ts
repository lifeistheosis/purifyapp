import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { isWithdrawn } from "@/lib/community/withdrawn";

import { NO_NAME, keptName, mayBeFromAddress, nameFacts, shownName, type NameFacts } from "./readerName";

/**
 * Names kept beside words (a post, a reply, a review, a campaign, a circle's
 * list, a block, a notice), read back as they may be shown (./readerName.ts).
 *
 * A name with a space or a capital in it stands as it is and nobody is asked.
 * For the rest the account is asked whether its reader chose it: the accounts
 * are not in a table a list can be read from, so that is one question for each
 * such reader, and this process keeps the answer. A reader is asked about once
 * in ten minutes at most, however many of their words are on however many
 * pages. When the account cannot be read, no name is taken for theirs.
 *
 * Whoever has no name is then shown by their handle as it is today, found with
 * one read of profiles for the whole list, and none where the row carries it.
 */
const KEEP_MS = 10 * 60_000;
const KEEP_MAX = 5_000;
/** How long an answer is waited for: a list of words never hangs on its writers' names. */
export const ASK_MS = 2_000;

const known = new Map<string, { facts: NameFacts; at: number }>();

/** What the account says, or null when it cannot be read or does not answer in time. Never throws. */
async function ask(admin: SupabaseClient, id: string): Promise<NameFacts | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((done) => {
    timer = setTimeout(() => done(null), ASK_MS);
  });
  // An answer that comes later is still kept, for the next list.
  const answer = await Promise.race([read(admin, id), late]);
  clearTimeout(timer);
  return answer;
}

async function read(admin: SupabaseClient, id: string): Promise<NameFacts | null> {
  try {
    const { data, error } = await admin.auth.admin.getUserById(id);
    if (error || !data?.user) return null;
    const facts = nameFacts(data.user);
    if (known.size >= KEEP_MAX) known.clear();
    known.set(id, { facts, at: Date.now() });
    return facts;
  } catch {
    return null;
  }
}

async function factsFor(admin: SupabaseClient, id: string, names: readonly string[]): Promise<NameFacts | null> {
  const had = known.get(id);
  if (had && Date.now() - had.at < KEEP_MS) {
    // A name that a moment ago nobody had chosen and that no address of theirs begins with: they have just chosen it.
    const answers = had.facts.chosen !== "" || names.every((n) => had.facts.starts.includes(n.trim().toLowerCase()));
    if (answers) return had.facts;
  }
  return ask(admin, id);
}

/** Forgets every answer. For tests. */
export function forgetNames(): void {
  known.clear();
}

type Keys<R> = {
  /** The column the name is in. */
  name: keyof R & string;
  /** The column its reader's id is in. */
  id?: keyof R & string;
  /** Or, where a list carries no id, their @handle: one read of profiles finds them all. */
  handle?: keyof R & string;
  /** That handle is the one they had when the row was written, and may be nobody's today. */
  handleAsWritten?: boolean;
  /** For a name about to be written: "Reader" stays, since a handle can change (./readerName.ts). */
  toKeep?: boolean;
};

/**
 * Sets each row's name to what may be shown, in place. A row with no name is left as it is, and so is a post or reply
 * its writer deleted, which names nobody (lib/community/withdrawn.ts). Never throws.
 */
export async function tidyNames<R extends object>(admin: SupabaseClient, rows: readonly (R | null | undefined)[], keys: Keys<R>): Promise<void> {
  const at = (r: R, k: (keyof R & string) | undefined): string => {
    const v = k ? r[k] : null;
    return typeof v === "string" ? v : "";
  };
  const named = rows.filter((r): r is R => Boolean(r) && at(r as R, keys.name).trim() !== "" && !isWithdrawn(r as { status?: unknown }));
  const unsure = named.filter((r) => mayBeFromAddress(at(r, keys.name).trim()));
  const nameless = () => (keys.toKeep ? [] : named.filter((r) => at(r, keys.name) === NO_NAME));
  if (unsure.length === 0 && nameless().length === 0) return;

  const byHandle = new Map<string, string>();
  if (keys.handle) {
    const asked = keys.handleAsWritten ? [...unsure, ...nameless()] : unsure;
    const handles = [...new Set(asked.filter((r) => !at(r, keys.id)).map((r) => at(r, keys.handle)).filter(Boolean))];
    if (handles.length > 0) {
      try {
        const { data } = await admin.from("profiles").select("id, handle").in("handle", handles);
        for (const p of (data ?? []) as { id?: string; handle?: string }[]) if (p.id && p.handle) byHandle.set(p.handle, p.id);
      } catch {
        // Not found: none of these names is taken for theirs.
      }
    }
  }
  const idOf = (r: R) => at(r, keys.id) || byHandle.get(at(r, keys.handle)) || "";

  const names = new Map<string, string[]>();
  for (const r of unsure) {
    const id = idOf(r);
    if (id) names.set(id, [...(names.get(id) ?? []), at(r, keys.name)]);
  }
  const facts = new Map(await Promise.all([...names].map(async ([id, theirs]) => [id, await factsFor(admin, id, theirs)] as const)));
  for (const r of unsure) (r as Record<string, unknown>)[keys.name] = keptName(at(r, keys.name), facts.get(idOf(r)) ?? null);

  const without = nameless();
  const own = (r: R) => (keys.handle && !(keys.handleAsWritten && !byHandle.has(at(r, keys.handle))) ? at(r, keys.handle) : "");
  const handles = await handlesOf(admin, without.filter((r) => !own(r)).map((r) => at(r, keys.id)));
  for (const r of without) (r as Record<string, unknown>)[keys.name] = shownName(NO_NAME, own(r) || handles.get(at(r, keys.id)));
}

type Review = { id: string; display_name: string | null; order_id: string | null };

/**
 * The shop's reviews, in place. One without a name its writer chose reads "Anonymous", never their handle: what someone
 * bought is not tied to who they are in Community. The team's own additions carry no order and stay as they are. The
 * list is read with the reader's own key, which may not see whose a review is, so that is asked here and never sent.
 */
export async function tidyReviewNames(admin: () => SupabaseClient, table: "shop_reviews" | "shop_store_reviews", rows: readonly Review[]): Promise<void> {
  const unsure = rows.filter((r) => r.order_id && r.display_name?.trim() && mayBeFromAddress(r.display_name.trim()));
  if (unsure.length === 0) return;
  const writers = new Map<string, string>();
  const names = unsure.map((r) => ({ of: r.id, id: "", name: r.display_name }));
  try {
    const client = admin();
    const { data } = await client.from(table).select("id, user_id").in("id", names.map((n) => n.of));
    for (const w of (data ?? []) as { id: string; user_id: string | null }[]) if (w.user_id) writers.set(w.id, w.user_id);
    for (const n of names) n.id = writers.get(n.of) ?? "";
    await tidyNames(client, names, { name: "name", id: "id", toKeep: true });
  } catch {
    // Nobody could be asked: none of these names is taken for theirs.
    for (const n of names) n.name = NO_NAME;
  }
  unsure.forEach((r, i) => {
    r.display_name = names[i].name === NO_NAME ? null : names[i].name;
  });
}

/** Readers' handles as they are today, by id, a hundred to a request. Never throws: who is not found has none here. */
async function handlesOf(admin: SupabaseClient, readers: readonly string[]): Promise<Map<string, string>> {
  const ids = [...new Set(readers.filter(Boolean))];
  const found = new Map<string, string>();
  const parts = Array.from({ length: Math.ceil(ids.length / 100) }, (_, i) => ids.slice(i * 100, i * 100 + 100));
  await Promise.all(
    parts.map(async (some) => {
      try {
        const { data } = await admin.from("profiles").select("id, handle").in("id", some);
        for (const p of (data ?? []) as { id?: string; handle?: string | null }[]) if (p.id && p.handle) found.set(p.id, p.handle);
      } catch {
        // These go by "Reader".
      }
    }),
  );
  return found;
}
