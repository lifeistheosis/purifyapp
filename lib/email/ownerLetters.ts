import { ticketNumber, type Ticket } from "@/lib/support/ticketNumber";

import { door, fullButton, group, ownAssets, ownLetter, part, wordsCard } from "./ownerKit";

/**
 * Two short emails to Ven, on the pieces his brief is made of (./ownerKit.ts; his note N53): a reader wrote to support,
 * and a store asks to be opened. Each is one thing to read and one thing to do: what it is stands as the heading, the
 * words they wrote stand whole, and the one full button opens the page of his panel where it is done. They are drawn
 * here and sent from lib/support/ticketEmails.ts and lib/shop/sellerEmails.ts.
 *
 * What a reader wrote is text and nothing else: every word of theirs is escaped (kit.ts, esc).
 */

type Letter = { subject: string; html: string };

/** A new message: who wrote, what about, their words, and the way to answer. */
export function messageLetter(ticket: Pick<Ticket, "id" | "email" | "name" | "subject">, body: string, links: { admin: string }): Letter {
  const site = new URL(links.admin).origin;
  const number = ticketNumber(ticket.id);
  const name = ticket.name?.trim() || null;
  const subject = `A message from ${name ?? ticket.email}: ${ticket.subject}`;
  const html = ownLetter({
    title: subject,
    preheader: body.replace(/\s+/g, " ").trim().slice(0, 140),
    kind: "New message",
    heading: ticket.subject,
    line: name ?? undefined,
    address: ticket.email,
    body: `${part({ cards: [wordsCard(body)] }).html}\n${fullButton({ text: "Answer it", href: `${links.admin}#tab=messages&t=${number}` })}`,
    foot: { line: `It waits in Messages as ${number}.`, change: null },
    site,
    assets: ownAssets(site),
  });
  return { subject, html };
}

export type StoreAsking = {
  storeName: string;
  slug: string;
  sellerEmail: string | null;
  /**
   * Drafts are the number that matters. Publishing is refused until the store is live, and a live store cannot ask to be
   * opened, so publishedListings is 0 for every store that can send this email. It alone told him nothing.
   */
  draftListings: number;
  publishedListings: number;
  note: string | null;
};

/** A store that asks to open: what waits in it, where to look at it, who to write to, and what they wrote. */
export function storeLetter(store: StoreAsking, links: { admin: string }): Letter {
  const site = new URL(links.admin).origin;
  const a = ownAssets(site);
  const subject = `${store.storeName} is asking to open`;
  const waiting = `${store.draftListings === 1 ? "1 piece waits" : `${store.draftListings.toLocaleString("en-US")} pieces wait`} to go live`;
  const href = `${site}/shop/${encodeURIComponent(store.slug)}`;
  const note = store.note?.trim();
  const parts = [
    part({
      cards: [
        group([
          door(a, { sign: "shop", name: "See the storefront", line: `${new URL(site).host}/shop/${store.slug}`, href }),
          store.sellerEmail
            ? door(a, { sign: "email", name: "Write to the seller", line: store.sellerEmail, href: `mailto:${store.sellerEmail}` })
            : door(a, { sign: "email", name: "No address on the seller's account", line: "Find the seller in the marketplace", href: `${links.admin}#tab=marketplace` }),
        ]),
      ],
    }),
    ...(note ? [part({ heading: "What they wrote", cards: [wordsCard(note)] })] : []),
  ];
  const html = ownLetter({
    title: subject,
    preheader: `${waiting}. ${note ?? ""}`.trim(),
    kind: "Marketplace",
    heading: subject,
    line: store.publishedListings > 0 ? `${waiting} · ${store.publishedListings.toLocaleString("en-US")} already published` : waiting,
    body: `${parts.map((x) => x.html).join("\n")}\n${fullButton({ text: "Open the marketplace", href: `${links.admin}#tab=marketplace`, over: "The panel opens it only when Stripe can take\u00a0its\u00a0payments." })}`,
    foot: { change: null },
    site,
    assets: a,
  });
  return { subject, html };
}
