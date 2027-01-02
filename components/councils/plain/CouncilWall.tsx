import Link from "next/link";

import { T } from "@/components/i18n/T";
import { BandPicture } from "@/components/ui/BandPicture";
import type { Council } from "@/lib/councils/councils";
import { NUMERALS, councilFocus, councilPicture } from "@/lib/councils/page";
import { PLAIN_COUNCILS } from "@/lib/councils/plain";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

import "./councils.css";

/**
 * The seven councils, each the question it answered (2.1, N39). Its icon stands clear, with no word on a face, and goes along
 * into the head of the council's page. Under it the question, in words that need nothing known, and then the council's own name
 * for a reader who came for that.
 */
export function CouncilWall({ seven }: { seven: Council[] }) {
  return (
    <ol className="council-wall">
      {seven.map((c, i) => {
        const picture = councilPicture(c.slug, IS_STATIC_EXPORT);
        const n = c.ordinal ?? 0;
        if (!picture || !PLAIN_COUNCILS[n]) return null;
        return (
          <li key={c.slug}>
            <Link href={`/councils/${c.slug}`} data-council-card={c.slug} className="ui-card council-card tap-press">
              <span className="council-card-picture">
                <BandPicture
                  picture={picture.src}
                  avif={picture.avif}
                  preview={picture.preview}
                  credit={picture.credit}
                  focus={councilFocus(c.slug)}
                  carry={picture.src}
                  tall
                  priority={i < 2}
                />
              </span>
              <span className="council-card-words">
                <span className="council-card-asks">
                  <T k={PLAIN_COUNCILS[n].question} />
                </span>
                {/* The council's own name is English (build 90 note 4: left to right under Arabic and Urdu). */}
                <small lang="en" dir="ltr">
                  {NUMERALS[n]} &middot; {c.byname} &middot; {c.year}
                </small>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
