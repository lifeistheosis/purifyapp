import Link from "next/link";

import { T } from "@/components/i18n/T";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import type { Council } from "@/lib/councils/councils";
import { isCirca, shortName } from "@/lib/councils/page";
import { LOCAL_ABOUT } from "@/lib/councils/plain";

import "./councils.css";

/** The local councils by year, each with what it was about, where the list gave only a place (2.1, N39). */
export function LocalCouncils({ local }: { local: Council[] }) {
  const half = Math.ceil(local.length / 2);
  return (
    <section aria-labelledby="local-councils" className="council-local">
      <h2 id="local-councils" className="ui-heading">
        <T k="study.councils.localRegional" />
      </h2>
      <p className="ui-line">
        <T k="clarity.councils.local" />
      </p>
      <div className="council-local-rows">
        {[local.slice(0, half), local.slice(half)].map((rows) => (
          <div key={rows[0].slug} className="ui-group">
            {rows.map((c) => (
              <Link key={c.slug} href={`/councils/${c.slug}`} data-council-row={c.slug} className="ui-row">
                <span className="council-year">{isCirca(c) ? <T k="councils.circa" replacements={{ year: c.year }} /> : c.year}</span>
                <span className="ui-words">
                  {/* The line is the page's, so under Arabic and Urdu it begins beside the year; the name on it runs left to right. */}
                  <span>
                    <span lang="en" dir="ltr">
                      {shortName(c.byname)}
                    </span>
                  </span>
                  <small>
                    <T k={LOCAL_ABOUT[c.slug]} />
                  </small>
                </span>
                <ChevronRight size={16} className="rtl:-scale-x-100" />
              </Link>
            ))}
          </div>
        ))}
      </div>
      {/* Who wrote the list's own words, and from what: once, at their end. */}
      <p className="ui-caption">
        <T k="study.heresies.oursAwaitingReview" />
      </p>
    </section>
  );
}
