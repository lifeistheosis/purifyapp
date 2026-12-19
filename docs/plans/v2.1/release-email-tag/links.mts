// Every link in the 2.0 release email as a reader got it: the sample tool's build, tagged as the send tags it.
// Run from the repository's root (README.md here has the line, with the stub for server-only).
import { emailSamples } from "@/lib/email/samples";
import { tagEmailLinks, tagForSend } from "@/lib/email/linkTag";
import { RELEASE_EMAIL } from "@/lib/whatsNew/releaseEmail";

const site = "https://purifyapp.net";
const sample = emailSamples(site).find((s) => s.name === `Purify ${RELEASE_EMAIL.version}`);
if (!sample) throw new Error("no release sample");
// The campaign's send: kind "release", its dedupe key "<mailing>:<user>" (a made-up id here, never a reader's).
const tag = tagForSend({ kind: "release", dedupeKey: `release:${RELEASE_EMAIL.version}:00000000-0000-0000-0000-000000000000`, userId: "00000000-0000-0000-0000-000000000000" });
const mail = tagEmailLinks(sample, tag);
console.log("subject:", sample.subject);
console.log("tag:", tag);
const hrefs = [...mail.html.matchAll(/href="([^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
for (const h of [...new Set(hrefs)]) console.log("html:", h);
const texts = mail.text ? [...mail.text.matchAll(/https?:\/\/[^\s<>"]+/g)].map((m) => m[0]) : [];
for (const t of [...new Set(texts)]) console.log("text:", t);
console.log("html bytes:", Buffer.byteLength(mail.html, "utf8"), "· text bytes:", Buffer.byteLength(mail.text ?? "", "utf8"));
const at = mail.html.indexOf("/whats-new?via=");
console.log("button at byte:", Buffer.byteLength(mail.html.slice(0, at), "utf8"), "· pictures:", (mail.html.match(/<img\b/g) ?? []).length);
