import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { isLink, splitLinks } from "../links";
import { aPost, aReply, card, replies, tags } from "./drawn";

/**
 * Links in staff's words (his word, 2026-12-08: "allow links from moderators and
 * owner to be clickable in the messages"). What is found, what opens where, and
 * that a reader's words are never handed to it.
 */

describe("splitLinks", () => {
  it("finds a web address and keeps the words around it", () => {
    const pieces = splitLinks("Read it here: https://example.org/page and tell us.");
    expect(pieces).toEqual([
      { text: "Read it here: " },
      { text: "https://example.org/page", href: "https://example.org/page", inApp: null },
      { text: " and tell us." },
    ]);
  });

  it("leaves the full stop that ends a sentence out of the link", () => {
    const [, link, rest] = splitLinks("The whole note: https://purifyapp.net/whats-new.");
    expect(link).toMatchObject({ text: "https://purifyapp.net/whats-new" });
    expect(rest).toEqual({ text: "." });
  });

  it("opens Purify's own pages inside Purify, by their path", () => {
    const link = splitLinks("https://purifyapp.net/saints/nicholas?tab=life#icon").find(isLink);
    expect(link?.inApp).toBe("/saints/nicholas?tab=life#icon");
    expect(splitLinks("https://www.purifyapp.net").find(isLink)?.inApp).toBe("/");
  });

  it("opens every other site outside", () => {
    expect(splitLinks("https://www.youtube.com/watch?v=abc").find(isLink)?.inApp).toBeNull();
    // A look-alike is not Purify.
    expect(splitLinks("https://purifyapp.net.example.com/x").find(isLink)?.inApp).toBeNull();
  });

  it("draws only http and https, never an address without one", () => {
    expect(splitLinks("javascript:alert(1)").some(isLink)).toBe(false);
    expect(splitLinks("www.example.org and example.org").some(isLink)).toBe(false);
    expect(splitLinks("mailto:a@b.org").some(isLink)).toBe(false);
  });

  it("finds two, and leaves plain words whole", () => {
    expect(splitLinks("https://a.org then https://b.org").filter(isLink).map((p) => p.href)).toEqual(["https://a.org/", "https://b.org/"]);
    expect(splitLinks("Glory to God for all things.")).toEqual([{ text: "Glory to God for all things." }]);
  });
});

describe("only staff's words carry links", () => {
  const WORDS = "Read it here: https://example.org/page and tell us.";
  /** The addresses in the words that a tap would open. */
  const opened = (html: string) => tags(html, 'href="https://example.org/page"').length;

  it("is off unless asked for: what a reader wrote is plain, in a post and in a reply", () => {
    for (const html of [card(aPost({ body: WORDS })), replies({ replies: [aReply({ body: WORDS })] })]) {
      expect(html).toContain("https://example.org/page");
      expect(opened(html)).toBe(0);
    }
  });

  it("is asked for only by the server's word on who wrote it", () => {
    expect(opened(card(aPost({ body: WORDS, author_staff: true })))).toBe(1);
    expect(opened(card(aPost({ body: WORDS, author_verified: true })))).toBe(1);
    expect(opened(replies({ replies: [aReply({ body: WORDS, author_staff: true })] }))).toBe(1);
    // A tick alone is not staff's word in a thread.
    expect(opened(replies({ replies: [aReply({ body: WORDS, author_verified: true })] }))).toBe(0);
  });

  it("is served as a boolean, never as who wrote it", () => {
    for (const route of ["app/api/community/posts/route.ts", "app/api/community/posts/[id]/replies/route.ts"]) {
      const src = fs.readFileSync(path.resolve(__dirname, "../../..", route), "utf8");
      expect(src).toContain("author_staff: Boolean(row.author_staff)");
    }
  });
});
