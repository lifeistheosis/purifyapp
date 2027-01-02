// What stands over the stones of Purify Wrapped in one piece (N85): an icon as it is, whole; the cross of Purify's own mark;
// a kept verse, in the letters it is read in; a badge. Each has its place in the picture's box (lib/wrapped/story.ts), and
// the wall is laid round it.

import type { CSSProperties, ReactNode } from "react";

import { Medal } from "@/components/community/profile/ProfileBadges";
import { verseSize } from "@/lib/wrapped/film/words";
import { CROSS } from "@/lib/wrapped/stones/figures";
import type { Over } from "@/lib/wrapped/story";

/** `children`: their film, in its window (./WrappedFilm.tsx). */
export function WrappedOver({ over, children }: { over: Over; children?: ReactNode }) {
  const { x, y, w, h } = over.at;
  const place = { "--x": x, "--y": y, "--w": w, "--h": h } as CSSProperties;
  if (over.kind === "icon")
    // The address is the phone's own copy, or the website's: next/image has no part in the apps.
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="wrapped-over" style={place} src={over.src} alt={over.alt} draggable={false} />;
  if (over.kind === "cross")
    return (
      <svg className="wrapped-over" style={place} viewBox={`0 0 ${CROSS.w} ${CROSS.h}`} aria-hidden="true">
        <path d={CROSS.d} fill="currentColor" />
      </svg>
    );
  if (over.kind === "film")
    return (
      <div className="wrapped-over" style={place}>
        {children}
      </div>
    );
  if (over.kind === "medal")
    return (
      <span className="wrapped-over" style={place} role="img" aria-label={over.name}>
        <Medal id={over.id} />
      </span>
    );
  // A screen reader has it with the scene's words (./WrappedPlayer.tsx).
  return (
    <figure className="wrapped-over wrapped-verse" style={place} aria-hidden="true">
      {/* In the direction of its own language, whatever the app's is. */}
      <blockquote dir="auto" style={{ "--size": verseSize(over.text) } as CSSProperties}>
        {over.text}
      </blockquote>
      <figcaption dir="auto">{over.label}</figcaption>
    </figure>
  );
}
