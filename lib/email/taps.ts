import { emailTag } from "@/lib/analytics/tag";

/**
 * The taps on each mailing's links, for the admin's Mailings (his word, 2026-12-19: "yes to counting taps", per
 * email and per link, never per reader). Read from public.link_taps, which counts each link tag (lib/analytics/taps.ts)
 * per page and UTC day.
 */

export type TapRow = { tag: string; path: string; day: string; taps: number };

export type MailingTaps = {
  total: number;
  /** Each page its links opened, most tapped first. */
  links: { path: string; taps: number }[];
};

/** The tag a mailing's links carried: the send's own (lib/email/linkTag.ts, tagForSend). */
export function mailingTag(m: { key: string; kind: string }): string {
  return emailTag(m.kind, m.key);
}

/**
 * Each mailing's taps, by its key. Null where a count would mislead:
 *   - two mailings whose links carried the same tag (one kind's letters, tagged by kind alone): their taps cannot be
 *     told apart, so neither is given the other's;
 *   - a mailing with no taps that went out before anything was counted: its readers tapped before there was a
 *     counter, and 0 would say nobody did. `countingSince` is the first day any tap was counted, null before one is.
 */
export function tapsByMailing(
  mailings: readonly { key: string; kind: string; firstAt: string }[],
  rows: readonly TapRow[],
  countingSince: string | null,
): Map<string, MailingTaps | null> {
  const byTag = new Map<string, Map<string, number>>();
  for (const r of rows) {
    const links = byTag.get(r.tag) ?? new Map<string, number>();
    links.set(r.path, (links.get(r.path) ?? 0) + r.taps);
    byTag.set(r.tag, links);
  }
  const tagged = mailings.map((m) => ({ m, tag: mailingTag(m) }));
  const shared = new Map<string, number>();
  for (const { tag } of tagged) shared.set(tag, (shared.get(tag) ?? 0) + 1);

  const out = new Map<string, MailingTaps | null>();
  for (const { m, tag } of tagged) {
    if ((shared.get(tag) ?? 0) > 1) {
      out.set(m.key, null);
      continue;
    }
    const links = [...(byTag.get(tag) ?? new Map<string, number>())]
      .map(([path, taps]) => ({ path, taps }))
      .sort((a, b) => b.taps - a.taps || a.path.localeCompare(b.path));
    const total = links.reduce((sum, l) => sum + l.taps, 0);
    const counted = total > 0 || (countingSince !== null && m.firstAt.slice(0, 10) >= countingSince);
    out.set(m.key, counted ? { total, links } : null);
  }
  return out;
}

/** A page as the admin names it: the two an email links to by name, any other by its address. */
export function pageName(path: string): string {
  if (path === "/") return "Home";
  if (path === "/whats-new") return "What's New";
  return path;
}
