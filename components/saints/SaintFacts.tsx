import type { ReactNode } from "react";

import type { Saint } from "@/lib/saints/saints";
import { holdDates } from "@/lib/saints/feastDay";
import { FeastDays } from "./FeastDays";
import { T } from "@/components/i18n/T";
import { textDir } from "@/lib/i18n/textDir";

/**
 * A saint at a glance, on a phone and a tablet: born, reposed, his see, and
 * every feast day, written on the device in the reader's language. The line
 * under his name gives the first feast day only (SaintHero); the rest are
 * here. A computer's study rail shows the same list (SaintStudyRail), so this
 * one steps aside there.
 */
export function SaintFacts({ saint }: { saint: Pick<Saint, "born" | "reposed" | "see" | "feastDays"> }) {
  // Born, reposed and his see are written in English (dates and places as his
  // profile has them) and say so; the feast days are the reader's own.
  const facts: { labelKey: string; value: ReactNode; lang?: string }[] = [];
  if (saint.born) facts.push({ labelKey: "saints.born", value: holdDates(saint.born), lang: "en" });
  if (saint.reposed) facts.push({ labelKey: "saints.reposed", value: holdDates(saint.reposed), lang: "en" });
  if (saint.see) facts.push({ labelKey: "saints.see", value: saint.see, lang: "en" });
  if (saint.feastDays.length) facts.push({ labelKey: "saints.feastLabel", value: <FeastDays days={saint.feastDays} /> });
  if (facts.length === 0) return null;

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 lg:hidden">
      {facts.map((f) => (
        // The last one alone in its row has the whole of it: several feast days stand on one line.
        <div key={f.labelKey} className="min-w-0 last:odd:col-span-2">
          <dt className="font-sans text-caption text-quiet">
            <T k={f.labelKey} />
          </dt>
          <dd lang={f.lang} dir={textDir(f.lang)} className="mt-0.5 font-sans text-ui leading-snug text-ink rtl:text-right">
            {f.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
