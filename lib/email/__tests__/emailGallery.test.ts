import fs from "node:fs";
import path from "node:path";

import { describe, it, vi } from "vitest";

import type { TodayPart } from "@/lib/admin/briefToday";
import { briefEmail, spanFor, type BriefFigures, type BriefSpan } from "@/lib/admin/ownerBrief";
import { RELEASE_EMAIL } from "@/lib/whatsNew/releaseEmail";
import { ENTRIES } from "@/lib/whatsNew/entries";

import { LEGAL_ADDRESS } from "@/lib/legal/entity";
import { trackingLink } from "@/lib/shop/trackingLink";

import { goalHitEmail } from "../goalHit";
import { renderMarketing } from "../marketing";
import { drawRetention, pictureFor } from "../retention/look";
import { frameFor } from "../retention/render";
import { saintCardOf } from "../saintCard";
import * as account from "../templates/account";
import { cartDealBody, cartReminderBody } from "../templates/cartBodies";
import { communityDigestBody } from "../templates/communityBodies";
import { monthlyBody, releaseBody, weeklyBody } from "../templates/contentBodies";
import { winbackBody } from "../templates/marketingBodies";
import * as orders from "../templates/orders";
import { nameDayBody, shopFeastBody, shopGreatFeastBody, shopNewBody } from "../templates/shopBodies";
import { weekAhead } from "../weekly";

/**
 * Every email Purify sends, drawn to files to be looked at (his word,
 * 2026-12-08: "we will be revamping every email design to make it minimal
 * and clean and optimized also not just the 2.0 drop email"). It draws
 * nothing unless asked:
 *
 *   EMAIL_GALLERY=/some/folder npx vitest run lib/email/__tests__/emailGallery.test.ts
 *
 * writes one .html per email and an index.json of their names, from the
 * real builders and made-up figures, for a browser to photograph at a
 * phone's width. It sends nothing.
 */

const OUT = process.env.EMAIL_GALLERY ?? "";

const sent = vi.hoisted(() => [] as { subject: string; html: string }[]);
vi.mock("@/lib/email/ledger", () => ({
  sendLoggedEmail: async (_kind: string, m: { subject: string; html: string }) => {
    sent.push(m);
    return { ok: true };
  },
}));

const TOKEN = "3f1c2a9e-8b7d-4c6e-9f10-2a3b4c5d6e7f";
// The LLC's registered address, as every email prints it (lib/legal/entity.ts; his word, 2026-12-08: "ensure its
// our exact address that listed and our accurate info for our llc (IMPORTANT)"). Never a made-up one.
const ADDRESS = LEGAL_ADDRESS;
const SITE = "https://purifyapp.net";

const col = (shop: number, plus: number, box: number, refunds = 0) => ({ shop, plus, box, unnamed: 0, refunds });
function figures(span: BriefSpan): BriefFigures {
  return {
    span,
    readers: {
      days: span.days.map((day, i) => ({ day, visitors: 100 + i * 9, views: 700, signups: 2 })),
      visitors: { now: 140, before: 150 },
      views: { now: 900, before: 800 },
      signups: { now: 5, before: 3 },
    },
    plus: { joined: { now: 3, before: 2 }, trials: 1, renewalOff: 1, left: 0, cardFailed: 0, priorKept: true },
    money: {
      days: span.days.map((day, i) => ({ day, ...col(1000 + i * 300, 499, 0) })),
      total: col(4500, 998, 2900, 500),
      prior: col(3000, 499, 0),
      orders: { now: 2, before: 1 },
      subs: "kept",
      subsFrom: "2026-11-01",
      priorKept: true,
    },
    opened: { saints: [{ label: "St. Xenia", count: 4 }], prayers: [], chapters: [{ label: "John 1", count: 3 }] },
    community: { replies: 6, answered: [{ label: "On the Nativity Fast", count: 4 }], questions: { count: 1, unanswered: 1, top: [] } },
    misses: { total: 5, top: [{ label: "st herman", count: 4 }] },
    errors: { total: 0, top: [] },
    context: [],
    waiting: { messages: 0, refunds: 0, toPost: 0 },
    week: null,
    tests: null,
  } as BriefFigures;
}

const sunday = (iso: string) => {
  const now = new Date(iso);
  const week = weekAhead(now);
  return weeklyBody({ ...week, saintCard: saintCardOf(week.saint?.slug ?? null), start: now });
};
const piece = (i: number) => ({ title: ["St Nicholas, mounted", "Christ Pantocrator", "Prayer rope, 33 knots"][i % 3], slug: `p${i}`, priceCents: 2499 + i * 500 });

describe.skipIf(!OUT)("the email gallery", () => {
  it("draws every email to a file", async () => {
    const list: [string, string][] = [];
    const add = (name: string, html: string) => list.push([name, html]);
    const ends = new Date("2026-12-20T12:00:00Z");

    // The account and the membership.
    add("account-welcome", account.welcomeEmail().html);
    add("plus-active", account.plusActiveEmail().html);
    add("plus-payment-failed", account.paymentFailedEmail("stripe").html);
    add("plus-ending", account.plusEndingEmail({ endsOn: ends, store: "stripe" }).html);
    add("plus-trial-ending", account.trialEndingEmail({ endsOn: ends, store: "google" }).html);
    add("plus-ended", account.plusEndedEmail().html);
    add("plus-cancel-question", account.cancelQuestionEmail({ endsOn: ends }).html);
    add("plus-for-life-thanks", account.lifetimeThanksEmail({ foundingNumber: 7, turnedOff: ["web"], remind: null, keepsPro: false, unchecked: false }).html);
    add("account-deleted", account.accountDeletedEmail().html);
    add("terms-changed", account.termsChangedEmail({ effective: ends }).html);

    // The shop.
    add("order-shipped", orders.orderShippedEmail({ orderNumber: "EIK-1A2B3C4D", tracking: "1Z999AA10123456784", link: trackingLink("1Z999AA10123456784") }).html);
    add("order-review-ask", orders.reviewAskEmail({ orderNumber: "EIK-1A2B3C4D", orderId: "o1", items: [{ title: "St Nicholas, mounted", slug: "n" }] }).html);
    add("order-back-in-stock", orders.backInStockEmail({ title: "St Nicholas, mounted", href: `${SITE}/shop/icons/n` }).html);
    const { sendOrderConfirmationEmail } = await import("@/lib/shop/orderEmails");
    await sendOrderConfirmationEmail({
      id: "6f1c2a9e-8b7d-4c6e-9f10-2a3b4c5d6e7f",
      email: "reader@example.com",
      total_cents: 5698,
      currency: "usd",
      items: [
        { title: "St Nicholas, mounted", quantity: 1, unit_price_cents: 3200 },
        { title: "Prayer rope, 33 knots", quantity: 1, unit_price_cents: 1999 },
      ],
    });
    add("order-confirmed", sent[sent.length - 1].html);

    // The lists.
    add("list-sunday", renderMarketing(sunday("2026-09-13T12:00:00Z"), "product_updates", TOKEN, ADDRESS).html);
    add("list-sunday-nativity-fast", renderMarketing(sunday("2026-12-13T12:00:00Z"), "product_updates", TOKEN, ADDRESS).html);
    const now = { saints: 170, books: 81, chapters: 1189, verses: 31102 };
    const month = monthlyBody({ monthLabel: "November", now, before: { ...now, saints: 159 } });
    if (month) add("list-monthly", renderMarketing(month, "product_updates", TOKEN, ADDRESS).html);
    const entry = ENTRIES.find((e) => e.version === RELEASE_EMAIL.version);
    if (entry) add("list-release-2-0", renderMarketing(releaseBody(entry, RELEASE_EMAIL), "release_news", TOKEN, ADDRESS).html);
    add("list-shop-new", renderMarketing(shopNewBody([piece(0), piece(1), piece(2)]), "shop_offers", TOKEN, ADDRESS).html);
    add("list-shop-feast", renderMarketing(shopFeastBody({ feast: "nativity", begins: "November 15", pieces: [piece(0), piece(1)] }), "shop_offers", TOKEN, ADDRESS).html);
    add("list-shop-great-feast", renderMarketing(shopGreatFeastBody({ name: "Holy Theophany of Our Lord", on: "January 6", kind: "christ", pieces: [piece(1)] }), "shop_offers", TOKEN, ADDRESS).html);
    add("list-name-day", renderMarketing(nameDayBody({ saintName: "St Nicholas", saintSlug: "nicholas", piece: { title: "St Nicholas, mounted", slug: "n", priceCents: 3200 } }), "product_updates", TOKEN, ADDRESS).html);
    add("list-cart-reminder", renderMarketing(cartReminderBody([{ title: "Christ Flag, Greek", quantity: 1 }]), "shop_offers", TOKEN, ADDRESS).html);
    add("list-cart-deal", renderMarketing(cartDealBody({ title: "Christ Flag, Greek", percent: 10, price: "$22.49", until: "Friday, December 18" }), "shop_offers", TOKEN, ADDRESS).html);
    add(
      "list-community",
      renderMarketing(
        communityDigestBody({
          top: [
            { author: "Maria", text: "How do you keep the Jesus Prayer at work", label: "Discussion" },
            { author: "John", text: "For God so loved the world", label: "John 3:16" },
          ],
          following: [{ author: "Anna", text: "A question about the Nativity Fast", label: "Question for clergy" }],
        }),
        "community_digest",
        TOKEN,
        ADDRESS,
      ).html,
    );
    add("list-winback", renderMarketing(winbackBody({ wasPro: true }), "product_updates", TOKEN, ADDRESS).html);

    // The welcome series and the fast's companion: the kit's six sample letters.
    const samples = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../docs/brand/kit/email/letters.sample.json"), "utf8"));
    for (const [name, { letter }] of Object.entries(samples) as [string, { letter: Parameters<typeof drawRetention>[0] }][]) {
      const frame = frameFor(letter.about.kind, TOKEN, ADDRESS, { owner: false });
      add(`series-${name}`, drawRetention(letter, frame, { picture: pictureFor(letter) }));
    }

    // His own: the brief and a goal reached.
    const today: TodayPart = { day: "2026-12-08", needs: [], pieces: [], board: null, boardError: null };
    add("owner-brief", briefEmail(figures(spanFor(new Date("2026-12-08T12:30:00Z"), false)), today, { admin: `${SITE}/admin` }, { cross: `${SITE}/email/cross.png` }).html);
    add(
      "owner-goal-hit",
      goalHitEmail({ level: 4, tier: 4, name: "Halfway", amount: "$750 a week", date: "Monday, May 17" }, { admin: `${SITE}/admin` }, { cross: `${SITE}/email/cross.png`, mark: `${SITE}/email/level-4.png` }).html,
    );

    fs.mkdirSync(OUT, { recursive: true });
    for (const [name, html] of list) fs.writeFileSync(path.join(OUT, `${name}.html`), html);
    fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(list.map(([n, h]) => ({ name: n, bytes: Buffer.byteLength(h) })), null, 1));
  });
});
