import "server-only";

import LETTERS from "@/docs/brand/kit/email/letters.sample.json";
import { briefEmail } from "@/lib/admin/briefEmail";
import { orderConfirmationContent } from "@/lib/shop/orderEmails";
import { trackingLink } from "@/lib/shop/trackingLink";
import { ENTRIES } from "@/lib/whatsNew/entries";
import { RELEASE_EMAIL } from "@/lib/whatsNew/releaseEmail";

import { giftGivenEmail } from "./giftGiven";
import { goalHitEmail } from "./goalHit";
import { postalAddress } from "./identity";
import { freeWeekOnEmail } from "./freeWeekOn";
import { keepPlusEmail } from "./keepPlus";
import { renderMarketing } from "./marketing";
import { messageLetter, storeLetter } from "./ownerLetters";
import * as own from "./ownerSamples";
import type { RetentionLetter } from "./retention/letters";
import { drawRetention, pictureFor } from "./retention/look";
import { frameFor } from "./retention/render";
import { saintCardOf } from "./saintCard";
import * as account from "./templates/account";
import { cartDealBody, cartReminderBody } from "./templates/cartBodies";
import { communityDigestBody } from "./templates/communityBodies";
import { monthlyBody, releaseBody, weeklyBody } from "./templates/contentBodies";
import { winbackBody } from "./templates/marketingBodies";
import * as orders from "./templates/orders";
import { nameDayBody, shopFeastBody, shopGreatFeastBody, shopNewBody } from "./templates/shopBodies";
import { weekAhead } from "./weekly";

/**
 * Every email Purify sends, drawn from the real builders with made-up words
 * and figures (his word, 2026-12-08: "send out all the emails to" an address
 * he names, after "show me all the new email designs"). Two use them: the
 * owner's "Send every email as a sample" (app/api/owner/email-samples), and
 * lib/email/__tests__/emailGallery.test.ts, which draws them to files. They
 * send nothing themselves. No reader's name, address or figure is in them:
 * the orders, the readers and the money are invented, and a list email's
 * unsubscribe token is none of a reader's.
 */
export type EmailSample = { name: string; subject: string; html: string; text?: string };

/** A token that is no reader's: its unsubscribe page finds no one. */
const SAMPLE_TOKEN = "00000000-0000-4000-8000-000000000000";

const piece = (i: number) => ({ title: ["St Nicholas, mounted", "Christ Pantocrator", "Prayer rope, 33 knots"][i % 3], slug: `p${i}`, priceCents: 2499 + i * 500 });

const sunday = (iso: string) => {
  const now = new Date(iso);
  const week = weekAhead(now);
  return weeklyBody({ ...week, saintCard: saintCardOf(week.saint?.slug ?? null), start: now });
};

/** Every email, in the order the owner's page of them shows them. `site` is the main web, for pictures and links. */
export function emailSamples(site: string): EmailSample[] {
  const out: EmailSample[] = [];
  const add = (name: string, e: { subject: string; html: string; text?: string }) => out.push({ name, subject: e.subject, html: e.html, text: e.text });
  const address = postalAddress() ?? "";
  const ends = new Date("2026-12-20T12:00:00Z");
  const list = (body: Parameters<typeof renderMarketing>[0], l: Parameters<typeof renderMarketing>[1]) => renderMarketing(body, l, SAMPLE_TOKEN, address);

  // The account and the membership.
  add("Welcome", account.welcomeEmail());
  add("A priest, verified", account.clergyVerifiedEmail({ rank: "priest" }));
  add("A clergy request, not confirmed", account.clergyDeclinedEmail({ note: "We found your parish, but no page there names you yet." }));
  add("Plus is on", account.plusActiveEmail());
  add("Trial ending", account.trialEndingEmail({ endsOn: ends, store: "google" }));
  add("The free week is on", freeWeekOnEmail({ endsAt: new Date("2027-01-02T04:59:00Z") }));
  add("The free week is ending", keepPlusEmail({ endsAt: new Date("2027-01-02T04:59:00Z") }));
  add("Card failed", account.paymentFailedEmail("stripe"));
  add("Plus ending", account.plusEndingEmail({ endsOn: ends, store: "stripe" }));
  add("Why you left", account.cancelQuestionEmail({ endsOn: ends }));
  add("Plus ended", account.plusEndedEmail());
  add("Plus for life", account.lifetimeThanksEmail({ foundingNumber: 7, turnedOff: ["web"], remind: null, keepsPro: false, unchecked: false }));
  add("A gift of Plus", giftGivenEmail({ tier: "plus", days: 90, endsAt: new Date("2027-03-26T15:00:00Z") }));
  add("Terms changed", account.termsChangedEmail({ effective: ends }));
  add("Account deleted", account.accountDeletedEmail());

  // The shop.
  add(
    "Order confirmed",
    orderConfirmationContent({
      id: "6f1c2a9e-8b7d-4c6e-9f10-2a3b4c5d6e7f",
      total_cents: 5698,
      currency: "usd",
      items: [
        { title: "St Nicholas, mounted", quantity: 1, unit_price_cents: 3200 },
        { title: "Prayer rope, 33 knots", quantity: 1, unit_price_cents: 1999 },
      ],
    }),
  );
  add("On its way", orders.orderShippedEmail({ orderNumber: "EIK-1A2B3C4D", tracking: "1Z999AA10123456784", link: trackingLink("1Z999AA10123456784") }));
  add("Review ask", orders.reviewAskEmail({ orderNumber: "EIK-1A2B3C4D", orderId: "o1", items: [{ title: "St Nicholas, mounted", slug: "n" }] }));
  add("Back in stock", orders.backInStockEmail({ title: "St Nicholas, mounted", href: `${site}/shop/icons/n` }));

  // The lists.
  add("The week ahead", list(sunday("2026-09-13T12:00:00Z"), "product_updates"));
  add("The week ahead, in the fast", list(sunday("2026-12-13T12:00:00Z"), "product_updates"));
  const counts = { saints: 170, books: 81, chapters: 1189, verses: 31102 };
  const month = monthlyBody({ monthLabel: "November", now: counts, before: { ...counts, saints: 159 } });
  if (month) add("Added this month", list(month, "product_updates"));
  const entry = ENTRIES.find((e) => e.version === RELEASE_EMAIL.version);
  if (entry) add(`Purify ${RELEASE_EMAIL.version}`, list(releaseBody(entry, RELEASE_EMAIL), "release_news"));
  add(
    "Community",
    list(
      communityDigestBody({
        top: [
          { author: "Maria", text: "How do you keep the Jesus Prayer at work", label: "Discussion" },
          { author: "John", text: "For God so loved the world", label: "John 3:16" },
        ],
        following: [{ author: "Anna", text: "A question about the Nativity Fast", label: "Question for clergy" }],
      }),
      "community_digest",
    ),
  );
  add("Name day", list(nameDayBody({ saintName: "St Nicholas", saintSlug: "nicholas", piece: { title: "St Nicholas, mounted", slug: "n", priceCents: 3200 } }), "product_updates"));
  add("New in the shop", list(shopNewBody([piece(0), piece(1), piece(2)]), "shop_offers"));
  add("For the fast", list(shopFeastBody({ feast: "nativity", begins: "November 15", pieces: [piece(0), piece(1)] }), "shop_offers"));
  add("Great feast", list(shopGreatFeastBody({ name: "Holy Theophany of Our Lord", on: "January 6", kind: "christ", pieces: [piece(1)] }), "shop_offers"));
  add("Cart reminder", list(cartReminderBody([{ title: "Christ Flag, Greek", quantity: 1 }]), "shop_offers"));
  add("Cart deal", list(cartDealBody({ title: "Christ Flag, Greek", percent: 10, price: "$22.49", until: "Friday, December 18" }), "shop_offers"));
  add("A month on", list(winbackBody({ wasPro: true }), "product_updates"));

  // The welcome series and the fast's companion: the kit's six sample letters.
  const names: Record<string, string> = {
    "first-week-1": "First week, day 1",
    "first-week-3": "First week, day 3",
    "first-week-7": "First week, day 7",
    "pick-up": "Where you left off",
    "fast-opening": "Fasting companion",
    "fast-week": "Fasting companion, week 2",
  };
  for (const [key, { letter }] of Object.entries(LETTERS) as [string, { letter: RetentionLetter }][]) {
    const frame = frameFor(letter.about.kind, SAMPLE_TOKEN, address, { owner: false });
    add(names[key] ?? key, { subject: letter.subject, html: drawRetention(letter, frame, { picture: pictureFor(letter) }) });
  }

  // His own: the brief on a day, on his weekly day and on a quiet one; a goal reached; a message; a store that asks to open.
  const links = { admin: `${site}/admin` };
  add("Your morning brief", briefEmail(own.sundayFigures(), own.sundayToday(), links));
  add("Your morning brief, the week", briefEmail(own.mondayFigures(), own.mondayToday(), links));
  add("Your morning brief, a quiet day", briefEmail(own.quietFigures(), own.quietToday(), links));
  add("Goal reached", goalHitEmail(own.SAMPLE_GOAL, links));
  add("A new message", messageLetter(own.SAMPLE_TICKET.ticket, own.SAMPLE_TICKET.body, links));
  add("A store that asks to open", storeLetter(own.SAMPLE_STORE, links));
  return out;
}
