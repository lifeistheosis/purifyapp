import Link from "next/link";

import { byPronoun, type Pronoun } from "@/lib/saints/pronoun";
import type { Saint } from "@/lib/saints/saints";
import { T } from "@/components/i18n/T";
import { holdDates } from "@/lib/saints/feastDay";

/**
 * The Mother of God's great feasts, one row each, and the way to her
 * Akathist. The link says where it goes and goes there (it opened the
 * prayers' front page before 1.7).
 */
export function GreatFeastsSection({
  feasts,
  pronoun,
  akathist = false,
}: {
  feasts: NonNullable<Saint["greatFeasts"]>;
  pronoun?: Pronoun;
  /** The Mother of God's page: the way to her Akathist under her feasts. */
  akathist?: boolean;
}) {
  return (
    <section aria-labelledby="saint-great-feasts">
      <h2 id="saint-great-feasts" className="text-title-sm leading-tight text-ink">
        {byPronoun(pronoun, {
          his: <T k="saints.hisGreatFeasts" />,
          her: <T k="saints.herGreatFeasts" />,
          their: <T k="saints.theirGreatFeasts" />,
        })}
      </h2>
      <ul className="mt-2 divide-y divide-line">
        {feasts.map((f) => {
          const inner = (
            <>
              <span lang="en" dir="ltr" className="min-w-0 font-heading font-semibold text-body leading-snug text-ink">
                {f.name}
              </span>
              <span lang="en" dir="ltr" className="shrink-0 font-sans text-caption text-quiet">
                {holdDates(f.date)}
              </span>
            </>
          );
          const row = "flex min-h-12 items-center justify-between gap-4 py-2.5";
          return (
            <li key={f.name}>
              {f.href ? (
                <Link href={f.href} className={`press-card ${row}`}>
                  {inner}
                </Link>
              ) : (
                <div className={row}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
      {akathist ? (
        <Link
          href="/prayers/akathists/theotokos"
          className="hit-44 mt-4 inline-flex font-sans text-detail font-semibold text-ink underline decoration-quiet underline-offset-4 hover:decoration-ink"
        >
          <T k="saints.prayAkathist" />
        </Link>
      ) : null}
    </section>
  );
}
