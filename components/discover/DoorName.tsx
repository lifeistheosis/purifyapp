"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { NewCount } from "@/components/library/NewMarks";
import { parted } from "@/lib/discover/parted";
import type { LibrarySection } from "@/lib/library/newMarks";

/**
 * A door's name in the reader's language, with the place where a word wider than its window parts
 * (lib/discover/parted.ts), and the number of what is new behind it, beside the name's last word on whichever line
 * that word stands (./door-wall.css, .door-last).
 */
export function DoorName({ k, section }: { k: string; section?: LibrarySection }) {
  const { t } = useTranslate();
  const name = parted(t(k));
  if (!section) return <>{name}</>;
  const last = name.lastIndexOf(" ") + 1;
  return (
    <>
      {name.slice(0, last)}
      <span className="door-last">
        {name.slice(last)}
        <NewCount section={section} />
      </span>
    </>
  );
}
