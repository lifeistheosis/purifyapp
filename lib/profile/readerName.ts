/**
 * The name a reader goes by, in one place.
 *
 * It is the name they chose: display_name in their account, which only signing
 * up with one or changing it writes (components/auth/SignUpForm.tsx,
 * lib/profile/displayName.ts). A reader without one goes by their handle as it
 * is today ("reader4821", or the one they picked), and by "Reader" only where
 * there is none. Nothing else is made up for them: not from their address, and
 * not from what a sign-in says of them. Their own pages say the same as
 * everyone else sees.
 *
 * A handle can change, so no copy keeps one: what is written beside their
 * words is "Reader", and shownName makes it their handle as it is read.
 *
 * Pure, so the browser and the server ask the same question. What was kept
 * with older words is asked about in ./readerNameServer.ts.
 */
export const NO_NAME = "Reader";

/** What stands in a missing name's place: the one line that decides it. */
export function shownName(name: string, handle: string | null | undefined): string {
  return name === NO_NAME ? handle || NO_NAME : name;
}

/** The handle to draw beside a name, or null where the name already says it: each thing once. */
export function handleBeside(name: string, handle: string | null | undefined): string | null {
  return handle && handle !== name ? handle : null;
}

/** The longest a name is shown, or kept beside someone's words. */
export const NAME_SHOWN_MAX = 80;

/** As much of an account as a name needs. */
export type Named = {
  email?: string | null;
  new_email?: string | null;
  user_metadata?: unknown;
  identities?: readonly { identity_data?: unknown }[] | null;
};

/** What an account says about its reader's name: the one they chose, or "", and what their addresses begin with. */
export type NameFacts = { chosen: string; starts: readonly string[] };

const textOf = (from: unknown, key: string): string => {
  const v = from && typeof from === "object" ? (from as Record<string, unknown>)[key] : null;
  return typeof v === "string" ? v.trim() : "";
};

/** The name a reader chose, or "" when they chose none. */
export function chosenName(account: Named | null | undefined): string {
  return textOf(account?.user_metadata, "display_name");
}

/** The name to keep beside a reader's words: theirs, or "Reader" (shownName, above, as it is read). */
export function readerName(account: Named | null | undefined): string {
  return chosenName(account).slice(0, NAME_SHOWN_MAX).trim() || NO_NAME;
}

export function nameFacts(account: Named | null | undefined): NameFacts {
  const addresses = [account?.email, account?.new_email, ...(account?.identities ?? []).map((i) => textOf(i?.identity_data, "email"))];
  const starts = addresses.map((a) => (a ?? "").split("@")[0].trim().toLowerCase()).filter(Boolean);
  return { chosen: chosenName(account), starts: [...new Set(starts)] };
}

/**
 * Whether a kept name could have come from an address at all. An account's
 * address is kept in small letters and has no space in it, so a name with a
 * capital or a space was typed by someone, and nobody has to be asked.
 */
export function mayBeFromAddress(name: string): boolean {
  return !/\s/.test(name) && name === name.toLowerCase();
}

/** The shop's review form sends a one-word name cut to this. */
export const REVIEW_NAME_CUT = 24;

/** The same name as it may have been kept: cut to what is shown or to what the review form sends, and with a listed word masked (lib/moderation). */
function keptAs(kept: string, whole: string): boolean {
  const k = kept.toLowerCase();
  const w = whole.toLowerCase().slice(0, NAME_SHOWN_MAX).trim();
  if (!w) return false;
  if (k === w || k === w.slice(0, REVIEW_NAME_CUT).trim()) return true;
  if (!k.includes("*")) return false;
  const parts = k.split(/\*+/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`^${parts.join(".+")}$`, "s").test(w);
}

/**
 * A name kept beside someone's words, or in their profile's row, as it may be
 * shown. `facts` is their account's, or null when it could not be read.
 *
 * One they chose stands, also when it is exactly what their address begins
 * with, and so does an older one of theirs. What their address begins with
 * does not, and neither does a single small-lettered word of a reader who
 * chose no name: its reader did not type it.
 */
export function keptName(kept: string | null | undefined, facts: NameFacts | null): string {
  const name = (kept ?? "").trim();
  if (!name) return NO_NAME;
  if (facts?.chosen && keptAs(name, facts.chosen)) return name;
  if (facts?.starts.some((s) => keptAs(name, s))) return NO_NAME;
  if (!mayBeFromAddress(name)) return name;
  return facts?.chosen ? name : NO_NAME;
}

/**
 * The name sent with a review in the shop, or null, which reads "Anonymous".
 * A form may fill the field in by itself, cut to 24 letters: what a reader
 * who chose no name did not type is not kept as theirs. Anything else they
 * send stands.
 */
export function reviewerName(sent: string | null | undefined, account: Named | null | undefined): string | null {
  const name = (sent ?? "").trim();
  if (!name) return null;
  const { chosen, starts } = nameFacts(account);
  return !chosen && starts.some((s) => s.slice(0, REVIEW_NAME_CUT) === name.toLowerCase()) ? null : name;
}
