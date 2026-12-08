import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { emailsByUserId } from "@/lib/admin/users";

import {
  marketingFooter,
  listKind,
  marketingFooterParts,
  marketingRefusal,
  unsubscribeHeaders,
  unsubscribePageUrl,
  type MarketingList,
  type MarketingRefusal,
} from "./consent";
import { drain, quotaStopMessage } from "./drain";
import { postalAddress } from "./identity";
import { kitLetter } from "./kitLetters";
import { READER_EMAIL_LOOK } from "./look";
import { sendEmailOnce } from "./ledger";
import { subscribersOf, type Subscriber } from "./preferences";
import type { SendOnceResult } from "./sendOnce";
import { buildEmail } from "./templates/build";
import type { MarketingBody } from "./templates/marketingBodies";

export type { MarketingBody } from "./templates/marketingBodies";

/**
 * Sending marketing email, the only way it is sent.
 *
 * Every Phase 1 and Phase 2 send, and the winback, goes through
 * sendMarketingTo(). It resolves the list's subscribers itself rather than
 * taking recipients from a caller, so there is no way to hand it someone who
 * did not opt in; it refuses the whole send without the postal address (the LLC's own, lib/email/identity.ts); it
 * gives every message its own unsubscribe link and one-click headers; and each
 * send goes through the send-once ledger like everything else.
 */

// The LLC's registered address, from the one place it lives (lib/email/identity.ts, lib/legal/entity.ts).
export { postalAddress };

export type MarketingReport = {
  list: MarketingList;
  refused: MarketingRefusal | null;
  subscribers: number;
  /** Subscribers left out by `exclude`, such as the cadence rule. */
  excluded: number;
  /** deferred: left for a later send because Resend's quota ran out (lib/email/drain.ts). */
  counts: Record<SendOnceResult["status"] | "no_address" | "deferred", number>;
  errors: string[];
};

function emptyCounts(): MarketingReport["counts"] {
  return { sent: 0, skipped: 0, failed: 0, duplicate: 0, unavailable: 0, no_address: 0, deferred: 0 };
}

/** One reader's copy: the footer and headers are theirs, the words are shared. */
export function renderMarketing(body: MarketingBody, list: MarketingList, token: string, address: string) {
  const eyebrow =
    list === "shop_offers" ? "Purify Shop" : list === "community_digest" ? "Community" : list === "release_news" ? "What is new" : "The library";
  // What kind of email this is, said at its foot with who sent it (lib/email/identity.ts).
  const sender = listKind(list, body.promotional === true);
  // The text part, and the html of the look before the kit's.
  const content = buildEmail({
    ...body,
    // What the reader turned on, said in the line above the heading.
    eyebrow:
      list === "shop_offers"
        ? "Purify Shop"
        : list === "community_digest"
          ? "Community"
          : list === "release_news"
            ? "What is new"
            : "The library",
    footer: marketingFooter({ list, postalAddress: address, kind: sender }),
    kind: sender,
    // The button every email ends on (lib/email/layout.ts), leading to this
    // reader's own page for this one list.
    unsubscribeHref: unsubscribePageUrl(token, list),
  });
  if (READER_EMAIL_LOOK === "1") return { ...content, headers: unsubscribeHeaders(token, list) };
  // The design kit's look (his yes, 2026-11-13; lib/email/kitLetters.ts). The
  // Sunday email's masthead names its day; every other list names itself.
  const { why } = marketingFooterParts({ list, postalAddress: address, kind: sender });
  const html = kitLetter(body, {
    kind: body.lines?.length ? body.lines[0].day : eyebrow,
    why,
    sender,
    address: address.trim(),
    unsubscribeHref: unsubscribePageUrl(token, list),
  });
  return { ...content, html, headers: unsubscribeHeaders(token, list) };
}

/**
 * Send one body to a list, once per reader per dedupe key.
 *
 * `keyFor` makes each reader's dedupe key, e.g. (id) => `weekly:2026-W38:${id}`.
 * `only` narrows to a subset the caller has already chosen from within the list,
 * such as the lapsed members for a winback; anyone in it who is not subscribed
 * is still dropped here.
 */
export async function sendMarketingTo(
  admin: SupabaseClient,
  opts: {
    list: MarketingList;
    kind: string;
    body: MarketingBody | ((s: Subscriber) => MarketingBody);
    keyFor: (userId: string) => string;
    only?: ReadonlySet<string>;
    /** Subscribers to leave out this time, e.g. the cadence rule's recent readers. */
    exclude?: ReadonlySet<string>;
    /**
     * At most this many real sends (lib/email/budget.ts); the rest are
     * deferred to a later run. Absent means no limit beyond Resend's own.
     */
    limit?: number;
  },
): Promise<MarketingReport> {
  const report: MarketingReport = {
    list: opts.list,
    refused: null,
    subscribers: 0,
    excluded: 0,
    counts: emptyCounts(),
    errors: [],
  };

  const address = postalAddress();
  if (!address) {
    report.refused = "no_postal_address";
    return report;
  }

  const { subscribers, error } = await subscribersOf(admin, opts.list);
  if (error) {
    report.errors.push(`email_preferences: ${error}`);
    return report;
  }
  const inScope = opts.only ? subscribers.filter((s) => opts.only!.has(s.userId)) : subscribers;
  const chosen = opts.exclude ? inScope.filter((s) => !opts.exclude!.has(s.userId)) : inScope;
  report.subscribers = inScope.length;
  report.excluded = inScope.length - chosen.length;
  if (chosen.length === 0) return report;

  let addresses = new Map<string, string>();
  try {
    addresses = await emailsByUserId(admin, chosen.map((s) => s.userId));
  } catch (e) {
    report.errors.push(`auth users: ${(e as Error).message}`);
    return report;
  }

  const sendable: { s: Subscriber; to: string }[] = [];
  for (const s of chosen) {
    const to = addresses.get(s.userId);
    if (!to) {
      report.counts.no_address += 1;
      continue;
    }
    const refusal = marketingRefusal({ postalAddress: address, consented: true, unsubscribeToken: s.unsubscribeToken });
    if (refusal) {
      report.counts.failed += 1;
      continue;
    }
    sendable.push({ s, to });
  }

  const drained = await drain(sendable, {
    concurrency: 4,
    ...(opts.limit !== undefined ? { cap: { applies: () => true, limit: Math.max(0, opts.limit) } } : {}),
    send: ({ s, to }) => {
      const body = typeof opts.body === "function" ? opts.body(s) : opts.body;
      const email = renderMarketing(body, opts.list, s.unsubscribeToken, address);
      return sendEmailOnce(admin, {
        dedupeKey: opts.keyFor(s.userId),
        kind: opts.kind,
        userId: s.userId,
        to,
        subject: email.subject,
        html: email.html,
        text: email.text,
        headers: email.headers,
      });
    },
    record: (_, outcome) => {
      report.counts[outcome] += 1;
    },
  });
  const quota = quotaStopMessage(drained);
  if (quota) report.errors.push(quota);
  return report;
}
