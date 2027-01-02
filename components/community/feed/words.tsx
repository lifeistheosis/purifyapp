"use client";

import Link from "next/link";
import { useContext, useMemo } from "react";

import { SymbolText } from "@/components/community/SymbolText";
import { isLink, splitLinks } from "@/lib/community/links";
import { splitMentions } from "@/lib/community/mentions";
import { prefetchProfile } from "@/lib/profile/cache";

import { ProfileOpenerContext } from "./contexts";

/**
 * Text with its @mentions made into ways to the person mentioned. Plain text
 * when there are none, which is almost always, so nothing extra is drawn.
 * `links`: the words are staff's (the server's author_staff, or the owner's
 * tick), so their web addresses are drawn as links too (LinkedText).
 */
export function MentionText({ text, links = false }: { text: string; links?: boolean }) {
  const opener = useContext(ProfileOpenerContext);
  const parts = useMemo(() => splitMentions(text), [text]);
  if (!opener || parts.every((p) => !("handle" in p))) return links ? <LinkedText text={text} /> : <SymbolText text={text} />;
  return (
    <>
      {parts.map((p, i) =>
        "handle" in p ? (
          <button
            key={i}
            type="button"
            onClick={() => opener.open(p.handle)}
            onPointerDown={() => prefetchProfile(p.handle)}
            // In a line of a reader's words, as a link in a sentence is: a
            // 44px reach would lie over the words above and below it (WCAG
            // 2.5.8 leaves a target in a sentence out). checkMock excepts a
            // link in a line by itself; this is a button, so it is named.
            data-mock-allow="target"
            data-mock-why="a name inside a sentence of a reader's own words, as a link in a line of text is"
            className="relative z-[1] font-semibold text-accent hover:underline"
          >
            {p.text}
          </button>
        ) : (
          <span key={i}>{links ? <LinkedText text={p.text} /> : <SymbolText text={p.text} />}</span>
        ),
      )}
    </>
  );
}

/**
 * Staff's words with their web addresses drawn as links (his word, 2026-12-08:
 * "allow links from moderators and owner to be clickable in the messages").
 * Only ever given words the server says are staff's; a reader's stay plain.
 * An address on purifyapp.net opens inside Purify by its path; any other opens
 * outside it, a plain link the phone hands to its browser or the right app, as
 * the update banner's store link does (components/update/UpdateBridge.tsx).
 * Underlined, so a link is told by more than its colour.
 */
function LinkedText({ text }: { text: string }) {
  const pieces = useMemo(() => splitLinks(text), [text]);
  if (!pieces.some(isLink)) return <SymbolText text={text} />;
  const look = "relative z-[1] text-accent underline decoration-1 underline-offset-2 [overflow-wrap:anywhere] hover:decoration-2";
  // In a line of words, as a mention is: a 44px reach would lie over the lines around it.
  const inSentence = { "data-mock-allow": "target", "data-mock-why": "a link inside a sentence of staff's own words, as a link in a line of text is" };
  return (
    <>
      {pieces.map((p, i) =>
        !isLink(p) ? (
          <SymbolText key={i} text={p.text} />
        ) : p.inApp ? (
          <Link key={i} href={p.inApp} onClick={(e) => e.stopPropagation()} className={look} {...inSentence}>
            {p.text}
          </Link>
        ) : (
          <a key={i} href={p.href} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className={look} {...inSentence}>
            {p.text}
          </a>
        ),
      )}
    </>
  );
}
