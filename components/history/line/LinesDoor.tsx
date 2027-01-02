// The door on Orthodox History's front to "From Christ to today" (2.2, N17): Christ, and four of the Apostles on the branches
// of one vine, so what stands behind it is seen before a word is read. His icon goes with the tap, and comes to rest over the
// line. The four are the oldest Churches' own first saints, each another Apostle; the page has all twelve Churches.
// A server component. Shown where the lines are (lib/history/linesOpen.ts).

import Link from "next/link";

import { T } from "@/components/i18n/T";
import { christPicture, doorPicture, ON_THE_DOOR } from "@/lib/history/linePictures";
import { CHURCHES_PAGE } from "@/lib/history/linesOpen";

import { Framed } from "../Framed";

import "./line.css";

export function LinesDoor() {
  return (
    <Link href={CHURCHES_PAGE} className="line-front tap-press" data-lines-door="">
      <span className="line-vine">
        <Framed {...christPicture()} carry="line:christ" first lead className="line-vine-christ" />
        {ON_THE_DOOR.map((id) => (
          <span key={id} className="line-vine-one">
            <Framed {...doorPicture(id)} first className="line-vine-icon" />
          </span>
        ))}
      </span>
      <span className="line-front-words">
        <span className="line-front-name">
          <T k="study.history.succession.fromChrist" />
        </span>
        <span className="line-church-says">
          <T k="study.history.succession.churchesDoor" />
        </span>
      </span>
    </Link>
  );
}
