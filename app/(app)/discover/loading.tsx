import { AfterAMoment } from "@/components/ui/AfterAMoment";
import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Discover is an `async` server component: it awaits the locale and the full
 * topic registry before it can render anything, and until now that wait was a
 * blank night surface. This mirrors the real shape of the screen, so the swap
 * to content is a change of contents rather than a change of layout.
 *
 * The shape is the doors as tiles two across (components/discover/DoorTiles.tsx).
 * The lines under them are not drawn here: whether they stand is the reader's
 * own answer, which a server cannot know.
 *
 * `cascade cascade-tight` for the same reason: the placeholders arrive in the
 * same order and at the same pace the real rows will.
 */
function DiscoverOutline() {
  return (
    <div className="bg-night">
      {/* Header strip: the title, the Premium pill, search and the bell. */}
      <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-2">
        <Skeleton weight="strong" className="h-6 w-32" />
        <div className="flex shrink-0 items-center gap-3">
          <Skeleton weight="mid" rounded="rounded-pill" className="h-9 w-24" />
          <Skeleton weight="strong" rounded="rounded-full" className="h-8 w-8" />
          <Skeleton weight="strong" rounded="rounded-full" className="h-8 w-8" />
        </div>
      </div>

      <div className="cascade cascade-tight px-5 pt-6 pb-10">
        {/* The tiles: a phone's first screen holds about ten. */}
        <div className="grid grid-cols-2 gap-3 min-[700px]:grid-cols-3 min-[700px]:gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} weight="faint" rounded="rounded-[20px]" className="aspect-[4/3] w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

// The outline waits a moment before it shows, so a page that is ready at
// once arrives as itself (lib/ui/loadingGrace.ts, 1.9).
export default function DiscoverLoading() {
  return (
    <AfterAMoment>
      <DiscoverOutline />
    </AfterAMoment>
  );
}
