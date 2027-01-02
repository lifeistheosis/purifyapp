// What the pages of "From Christ to today" share (2.2, N17): a name in its English, a man's years, Christ over the line, His
// words, and the one line that says what a Church's list is. Nothing here reads a list: the apps draw a man's page on the
// phone (ManFromQuery.tsx), and what it takes must be light.

import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import { T } from "@/components/i18n/T";
import type { PhotoCredit } from "@/lib/history/churches";
import type { LinePicture } from "@/lib/history/linePictures";
import type { Years } from "@/lib/history/man";
import { CHRIST_ICON, HE_SAID, stretchOf, whole } from "@/lib/history/lineWords";

import { Framed } from "../Framed";

import "./line.css";

/** The lists are English, and say so: under Arabic a name and its years still run left to right. */
export const En = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span lang="en" dir="ltr" className={className}>
    {children}
  </span>
);

/**
 * The years he served, as the list gives them; a term of two years stays whole on its row. He who serves today has no end to
 * his: "Today · Since 1991". Nothing where the list gives none.
 */
export function Served({ b }: { b: Years }) {
  if (b.since)
    return (
      <span className="line-when">
        <T k="study.history.succession.today" />
        {" · "}
        <T k="study.history.succession.since" replacements={{ year: b.since }} />
      </span>
    );
  const terms = b.served.flatMap((term) => term.split(", ")).map((term) => term.split(/ (?=\()/));
  const words = terms.length
    ? terms.map(([years, note], i) => (
        <Fragment key={years}>
          {i ? ", " : ""}
          {/[a-z]/.test(years) ? years : <span>{years}</span>}
          {note ? ` ${note}` : ""}
        </Fragment>
      ))
    : stretchOf(b);
  return words ? <En className="line-when">{words}</En> : null;
}

/** His own words, as the app's Bible prints them, and where they stand. */
export function Said({ words, className = "" }: { words: { text: string; at: string; href: string }; className?: string }) {
  return (
    <figure className={`line-said ${className}`} lang="en" dir="ltr">
      <blockquote>{words.text}</blockquote>
      <figcaption>
        <Link href={words.href} className="hit-44">
          {words.at}
        </Link>
      </figcaption>
    </figure>
  );
}

/**
 * Christ, over the line and apart from it, in one place on every page of it. No number, no year, and nothing calls anyone His
 * successor. The line comes from the foot of His icon, between His name and His words.
 */
export function Christ({ picture }: { picture: LinePicture }) {
  return (
    <section aria-labelledby="line-christ" className="line-christ">
      <Framed {...picture} alt={CHRIST_ICON} carry="line:christ" lands first lead className="line-christ-icon" />
      <h2 id="line-christ" className="line-christ-name">
        <T k="study.history.succession.christ" />
      </h2>
      <Said words={HE_SAID.sends} />
    </section>
  );
}

/** Under a Church's name: from its first bishop to today's, or to its last and his year, where its line ends. */
export function LineLede({ first, last, until }: { first: string; last: string; until?: string }) {
  return until ? (
    <T k="study.history.succession.lineLedeUntil" replacements={{ first: whole(first), last: whole(last), year: until }} />
  ) : (
    <T k="study.history.succession.lineLede" replacements={{ first: whole(first), last: whole(last) }} />
  );
}

/** Whose photograph a picture is, where its licence asks for a name: the words, the licence, the source. */
export function Credit({ c }: { c: PhotoCredit }) {
  return (
    <p className="history-credit">
      {/* One run of English, so under Arabic the licence still follows the words it belongs to. */}
      <span lang="en" dir="ltr">
        {c.says}{" "}
        <a href={c.deed} target="_blank" rel="noopener noreferrer license" className="hit-44">
          {c.licence}
        </a>
      </span>
      {" · "}
      <a href={c.source} target="_blank" rel="noopener noreferrer" className="hit-44">
        <T k="credits.source" />
      </a>
    </p>
  );
}

/** Where the names and the years are read, and what is said of them: the foot of a line and of a man's page. */
export function Sources({ id, sources, children }: { id: string; sources: readonly { label: string; url: string }[]; children?: ReactNode }) {
  return (
    <section aria-labelledby={id} className="line-sources">
      <h2 id={id}>
        <T k="study.history.sources" />
      </h2>
      <ul>
        {sources.map((s) => (
          <li key={s.url} lang="en" dir="ltr">
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}
