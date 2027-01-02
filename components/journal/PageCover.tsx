// A journal page's cover (1.9, Plus; lib/journal/covers.ts), drawn beside the
// page's title: on the page as it is written (components/journal/PageBlocks.tsx)
// and on a page that was shared (components/journal/SharedPageView.tsx). The
// picture stands as it was made, at a size its own pixels can carry, and its
// cut is taken at the face. On the page it comes from the page's row in the
// journal, and goes back there.

import { coverCarry } from "@/components/journal/kindKey";
import { cn } from "@/lib/cn";
import type { Cover } from "@/lib/journal/covers";
import { iconFace } from "@/lib/saints/iconFaces";

export function PageCover({ cover, carried = false, className }: { cover: Cover; carried?: boolean; className?: string }) {
  return (
    <figure data-page-cover="" data-carry-into={carried ? coverCarry(cover.id) : undefined} className={cn("aspect-[4/5] w-[120px] shrink-0 overflow-hidden rounded-[14px] bg-fill md:w-[152px]", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a file the apps carry; the export has no image server */}
      <img src={cover.src} alt={cover.alt} className="block size-full object-cover" style={{ objectPosition: `50% ${iconFace(cover.src)}%` }} />
    </figure>
  );
}
