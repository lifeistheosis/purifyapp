import { SITE_URL } from "@/lib/site";

import { postalAddress } from "./identity";
import { button, esc, footEnd, identity, pen, TABLE } from "./kit";
import { SIGN_OFF, type EmailContent } from "./templates/build";
import { CHRISTMAS_CARD as CARD, SANS } from "./theme";
import { UNSUBSCRIBE_SLOT } from "./unsubscribe";

/**
 * THE CHRISTMAS CARD, OPENED: the page of the free week's two letters, the one that says it is on (./freeWeekOn.ts) and
 * the one that says it is ending (./keepPlus.ts). The week was a Christmas gift, so its letters are the card it came
 * with (docs/brand/kit/cards/story-christmas-2026.html): the holly red he chose, the look's own garland, the news in
 * white. No other Purify email has a ground of its own. Under it, two short lists and one button.
 *
 * Its pictures are drawn by docs/brand/kit/email/keep-plus-art.mjs and live on the main web.
 */

export type CardRow = { icon: string; text: string };

export type ChristmasCard = {
  subject: string;
  /** The line an inbox shows after the subject. */
  preheader: string;
  title: string;
  line: string;
  lists: readonly [readonly [string, readonly CardRow[]], readonly [string, readonly CardRow[]]];
  button: { href: string; text: string };
  /** One quiet line under the button. */
  after: string;
  greeting: string;
  why: string;
};

/** What a reader has only with Plus: the names the app gives them (lib/i18n/messages/en.json, premium.plus.*). */
export const PLUS_ROWS: readonly CardRow[] = [
  { icon: "notes", text: "Your notes on every device" },
  { icon: "ambience", text: "Ambience while you read" },
  { icon: "modes", text: "Sixteen reading modes" },
  { icon: "journal", text: "The full journal" },
  { icon: "plans", text: "Reading plans" },
];

/** What never asks for Plus. */
export const FREE_ROWS: readonly CardRow[] = [
  { icon: "bible", text: "The Bible and every prayer" },
  { icon: "saints", text: "The saints and the Fathers" },
  { icon: "saved", text: "Everything you saved" },
];

export const site = (path: string) => `${SITE_URL.replace(/\/$/, "")}${path}`;

/** "January 1", where the week ends: it is set by New York's clock. */
export const endDay = (endsAt: Date): string => new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "America/New_York" }).format(endsAt);

export function christmasCard(card: ChristmasCard): EmailContent {
  const p = pen();
  const { c, bgcolor } = p;
  const words = (style: string, colour: string) => ` style="${style}font-family:${SANS};color:${colour};"`;
  const list = (name: string, rows: readonly CardRow[]) => `
    <div class="k-half" style="display:inline-block;width:100%;max-width:268px;vertical-align:top;text-align:start">
      <h2${c({ fg: "ink" }, `margin:32px 0 8px;font-family:${SANS};font-size:19px;line-height:26px;font-weight:700;letter-spacing:-0.2px;`)}>${esc(name)}</h2>
      <table ${TABLE} width="100%">${rows
        .map(
          (r) => `<tr>
        <td width="24" valign="top" style="width:24px;padding:9px 0"><img src="${esc(site(`/email/keep-${r.icon}.png`))}" width="22" height="22" alt="" style="display:block;border:0;outline:none"></td>
        <td width="12" style="width:12px;font-size:0;line-height:0">&nbsp;</td>
        <td valign="top"${c({ fg: "body" }, `padding:8px 0;font-family:${SANS};font-size:16px;line-height:24px;`)}>${esc(r.text)}</td>
      </tr>`,
        )
        .join("")}</table>
    </div>`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${esc(card.subject)}</title>
<style>
@media (min-width:600px){.k-card{border-radius:28px !important}.k-title{font-size:44px !important;line-height:48px !important}.k-out{padding:24px 16px 44px !important}.k-body{padding:8px 8px 0 !important}}
</style>
</head>
<body${c({ bg: "ground" }, "margin:0;padding:0;")}>
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${esc(card.preheader)}</div>
<table ${TABLE} width="100%"${bgcolor("ground")}${c({ bg: "ground" })}><tr><td class="k-out" align="center" style="padding:0 0 44px">
<!--[if mso]><table ${TABLE} width="600" align="center"><tr><td><![endif]-->
<table ${TABLE} width="100%" align="center" style="max-width:600px;margin:0 auto">
<tr><td class="k-card" align="center" bgcolor="${CARD.ground}" style="background-color:${CARD.ground};border-radius:0 0 28px 28px;overflow:hidden;text-align:center">
  <table ${TABLE} width="100%">
  <tr><td align="center" style="padding:30px 24px 0;text-align:center">
    <img src="${esc(site("/email/cross.png"))}" width="19" height="33" alt="" style="display:inline-block;border:0;outline:none">
    <p${words("margin:6px 0 0;font-size:16px;line-height:22px;font-weight:700;", CARD.ink)}>Purify</p>
    <h1 class="k-title"${words("margin:26px 0 0;font-size:38px;line-height:42px;font-weight:700;letter-spacing:-1px;", CARD.ink)}>${esc(card.title)}</h1>
    <p${words("margin:14px auto 0;max-width:330px;font-size:17px;line-height:25px;", CARD.quiet)}>${esc(card.line)}</p>
  </td></tr>
  <tr><td style="padding:18px 0 0;font-size:0;line-height:0"><img src="${esc(site("/email/keep-garland.jpg"))}" width="600" alt="A garland of holly and fir" style="display:block;width:100%;max-width:600px;height:auto;border:0;outline:none"></td></tr>
  </table>
</td></tr>
<tr><td class="k-body" style="padding:4px 20px 0">
  <table ${TABLE} width="100%">
  <tr><td style="font-size:0;line-height:0;text-align:start">
    <!--[if mso]><table ${TABLE} width="100%"><tr><td width="50%" valign="top"><![endif]-->${list(...card.lists[0])}
    <!--[if mso]></td><td width="50%" valign="top"><![endif]-->${list(...card.lists[1])}
    <!--[if mso]></td></tr></table><![endif]-->
  </td></tr>
  <tr><td style="padding:32px 0 0">${button(p, card.button)}</td></tr>
  <tr><td align="center"${c({ fg: "quiet" }, `padding:14px 0 0;text-align:center;font-family:${SANS};font-size:15px;line-height:23px;`)}>${esc(card.after)}</td></tr>
  <tr><td align="center"${c({ fg: "body" }, `padding:34px 0 0;text-align:center;font-family:${SANS};font-size:16px;line-height:26px;`)}>${esc(card.greeting)}<br>${esc(SIGN_OFF)}</td></tr>
  <tr><td style="padding:36px 0 0"><table ${TABLE} width="100%"><tr><td${c({ bd: "line" }, "border-top-width:1px;border-top-style:solid;font-size:0;line-height:0;height:0;")}>&nbsp;</td></tr></table></td></tr>
  <tr><td align="center"${c({ fg: "quiet" }, `padding:20px 0 0;text-align:center;font-family:${SANS};font-size:13px;line-height:20px;`)}>
    ${esc(card.why)}
    ${footEnd(p, { href: UNSUBSCRIBE_SLOT, text: "Unsubscribe" })}
    ${identity(p, { kind: "service", address: postalAddress(), site: SITE_URL })}
  </td></tr>
  </table>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>
`;

  const said = ([name, rows]: ChristmasCard["lists"][number]) => `${name}: ${rows.map((r) => r.text).join("; ")}.`;
  const text = [
    card.title,
    card.line,
    said(card.lists[0]),
    said(card.lists[1]),
    `${card.button.text}: ${card.button.href}`,
    card.after,
    card.greeting,
    SIGN_OFF,
    "--",
    card.why,
    `Unsubscribe: ${UNSUBSCRIBE_SLOT}`,
  ].join("\n\n");
  return { subject: card.subject, html, text };
}
