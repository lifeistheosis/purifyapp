import type { ReactNode } from "react";
import Link from "next/link";

import { T } from "@/components/i18n/T";
import { StageIcon } from "@/components/prayers/StageIcon";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import type { TheologySubject } from "@/lib/theology/subjects";

import "./study.css";

/**
 * The head of a study, and of a step of the path (2.1). The icon of its subject stands whole on the page, as a prayer's does
 * on its own (components/prayers/StageIcon.tsx, prayer-pages.css), and nothing lies on it: what the page is part of, its name
 * and its line stand under it. Where the door that led here showed the same icon, that picture lands in this one
 * (`data-carry-into`, lib/ui/routeMotion.ts).
 *
 * Until 2.1 a picture filled the top of both pages under a clear bar: its buttons lay on St. Basil's brow, a Father's words on
 * his own mouth, and on a tablet the frame cut a crown (the check of Android 123).
 *
 * Names and lines are written in English.
 */
export function TheologyHead({
  id,
  picture,
  over,
  title,
  line,
  children,
}: {
  /** The name's own id, which the bar looks to. */
  id: string;
  picture: Pick<TheologySubject["picture"], "src" | "width" | "height">;
  /** What it is part of, over its name. */
  over?: ReactNode;
  title: string;
  line?: string;
  /** Under the line: what a study is, and its one button. */
  children?: ReactNode;
}) {
  return (
    <header data-begins={children ? "" : undefined} className="prayer-two-head study-head">
      <div className="prayer-stage">
        <StageIcon icon={picture} data-carry-into={picture.src} />
      </div>
      <div className="prayer-two-words">
        {over}
        <h1 id={id} lang="en" dir="ltr" className="prayer-name">
          {title}
        </h1>
        {line ? (
          <p lang="en" dir="ltr" className="prayer-line text-pretty">
            {line}
          </p>
        ) : null}
        {children}
      </div>
    </header>
  );
}

/** A computer has no phone bar: the way back to Theology. */
export function TheologyBack() {
  return (
    <div className="mx-auto hidden w-full max-w-[920px] pb-3 md:block native-md-hidden">
      <Link href="/theology" className="ui-quiet ui-small hit-44">
        <ChevronLeft size={16} className="shrink-0 rtl:-scale-x-100" />
        <T k="discover.tile.theology" />
      </Link>
    </div>
  );
}
