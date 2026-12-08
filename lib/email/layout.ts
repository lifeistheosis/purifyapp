import { SUPPORT_EMAIL } from "@/lib/legal/entity";
import { SITE_URL } from "@/lib/site";

import { escapeHtml } from "./send";
import { postalAddress, senderLine, type EmailKind } from "./identity";
import { SANS, T } from "./theme";
import { UNSUBSCRIBE_SLOT } from "./unsubscribe";

/**
 * The shell every Purify email arrives in: the cross and the wordmark, the
 * letter, and the footer under it. Tables and inline styles, because that is
 * still the only thing every mail client agrees on.
 *
 * It used to be a white card on grey with a Georgia heading and nothing that
 * said Purify. Now it wears the app's reading mode (lib/email/theme.ts), so an
 * email looks like the thing it is about. The words did not change with it;
 * the copy in templates/ and in the senders is the same copy.
 *
 * `eyebrow` is the small line above the heading that says what the email is
 * about: your account, the shop, the library. It is pre-escaped, so callers may
 * pass &middot;, and `footer` is HTML for the same reason, which is why the
 * builders escape their own text before handing it over.
 *
 * IMAGES ARE OFF BY DEFAULT in Outlook and in plenty of Gmail accounts. The
 * cross is a 3KB PNG with alt text, and the wordmark under it is live text, so
 * an email with every image blocked still says Purify at the top.
 *
 * EVERY EMAIL ENDS ON AN UNSUBSCRIBE BUTTON (the owner, 2026-10-06: "ensure
 * all emails we send has a unsubscribe button"). It is drawn here, in the
 * one shell every email is built in, so no template can leave it out. A list
 * email passes the reader's own link. Anything else leaves the slot, and the
 * sender fills it for the reader it is going to (lib/email/unsubscribe.ts).
 * It is 44px tall, the house's least for a thing to tap (it was 35px until
 * build 95, found by checkMock when the shell was brought to Dark).
 *
 * ITS SMALL LINES ARE SENTENCE CASE (round 1's small-line rule, his "yes to
 * all" of 2026-11-13), and never capitals spaced out, the mark of a template.
 *
 * THE CLEAN LETTER (look 4; his word, 2026-12-08: "we will be revamping every
 * email design to make it minimal and clean and optimized also not just the
 * 2.0 drop email", after "keep this the standard when optimizing and refining
 * the text design" on Money). The shell is the kit letter's own (lib/email/
 * kit.ts, shell): the page is the letter, with no card on it; the cross and
 * Purify set to the start, and what the email is about at the masthead's end;
 * one heading in the ink and at most one quiet line under it; every word in
 * the app's sans; the foot under a hairline and centred (his word, 2026-12-08:
 * "can you put the unsubscribe and the purifyapp.net down in the middle of
 * the bottom"): why the email came, Unsubscribe, and the three lines every
 * email ends on, what kind of email it is and who sent it, the postal
 * address, the site (lib/email/identity.ts; his word the same day, with
 * Uber's foot as the model: "every email must include" it). Until look 4
 * it was a raised card with the wordmark centred over it and a serif heading.
 */
export function emailLayout(opts: {
  heading: string;
  /** One quiet line under the heading: a release's own name. Escaped here. */
  deck?: string;
  bodyHtml: string;
  footer?: string;
  eyebrow?: string;
  /** Where the unsubscribe button leads. Left out, the sender fills it in for the reader. */
  unsubscribeHref?: string;
  /** What kind of email it is, said at its foot with who sent it (lib/email/identity.ts). A service email unless said. */
  kind?: EmailKind;
}): string {
  const footer =
    opts.footer ??
    `EIKON selects, inspects, and ships every icon it sells. Questions? Reply to this email or contact ${SUPPORT_EMAIL}.`;
  const eyebrow = opts.eyebrow ?? "Purify Shop &middot; EIKON";
  const site = SITE_URL.replace(/\/$/, "");
  // The cross beside live text: the wordmark says Purify when every picture is blocked, so the cross says nothing.
  const cross = T.crossPath
    ? `<td width="15" valign="middle" style="width:15px"><img src="${site}${T.crossPath}" width="15" height="26" alt="" style="display:block;border:0;outline:none;text-decoration:none"></td><td width="10" style="width:10px;min-width:10px;font-size:0;line-height:0">&nbsp;</td>`
    : "";
  const TABLE = `role="presentation" cellpadding="0" cellspacing="0" border="0"`;
  // The three lines every email ends on (lib/email/identity.ts): what it is and who sent it, the address, the site.
  const address = postalAddress();
  const small = `font-family:${SANS};font-size:13px;line-height:20px;color:${T.muted}`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="${T.scheme}"><meta name="supported-color-schemes" content="${T.scheme}">
<style>@media (min-width:600px){.h1{font-size:32px !important;line-height:38px !important}}</style></head>
<body style="margin:0;padding:0;background:${T.canvas}">
<table ${TABLE} width="100%" bgcolor="${T.canvas}" style="background:${T.canvas}"><tr><td style="padding:24px 16px 44px">
  <table ${TABLE} width="100%" align="center" style="max-width:600px;margin:0 auto">
    <tr><td style="padding:0 0 4px">
      <table ${TABLE} width="100%"><tr>
        ${cross}<td width="100%" valign="middle" style="font-family:${SANS};font-size:18px;line-height:26px;font-weight:700;color:${T.heading}">Purify</td>
        <td valign="middle" style="white-space:nowrap;font-family:${SANS};font-size:13px;line-height:26px;font-weight:600;color:${T.label}">${eyebrow}</td>
      </tr></table>
    </td></tr>
    <tr><td style="padding:36px 0 0;font-family:${SANS};font-size:16px;line-height:26px;color:${T.body}">
      <h1 class="h1" style="margin:0;font-family:${SANS};font-size:28px;line-height:34px;font-weight:700;letter-spacing:-0.4px;color:${T.heading}">${escapeHtml(opts.heading)}</h1>
      ${opts.deck ? `<p style="margin:8px 0 0;font-family:${SANS};font-size:16px;line-height:24px;color:${T.muted}">${escapeHtml(opts.deck)}</p>` : ""}
      <div style="height:24px;line-height:24px;font-size:0">&nbsp;</div>
      ${opts.bodyHtml}
    </td></tr>
    <tr><td style="padding:40px 0 0"><table ${TABLE} width="100%"><tr><td style="border-top:1px solid ${T.line};font-size:0;line-height:0;height:0">&nbsp;</td></tr></table></td></tr>
    <tr><td align="center" style="padding:20px 0 0;text-align:center;font-family:${SANS};font-size:13px;line-height:20px;color:${T.muted}">
      ${footer}
      <table ${TABLE} align="center" style="margin:20px auto 0"><tr><td style="border:1px solid ${T.rule};border-radius:999px">
        <a href="${escapeHtml(opts.unsubscribeHref ?? UNSUBSCRIBE_SLOT)}" style="display:inline-block;padding:14px 22px;font-family:${SANS};font-size:13px;line-height:16px;font-weight:600;color:${T.heading};text-decoration:none;border-radius:999px">Unsubscribe</a>
      </td></tr></table>
      <p align="center" style="margin:20px 0 0;text-align:center;${small}">${escapeHtml(senderLine(opts.kind ?? "service"))}</p>
      ${address ? `<p align="center" style="margin:0;text-align:center;${small}">${escapeHtml(address)}</p>` : ""}
      <p align="center" style="margin:0;text-align:center"><a href="${site}" style="display:inline-block;padding:13px 0;font-family:${SANS};font-size:13px;line-height:18px;font-weight:600;color:${T.heading};text-decoration:underline">purifyapp.net</a></p>
    </td></tr>
  </table>
</td></tr></table></body></html>`;
}
