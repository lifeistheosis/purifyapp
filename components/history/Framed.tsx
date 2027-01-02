import type { CSSProperties } from "react";

import { ArrivingImage } from "@/components/ui/ArrivingImage";

import "./ages.css";

/**
 * A picture in its frame, on every page of Orthodox History. Until it comes, and with no signal, the frame holds the same
 * picture a few pixels wide (its preview), so it is never an empty box and nothing round it moves. One on the first screen
 * comes with its page and is never lazy, which is what lets the page wait for it; one further down arrives whole as the
 * reader nears it.
 *
 * Its addresses are final: the build knows where a picture is asked for, and a page drawn on the phone is told. It says
 * nothing of itself unless it is given words: a door's own stand beside its picture.
 */
export function Framed({
  avif,
  src,
  preview,
  focus,
  carry,
  lands = false,
  first = false,
  lead = false,
  alt = "",
  className,
}: {
  avif?: string;
  /** The same picture for what cannot read AVIF (iOS 15), or the only one there is. */
  src: string;
  preview?: string;
  focus?: string;
  /** What it is called as it goes to the page it opens (lib/ui/routeMotion.ts). */
  carry?: string;
  /** The same picture, tapped on the page before, comes to rest here. */
  lands?: boolean;
  /** On the first screen of a phone: it comes with the page. */
  first?: boolean;
  /** The page's largest picture, asked for before the others. */
  lead?: boolean;
  alt?: string;
  className: string;
}) {
  const style: CSSProperties | undefined =
    preview || focus
      ? { ...(preview ? { backgroundImage: `url("${preview}")` } : {}), ...(focus ? ({ "--focus": focus } as CSSProperties) : {}) }
      : undefined;
  return (
    <span data-carry={carry} data-carry-into={lands ? carry : undefined} className={`history-plate ${className}`} style={style}>
      <picture>
        {avif ? <source type="image/avif" srcSet={avif} /> : null}
        {first ? (
          // eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are.
          <img src={src} alt={alt} decoding="async" fetchPriority={lead ? "high" : undefined} />
        ) : (
          <ArrivingImage src={src} alt={alt} loading="lazy" decoding="async" />
        )}
      </picture>
    </span>
  );
}
