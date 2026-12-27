import Link from "next/link";
import type { ReactNode } from "react";
import type { Saint } from "@/lib/saints/saints";
import { FeastDays } from "./FeastDays";
import { T } from "@/components/i18n/T";
import { textDir } from "@/lib/i18n/textDir";

/**
 * Desktop-only companion to a saint's Life: the at-a-glance facts and the
 * great feasts, drawn straight from the saint record. These also render
 * in-flow on small screens (SaintFacts and the GreatFeasts section in the
 * Life part), which are `lg:hidden` to avoid repetition.
 */
export function SaintStudyRail({ saint }: { saint: Saint }) {
  // Born, reposed and his see are written in English and say so (build 90
  // note 4); the feast days are the reader's own.
  const facts: { labelKey: string; value: ReactNode; lang?: string }[] = [];
  if (saint.born) facts.push({ labelKey: "saints.born", value: saint.born, lang: "en" });
  if (saint.reposed) facts.push({ labelKey: "saints.reposed", value: saint.reposed, lang: "en" });
  if (saint.see) facts.push({ labelKey: "saints.see", value: saint.see, lang: "en" });
  if (saint.feastDays?.length)
    facts.push({ labelKey: "saints.feastLabel", value: <FeastDays days={saint.feastDays} /> });

  const greatFeasts = saint.greatFeasts ?? [];

  return (
    <div className="space-y-10 pt-2">
      <section className="rail-section">
        <p className="font-sans text-caption font-semibold text-paper/55 mb-4">
          <T k="saints.atAGlance" />
        </p>
        <dl className="space-y-4">
          {facts.map((f) => (
            <div key={f.labelKey}>
              <dt className="font-sans text-caption font-semibold text-paper/55">
                <T k={f.labelKey} />
              </dt>
              <dd lang={f.lang} dir={textDir(f.lang)} className="mt-1 font-sans text-ui text-paper/90 leading-snug rtl:text-right">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {greatFeasts.length > 0 && (
        <section className="rail-section border-t border-paper/8 pt-8">
          <p className="font-sans text-caption font-semibold text-paper/55 mb-4">
            <T k="saints.greatFeasts" />
          </p>
          <ul className="space-y-3">
            {greatFeasts.map((feast) => {
              const inner = (
                <>
                  <span lang="en" dir="ltr" className="font-serif text-ui text-paper/90 leading-snug group-hover:text-gold transition-colors">
                    {feast.name}
                  </span>
                  <span lang="en" dir="ltr" className="block font-sans text-caption text-paper/50 mt-0.5 rtl:text-right">
                    {feast.date}
                  </span>
                </>
              );
              return (
                <li key={feast.name}>
                  {feast.href ? (
                    <Link href={feast.href} className="group block">
                      {inner}
                    </Link>
                  ) : (
                    <div className="group">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
