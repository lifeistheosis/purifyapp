import { postalAddress } from "./identity";
import { button, esc, footEnd, identity, pen, shell } from "./kit";
import { SIGN_OFF, siteUrl, type EmailContent } from "./templates/build";
import { SANS } from "./theme";
import { UNSUBSCRIBE_SLOT } from "./unsubscribe";

/**
 * THE GIFT'S LETTER (his note 6, 2026-12-25: "sending a gift to them in terms of the premium, I wanted to actually show
 * something visually ... I wanted to also send them an email"): what a reader gets when he gives them Plus from the
 * admin (app/api/admin/gifts/route.ts). Until it, a gift said nothing until they next opened Purify.
 *
 * It is the box they are about to open (components/gifts/GiftBox.tsx), still tied: the same box, drawn from the app's own
 * component (docs/brand/kit/email/gift-art.mjs), with its words under it as they stand there. Then one heading, one
 * quiet line with the day it ends, his own words if he wrote any, and one button. It names nothing that Plus holds:
 * that would be an advert, and this is a gift.
 *
 * The days begin when the box is opened, on top of any they still have (lib/gifts/grant.ts), so the day is said for
 * "today", and the line under it says that a later day ends later.
 *
 * Pure: the words, the markup and the text part are tested in lib/email/__tests__/giftGiven.test.ts.
 */

export type GiftGiven = {
  tier: "plus" | "pro";
  days: number;
  /** His own line, as he typed it. */
  message?: string | null;
  /** When it would end if they opened it today: computeGiftGrant on their own row (lib/gifts/grant.ts). */
  endsAt: Date;
};

/** Every word of the letter. English, as every email is; another language is another set of these, and nothing else. */
export type GiftLetterWords = {
  lang: string;
  dir?: "rtl";
  /** The masthead's end: what this email is. */
  kind: string;
  subject: string;
  /** The line an inbox shows after the subject. */
  preheader: string;
  title: string;
  until: string;
  /** In the place of his own line, when he wrote none. */
  wish: string;
  how: string;
  open: string;
  signOff: string;
  why: string;
  unsubscribe: string;
  /** "This is a service email from ...". English's own when absent (lib/email/identity.ts). */
  sender?: string;
};

/** The box, as large as it stands in the letter: gift-art.mjs draws it at this size. One box for every gift. */
export const GIFT_PICTURE = { src: "/email/gift.png", width: 240, height: 180 };

const COUNT = ["", "", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"];

/** "a month", "three months", "a year": a gift said as a person says it. */
export function giftLength(days: number): string {
  if (days % 365 === 0) return days === 365 ? "a year" : `${COUNT[days / 365] ?? days / 365} years`;
  if (days % 30 === 0) return days === 30 ? "a month" : `${COUNT[days / 30] ?? days / 30} months`;
  return days === 7 ? "a week" : `${days} days`;
}

/** "March 26, 2027": the day it ends, by New York's clock, as Purify's other last days are said. */
export const giftDay = (d: Date, lang = "en-US"): string =>
  new Intl.DateTimeFormat(lang, { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" }).format(d);

/** A day or a pair of words that never parts across two lines, so no line of the letter ends on one word alone. */
const whole = (words: string) => words.replace(/ /g, "\u00a0");

export function giftWords(g: GiftGiven): GiftLetterWords {
  const what = `${giftLength(g.days)} of ${g.tier === "pro" ? "Pro" : "Plus"}`;
  return {
    lang: "en",
    kind: "A gift",
    subject: `A gift for you: ${what}`,
    preheader: "Nothing is charged for it, then or after.",
    title: `Purify gave you ${what}`,
    until: `Open it today and it is yours until ${whole(giftDay(g.endsAt))}.`,
    wish: `May it be a help to your prayer ${whole("and your reading.")}`,
    how: "It begins the day you open it, and when it ends, everything you saved stays. Nothing is charged, then or after.",
    open: "Open your gift",
    signOff: SIGN_OFF,
    why: "You are getting this because Purify gave you a gift. Reply to this email and it reaches a person.",
    unsubscribe: "Unsubscribe",
  };
}

/**
 * Where the button leads: their own profile, which asks them to sign in first, and the box opens over it. The sender
 * passes it through /go/ (lib/email/linkTag.ts), so a reader with the app on an Android phone is taken into it, where
 * they are signed in already.
 */
export const GIFT_HREF = "/account/profile";

export function giftGivenEmail(g: GiftGiven, words: GiftLetterWords = giftWords(g)): EmailContent {
  const p = pen();
  const { c } = p;
  const said = g.message?.trim() || null;
  /** Lines of a like length, where the mail app can: elsewhere they break where they would. */
  const even = "text-wrap:balance;";
  const row = (top: number, inner: string) => `<tr><td align="center" style="padding:${top}px 0 0;text-align:center">${inner}</td></tr>`;

  const rows = [
    // The picture says nothing the words do not, so a letter with pictures off loses only the sight of it.
    row(44, `<img src="${esc(siteUrl(GIFT_PICTURE.src))}" width="${GIFT_PICTURE.width}" height="${GIFT_PICTURE.height}" alt="" style="display:block;border:0;outline:none;margin:0 auto">`),
    row(
      28,
      `
  <h1${c({ fg: "ink", cls: "e-head" }, `margin:0;font-family:${SANS};font-size:28px;line-height:34px;font-weight:700;letter-spacing:-0.4px;${even}`)}>${esc(words.title)}</h1>
  <p${c({ fg: "quiet" }, `margin:8px 0 0;font-family:${SANS};font-size:16px;line-height:24px;${even}`)}>${esc(words.until)}</p>
`,
    ),
    // His own words stand on their own type, in their own direction, and one long word breaks before it pushes the letter wide.
    // Without any, one wish of ours.
    said
      ? row(28, `<p dir="auto"${c({ fg: "ink" }, `margin:0 auto;max-width:480px;font-family:${SANS};font-size:18px;line-height:28px;overflow-wrap:anywhere;word-break:break-word;${even}`)}>${esc(said).replace(/\r?\n/g, "<br>")}</p>`)
      : row(28, `<p${c({ fg: "body" }, `margin:0 auto;max-width:480px;font-family:${SANS};font-size:16px;line-height:26px;${even}`)}>${esc(words.wish)}</p>`),
    row(said ? 28 : 16, `<p${c({ fg: "body" }, `margin:0 auto;max-width:480px;font-family:${SANS};font-size:16px;line-height:26px;${even}`)}>${esc(words.how)}</p>`),
    row(32, button(p, { href: siteUrl(GIFT_HREF), text: words.open })),
    row(28, `<p${c({ fg: "quiet" }, `margin:0;font-family:${SANS};font-size:15px;line-height:23px;`)}>${esc(words.signOff)}</p>`),
  ];

  const html = shell(p, {
    title: words.subject,
    preheader: words.preheader,
    kind: words.kind,
    rows,
    foot: `${esc(words.why)}
  ${footEnd(p, { href: UNSUBSCRIBE_SLOT, text: words.unsubscribe })}
  ${identity(p, { kind: "service", line: words.sender, address: postalAddress(), site: siteUrl("") })}`,
    assets: { cross: siteUrl("/email/cross.png") },
    lang: words.lang,
    dir: words.dir,
  });

  const text = [words.title, words.until, said ?? words.wish, words.how, `${words.open}: ${siteUrl(GIFT_HREF)}`, words.signOff, "--", words.why, `${words.unsubscribe}: ${UNSUBSCRIBE_SLOT}`].join("\n\n");
  return { subject: words.subject, html, text };
}
