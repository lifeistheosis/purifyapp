// The foot of an event's page: where it sits in the chain of events (what led here, what flowed from it), the councils,
// teaching and heresies of Purify it touches, and the events before and after it. Every link resolves into what Purify
// holds, by the integrity suite. The saints it touches are its people, a part of the account (EventPeople).
//
// Since 2.2 (N16) an event here is the row it is on its age's page: its picture, its title whole, its date, and the
// picture goes with the reader into its account. So the history reads on from the foot of every page. They were words
// alone, their titles cut by dots.
//
// The names and dates are the history's own English, as the account is: each says so and runs left to right under Arabic
// and Urdu, beside its row's chevron (the rows' rule, scripts/rtl-walk.mjs; the 2.0 gate's export walk, section 60).

import Link from "next/link";

import { T } from "@/components/i18n/T";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { COUNCILS } from "@/lib/councils/councils";
import { HERESIES } from "@/lib/heresies/heresies";
import { alongTheLine } from "@/lib/history/alongTheLine";
import { eventBySlug, publishedEvents, type HistoryEventMeta } from "@/lib/history/events";
import { getTopicMeta } from "@/lib/theology/topics";

import { EventRow } from "./AgePieces";

type Related = { name: string; year?: number; shelfKey: string; href: string };

function related({ rel }: HistoryEventMeta): Related[] {
  return [
    ...(rel?.councils ?? []).flatMap((slug) => {
      const council = COUNCILS.find((c) => c.slug === slug);
      return council ? [{ name: council.name, year: council.year, shelfKey: "study.history.rel.councils", href: `/councils/${slug}` }] : [];
    }),
    ...(rel?.theology ?? []).flatMap((slug) => {
      const topic = getTopicMeta(slug);
      return topic ? [{ name: topic.title, shelfKey: "study.history.rel.theology", href: `/theology/${slug}` }] : [];
    }),
    ...(rel?.heresies ?? []).flatMap((slug) => {
      const heresy = HERESIES.find((h) => h.slug === slug);
      return heresy ? [{ name: heresy.name, shelfKey: "study.history.rel.heresies", href: `/heresies/${slug}` }] : [];
    }),
  ];
}

const known = (slugs: readonly string[] = []) => slugs.map(eventBySlug).filter((e): e is HistoryEventMeta => Boolean(e));

/** One side of the chain: what led here, or what flowed from it. */
function Side({ nameKey, events }: { nameKey: string; events: HistoryEventMeta[] }) {
  if (!events.length) return null;
  return (
    <div>
      <h3 className="history-side">
        <T k={nameKey} />
      </h3>
      <ul>
        {events.map((event) => (
          <li key={event.slug}>
            <EventRow event={event} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The event before this one, or after it. */
function Along({ nameKey, event }: { nameKey: string; event: HistoryEventMeta | null }) {
  if (!event) return null;
  return (
    <div>
      <h2 className="text-title-sm text-ink">
        <T k={nameKey} />
      </h2>
      <EventRow event={event} />
    </div>
  );
}

export function EventRelations({ meta }: { meta: HistoryEventMeta }) {
  const led = known(meta.rel?.precededBy);
  const flowed = known(meta.rel?.resultedIn);
  const others = related(meta);
  // One the chain already names is passed over for the next on that side (lib/history/alongTheLine.ts).
  const { prev, next } = alongTheLine(publishedEvents(), meta);

  return (
    <div className="history-foot">
      {led.length || flowed.length ? (
        <section>
          <h2 className="text-title-sm text-ink">
            <T k="study.history.chainOfEvents" />
          </h2>
          <div className="history-sides">
            <Side nameKey="study.history.whatLedHere" events={led} />
            <Side nameKey="study.history.whatFlowed" events={flowed} />
          </div>
        </section>
      ) : null}

      {others.length ? (
        <section>
          <h2 className="text-title-sm text-ink">
            <T k="study.relatedInPurify" />
          </h2>
          <ul className="ui-group history-related">
            {others.map(({ name, year, shelfKey, href }) => (
              <li key={href}>
                <Link href={href} className="ui-row">
                  <span className="ui-words">
                    <span lang="en" dir="ltr">
                      {name}
                    </span>
                    <small>
                      <T k={shelfKey} />
                      {year ? ` · ${year}` : null}
                    </small>
                  </span>
                  <ChevronRight size={16} className="rtl:-scale-x-100" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {prev || next ? (
        <nav className="history-sides">
          <Along nameKey="study.history.earlier" event={prev} />
          <Along nameKey="study.history.later" event={next} />
        </nav>
      ) : null}
    </div>
  );
}
