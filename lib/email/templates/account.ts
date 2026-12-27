import { buildEmail, longDate, siteUrl as url, type EmailContent } from "./build";
import { FIRST_WEEK_ASK } from "../retention/firstWeekWords";
import { ASK_HREF } from "@/lib/community/halves";
import { CLERGY_REQUEST_HREF, type ClergyRank } from "@/lib/profile/clergy";

export { longDate, type EmailContent };

/**
 * Account and membership email: Phase 3 of the funnel.
 *
 * Every one of these is about the reader's own account, so none needs
 * marketing consent and none carries an unsubscribe. Each builder is pure and
 * returns the subject, the HTML and a plain-text part, and
 * lib/email/__tests__/accountTemplates.test.ts runs every subject and body
 * through lib/email/doctrine.ts. That test is the reason the copy lives here and
 * not inline in routes.
 *
 * VOICE. From Purify to the reader, signed as the team, plain, and never
 * claiming a feature Plus does not actually gate today. None of these lists
 * what Plus unlocks, deliberately: while enforcement is off, a list would be a
 * promise the app does not keep.
 */

const ACCOUNT_FOOTER =
  "You are getting this because it is about your Purify account. Reply to this email and it reaches a person.";

/** Where each store lets a subscriber change their card or renewal. */
export type BillingStore = "apple" | "google" | "stripe" | "comp" | "gift" | null;

export function manageSubscription(store: BillingStore): { label: string; href: string } {
  switch (store) {
    case "apple":
      return { label: "the App Store", href: "https://apps.apple.com/account/subscriptions" };
    case "google":
      return { label: "Google Play", href: "https://play.google.com/store/account/subscriptions" };
    default:
      return { label: "your Purify account", href: url("/account") };
  }
}

/**
 * Every account email carries the account footer, and says what it is about in
 * the line above the heading: a renewal is not the same kind of news as a
 * welcome, and the reader should know which one this is before reading it.
 */
function build(opts: Omit<Parameters<typeof buildEmail>[0], "footer">): EmailContent {
  return buildEmail({ eyebrow: "Your account", ...opts, footer: ACCOUNT_FOOTER });
}

/* ── the emails ──────────────────────────────────────────────────────────── */

/**
 * The highest-value email on the board: a renewal failed. Recovering one of
 * these is worth more than any campaign, so it says exactly what happened and
 * exactly where to fix it, and nothing else.
 */
export function paymentFailedEmail(store: BillingStore): EmailContent {
  const manage = manageSubscription(store);
  return build({
    eyebrow: "Membership",
    subject: "Your Plus renewal did not go through",
    heading: "Your renewal did not go through",
    paragraphs: [
      "We tried to renew your Purify Plus membership and the payment did not go through.",
      `Nothing has been lost. If you update the payment method in ${manage.label}, the renewal will be tried again on its own.`,
      "If you meant to stop your membership, there is nothing you need to do.",
    ],
    action: { label: `Open ${manage.label}`, href: manage.href },
  });
}

/** Tier-neutral on purpose: the same event starts Plus and Pro. */
export function plusActiveEmail(): EmailContent {
  return build({
    eyebrow: "Membership",
    subject: "Your Purify membership is active",
    heading: "Thank you",
    paragraphs: [
      "Your Purify membership is active.",
      "Purify is built by a very small team, and a membership is what keeps the library free for everyone else. Thank you for being part of that.",
    ],
    action: { label: "Your account", href: url("/account") },
  });
}

/**
 * The plan the reader holds, by its own name: Plus, or Pro for the higher
 * plan (1.8, note 71, refinement 3: one name for the subscription, Plus, and
 * Pro only where the higher plan itself is meant). The ending and ended
 * emails said Plus to a Pro member too.
 */
function planName(pro: boolean | undefined): "Plus" | "Pro" {
  return pro ? "Pro" : "Plus";
}

export function plusEndingEmail(opts: { endsOn: Date; store: BillingStore; pro?: boolean }): EmailContent {
  const manage = manageSubscription(opts.store);
  const plan = planName(opts.pro);
  return build({
    eyebrow: "Membership",
    subject: `Your ${plan} ends in three days`,
    heading: `Your ${plan} ends in three days`,
    paragraphs: [
      `Your Purify ${plan} membership is set not to renew, so it ends on ${longDate(opts.endsOn)}.`,
      "If that is what you chose, there is nothing to do, and everything you saved stays with your account.",
      `If you would rather keep it, you can turn renewal back on in ${manage.label}.`,
    ],
    action: { label: `Open ${manage.label}`, href: manage.href },
  });
}

/**
 * One question after a member turns renewal off (docs/plans/keep-members.md,
 * step 3): why, answered by a reply in their own words, which reaches the
 * support inbox as a request he can answer. No offer, no pressure, nothing to
 * tap that a mail scanner could tap for them. His word, 2026-11-25.
 */
export function cancelQuestionEmail(opts: { endsOn: Date | null }): EmailContent {
  return build({
    eyebrow: "Membership",
    subject: "Would you tell us why?",
    heading: "Would you tell us why?",
    paragraphs: [
      opts.endsOn
        ? `We saw that your Purify Plus membership is set to end on ${longDate(opts.endsOn)}. Thank you for the time you spent with it.`
        : "We saw that your Purify Plus membership is set to end. Thank you for the time you spent with it.",
      "May we ask one honest question: why are you leaving? Just reply to this email, even with a word: too expensive, not using it, something missing, or anything else.",
      "Every reply is read, and it helps us make Purify better. Everything you saved stays with your account, and the library stays free.",
    ],
    action: { label: "Your account", href: url("/account") },
  });
}

/**
 * Before a free trial turns paid (Level 1, 2026-11-25). Plain about what
 * happens and how to stop it: the price is the one the reader agreed to in the
 * store, which is the store's to state, so no figure is given here. No offer,
 * no pressure; cancelling stays one tap in the store.
 */
export function trialEndingEmail(opts: { endsOn: Date; store: BillingStore }): EmailContent {
  const manage = manageSubscription(opts.store);
  const day = longDate(opts.endsOn);
  return build({
    eyebrow: "Membership",
    subject: `Your free trial of Plus ends on ${day}`,
    heading: "Your free trial ends soon",
    paragraphs: [
      `Your free trial of Purify Plus ends on ${day}. After that it becomes a paid membership, at the price you agreed to in ${manage.label}, unless you cancel before then.`,
      "If Plus has been helping your prayer and reading, there is nothing to do.",
      `If you would rather not continue, you can cancel in ${manage.label} any time before ${day}, and the library stays free.`,
    ],
    action: { label: `Open ${manage.label}`, href: manage.href },
  });
}

export function plusEndedEmail(opts: { pro?: boolean } = {}): EmailContent {
  const plan = planName(opts.pro);
  return build({
    eyebrow: "Membership",
    subject: `Your ${plan} has ended`,
    heading: `Your ${plan} has ended`,
    paragraphs: [
      `Your Purify ${plan} membership has ended.`,
      "The library stays free, and everything you saved is still with your account.",
      `If you ever want ${plan} again, it is on your account page.`,
    ],
    action: { label: "Your account", href: url("/account") },
  });
}

// The winback ("A month on") is not here. It brings a member back, which makes
// it marketing, so it lives in templates/marketingBodies.ts and goes out only
// through lib/email/marketing.ts to readers who turned on the library list.

export function claimClosingEmail(opts: { dropTitle: string; closesAt: Date }): EmailContent {
  return build({
    eyebrow: "EIKON Box",
    subject: `Claims for ${opts.dropTitle} close on ${longDate(opts.closesAt)}`,
    heading: "This month's EIKON Box",
    paragraphs: [
      `Claims for this month's EIKON Box, ${opts.dropTitle}, close on ${longDate(opts.closesAt)}.`,
      "If you would like one, you can claim it from your account. If not, there is nothing to do.",
    ],
    action: { label: "Claim your box", href: url("/account/eikon-box") },
  });
}

/**
 * Verified as clergy by the team (his word, 2026-12-23: "it also sends them an email"; the pop-up's own words,
 * components/community/ClergyWelcome.tsx). "Father, bless" is how an Orthodox Christian writes to a priest, and to a
 * priest alone, so the others are welcomed without it. Sent once, the moment the team accepts them
 * (lib/email/accountEvents.ts, scheduleClergyVerified). `rank` is null only when the team gave none.
 */
export function clergyVerifiedEmail(opts: { rank: ClergyRank | null }): EmailContent {
  const priest = opts.rank === "priest";
  return build({
    subject: "You are now verified on Purify",
    heading: priest ? "Welcome, Father" : "Welcome",
    image: { src: url("/email/clergy-seal.png"), alt: "The clergy seal, a white seal with a three-bar cross", width: 112, height: 112 },
    paragraphs: [
      ...(priest ? ["Father, bless."] : []),
      `You are now ${opts.rank ? `a verified ${opts.rank}` : "verified clergy"} on Purify. The seal stands beside your name, so readers know who is speaking to them.`,
      "In Ask a Priest you can answer readers' questions, and your answer stands first.",
      "Please answer only when you have the time. Nothing is expected of you.",
      "If you need anything, reply to this email. It reaches me.",
    ],
    action: { label: "Open Ask a Priest", href: url(ASK_HREF) },
  });
}

/**
 * A request for the clergy seal the team could not confirm (his word, 2026-12-24, "fix those issues": until then they
 * learned of it only by going back to look at their own request). It thanks them, says what is missing in the team's
 * own words, and how to ask again. It says nothing of who they are: most requests that fall short are a priest whose
 * parish has no page.
 */
export function clergyDeclinedEmail(opts: { note: string | null }): EmailContent {
  return build({
    subject: "About your clergy request",
    heading: "Your clergy request",
    paragraphs: [
      "Thank you for asking for the clergy seal. We check every request by hand, and we could not confirm yours yet.",
      ...(opts.note ? [`What we wrote down: ${opts.note}`] : []),
      "You can ask again whenever you like. What helps most is a page on your parish or diocese website that names you, or your parish office's phone number.",
      "If we got this wrong, reply to this email. It reaches me.",
    ],
    action: { label: "Ask again", href: url(CLERGY_REQUEST_HREF) },
  });
}

/**
 * The welcome. With `firstWeek`, this reader's own link to the first-week
 * guide, it ends on one line that asks whether to send it, the answer the
 * reader's own tap (lib/email/retention/firstWeekAsk.ts, which gives the link
 * only while the guide reaches readers). Without it, it asks nothing.
 */
export function welcomeEmail(opts: { firstWeek?: string | null } = {}): EmailContent {
  return build({
    subject: "Welcome to Purify",
    heading: "Welcome to Purify",
    paragraphs: [
      "Thank you for making an account.",
      "The library of Scripture, saints and prayers is free, and it will stay free.",
      "If anything is ever wrong, or missing, reply to this email. It reaches me.",
    ],
    action: { label: "Open Purify", href: url("/") },
    ...(opts.firstWeek ? { ask: { ...FIRST_WEEK_ASK, href: opts.firstWeek } } : {}),
  });
}

/** Sent after the deletion succeeded, never before, to the address it had. */
export function accountDeletedEmail(): EmailContent {
  return build({
    subject: "Your Purify account has been deleted",
    heading: "Your account has been deleted",
    paragraphs: [
      "As you asked, your Purify account and everything saved to it have been deleted.",
      "This is the last email you will get from us about it.",
      "If you did not ask for this, reply to this email right away.",
    ],
  });
}

/**
 * The terms-change notice. Legal, so it goes to every account regardless of
 * any preference. The wording is a draft for the owner: AGENTS.md makes legal
 * acceptance a stop condition, and the admin button that sends it shows this
 * text first.
 */
export function termsChangedEmail(opts: { effective: Date }): EmailContent {
  return build({
    eyebrow: "Terms of use",
    subject: "We have updated the Purify terms",
    heading: "We have updated our terms",
    paragraphs: [
      `We have updated the Purify terms of use, effective ${longDate(opts.effective)}.`,
      "You can read them in full at the link below. If you keep using Purify after that date, the updated terms apply.",
      "If you have a question about them, reply to this email.",
    ],
    action: { label: "Read the terms", href: url("/terms") },
  });
}

/* ── Plus for life, and Pro: nobody pays twice (2.0) ───────────────────── */
// His words, 2026-11-30: "lets fix the double billing", then "if you buy one
// subscription, it cancels the other subscription, and if you get double
// billed, it should refund the old subscription" (lib/premium/lifetimeBilling.ts).

type LifetimeStore = "google" | "apple";

/** "on the website", "in Google Play", or both, as the email says where a subscription was turned off. */
function whereOff(turnedOff: readonly ("web" | "google")[]): string {
  const said = turnedOff.map((w) => (w === "web" ? "on the website" : "in Google Play"));
  return said.length > 1 ? `${said.slice(0, -1).join(", ")} and ${said[said.length - 1]}` : (said[0] ?? "");
}

/**
 * The thank-you for Plus for life, which also says what happened to any
 * subscription they still paid for: turned off for them on the website and in
 * Google Play, or, in the App Store, which only they can cancel, theirs to
 * cancel, with the day it would charge next.
 */
export function lifetimeThanksEmail(opts: {
  foundingNumber: number | null;
  turnedOff: readonly ("web" | "google")[];
  remind: { store: LifetimeStore; chargeOn: Date | null } | null;
  keepsPro: boolean;
  /** RevenueCat could not be read: the general word on cancelling, in place of the particular one. */
  unchecked: boolean;
}): EmailContent {
  const paragraphs = ["Purify Plus is yours for life, on this account. There is nothing to renew and nothing to cancel."];
  if (opts.foundingNumber) paragraphs.push(`You are Founding Member #${opts.foundingNumber}, one of the first twenty. The number is yours for good.`);
  if (opts.turnedOff.length) paragraphs.push(`We have turned off your Plus subscription ${whereOff(opts.turnedOff)}, so it will not charge you again.`);
  const manage = opts.remind ? manageSubscription(opts.remind.store) : null;
  if (opts.remind && manage) {
    const when = opts.remind.chargeOn ? ` before ${longDate(opts.remind.chargeOn)}, when it would charge you next` : "";
    paragraphs.push(`You also pay for Plus through ${manage.label}, which only you can cancel: please cancel it there${when}. Plus for life carries on either way.`);
  }
  if (opts.keepsPro) paragraphs.push("Your Pro membership carries on as it is: Plus for life does not change it.");
  if (opts.unchecked) paragraphs.push("If you also pay for Plus in Google Play, the App Store or on the website, please cancel that subscription so you are not charged again.");
  paragraphs.push("Purify is built by a very small team, and you have helped keep the library free for everyone else.");
  return build({
    eyebrow: "Membership",
    subject: opts.foundingNumber ? `Founding Member #${opts.foundingNumber}: Purify Plus is yours for life` : "Purify Plus is yours for life",
    heading: "Thank you",
    paragraphs,
    action: manage ? { label: `Open ${manage.label}`, href: manage.href } : { label: "Your account", href: url("/account") },
  });
}

/** Three days before a store subscription would charge a member who already has Plus through a higher plan. */
export function lifetimeReminderEmail(opts: { store: LifetimeStore; chargeOn: Date }): EmailContent {
  const manage = manageSubscription(opts.store);
  return build({
    eyebrow: "Membership",
    subject: `Cancel your Plus subscription before ${longDate(opts.chargeOn)}`,
    heading: "One step left",
    paragraphs: [
      `You already have Purify Plus, but your Plus subscription in ${manage.label} is still set to renew on ${longDate(opts.chargeOn)}.`,
      `Please cancel it in ${manage.label} so you are not charged for Plus you already have. Your Plus carries on either way.`,
    ],
    action: { label: `Open ${manage.label}`, href: manage.href },
  });
}

/**
 * A Plus charge landed for a member who already has Plus through a higher plan:
 * refunded and ended for them on the website and in Google Play; in the App
 * Store, which only Apple refunds, how to ask Apple.
 */
export function lifetimeChargedEmail(opts: { store: LifetimeStore | "web"; refunded: boolean }): EmailContent {
  const label = opts.store === "web" ? "on the website" : `in ${manageSubscription(opts.store).label}`;
  const paragraphs = [`Your Plus subscription ${label} charged you again, though you already have Purify Plus.`];
  if (opts.store === "apple") {
    paragraphs.push("Apple handles App Store refunds: you can ask Apple for this one at reportaproblem.apple.com.");
    paragraphs.push("Please cancel the subscription in the App Store so it does not happen again. Your Plus carries on either way.");
  } else if (opts.refunded) {
    paragraphs.push("We have refunded it and ended that subscription, so it cannot happen again. There is nothing you need to do.");
  } else {
    paragraphs.push("The money goes back to you, and that subscription ends. There is nothing you need to do.");
  }
  const action = opts.store === "apple" ? { label: "Open the App Store", href: manageSubscription("apple").href } : { label: "Your account", href: url("/account") };
  return build({ eyebrow: "Membership", subject: opts.refunded ? "We refunded a charge for Plus you already have" : "You were charged for Plus you already have", heading: "We are sorry", paragraphs, action });
}

/** A free trial of Plus begun by a member who already has Plus through a higher plan: turned off for them (`off`), or theirs to cancel before it charges. */
export function plusTrialOffEmail(opts: { store: LifetimeStore | "web"; off: boolean }): EmailContent {
  const manage = opts.store === "web" ? null : manageSubscription(opts.store);
  const paragraphs = [`You began a free trial of Plus ${manage ? `in ${manage.label}` : "on the website"}, though you already have Purify Plus. Nothing was charged.`];
  if (manage && !opts.off) paragraphs.push(`Please cancel it in ${manage.label} before the trial ends, so that it does not charge you. Your Plus carries on either way.`);
  else paragraphs.push(`${opts.off ? "We have turned it off" : "We will turn it off"}, so it will not charge you. Your Plus carries on, and there is nothing you need to do.`);
  const action = manage && !opts.off ? { label: `Open ${manage.label}`, href: manage.href } : { label: "Your account", href: url("/account") };
  return build({ eyebrow: "Membership", subject: "About your free trial of Plus", heading: "You already have Plus", paragraphs, action });
}

/** Pro began: the Plus subscription it replaces, turned off for them, or in the App Store theirs to cancel. */
export function plusOffForProEmail(opts: { turnedOff: readonly ("web" | "google")[]; apple: boolean }): EmailContent {
  const paragraphs = ["Purify Pro includes everything in Plus, so you do not need to pay for both."];
  if (opts.turnedOff.length) paragraphs.push(`We have turned off your Plus subscription ${whereOff(opts.turnedOff)}. The time you paid for still runs, and it will not charge you again.`);
  if (opts.apple) paragraphs.push("Your Plus subscription in the App Store is one only you can cancel: please cancel it there so you are not charged for both.");
  return build({
    eyebrow: "Membership",
    subject: "Your Plus subscription, now that you have Pro",
    heading: "Welcome to Pro",
    paragraphs,
    action: opts.apple ? { label: "Open the App Store", href: manageSubscription("apple").href } : { label: "Your account", href: url("/account") },
  });
}
