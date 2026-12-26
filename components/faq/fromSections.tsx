import { T } from "@/components/i18n/T";
import { SECTION_FAQ, SECTIONS } from "@/lib/faq/sectionFaq";

import type { QA } from "./FaqList";
import { WriteToUs } from "./WriteToUs";

/**
 * Each section's own questions behind its "i" (2.0, lib/faq/sectionFaq.ts),
 * after the questions above, in the sections' order and each once, so "All
 * questions" in a section's pop-up finds every one of them here. The English
 * page and the German one (./FaqDe.tsx) both end with them, each in the
 * reader's language from the catalogs.
 */
export const FROM_SECTIONS: QA[] = (() => {
  const seen = new Set<string>();
  return SECTIONS.flatMap((s) =>
    SECTION_FAQ[s].flatMap((item) => {
      if (!item.q.startsWith("sectionFaq.") || seen.has(item.q)) return [];
      seen.add(item.q);
      return [
        {
          q: item.q,
          k: item.q,
          a: (
            <>
              {item.a.map((key) => (
                <p key={key}>
                  <T k={key} />
                </p>
              ))}
              {item.write ? (
                <p>
                  <WriteToUs className="text-paper underline decoration-paper/30 underline-offset-2 hover:decoration-paper" />
                </p>
              ) : null}
            </>
          ),
        },
      ];
    }),
  );
})();
