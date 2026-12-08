import fs from "node:fs";
import path from "node:path";

import { describe, it } from "vitest";

import { emailSamples } from "../samples";

/**
 * Every email Purify sends, drawn to files to be looked at (his word,
 * 2026-12-08: "we will be revamping every email design to make it minimal
 * and clean and optimized also not just the 2.0 drop email"). It draws
 * nothing unless asked:
 *
 *   EMAIL_GALLERY=/some/folder NEXT_PUBLIC_SITE_URL=https://purifyapp.net npx vitest run lib/email/__tests__/emailGallery.test.ts
 *
 * writes one .html per email, in the order of the owner's page of them, and
 * an index.json, from lib/email/samples.ts (the same samples the owner can
 * send himself from the admin). It sends nothing.
 */

const OUT = process.env.EMAIL_GALLERY ?? "";
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

describe.skipIf(!OUT)("the email gallery", () => {
  it("draws every email to a file", () => {
    const list = emailSamples((process.env.NEXT_PUBLIC_SITE_URL || "https://purifyapp.net").replace(/\/$/, ""));
    fs.mkdirSync(OUT, { recursive: true });
    list.forEach((e, i) => fs.writeFileSync(path.join(OUT, `${String(i + 1).padStart(2, "0")}-${slug(e.name)}.html`), e.html));
    fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(list.map((e) => ({ name: e.name, subject: e.subject, bytes: Buffer.byteLength(e.html) })), null, 1));
  });
});
