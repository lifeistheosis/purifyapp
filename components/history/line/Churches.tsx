// "From Christ to today" (2.2, N17): Christ, and the twelve Churches as the branches of one vine, each by the icon of the saint
// it began with and with its bishop today (note 76; his word of 2026-12-27: "we're going to do all the canonical ones ... put
// their lineage"). A Church is the door to its own line (ChurchLine.tsx), and its icon goes with the tap.
//
// It is a tree and never a string: no Church hangs from another. By age, never by rank: every Church has a place of the same
// size, and nothing here says who is in communion with whom. The twelve, and where each fact is read: lib/history/churches.ts.
// A server component.

import Link from "next/link";
import type { ReactNode } from "react";

import { T } from "@/components/i18n/T";
import { churchHref, CHURCHES, type Church } from "@/lib/history/churches";
import { christPicture, churchPicture } from "@/lib/history/linePictures";
import { HE_SAID } from "@/lib/history/lineWords";

import { Framed } from "../Framed";
import { Christ, Credit, En, Said } from "./pieces";

/** What a Church's icon is called as it goes from here to the first place of its line. */
export const churchCarry = (id: Church["id"]) => `line:${id}`;

function Branch({ church, first }: { church: Church; first: boolean }) {
  const { id, name, saint, year, today, last } = church;
  return (
    <li>
      <Link href={churchHref(id)} className="line-church tap-press" data-church={id}>
        <Framed {...churchPicture(id)} carry={churchCarry(id)} first={first} className="line-church-icon" />
        <span className="line-church-words">
          <En className="line-church-name">{name}</En>
          <En className="line-church-says">{year ? `${saint}, ${year}` : saint}</En>
          <span className="line-church-says">
            {today ? (
              <T k="study.history.succession.nameToday" replacements={{ name: today }} />
            ) : (
              <T k="study.history.succession.nameUntil" replacements={{ name: last!.name, year: last!.year }} />
            )}
          </span>
        </span>
      </Link>
    </li>
  );
}

/** The page, under the lead it hands in (its one h1). */
export function Churches({ lead }: { lead: ReactNode }) {
  return (
    <section className="history-page line-page history-line" data-succession-churches="">
      {lead}
      <Christ picture={christPicture()} />
      <div className="line-way">
        <ol className="line-churches">
          {CHURCHES.map((c, i) => (
            <Branch key={c.id} church={c} first={i < 2} />
          ))}
        </ol>
        <Said className="line-promise" words={HE_SAID.promise} />
        {CHURCHES.map((c) => (c.credit ? <Credit key={c.id} c={c.credit} /> : null))}
      </div>
    </section>
  );
}
