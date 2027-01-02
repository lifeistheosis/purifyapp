// One Church's line of bishops (2.2, N17): Christ first, and from Him one line down through every bishop to the one who serves
// today (notes 72 and 76; his words of 2026-12-26 and 27: "show all the saints, but also show all their icons", "it would be
// better if you started it off with Jesus Christ and then it goes down all the way", "just keep the line clear early on").
//
// On a phone it runs down at the side, through the middle of each saint's icon, and through a small ring for every man of
// whom no icon is known, so one sees that it passes through all of them and never breaks. From a tablet on it runs across, row
// after row. A name is the list's own words, and each one opens that man's page.
//
// A server component: every row is plain words, written once. What it reads, and why: lib/history/lines.ts.

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { T } from "@/components/i18n/T";
import { churchHref, CHURCHES, type Church } from "@/lib/history/churches";
import { eventBySlug } from "@/lib/history/events";
import { christPicture, churchPicture, iconOf } from "@/lib/history/linePictures";
import { gapAfter, lineOf, picturesOf, sourcesOf, sureKey, type Gap } from "@/lib/history/lines";
import { doorOf, shownName } from "@/lib/history/lineViews";
import { HE_SAID } from "@/lib/history/lineWords";
import type { Bishop } from "@/lib/history/succession";

import { Framed } from "../Framed";
import { churchCarry } from "./Churches";
import { Christ, Credit, En, Said, Served, Sources } from "./pieces";

/**
 * Where a long name breaks, if it must: before "the" or "of", as it is said ("St. James / the Brother of God"), where what
 * follows is not too long for a line of its own, or else nearest its middle.
 */
function halves(name: string): [string, string] | null {
  if (name.length < 16) return null;
  const spaces = [...name.matchAll(/ /g)].map((m) => m.index);
  const off = (at: number) => Math.abs(at - name.length / 2);
  const said = name.search(/ \(?(?:the|of) /);
  const at = said > 0 && name.length - said < 20 ? said : spaces.sort((x, y) => off(x) - off(y))[0];
  return at === undefined ? null : [name.slice(0, at), name.slice(at + 1)];
}

/** His name, in the list's own words. Where the line runs across, it goes on right after the words (the inner span; line.css). */
function Name({ children }: { children: string }) {
  const two = halves(children);
  return (
    <En className="line-name">
      <span>
        {two ? (
          <>
            <span>{two[0]}</span> <span>{two[1]}</span>
          </>
        ) : (
          children
        )}
      </span>
    </En>
  );
}

/** One bishop, in a place of his own: his icon where one is known, his name, his years. */
function One({ b }: { b: Bishop }) {
  const icon = iconOf(b);
  return (
    <li id={b.id} className="line-one" data-is={icon ? "icon" : b.saint ? "saint" : "man"} data-small={icon?.small ? "" : undefined}>
      <Link href={doorOf(b)} className="line-door tap-press">
        {icon ? (
          // The saint a Church began with is the picture tapped on the page over the lines, and comes with the page.
          <Framed src={icon.src} avif={icon.avif} preview={icon.preview} focus={icon.focus} carry={b.first ? churchCarry(b.see) : icon.carry} lands={b.first} first={b.first} className="line-icon" />
        ) : null}
        <span className="line-words">
          <Name>{shownName(b)}</Name>
          {b.first && b.title ? <En className="line-title">{b.title}</En> : null}
          <Served b={b} />
        </span>
      </Link>
    </li>
  );
}

/** A younger Church's line goes back through another's, which stands before its first bishop as the door to that line. */
function Mother({ of }: { of: Church }) {
  const c = CHURCHES.find((x) => x.id === of.from)!;
  return (
    <li className="line-one" data-is="icon" data-line-mother={c.id}>
      <Link href={churchHref(c.id)} className="line-door tap-press">
        <Framed {...churchPicture(c.id)} carry={churchCarry(c.id)} first className="line-icon" />
        <span className="line-words">
          <En className="line-name">{c.name}</En>
          <span className="line-when">
            <T k="study.history.succession.through" replacements={{ church: of.name }} />
          </span>
        </span>
      </Link>
    </li>
  );
}

/** A Church that began with one who was not its bishop: that saint, the year and what History tells of it, before its first bishop. */
function Beginning({ c }: { c: Church }) {
  const e = c.begins?.event ? eventBySlug(c.begins.event) : undefined;
  const inside = (
    <>
      <Framed {...churchPicture(c.id)} carry={churchCarry(c.id)} lands first className="line-icon" />
      <span className="line-words">
        <En className="line-name">{c.saint}</En>
        {e ? <En className="line-title">{c.begins?.says ?? e.title}</En> : null}
        <En className="line-when">{c.year}</En>
      </span>
    </>
  );
  return (
    <li className="line-one" data-is="icon" data-line-beginning="">
      {e ? (
        <Link href={`/history/${e.slug}`} className="line-door tap-press">
          {inside}
        </Link>
      ) : (
        <div className="line-door">{inside}</div>
      )}
    </li>
  );
}

/** Years without a head, in the place of the empty years: the line goes on, and one quiet sentence says why no name stands on it. */
function Empty({ g }: { g: Gap }) {
  return (
    <li className="line-one" data-is="gap" data-line-gap={g.say}>
      <div className="line-door">
        <div className="line-words">
          <Name>{g.years}</Name>
          <span className="line-when">
            <T k={`study.history.succession.gap.${g.say}`} />
          </span>
        </div>
      </div>
    </li>
  );
}

/** The bishop who serves today, to whom the line comes. */
function Today({ b }: { b: Bishop }) {
  return (
    <li id={b.id} className="line-one" data-is="today" data-line-today="">
      <Link href={doorOf(b)} className="line-door tap-press">
        <span className="line-words">
          <Name>{b.name}</Name>
          <span className="line-under">
            {b.title ? <En className="line-title">{b.title}</En> : null}
            <Served b={{ served: b.served, since: b.start }} />
          </span>
        </span>
      </Link>
    </li>
  );
}

/**
 * Where the line runs across, in rows of three, four or five: how many places today's bishop takes, and how many are left empty
 * before him, over which the line goes on. He takes the rest of the last row where more than half of it is free, so the line
 * turns from him to the middle of the page, and a row of his own where it is not.
 */
function lastRow(places: number): CSSProperties {
  const row = (across: number) => {
    const used = places % across;
    const beside = used * 2 < across;
    return { [`--today-${across}`]: beside ? across - used : across, [`--left-${across}`]: beside ? 0 : across - used };
  };
  return { ...row(3), ...row(4), ...row(5) } as CSSProperties;
}

/** One Church's line, under the lead its page hands it (the page's one h1). */
export function ChurchLine({ lead, church }: { lead: ReactNode; church: Church }) {
  const line = lineOf(church.id);
  const today = line[0].today ? line[0] : undefined;
  const others = today ? line.slice(1) : line;
  const begins = !others.some((b) => b.first);
  // The line comes down to the middle of an icon, or to a ring where the first of them has none (St. Hierotheus of Athens).
  const ring = !church.from && !begins && !iconOf(others[others.length - 1]);
  const places = others.toReversed().flatMap((b) => {
    const gap = gapAfter(b);
    return [<One key={b.id} b={b} />, ...(gap ? [<Empty key={gap.years} g={gap} />] : [])];
  });
  return (
    <section className="history-page line-page history-line" data-succession={church.id} data-ended={church.last ? "" : undefined}>
      {lead}
      <Christ picture={christPicture()} />
      <div className="line-way" data-ring={ring ? "" : undefined} style={today ? lastRow(places.length + (begins ? 1 : 0) + (church.from ? 1 : 0)) : undefined}>
        {/* One bishop after another, oldest first: every man in a place of his own, and nothing beside him or between. */}
        <ol className="line-row">
          {church.from ? <Mother of={church} /> : null}
          {begins ? <Beginning c={church} /> : null}
          {places}
          {today ? <Today b={today} /> : null}
        </ol>
        <Said className="line-promise" words={HE_SAID.promise} />
        <Sources id="line-sources" sources={sourcesOf(church.id)}>
          <p data-line-sure="">
            <T k={sureKey(church.id)} />
          </p>
          <p lang="en" dir="ltr">
            {HE_SAID.cite}
          </p>
          {picturesOf(church.id).map((c) => (
            <Credit key={c.source} c={c} />
          ))}
        </Sources>
      </div>
    </section>
  );
}
