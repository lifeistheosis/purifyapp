import { Fragment, type ReactNode } from "react";
import Link from "next/link";

import type { TheologyBody } from "@/lib/theology/load";
import { getTopicMeta } from "@/lib/theology/topics";
import { epigraphIndex, fatherGroups, type DeckPassage } from "@/lib/theology/page";
import { subjectOf } from "@/lib/theology/subjectsFilled";
import { studyPassages } from "@/lib/theology/passages";
import { THEOLOGY_SUBJECTS } from "@/lib/theology/subjects";
import type { RelatedGroups } from "@/lib/theology/relations";
import type { HistoryEventMeta } from "@/lib/history/events";
import { T } from "@/components/i18n/T";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";

import { LearnSetDoor } from "@/components/learn/LearnSetDoor";
import { NewOnPage } from "@/components/library/NewMarks";
import { scriptureHref } from "@/lib/bible/parseReferences";

import { GROUP_LABEL, RelatedMark, relatedRows } from "./RelatedRail";
import { StudyBegin } from "./StudyBegin";
import { StudyContents, type ContentsFather } from "./StudyContents";
import { StudyWords } from "./StudyWords";
import { TheologyHead } from "./TheologyHead";

/** The theology pages whose cited lines make a set (lib/remember/sets.ts). */
const TOPIC_SETS: Readonly<Record<string, string>> = { "essence-energies": "energies", "the-theotokos": "theotokos" };

/**
 * A doctrine's own page (1.8, round 3 r3-13, the owner's hybrid of B and C: "I like the images that are on B, but I like C's
 * design"; its head made anew in 2.1). From a tablet up, the head at one side and the rest at the other.
 *
 *   The head      the icon of its subject, whole, with nothing on it; the subject and its place on the path; the name, its one
 *                 sentence, how long it is, how many parts and Fathers; and Begin, which reads it one part at a time
 *                 (/theology/<slug>/read, components/theology/StudyReader.tsx), or Continue at the part the reader reached.
 *   The words     a Father's, the study's epigraph, by his portrait, with Read where it's from and Share as a picture.
 *   Contents      its parts, each a way into the reading, and the Fathers each brings by face.
 *   Scripture     the verses the study leans on, as rows into the Bible.
 *   Related       the related studies by their titles, the study in Orthodox History, and the rest of Theology it touches.
 *
 * The study and the Fathers' words are read together, each passage where the study rests on it (lib/theology/parts.ts).
 */
export function TopicReader({
  body,
  groups,
  events,
}: {
  body: TheologyBody;
  /** The rest of Theology the study touches (lib/theology/relations.ts). */
  groups: RelatedGroups;
  /** Orthodox History's events that cite the study. */
  events: HistoryEventMeta[];
}) {
  const { passages, placed } = studyPassages(body);
  const epigraph = passages[epigraphIndex(passages, body.epigraph)] ?? null;
  // Every study has a subject (lib/theology/__tests__/subjects.test.ts); one that had none would stand under the Trinity's icon.
  const subject = subjectOf("studies", body.slug);
  const n = subject ? THEOLOGY_SUBJECTS.findIndex((s) => s.id === subject.id) + 1 : 0;
  const minutes = getTopicMeta(body.slug)?.estimatedMinutes;
  const fathers = fatherGroups(passages.map((p) => ({ saintSlug: p.saintSlug, author: p.author })));
  const parts = placed.parts.map((part) => ({ heading: part.heading, fathers: facesOf(part.passages, passages), passages: part.passages.length }));
  const facts = [<T key="parts" k="study.theology.partCount" count={parts.length} />];
  if (minutes) facts.unshift(<T key="min" k="bible.minRead" replacements={{ minutes }} />);
  if (fathers.length > 0) facts.push(<T key="fathers" k="study.theology.fatherCount" count={fathers.length} />);

  return (
    <article className="prayer-two">
      <TheologyHead
        id="doctrine-title"
        picture={(subject ?? THEOLOGY_SUBJECTS[0]).picture}
        title={body.title}
        line={body.subtitle}
        over={
          <>
            {subject ? (
              <Link href={`/theology/path/${subject.id}`} data-study-step="" className="study-step tap-press hover:text-ink">
                <span>
                  <span lang="en" dir="ltr">
                    {subject.title}
                  </span>{" "}
                  ·{" "}
                  <span className="whitespace-nowrap">
                    <T k="readingsFlow.of" replacements={{ n, total: THEOLOGY_SUBJECTS.length }} />
                  </span>
                </span>
                <ChevronRight size={14} className="rtl:-scale-x-100" />
              </Link>
            ) : null}
            {/* New in the library, until the reader has been here (build 102 note 5). */}
            <NewOnPage />
          </>
        }
      >
        <p data-study-stats="" className="prayer-line">
          {facts.map((fact, i) => (
            <Fragment key={i}>
              {i > 0 ? " · " : null}
              <span className="whitespace-nowrap">{fact}</span>
            </Fragment>
          ))}
        </p>
        <StudyBegin slug={body.slug} total={parts.length} />
      </TheologyHead>

      <div className="prayer-two-rest">
        {epigraph ? <StudyWords passage={epigraph} /> : null}
        <StudyContents slug={body.slug} parts={parts} end={{ fathers: facesOf(placed.end, passages), passages: placed.end.length }} />
        <ScripturePart body={body} />
        {/* The page's own lines to learn by heart (2.0, docs/plans/v2.0/learn-sets.md): at the end of the study, before the ways elsewhere. */}
        {TOPIC_SETS[body.slug] ? (
          <div className="ui-group">
            <LearnSetDoor set={TOPIC_SETS[body.slug]} />
          </div>
        ) : null}
        <RelatedPart body={body} groups={groups} events={events} />
      </div>
    </article>
  );
}

/** The Fathers of some passages, each once, in the order they speak. */
function facesOf(indexes: readonly number[], passages: readonly DeckPassage[]): ContentsFather[] {
  const seen = new Map<string, ContentsFather>();
  for (const i of indexes) {
    const p = passages[i];
    if (!p || seen.has(p.father)) continue;
    seen.set(p.father, { key: p.father, name: p.name, ...(p.saintSlug ? { slug: p.saintSlug } : {}), ...(p.iconUrl ? { iconUrl: p.iconUrl } : {}) });
  }
  return [...seen.values()];
}

/** Scripture: the verses the study leans on, each a row into the Bible, with why it is cited. */
function ScripturePart({ body }: { body: TheologyBody }) {
  const refs = body.scripture ?? [];
  if (refs.length === 0) return null;
  return (
    <section data-study-scripture="">
      <h2 className="ui-heading">
        <T k="study.theology.scriptureCrossRefs" />
      </h2>
      <ul className="ui-group mt-3">
        {refs.map((s, i) => (
          <li key={i}>
            <Link
              href={scriptureHref(s.bibleRef ?? s.ref)}
              className="ui-row"
            >
              <span lang="en" dir="ltr" className="ui-words rtl:text-right">
                {s.ref}
                {s.note ? <small>{s.note}</small> : null}
              </span>
              <ChevronRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Related, as one list: the studies it leads to, its account in Orthodox History, and the rest of Theology it touches, each
 * with what kind of thing it is under its name. A study the curated relations name as well is listed once.
 */
function RelatedPart({ body, groups, events }: { body: TheologyBody; groups: RelatedGroups; events: HistoryEventMeta[] }) {
  const studies = body.related ?? [];
  const rest = relatedRows({ ...groups, doctrine: groups.doctrine.filter((l) => !studies.includes(l.slug)) });
  if (studies.length + events.length + rest.length === 0) return null;
  return (
    <section data-study-related="">
      <h2 className="ui-heading">
        <T k="study.related" />
      </h2>
      <ul className="ui-group mt-3">
        {studies.map((slug) => {
          const meta = getTopicMeta(slug);
          return (
            <RelatedRow key={slug} href={`/theology/${slug}`} name={meta?.title ?? slug.replace(/-/g, " ")}>
              <T k="study.doctrine" />
              {meta?.estimatedMinutes ? (
                <>
                  {" · "}
                  <T k="bible.minRead" replacements={{ minutes: meta.estimatedMinutes }} />
                </>
              ) : null}
            </RelatedRow>
          );
        })}
        {/* A study argues from the sources; the account says what happened. */}
        {events.map((e) => (
          <RelatedRow key={e.slug} href={`/history/${e.slug}`} name={e.title}>
            <T k="saints.inOrthodoxHistory" />
            {" · "}
            <span lang="en" dir="ltr" className="whitespace-nowrap">
              {e.displayDate}
            </span>
          </RelatedRow>
        ))}
        {rest.map(({ g, link }) => (
          <RelatedRow key={link.href} href={link.href} name={link.label} mark={<RelatedMark group={g} link={link} />}>
            <T k={GROUP_LABEL[g]} />
          </RelatedRow>
        ))}
      </ul>
    </section>
  );
}

function RelatedRow({ href, name, mark, children }: { href: string; name: string; mark?: ReactNode; /** What kind of thing it is. */ children: ReactNode }) {
  return (
    <li>
      <Link href={href} className="ui-row">
        {mark}
        <span className="ui-words">
          {/* A study's, a saint's and a council's name is English (build 90 note 4). */}
          <span lang="en" dir="ltr" className="rtl:text-right">
            {name}
          </span>
          <small>{children}</small>
        </span>
        <ChevronRight size={16} className="rtl:-scale-x-100" />
      </Link>
    </li>
  );
}
