import { T } from "@/components/i18n/T";

/** One part of a council's page: its anchor on the page and the words of its own heading. */
export type CouncilPart = { id: string; k: string };

/**
 * A council's page, part by part (2.1, round 4, item 3: "a contents list at
 * the top of each council page"). Chalcedon's page is eleven screens on a
 * phone, and a reader who came for the Definition had no way to see it was
 * there. Drawn as a Theology study's Contents is (components/theology/
 * StudyContents.tsx): the same heading and rule, the parts numbered in the
 * path's nodes, in the page's own order, each a row a finger can take that
 * moves to its part. No pills. Each part's name is its own heading's words,
 * so it says each thing as the page does.
 */
export function CouncilContents({ parts }: { parts: CouncilPart[] }) {
  if (parts.length < 2) return null;
  return (
    <nav data-council-contents="" aria-labelledby="council-contents" className="mt-8">
      <h2 id="council-contents" className="flex items-center gap-2.5 font-sans text-caption font-semibold text-paper/55">
        <T k="saints.contents" />
        <span aria-hidden className="h-px flex-1 bg-paper/10" />
      </h2>
      <ol className="relative mt-2">
        {parts.map((part, i) => (
          <li key={part.id} className="relative">
            {i < parts.length - 1 ? <span aria-hidden className="path-line top-1/2 -bottom-1/2" /> : null}
            <a href={`#${part.id}`} className="press-card relative flex min-h-[48px] items-center gap-[13px] py-1.5">
              <span aria-hidden data-state="ahead" className="path-node font-sans text-[11px] font-bold text-paper/70">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 font-serif text-[14.5px] font-semibold leading-[1.28] text-paper/86 rtl:text-right">
                <T k={part.k} />
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
